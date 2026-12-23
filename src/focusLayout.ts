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
