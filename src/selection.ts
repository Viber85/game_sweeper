// Pure helpers shared by the controller/touch selection paths.
export const HOLD_MS=500;
export const HOLD_MOVE_PX=12;
export function movedTooFar(x:number,y:number,startX:number,startY:number):boolean{
  return Math.hypot(x-startX,y-startY)>HOLD_MOVE_PX;
}
export function toggleSelection(old:ReadonlySet<string>,key:string,limit:number):Set<string>{
  const next=new Set(old);
  if(next.has(key))next.delete(key);
  else if(next.size<limit)next.add(key);
  return next;
}
