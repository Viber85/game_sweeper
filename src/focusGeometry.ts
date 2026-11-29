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


// Drawer navigation follows the rendered rows rather than screen coordinates.
// Full-width controls are visited vertically; left/right stays on paired rows.
export type DrawerAction="close"|"cleanup"|"backup"|"folder"|"lookup"|"paths";
const drawerRows:readonly (readonly DrawerAction[])[]=[
  ["close"],["cleanup"],["backup","folder"],["lookup"],["paths"],
];
export function drawerNeighbor(available:readonly DrawerAction[],current:DrawerAction|undefined,
                               direction:Direction):DrawerAction|undefined{
  const rows=drawerRows.map(row=>row.filter(action=>available.includes(action))).filter(row=>row.length);
  if(!current||!available.includes(current))return rows[0]?.[0];
  const row=rows.findIndex(r=>r.includes(current));
  if(row<0)return rows[0]?.[0];
  const column=rows[row].indexOf(current);
  if(direction==="left"||direction==="right")
    return rows[row][column+(direction==="left"?-1:1)];
  const next=rows[row+(direction==="up"?-1:1)];
  if(!next)return undefined;
  // From the close button, move down to the primary cleanup action;
  // when leaving paired actions, a single full-width row takes focus.
  return next[Math.min(column,next.length-1)];
}
