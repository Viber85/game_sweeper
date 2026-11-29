import {useEffect,useRef} from "react";
import type {PointerEvent,MouseEvent} from "react";
import {HOLD_MS,movedTooFar} from "./selection";

type Hold={id:number;key:string;x:number;y:number;timer:number;fired:boolean};
export function useGameHold(onHold?: (key:string)=>void){
  const pending=useRef<Hold|null>(null);
  const suppressed=useRef<{key:string;until:number}|null>(null);
  const latest=useRef(onHold);
  latest.current=onHold;
  function finish(){
    const h=pending.current;
    if(!h)return;
    window.clearTimeout(h.timer);
    if(h.fired)suppressed.current={key:h.key,until:Date.now()+850};
    pending.current=null;
  }
  useEffect(()=>()=>{if(pending.current)window.clearTimeout(pending.current.timer);},[]);
  function down(event:PointerEvent<HTMLDivElement>,key:string){
    if(event.pointerType!=="touch")return;
    // A second finger cancels the first gesture rather than selecting a row.
    if(!event.isPrimary){finish();return;}
    finish();suppressed.current=null;
    if(!latest.current)return;
    const h:Hold={id:event.pointerId,key,x:event.clientX,y:event.clientY,timer:0,fired:false};
    pending.current=h;
    h.timer=window.setTimeout(()=>{
      if(pending.current!==h||!latest.current)return;
      h.fired=true;
      suppressed.current={key:h.key,until:Infinity};
      latest.current(key);
    },HOLD_MS);
  }
  function move(event:PointerEvent<HTMLDivElement>){
    const h=pending.current;
    if(h&&h.id===event.pointerId&&!h.fired&&movedTooFar(event.clientX,event.clientY,h.x,h.y))finish();
  }
  function end(event:PointerEvent<HTMLDivElement>){
    if(pending.current?.id===event.pointerId)finish();
  }
  function click(event:MouseEvent<HTMLDivElement>,key:string){
    const held=suppressed.current;
    if(held?.key===key&&held.until>Date.now()){
      event.preventDefault();event.stopPropagation();suppressed.current=null;
    }
  }
  function contextMenu(event:MouseEvent<HTMLDivElement>){
    if(pending.current|| (suppressed.current&&suppressed.current.until>Date.now())){
      event.preventDefault();event.stopPropagation();
    }
  }
  return {down,move,end,click,contextMenu};
}
