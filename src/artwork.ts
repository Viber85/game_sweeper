import { callable } from "@decky/api";
import type { GameType } from "./api";

export type ArtworkGame={id:string;name:string;game_type:GameType};
export type ArtworkKind="header"|"hero";
export type ArtworkSettings={ok:boolean;enabled?:boolean;has_key?:boolean;cache_bytes?:number;error?:string};
type Reply={url:string|null;source?:string};
const query=callable<[string,string,GameType,ArtworkKind],Reply>("game_artwork");
export const getArtworkSettings=callable<[],ArtworkSettings>("artwork_settings");
export const setArtworkEnabled=callable<[boolean],ArtworkSettings>("set_artwork_enabled");
export const setArtworkKey=callable<[string],ArtworkSettings>("set_artwork_key");
export const clearArtworkCache=callable<[],ArtworkSettings>("clear_artwork_cache");

const cache=new Map<string,{url:string|null;until:number}>();
const pending=new Map<string,Promise<string|null>>();
const queue:Array<()=>void>=[];
let active=0,generation=0,total=0;
function pump(){
  while(active<3&&queue.length){
    active++;
    queue.shift()!();
  }
}
export function resetArtworkMemory(){
  generation++;cache.clear();pending.clear();total=0;
}
function remember(key:string,url:string|null){
  cache.set(key,{url,until:Date.now()+(url?30*60:5*60)*1000});
  total+=url?.length||0;
  while(cache.size>64||total>12*1024*1024){
    const first=cache.keys().next().value as string|undefined;
    if(first===undefined)break;
    total-=cache.get(first)?.url?.length||0;
    cache.delete(first);
  }
}
export function loadArtwork(game:ArtworkGame,kind:ArtworkKind):Promise<string|null>{
  const key=JSON.stringify([game.id,game.name,game.game_type,kind]);
  const cached=cache.get(key);
  if(cached){
    cache.delete(key);total-=cached.url?.length||0;
    if(cached.until>Date.now()){remember(key,cached.url);return Promise.resolve(cached.url);}
  }
  const existing=pending.get(key);
  if(existing)return existing;
  const stamp=generation;
  const promise=new Promise<string|null>(resolve=>{
    queue.push(()=>{
      void (async()=>{
        let url:string|null=null;
        try{
          if(stamp===generation){
            const reply=await query(game.id,game.name,game.game_type,kind);
            if(typeof reply?.url==="string"&&reply.url.length<4.3*1024*1024&&
              /^data:image\/(jpeg|png|webp);base64,/.test(reply.url))url=reply.url;
          }
        }catch{/* An unavailable provider never blocks the UI. */}
        finally{
          if(stamp===generation){remember(key,url);pending.delete(key);}
          active--;resolve(stamp===generation?url:null);pump();
        }
      })();
    });
  });
  pending.set(key,promise);pump();return promise;
}
