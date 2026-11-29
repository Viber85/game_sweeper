import { memo,useEffect,useRef,useState } from "react";
import { FaGamepad } from "react-icons/fa";
import { loadArtwork } from "./artwork";
import type { ArtworkGame,ArtworkKind } from "./artwork";

export const GameArtwork=memo(function GameArtwork({game,kind="header",revision=0,enabled=true}:{
  game:ArtworkGame;kind?:ArtworkKind;revision?:number;enabled?:boolean;
}){
  const ref=useRef<HTMLSpanElement>(null);
  const [url,setUrl]=useState<string|null>(null);
  const [failed,setFailed]=useState(false);
  const {id,name,game_type}=game;
  useEffect(()=>{
    setUrl(null);setFailed(false);
    if(!enabled)return;
    const host=ref.current;
    if(!host)return;
    let live=true,started=false;
    const fetch=()=>{
      if(started)return;
      started=true;
      const item={id,name,game_type};
      void loadArtwork(item,kind).then(async image=>{
        if(!image&&kind==="hero"&&live)image=await loadArtwork(item,"header");
        if(live)setUrl(image);
      });
    };
    let observer:IntersectionObserver|undefined;
    if(typeof IntersectionObserver==="function"){
      observer=new IntersectionObserver(entries=>{
        if(entries.some(e=>e.isIntersecting)){observer?.disconnect();fetch();}
      },{rootMargin:"0px"});
      observer.observe(host);
    }else fetch();
    return ()=>{live=false;observer?.disconnect();};
  },[id,name,game_type,kind,revision,enabled]);
  if(!enabled)return null;
  return <span ref={ref} className={"gm-artwork gm-artwork-"+kind} aria-hidden="true">
    {url&&!failed?<img src={url} alt="" draggable={false} onError={()=>setFailed(true)}/>:<FaGamepad/>}
  </span>;
});
