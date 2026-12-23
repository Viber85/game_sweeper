/**
 * Scoped Game Mode focus bridge. D-pad and left stick both produce Steam
 * directional events. Native BTakeFocus retains Steam's A/B dispatch.
 * Never capture global gamepad input or synthesize a destructive click.
 */
import { GamepadButton, getGamepadNavigationTrees } from "@decky/ui";
import { useCallback, useEffect } from "react";
import type { RefObject } from "react";
import { directionalIndex,drawerNeighbor } from "./focusGeometry";
import type { Direction,DrawerAction } from "./focusGeometry";

type FocusNode={Element?:HTMLElement|null;GetChildren?:()=>[FocusNode[],number];BTakeFocus?:(source:number,direction:number)=>boolean};
type FocusTree={Root?:FocusNode|null};
const DIR:Record<Direction,number>={up:GamepadButton.DIR_UP,down:GamepadButton.DIR_DOWN,left:GamepadButton.DIR_LEFT,right:GamepadButton.DIR_RIGHT};
const SELECTOR=".gm-native-control,.DialogButton,button,input:not([type=hidden]),select,summary";
const ACTIVE=".gs-nav .gs-active .DialogButton";

function nativeFocus(element:HTMLElement,direction:number):boolean{
  try{
    const trees=getGamepadNavigationTrees() as unknown;
    if(!Array.isArray(trees))return false;
    const candidates:Array<{node:FocusNode;score:number}>=[];
    const visited=new Set<FocusNode>();
    for(const tree of trees as FocusTree[]){
      if(!tree.Root)continue;
      if(tree.Root.Element&&tree.Root.Element.ownerDocument!==element.ownerDocument)continue;
      const stack=[tree.Root];
      let examined=0;
      while(stack.length&&examined++<10000){
        const node=stack.pop()!;
        if(visited.has(node))continue;visited.add(node);
        const el=node.Element;
        if(el&&typeof node.BTakeFocus==="function"&&el.ownerDocument===element.ownerDocument){
          let score=Infinity;
          if(el===element)score=0;
          else if(element.contains(el))score=1;
          else if(el.contains(element)){
            const a=element.getBoundingClientRect(), b=el.getBoundingClientRect();
            if(a.width*a.height/Math.max(1,b.width*b.height)>.6)score=2;
          }
          if(score!==Infinity)candidates.push({node,score});
        }
        try{const kids=node.GetChildren?.()?.[0];if(Array.isArray(kids))stack.push(...kids);}catch{}
      }
    }
    candidates.sort((a,b)=>a.score-b.score);
    for(const {node} of candidates){
      try{if(node.BTakeFocus?.(0,direction)===true)return true;}catch{}
    }
  }catch{/* Steam may rebuild the navigation tree while a route mounts. */}
  return false;
}
function controls(container:Element|null):HTMLElement[]{
  if(!container)return [];
  return Array.from(container.querySelectorAll<HTMLElement>(SELECTOR)).filter(el=>{
    const wrapper=el.closest(".gm-native-control");
    return (!wrapper||wrapper===el)&&
      !el.closest("[hidden],[aria-hidden='true'],[inert]")&&
      !el.hasAttribute("disabled")&&el.getAttribute("aria-disabled")!=="true"&&
      el.getClientRects().length>0&&el.getBoundingClientRect().width>0;
  });
}
function currentIn(pool:HTMLElement[],source:Element|null):HTMLElement|undefined{
  if(!source)return undefined;
  return pool.find(el=>el===source||el.contains(source))||
    pool.find(el=>source.contains(el)&&source.getBoundingClientRect().height<=el.getBoundingClientRect().height*1.6);
}
function nextSpatial(current:HTMLElement,pool:HTMLElement[],direction:Direction):HTMLElement|undefined{
  return pool[directionalIndex(pool.map(el=>el.getBoundingClientRect()),pool.indexOf(current),direction)];
}
function revealListRow(el:HTMLElement){
  const scroll=el.closest<HTMLElement>(".gm-list-scroll");
  if(!scroll)return;
  const target=el.getBoundingClientRect(), box=scroll.getBoundingClientRect();
  if(target.top<box.top)scroll.scrollTop+=target.top-box.top-2;
  else if(target.bottom>box.bottom)scroll.scrollTop+=target.bottom-box.bottom+2;
}
function moveTo(el:HTMLElement,button:number,keyboard=false):boolean{
  revealListRow(el);
  if(nativeFocus(el,button)){el.scrollIntoView({block:"nearest",inline:"nearest"});return true;}
  // Browser focus is an actual fallback for keyboard, not proof of gamepad focus.
  if(keyboard){
    const target=el.matches("button,input,select,summary,[tabindex]")?el:
      el.querySelector<HTMLElement>("button,input,select,summary,[tabindex]");
    target?.focus();
    target?.scrollIntoView({block:"nearest",inline:"nearest"});
    return !!target&&target.ownerDocument.activeElement===target;
  }
  return false;
}
export function focusGameSweepFirstButton(root:HTMLElement,selector:string,nativeOnly=false):boolean{
  const element=root.querySelector<HTMLElement>(selector);
  if(!element)return false;
  return moveTo(element,GamepadButton.DIR_DOWN,!nativeOnly);
}
export function useGameSweepGamepadFocus(rootRef:RefObject<HTMLDivElement|null>,modalOpen:boolean){
  const handle=useCallback((event:Event)=>{
    const root=rootRef.current;if(!root||event.defaultPrevented)return;
    const keyboard=event.type==="keydown";
    const keys:Record<string,Direction>={ArrowUp:"up",ArrowDown:"down",ArrowLeft:"left",ArrowRight:"right"};
    const code=(event as CustomEvent<{button?:number}>).detail?.button;
    const direction=keyboard?keys[(event as KeyboardEvent).key]:
      (Object.keys(DIR) as Direction[]).find(d=>DIR[d]===code);
    if(!direction)return;
    const target=event.target;
    if(!(target instanceof Element)||!root.contains(target))return;
    // Native text/selection menus manage their own editing and directional keys.
    if(keyboard&&target.closest("input,textarea,select,[contenteditable=true]"))return;
    const modal=modalOpen?root.querySelector(".gs-modal"):null;
    const drawer=root.querySelector(".gm-drawer");
    // A fixed-position drawer is visually above the game list but is still
    // part of the same Steam navigation tree. Keep its actions in a separate
    // directional graph, and never allow an edge to move into the list.
    if(drawer&&!modal){
      const pool=controls(drawer).filter(el=>el.closest("[data-gs-drawer-action]"));
      const action=(el:HTMLElement|undefined)=>el?.closest<HTMLElement>("[data-gs-drawer-action]")?.dataset.gsDrawerAction as DrawerAction|undefined;
      const available=pool.map(el=>action(el)).filter((a):a is DrawerAction=>!!a);
      const focused=currentIn(pool,target)||currentIn(pool,root.ownerDocument.activeElement);
      const current=action(focused);
      const next=drawerNeighbor(available,current,direction);
      const candidate=pool.find(el=>action(el)===next);
      const consume=()=>{event.preventDefault();event.stopPropagation();event.stopImmediatePropagation();};
      if(candidate&&candidate!==focused){
        if(moveTo(candidate,DIR[direction],keyboard)){
          consume();
        }
        // A failed native transfer is handled by the drawer's nested native
        // row/column Focusables; the background is inert while it is open.
      }else if(focused){
        consume();
      }
      return;
    }
    const restricted=modal;
    const zone=restricted||root;
    const pool=controls(zone);if(!pool.length)return;
    const focused=currentIn(pool,target)||currentIn(pool,root.ownerDocument.activeElement);
    let next:HTMLElement|undefined;
    if(!focused){next=pool[0];}
    else if(restricted){
      next=nextSpatial(focused,pool,direction);
      // Vertical dialogs also support left/right between adjacent options.
      if(!next&&modal&&(direction==="left"||direction==="right")){
        next=pool[pool.indexOf(focused)+(direction==="left"?-1:1)];
      }
    }else{
      const side=controls(root.querySelector(".gs-nav"));
      const content=controls(root.querySelector(".gs-main"));
      if(side.includes(focused)){
        if(direction==="up"||direction==="down")next=side[side.indexOf(focused)+(direction==="up"?-1:1)];
        else if(direction==="right")next=content[0];
      }else if(content.includes(focused)){
        const list=root.querySelector(".gm-focus-list");
        const detail=root.querySelector(".gm-focus-detail");
        const row=focused.closest("[data-game-key]");
        const inDetail=!!detail?.contains(focused);
        const inList=!!list?.contains(focused);
        if(row&&inList&&(direction==="up"||direction==="down")){
          const rows=controls(list).filter(el=>!!el.closest("[data-game-key]"));
          next=rows[rows.indexOf(focused)+(direction==="up"?-1:1)];
          if(!next&&direction==="up")next=nextSpatial(focused,content.filter(el=>!list?.contains(el)&&!detail?.contains(el)||el===focused),direction);
          if(!next&&direction==="down")next=controls(list).find(el=>!el.closest("[data-game-key]")&&el.getBoundingClientRect().top>focused.getBoundingClientRect().bottom);
        }else if(row&&inList&&detail&&direction==="right"){
          next=controls(detail)[0];
        }else if(inDetail&&detail){
          next=nextSpatial(focused,controls(detail),direction);
          if(!next&&direction==="left")next=list?.querySelector<HTMLElement>(".gm-preview-selected .DialogButton")||controls(list)[0];
          if(!next&&direction==="up")next=nextSpatial(focused,content.filter(el=>!list?.contains(el)&&!detail.contains(el)||el===focused),direction);
        }else{
          const sameZone=detail?content.filter(el=>!detail.contains(el)):content;
          next=nextSpatial(focused,sameZone,direction);
        }
        if(!next&&direction==="left")next=root.querySelector<HTMLElement>(ACTIVE)||side[0];
      }
    }
    if(next&&next!==focused&&moveTo(next,DIR[direction],keyboard)){
      event.preventDefault();event.stopPropagation();event.stopImmediatePropagation();
    }
    // If Steam rejects a target, let its native Focusable layout handle the event.
  },[rootRef,modalOpen]);
  useEffect(()=>{
    const root=rootRef.current;if(!root)return;
    const doc=root.ownerDocument;
    const body=doc.body;
    body.addEventListener("vgp_ondirection",handle,true);
    body.addEventListener("keydown",handle,true);
    return ()=>{
      body.removeEventListener("vgp_ondirection",handle,true);
      body.removeEventListener("keydown",handle,true);
    };
  },[rootRef,handle]);
  return handle;
}
