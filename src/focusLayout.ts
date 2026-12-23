import type { Disk, Entry } from "./api";
export function selectedPreview(entries:readonly Entry[],requested:string):Entry|undefined {
  return entries.find(e=>e.library+"|"+e.id===requested)||entries[0];
}
export function diskUsage(disk:Disk):number|null{
  if(!Number.isFinite(disk.total)||disk.total<=0||!Number.isFinite(disk.used)||disk.used<0)return null;
  return Math.min(100,100*disk.used/disk.total);
}
export function uniqueDisks(disks:readonly Disk[]):Disk[]{
  const seen=new Set<string>();
  return disks.filter(d=>{
    const key=d.device_id||d.library;
    if(seen.has(key))return false;
    seen.add(key);return true;
  });
}
export function driveLabel(disk:Disk):string{
  if(disk.storage_kind==="microsd")return "microSD";
  if(disk.storage_kind==="ssd")return "Internal SSD";
  if(disk.storage_kind==="removable")return "Removable drive";
  if(disk.storage_kind==="internal")return "Internal storage";
  return disk.library.split("/").filter(Boolean).pop()||"Storage";
}

export type TrackedBytes={compat:number;shader:number};
export function sumTracked(entries:readonly Entry[]):TrackedBytes{
  const sum={compat:0,shader:0};
  const seen=new Set<string>();
  for(const entry of entries){
    const key=entry.library+"|"+entry.id;
    if(seen.has(key))continue;
    seen.add(key);
    sum.compat+=Number.isFinite(entry.prefix_bytes)&&entry.prefix_bytes>0?entry.prefix_bytes:0;
    sum.shader+=Number.isFinite(entry.shader_bytes)&&entry.shader_bytes>0?entry.shader_bytes:0;
  }
  return sum;
}

/** One meter per filesystem, aggregating its distinct scanned Steam libraries. */
export function driveBreakdowns(disks:readonly Disk[],entries:readonly Entry[]){
  const byLibrary=new Map(disks.map(d=>[d.library,d.device_id||d.library]));
  const groups=new Map<string,Entry[]>();
  const unmapped:Entry[]=[];
  for(const entry of entries){
    const key=byLibrary.get(entry.library);
    if(key===undefined){unmapped.push(entry);continue;}
    const group=groups.get(key)||[];
    group.push(entry);groups.set(key,group);
  }
  return {drives:uniqueDisks(disks).map(d=>({disk:d,tracked:sumTracked(groups.get(d.device_id||d.library)||[])})),unmapped:sumTracked(unmapped)};
}
export function trackedShare(data:TrackedBytes):number|null{
  const total=data.compat+data.shader;
  return total>0?data.compat/total*100:null;
}
