export type Direction = "up" | "down" | "left" | "right";
export type Bounds = {left:number;right:number;top:number;bottom:number};
export function directionalIndex(rects:readonly Bounds[],current:number,direction:Direction):number{
  const from=rects[current]; if(!from)return -1;
  const horizontal=direction==="left"||direction==="right";
  const sign=direction==="left"||direction==="up"?-1:1;
  const center=(r:Bounds,h:boolean)=>h?(r.left+r.right)/2:(r.top+r.bottom)/2;
  let best=-1, score=Infinity;
  for(let i=0;i<rects.length;i++){
    if(i===current)continue;
    const r=rects[i];
    const primary=(center(r,horizontal)-center(from,horizontal))*sign;
    if(primary<=3)continue;
    const cross=Math.abs(center(r,!horizontal)-center(from,!horizontal));
    const overlap=horizontal?Math.min(from.bottom,r.bottom)-Math.max(from.top,r.top):
      Math.min(from.right,r.right)-Math.max(from.left,r.left);
    // Left/right stays on a visual row; up/down prefers aligned controls.
    if(horizontal&&overlap<=0)continue;
    const cost=primary+cross*(overlap>0?0.4:2.5)+(overlap>0?0:100);
    if(cost<score){best=i;score=cost;}
  }
  return best;
}
