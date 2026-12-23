import { ButtonItem, Dropdown, TextField, Focusable, Navigation, Router, GamepadButton, DialogButton } from "@decky/ui";
import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import type { GamepadEvent } from "@decky/ui";
import {
  FaBroom, FaCog, FaDownload, FaExclamationTriangle, FaFolderOpen, FaHdd,
  FaHome, FaList, FaSave, FaSearch, FaSyncAlt, FaUndo,
  FaArrowLeft, FaArrowUp, FaInfoCircle,
  FaChevronRight, FaSignOutAlt
} from "react-icons/fa";
import {
  bytes, scanStorage, resolveName, checkUpdate, requestDeckyUpdate,
  prepareCleanup, deleteStorage, previewSaveBackup, createSaveBackup,
  listSaveBackups, prepareSaveRestore, restoreSaveBackup, getBackupLocation,
  browseBackupFolders, chooseBackupLocation, resetBackupLocation,
  browseSaveFolders, chooseSaveFolder, resetSaveFolder,
  prepareSteamUninstall, pendingSteamUninstall, finishSteamUninstall, cancelSteamUninstall
} from "./api";
import type {
  Entry, ScanData, Status, GameType, CleanupKind, CleanupPreview,
  SaveSnapshot, SavePreview, RestorePreview, BackupLocation,
  DirectoryBrowser, ManualSaveBrowser, UpdateInfo, UninstallPlan, Disk
} from "./api";
import { getSteamURL, openSteamUninstall } from "./steamUninstall";
import { navigateGameSweep, STEAM_HOME_PATH } from "./navigation";
import { selectedPreview, diskUsage, driveBreakdowns, sumTracked, trackedShare, driveLabel } from "./focusLayout";
import type { TrackedBytes } from "./focusLayout";
import { APP_NAME, APP_VERSION, UninstallKitIcon } from "./brand";
import { modernStyle } from "./modernStyles";
import { GameArtwork } from "./GameArtwork";
import { getArtworkSettings,setArtworkEnabled,setArtworkKey,clearArtworkCache,resetArtworkMemory } from "./artwork";
import type { ArtworkSettings } from "./artwork";
import { focusGameSweepFirstButton, useGameSweepGamepadFocus } from "./focus";
import type { DrawerAction } from "./focusGeometry";
import {MAX_BATCH,gameKey,eligible,selectedBytes,prepareBatch,batchStep,cancelBatch} from "./batch";
import type {BatchPreview,BatchResult} from "./batch";
import {toggleSelection} from "./selection";
import {useGameHold} from "./useGameHold";

type View = "overview" | "games" | "backups" | "settings";
type Dialog =
  | { kind: "cleanupChoice"; entry: Entry }
  | { kind: "uninstallConfirm"; entry: Entry }
  | { kind: "uninstallWait"; plan: UninstallPlan }
  | { kind: "cleanupConfirm"; entry: Entry; preview: CleanupPreview }
  | { kind: "backupPreview"; entry: Entry; preview: SavePreview }
  | { kind: "notFound"; entry: Entry; message: string }
  | { kind: "restoreConfirm"; preview: RestorePreview }
  | { kind: "storagePicker"; browser: DirectoryBrowser }
  | { kind: "savePicker"; entry: Entry; browser: ManualSaveBrowser }
  | { kind: "batchOptions" }
  | { kind: "batchReview"; preview: BatchPreview }
  | { kind: "batchProgress"; preview: BatchPreview }
  | { kind: "batchReport"; preview: BatchPreview }
  | null;

const SECTIONS: Array<{id:View;label:string;icon:ReactNode}> = [
  {id:"overview",label:"Overview",icon:<FaHome/>},
  {id:"games",label:"Games",icon:<FaList/>},
  {id:"backups",label:"Save Backups",icon:<FaSave/>},
  {id:"settings",label:"Settings",icon:<FaCog/>},
];

function leave():void{
  navigateGameSweep(STEAM_HOME_PATH,Navigation,Router);
}

function Action({children,onClick,kind="secondary",disabled=false,drawerAction}:{
  children:ReactNode;onClick:()=>void;kind?:"primary"|"secondary"|"danger";
  disabled?:boolean;drawerAction?:DrawerAction;
}){
  return <div className={"gm-"+kind} data-gs-drawer-action={drawerAction}>
    <DialogButton disabled={disabled} onClick={onClick}>{children}</DialogButton>
  </div>;
}

function Badge({entry}:{entry:Entry}){
  return <span className={"gm-status "+(entry.status==="installed"?"":entry.status==="review"?"review":"candidate")}>
    {entry.status==="installed"?(entry.game_type==="steam"&&entry.type_source==="manifest"?"Installed":"Registered"):entry.status==="review"?"Needs review":"Potential leftover"}
  </span>;
}

function Source({value}:{value:GameType}){
  return <span className={"gm-source "+(value==="non_steam"?"non":value==="unknown"?"unknown":"")}>
    {value==="steam"?"Steam":value==="non_steam"?"Non-Steam":"Unknown"}
  </span>;
}

function RowControl({entry,selected,onOpen,onPreview,onCancelShortcut,onSelectionShortcut,onReviewShortcut,children}:{
  entry:Entry;selected?:ReadonlySet<string>;onOpen:(entry:Entry)=>void;
  onPreview?:(entry:Entry)=>void;onCancelShortcut?:(event:GamepadEvent)=>void;
  onSelectionShortcut?:(event:GamepadEvent,entry:Entry)=>void;onReviewShortcut?:(event:GamepadEvent)=>void;children:ReactNode;
}){
  if(!onSelectionShortcut)return <ButtonItem layout="below" onClick={()=>onOpen(entry)}>{children}</ButtonItem>;
  const disabled=!!selected&&!eligible(entry,true);
  return <DialogButton disabled={disabled} onClick={()=>onOpen(entry)}
    onGamepadFocus={()=>onPreview?.(entry)} onCancelButton={onCancelShortcut}
    onOptionsButton={e=>onSelectionShortcut(e,entry)}
    onOptionsActionDescription={selected?"Exit selection":"Select games"}
    onMenuButton={selected?onReviewShortcut:undefined}
    onMenuActionDescription={selected?"Review cleanup":undefined}>
    {children}
  </DialogButton>;
}

const GameTable=memo(function GameTable({items,onOpen,artEnabled,artRevision,selected,onHold,onSelectionShortcut,onReviewShortcut,onPreview,previewKey,onCancelShortcut,storageLabels}:{items:Entry[];onOpen:(entry:Entry)=>void;artEnabled:boolean;artRevision:number;selected?:ReadonlySet<string>;onHold?:(entry:Entry)=>void;onSelectionShortcut?:(event:GamepadEvent,entry:Entry)=>void;onReviewShortcut?:(event:GamepadEvent)=>void;onPreview?:(entry:Entry)=>void;previewKey?:string;onCancelShortcut?:(event:GamepadEvent)=>void;storageLabels?:ReadonlyMap<string,string>}){
  const hold=useGameHold(onHold?key=>{const item=items.find(e=>gameKey(e)===key);if(item)onHold(item);}:undefined);
  if(!items.length)return <div className="gm-empty">No games match these filters. Run a scan or change the filters.</div>;
  return <div className={"gm-card gm-game-table"+(onPreview?" gm-focus-table":"")}>
    <div className="gm-table-head">
      <span>Game / storage</span><span>AppID</span><span className="gm-col-status">Status</span>
      <span style={{textAlign:"right"}}>Size</span><span/>
    </div>
    {items.map(entry=><div className={"gm-game-row-wrap"+(selected?.has(gameKey(entry))?" gm-batch-selected":"")+(previewKey===gameKey(entry)?" gm-preview-selected":"")} data-game-key={gameKey(entry)} key={gameKey(entry)}
      onPointerDownCapture={e=>hold.down(e,gameKey(entry))} onPointerMoveCapture={hold.move}
      onPointerUpCapture={hold.end} onPointerCancelCapture={hold.end} onLostPointerCapture={hold.end}
      onFocusCapture={()=>onPreview?.(entry)} onClickCapture={e=>hold.click(e,gameKey(entry))} onContextMenuCapture={hold.contextMenu}>
      <RowControl entry={entry} selected={selected} onOpen={onOpen} onPreview={onPreview} onCancelShortcut={onCancelShortcut} onSelectionShortcut={onSelectionShortcut} onReviewShortcut={onReviewShortcut}>

        <div className="gm-game-row-content">
          <div className="gm-game-cell">
            {selected?<span className="gm-batch-mark" aria-hidden="true">{!eligible(entry,true)?"—":selected.has(gameKey(entry))?"☑":"☐"}</span>:null}
            <GameArtwork game={entry} enabled={artEnabled} revision={artRevision}/>
            <div style={{minWidth:0}}>
              <div className="gm-game-name">{entry.name}</div>
              <div className="gm-game-sub">
                <Source value={entry.game_type}/>
                {onPreview?<><span>{storageLabels?.get(entry.library)||entry.library.split("/").pop()||"Storage"}</span><Badge entry={entry}/></>:<span>{entry.prefix_bytes>0?"Proton data":entry.shader_bytes>0?"Shader cache":"Game data"}</span>}
              </div>
            </div>
          </div>
          <span className="gm-table-id">{entry.id}</span>
          <span className="gm-col-status"><Badge entry={entry}/></span>
          <span className="gm-table-size">{bytes(entry.bytes)}</span>
          {selected?<span className="gm-sr-only">{selected.has(gameKey(entry))?"Selected":"Not selected"}</span>:<FaChevronRight className="gm-game-chevron"/>}
        </div>
      </RowControl>
    </div>)}
  </div>;
});

function Metric({title,value,note,accent=false}:{
  title:string;value:string;note:string;accent?:boolean;
}){
  return <div className={"gm-metric"+(accent?" gm-metric-highlight":"")}>
    <div><div className="gm-metric-head">{title}</div><small>{note}</small></div>
    <strong>{value}</strong>
  </div>;
}

function DataLegend({tracked}:{tracked:TrackedBytes}){
  return <div className="gm-data-legend">
    <span><i className="gm-data-swatch compat"/>Compatdata</span><strong>{bytes(tracked.compat)}</strong>
    <span><i className="gm-data-swatch shader"/>Shaders</span><strong>{bytes(tracked.shader)}</strong>
  </div>;
}
function DriveMeter({disk,tracked}:{disk:Disk;tracked:TrackedBytes}){
  const pct=diskUsage(disk),share=trackedShare(tracked);
  const arc=(r:number,width:number,length:number,offset:number,color:string)=><circle cx="32" cy="32" r={r} fill="none" stroke={color} strokeWidth={width} pathLength="100" strokeDasharray={length+" "+(100-length)} strokeDashoffset={-offset} transform="rotate(-90 32 32)"/>;
  const description=(pct===null?"Disk usage unavailable":Math.round(pct)+" percent disk used")+
    ". Inner ring: "+bytes(tracked.compat)+" compatdata; "+bytes(tracked.shader)+" shader cache.";
  return <div className="gm-drive-meter" title={disk.library}>
    <div className="gm-drive-head">
      <svg viewBox="0 0 64 64" role="img" aria-label={description}>
        <circle cx="32" cy="32" r="29" fill="none" stroke="var(--gm-disk-free)" strokeWidth="4"/>
        {pct!==null&&pct>0?arc(29,4,pct,0,"var(--gm-disk-used)"):null}
        <circle cx="32" cy="32" r="21" fill="none" stroke="var(--gm-disk-free)" strokeWidth="6"/>
        {share!==null&&share>0?arc(21,6,share,0,"var(--gm-compat)"):null}
        {share!==null&&share<100?arc(21,6,100-share,share,"var(--gm-shader)"):null}
        <text x="32" y="34" textAnchor="middle" fill="var(--gm-text)" fontSize="13" fontWeight="700">{pct===null?"—":Math.round(pct)+"%"}</text>
        <text x="32" y="42" textAnchor="middle" fill="var(--gm-muted)" fontSize="7.5">used</text>
      </svg>
      <div className="gm-drive-copy"><span>{driveLabel(disk)}</span><strong>{pct===null?"—":bytes(disk.free)+" free"}</strong><small>{pct===null?"Capacity unavailable":"of "+bytes(disk.total)}</small></div>
    </div>
    <DataLegend tracked={tracked}/>
  </div>;
}
function StorageStrip({disks,entries,potential,scanned}:{disks:Disk[];entries:Entry[];potential:number|undefined;scanned:boolean}){
  const {drives,unmapped}=useMemo(()=>driveBreakdowns(disks,entries),[disks,entries]);
  const aggregate=useMemo(()=>sumTracked(entries),[entries]);
  const share=trackedShare(aggregate);
  const [offset,setOffset]=useState(0);
  const start=Math.min(offset,Math.max(0,drives.length-2));
  return <section className="gm-storage-strip" aria-label="Storage summary">
    <div className={"gm-drive-group"+(drives.length===1?" single":"")}>
      {drives.slice(start,start+2).map(d=><DriveMeter key={d.disk.device_id||d.disk.library} disk={d.disk} tracked={d.tracked}/>)}
      {!drives.length?<div className="gm-note gm-drive-meter">Storage not available. Run a scan.</div>:null}
      {drives.length>2?<Focusable className="gm-drive-pages" flow-children="row">
        <DialogButton aria-label="Previous drives" disabled={start===0} onClick={()=>setOffset(Math.max(0,start-2))}>‹</DialogButton>
        <span>{start+1}–{Math.min(start+2,drives.length)} of {drives.length}</span>
        <DialogButton aria-label="Next drives" disabled={start+2>=drives.length} onClick={()=>setOffset(Math.min(drives.length-2,start+2))}>›</DialogButton>
      </Focusable>:null}
    </div>
    <div className="gm-strip-metric gm-tracked-total"><small>Total compatdata + shaders</small><strong>{scanned?bytes(aggregate.compat+aggregate.shader):"—"}</strong>
      <div className="gm-focus-breakdown-bar" aria-hidden="true"><span style={{width:(share??0)+"%"}}/><span style={{width:(share===null?0:100-share)+"%"}}/></div>
      {scanned?<DataLegend tracked={aggregate}/>:null}
    </div>
    <div className="gm-strip-metric gm-potential"><small>Potential cleanup</small><strong>{potential===undefined?"—":bytes(potential)}</strong><small>Review before deleting</small>
      <div className="gm-disk-legend"><span><i className="gm-data-swatch disk"/>Outer: disk used / free</span><span><i className="gm-data-swatch compat"/><i className="gm-data-swatch shader"/>Inner: compatdata / shaders</span></div>
      {unmapped.compat+unmapped.shader>0?<small title="Some scanned entries could not be matched to a disk">Unmapped: {bytes(unmapped.compat+unmapped.shader)}</small>:null}
    </div>
  </section>;
}
function FocusDetails({item,artEnabled,artRevision,loading,onCleanup,onBackup,onDetails,storageLabel}:{
  item:Entry;artEnabled:boolean;artRevision:number;loading:boolean;onCleanup:()=>void;onBackup:()=>void;onDetails:()=>void;storageLabel:string;
}){
 const total=item.prefix_bytes+item.shader_bytes;
 const prefix=total?item.prefix_bytes/total*100:0;
 return <Focusable className="gm-focus-detail" flow-children="column" data-gs-focus-detail="true" aria-label="Selected game details">
    <GameArtwork key={gameKey(item)} game={item} kind="hero" enabled={artEnabled} revision={artRevision}/>
    <h2>{item.name}</h2><div className="gm-focus-meta"><Source value={item.game_type}/><span>· {storageLabel}</span><Badge entry={item}/></div>
    <div className="gm-focus-total"><span>Local game data</span><strong>{bytes(total)}</strong></div>
    <div className="gm-focus-breakdown-bar" aria-hidden="true"><span style={{width:prefix+"%"}}/><span style={{width:(total?100-prefix:0)+"%"}}/></div>
    <div className="gm-focus-breakdown-row"><span><i/>Compatdata / Proton prefix</span><strong>{bytes(item.prefix_bytes)}</strong></div>
    <div className="gm-focus-breakdown-row shader"><span><i/>Shader cache</span><strong>{bytes(item.shader_bytes)}</strong></div>
    <Focusable className="gm-focus-actions" flow-children="row">
      <Action kind="primary" disabled={loading} onClick={onCleanup}><FaBroom/> Cleanup options</Action>
      <Action disabled={loading||!item.prefix_path} onClick={onBackup}><FaSave/> Back up saves</Action>
    </Focusable>
    <Action disabled={loading} onClick={onDetails}><FaInfoCircle/> More details <FaChevronRight/></Action>
    {item.status==="installed"&&item.game_type==="steam"&&item.prefix_path?<p className="gm-note">Uninstall & Cleanup is available in cleanup options.</p>:null}
 </Focusable>;
}
function ConfirmCheck({value,onChange,children}:{value:boolean;onChange:(v:boolean)=>void;children:ReactNode}){
  return <div className="gm-check gm-choice">
    <ButtonItem layout="below" onClick={()=>onChange(!value)}>
      <span className="gm-choice-mark" aria-hidden="true">{value?"☑":"☐"}</span>
      <span>{children}</span><span className="gm-sr-only">{value?"Checked":"Not checked"}</span>
    </ButtonItem>
  </div>;
}

function Modal({children,onCancel,title,closeLabel="Cancel / Back",closeDisabled=false}:{children:ReactNode;onCancel:()=>void;title:string;closeLabel?:string;closeDisabled?:boolean}){
  return <div className="gm-modal-backdrop">
    <Focusable className="gs-modal gm-modal" flow-children="column" role="dialog" aria-modal="true" aria-label={title}>
      <h2>{title}</h2>{children}
      <div className="gm-modal-actions">
        <Action onClick={onCancel} disabled={closeDisabled}>{closeLabel}</Action>
      </div>
    </Focusable>
  </div>;
}

function ErrorBanner({message,onDismiss}:{message:string;onDismiss:()=>void}){
  return message?<div className="gm-banner error" role="alert">
    <FaExclamationTriangle style={{marginRight:9}}/>{message}
    <button onClick={onDismiss} aria-label="Dismiss error" style={{float:"right",color:"inherit",background:"none",border:0}}>×</button>
  </div>:null;
}

export function ModernGameSweep(){
  const rootRef=useRef<HTMLDivElement>(null);
  const mainRef=useRef<HTMLElement>(null);
  const listRef=useRef<HTMLDivElement>(null);
  const [view,setView]=useState<View>("overview");
  const [scan,setScan]=useState<ScanData|null>(null);
  const [busy,setBusy]=useState(false);
  const [scanning,setScanning]=useState(false);
  const scanningRef=useRef(false);
  const busyRef=useRef(false);
  const [error,setError]=useState("");
  const [notice,setNotice]=useState("");
  const [entry,setEntry]=useState<Entry|null>(null);
  const [previewKey,setPreviewKey]=useState("");
  const [pathsOpen,setPathsOpen]=useState(false);
  const [dialog,setDialog]=useState<Dialog>(null);
  const [ack,setAck]=useState(false);
  const [installedAck,setInstalledAck]=useState(false);
  const [choice,setChoice]=useState<CleanupKind>("all");
  const [search,setSearch]=useState("");
  const [status,setStatus]=useState<Status|"all">("all");
  const [source,setSource]=useState<GameType|"all">("all");
  const [sort,setSort]=useState("size");
  const [disk,setDisk]=useState("all");
  const [snapshots,setSnapshots]=useState<SaveSnapshot[]>([]);
  const [location,setLocation]=useState<BackupLocation|null>(null);
  const [update,setUpdate]=useState<UpdateInfo|null>(null);
  const [updateLoading,setUpdateLoading]=useState(false);
  const [returnDialog,setReturnDialog]=useState<Dialog>(null);
  const [visibleLimit,setVisibleLimit]=useState(60);
  const [selectMode,setSelectMode]=useState(false);
  const [selected,setSelected]=useState<Set<string>>(new Set());
  const [batchKind,setBatchKind]=useState<CleanupKind>("all");
  const [batchBackup,setBatchBackup]=useState(true);
  const [batchResults,setBatchResults]=useState<BatchResult[]>([]);
  const [batchCurrent,setBatchCurrent]=useState("");
  const [batchStopping,setBatchStopping]=useState(false);
  const batchStop=useRef(false);
  const batchRunning=useRef(false);
  const batchMounted=useRef(true);
  useEffect(()=>{batchMounted.current=true;return ()=>{batchMounted.current=false;batchStop.current=true;};},[]);
  const [artSettings,setArtSettings]=useState<ArtworkSettings|null>(null);
  const [artRevision,setArtRevision]=useState(0);
  const [artKey,setArtKey]=useState("");
  const [artBusy,setArtBusy]=useState(false);
  const artBusyRef=useRef(false);
  const artEnabled=artSettings?.ok===true&&artSettings.enabled===true;

  const onDirection=useGameSweepGamepadFocus(rootRef,dialog!==null);
  const lastGameKey=useRef("");
  const hadOverlay=useRef(false);

  useEffect(()=>{
    const t=window.setTimeout(()=>{
      const root=rootRef.current;
      if(root&&!root.contains(root.ownerDocument.activeElement)&&!root.querySelector(".gpfocus"))
        focusGameSweepFirstButton(root,".gs-nav .DialogButton");
    },250);
    return ()=>window.clearTimeout(t);
  },[]);

  useEffect(()=>{
    const root=rootRef.current;if(!root)return;
    const open=!!dialog||!!entry;
    if(!open&&!hadOverlay.current)return;
    hadOverlay.current=open;
    let timer=0;
    const attempt=(remaining:number)=>{
      if(!root.isConnected)return;
      let moved=false;
      if(dialog)moved=focusGameSweepFirstButton(root,".gs-modal .DialogButton");
      else if(entry)moved=focusGameSweepFirstButton(root,'[data-gs-drawer-action="close"] .DialogButton',remaining>0);
      else{
        const row=Array.from(root.querySelectorAll<HTMLElement>("[data-game-key]"))
          .find(el=>el.dataset.gameKey===lastGameKey.current);
        moved=row?focusGameSweepFirstButton(row,".DialogButton"):
          focusGameSweepFirstButton(root,".gs-nav .gs-active .DialogButton");
      }
      if(!moved&&remaining>0)timer=window.setTimeout(()=>attempt(remaining-1),100);
    };
    timer=window.setTimeout(()=>attempt(3),90);
    return ()=>window.clearTimeout(timer);
  },[dialog?.kind,entry?.id,entry?.library]);

  const openEntry=useCallback((item:Entry)=>{
    lastGameKey.current=item.library+"|"+item.id;
    setPathsOpen(false);setEntry(item);
  },[]);

  const refresh=useCallback(async()=>{
    if(scanningRef.current)return;
    scanningRef.current=true;setScanning(true);setError("");
    try{
      const result=await scanStorage();
      setScan(result);
      if(result.missing_libraries?.length){
        setNotice("Some Steam libraries are unavailable. Destructive actions will be blocked.");
      }
    }catch(e){setError("Storage scan failed: "+String(e));}
    finally{scanningRef.current=false;setScanning(false);}
  },[]);

  const loadBackups=useCallback(async()=>{
    try{
      const r=await listSaveBackups("");
      if(!r.ok)throw new Error(r.error||"Cannot list save snapshots");
      setSnapshots(r.backups);
    }catch(e){setError("Backups: "+String(e));}
  },[]);

  const loadLocation=useCallback(async()=>{
    try{
      const r=await getBackupLocation();
      if(!r.ok)throw new Error(r.error||"Backup location unavailable");
      setLocation(r);
    }catch(e){setError(String(e));}
  },[]);

  useEffect(()=>{void refresh();void loadBackups();void loadLocation();},[refresh,loadBackups,loadLocation]);
  useEffect(()=>{let mounted=true;void pendingSteamUninstall().then(plan=>{if(mounted&&plan.ok&&plan.pending&&plan.token)setDialog({kind:"uninstallWait",plan});}).catch(()=>{});return()=>{mounted=false;};},[]);
  useEffect(()=>{let live=true;void getArtworkSettings().then(r=>{if(live)setArtSettings(r);}).catch(()=>{});return ()=>{live=false;};},[]);

  async function changeArtwork(task:()=>Promise<ArtworkSettings>){
    if(artBusyRef.current)return;
    artBusyRef.current=true;setArtBusy(true);setError("");
    try{
      const r=await task();
      if(!r.ok)throw new Error(r.error||"Artwork settings failed");
      resetArtworkMemory();setArtSettings(r);setArtRevision(v=>v+1);setArtKey("");
    }catch(e){setError(String(e));}
    finally{artBusyRef.current=false;setArtBusy(false);}
  }

  function navigate(page:View){
    if(busyRef.current)return;
    if(page!=="games"){setSelectMode(false);setSelected(new Set());}
    setView(page);setEntry(null);setNotice("");setError("");setVisibleLimit(60);
    mainRef.current?.querySelector(".gm-page-content")?.scrollTo({top:0,behavior:"auto"});
    listRef.current?.scrollTo({top:0,behavior:"auto"});
    if(page==="backups"){void loadBackups();void loadLocation();}
  }

  function back(){
    if(batchRunning.current){batchStop.current=true;setBatchStopping(true);return;}
    if(busyRef.current)return;
    if(dialog){
      if(dialog.kind==="uninstallWait" && dialog.plan.token){
        const token=dialog.plan.token; void handleRun(async()=>{ await cancelSteamUninstall(token); setDialog(null); await refresh(); }); return;
      }
      if(dialog.kind==="batchReview"){
        if(dialog.preview.token)void cancelBatch(dialog.preview.token).catch(()=>{});
        setDialog({kind:"batchOptions"});setError("");return;
      }
      setDialog(dialog.kind==="storagePicker"&&returnDialog?returnDialog:null);
      setReturnDialog(null);setError("");return;
    }
    if(entry){setEntry(null);return;}
    if(selectMode){setSelectMode(false);setSelected(new Set());return;}
    requestExit();
  }

  function requestExit(){
    if(busyRef.current||batchRunning.current||scanningRef.current||artBusyRef.current||updateLoading||dialog||entry)return;
    try{leave();}catch(e){setError("Could not return to Steam Home: "+String(e));}
  }
  function cancelShortcut(event:GamepadEvent){
    if(event.defaultPrevented||event.detail?.is_repeat)return;
    consumeShortcut(event);back();
  }

  const all=scan?.entries||[];
  const artworkEntries=useMemo(()=>new Map((scan?.entries||[]).map(e=>[e.library+"|"+e.id,e])),[scan]);
  const visible=useMemo(()=>{
    const query=search.toLowerCase();
    return (scan?.entries||[]).filter(item=>
      (disk==="all"||disk===item.library)&&
      (status==="all"||item.status===status)&&
      (source==="all"||item.game_type===source)&&
      (!query||item.name.toLowerCase().includes(query)||item.id.includes(search))
    ).sort((a,b)=>sort==="name"?a.name.localeCompare(b.name):sort==="status"?a.status.localeCompare(b.status):b.bytes-a.bytes);
  },[scan,disk,status,source,search,sort]);
  useEffect(()=>{listRef.current?.scrollTo({top:0,behavior:"auto"});},[disk,status,source,search,sort]);
  const visibleGames=useMemo(()=>visible.slice(0,visibleLimit),[visible,visibleLimit]);
  const preview=selectedPreview(visibleGames,previewKey);
  const activePreviewKey=preview?gameKey(preview):"";
  function focusPreview(item:Entry){if(!selectMode&&!dialog&&!entry&&!busyRef.current){const key=gameKey(item);lastGameKey.current=key;setPreviewKey(key);}}
  function openPreview(item:Entry){
    if(selectMode||dialog||entry||busyRef.current||scanningRef.current)return;
    const key=gameKey(item);focusPreview(item);
    // Focus only after the selected row and matching detail have rendered.
    window.requestAnimationFrame(()=>{
      const root=rootRef.current;
      const row=root?.querySelector<HTMLElement>(".gm-preview-selected");
      if(root?.isConnected&&row?.dataset.gameKey===key&&!root.querySelector(".gs-modal,.gm-drawer"))
        focusGameSweepFirstButton(root,".gm-focus-detail .DialogButton");
    });
  }
  const selectedGames=useMemo(()=>(scan?.entries||[]).filter(e=>selected.has(gameKey(e))&&eligible(e,true)),[scan,selected]);
  const batchTotal=selectedGames.reduce((sum,e)=>sum+selectedBytes(e,"all"),0);
  const optionTotal=selectedGames.reduce((sum,e)=>sum+selectedBytes(e,batchKind),0);
  function toggleGame(e:Entry){
    if(!eligible(e,true)||busyRef.current||scanningRef.current)return;
    lastGameKey.current=gameKey(e);
    setSelected(old=>toggleSelection(old,gameKey(e),MAX_BATCH));
  }
  function enterSelection(item?:Entry){
    if(busyRef.current||scanningRef.current||dialog||entry||view!=="games")return;
    setBatchKind("all");setBatchBackup(true);
    setSelectMode(true);
    if(item&&eligible(item,true)){
      lastGameKey.current=gameKey(item);setSelected(new Set([gameKey(item)]));
    }else setSelected(new Set());
  }
  function exitSelection(){
    setSelectMode(false);setSelected(new Set());
  }
  function holdGame(item:Entry){
    if(!selectMode)enterSelection(item);
    // Holding an already selectable row never triggers a second toggle.
  }
  function reviewBatch(){
    if(!selectMode||!selectedGames.length||scan?.missing_libraries?.length||busyRef.current||scanningRef.current)return;
    setDialog({kind:"batchOptions"});
  }
  function prepareBatchReview(){
    if(!selectedGames.length||scan?.missing_libraries?.length)return;
    void handleRun(async()=>{
      const allowRegistered=selectedGames.some(e=>e.status==="installed");
      const p=await prepareBatch(selectedGames.map(e=>({library:e.library,appid:e.id})),batchKind,allowRegistered,batchBackup&&batchKind!=="shader");
      if(!p.ok||!p.token)throw new Error(p.error||"Batch review failed");
      setAck(false);setInstalledAck(false);setDialog({kind:"batchReview",preview:p});
    });
  }
  async function runBatch(p:BatchPreview){
    if(!p.token||busyRef.current||scanningRef.current||!ack||(p.installed&&!installedAck))return;
    const ready=(p.rows||[]).filter(r=>r.ready);
    if(!ready.length)return;
    const token=p.token;
    const results:BatchResult[]=(p.rows||[]).filter(r=>!r.ready).map(r=>({...r,bytes:0,state:"skipped"}));
    const confirmation=p.installed?"PERMANENT_BATCH_DELETE_INSTALLED":"PERMANENT_BATCH_DELETE";
    batchRunning.current=true;batchStop.current=false;busyRef.current=true;setBusy(true);
    setBatchStopping(false);setBatchResults([...results]);setDialog({kind:"batchProgress",preview:p});setError("");
    try{
      for(let i=0;i<ready.length;i++){
        const row=ready[i];
        if(batchStop.current||!batchMounted.current){
          results.push({...row,bytes:0,state:"stopped",reason:"Not started"});
          continue;
        }
        setBatchCurrent(row.name);
        try{
          const reply=await batchStep(token,i,confirmation);
          if(!reply.ok||!reply.row)throw new Error(reply.error||"Batch step failed");
          results.push(reply.row);
        }catch(e){
          results.push({...row,bytes:0,state:"failed",reason:"Outcome uncertain: "+String(e)+"; rescan before retrying."});
          batchStop.current=true;
        }
        if(batchMounted.current)setBatchResults([...results]);
      }
    }finally{
      await cancelBatch(token).catch(()=>{});
      batchRunning.current=false;busyRef.current=false;
      if(batchMounted.current){
        setBusy(false);setBatchCurrent("");setBatchResults([...results]);setDialog({kind:"batchReport",preview:p});
        setSelected(new Set());setSelectMode(false);
        void refresh();void loadBackups();
      }
    }
  }
  // The backend already orders rows by descending byte count.
  const topGames=useMemo(()=>(scan?.entries||[]).slice(0,5),[scan]);
  const disks=scan?.disks||[];
  const storageLabels=useMemo(()=>new Map((scan?.disks||[]).map(d=>[d.library,driveLabel(d).replace("Internal SSD","SSD").replace("Internal storage","Internal")])),[scan]);
  const totals=useMemo(()=>sumTracked(scan?.entries||[]),[scan]);
  const {compat:prefixTotal,shader:shaderTotal}=totals;
  const reviewCount=scan?.summary.review??0;
  const loading=scanning||busy;

  async function handleRun(task:()=>Promise<void>){
    if(busyRef.current||scanningRef.current)return;
    busyRef.current=true;setBusy(true);setError("");
    try{await task();}
    catch(e){setError(String(e));}
    finally{busyRef.current=false;setBusy(false);}
  }

  function beginCleanup(item:Entry){
    setEntry(null);setChoice(item.prefix_path&&item.shader_path?"all":item.prefix_path?"prefix":"shader");
    setAck(false);setInstalledAck(false);
    setDialog({kind:"cleanupChoice",entry:item});
  }

  // The Steam URL is dispatched only after the backend has verified the backup.
  // Never treat successful URL dispatch as completed uninstallation.
  function startUninstall(item:Entry){
    void handleRun(async()=>{
      if(!getSteamURL())throw new Error("Steam uninstall unavailable on this client");
      const plan=await prepareSteamUninstall(item.library,item.id,"UNINSTALL_AND_CLEANUP");
      if(!plan.ok||!plan.token||plan.appid!==item.id)throw new Error(plan.error||"Uninstall preparation failed");
      setDialog({kind:"uninstallWait",plan});
      try{
        openSteamUninstall(plan.appid);
      }catch(e){
        await cancelSteamUninstall(plan.token);setDialog(null);
        throw new Error("Could not open Steam uninstall: "+String(e));
      }
    });
  }

  function finishUninstall(plan:UninstallPlan){
    if(!plan.token)return;
    void handleRun(async()=>{
      const result=await finishSteamUninstall(plan.token!);
      if(!result.ok){setDialog(null);await refresh();throw new Error(result.error||"Cleanup blocked");}
      if(!result.done){setError(result.message||"Steam uninstall has not completed");return;}
      setDialog(null);setEntry(null);
      setNotice("Steam uninstall verified for "+(result.name||plan.name)+". Remaining game data removed: "+bytes(result.bytes||0)+" (estimate). Save backup retained.");
      await refresh();await loadBackups();
    });
  }

  function prepareDelete(item:Entry,kind:CleanupKind){
    void handleRun(async()=>{
      const p=await prepareCleanup(item.library,item.id,kind,item.status==="installed");
      if(!p.ok||!p.token)throw new Error(p.error||"Cleanup preview failed");
      setAck(false);setInstalledAck(false);
      setDialog({kind:"cleanupConfirm",entry:item,preview:p});
    });
  }

  function confirmDelete(p:CleanupPreview){
    if(!p.token)return;
    void handleRun(async()=>{
      const key=p.status==="installed"?"PERMANENT_DELETE_INSTALLED":"PERMANENT_DELETE";
      const result=await deleteStorage(p.token!,key);
      if(!result.ok||!result.success)throw new Error(result.error||"Cleanup failed");
      setNotice("Removed "+(p.kind==="all"?"prefix and shader cache":p.kind==="prefix"?"compatdata":"shader cache")+" for "+(p.name||p.appid)+".");
      setDialog(null);setEntry(null);await refresh();
    });
  }

  function beginSave(item:Entry){
    setEntry(null);
    void handleRun(async()=>{
      const p=await previewSaveBackup(item.library,item.id);
      if(!p.ok)throw new Error(p.error||"Save detection failed");
      if(!p.supported||!p.count){
        setDialog({kind:"notFound",entry:item,message:p.message||"No save files identified. This does not mean the game has no saves."});
      }else{
        setAck(false);setDialog({kind:"backupPreview",entry:item,preview:p});
      }
    });
  }

  function doBackup(item:Entry){
    void handleRun(async()=>{
      const r=await createSaveBackup(item.library,item.id);
      if(!r.ok)throw new Error(r.error||"Save backup failed");
      setNotice("Saved "+(r.count||0)+" save file(s) to "+(r.backup_folder||location?.folder||"the backup folder")+".");
      setDialog(null);await loadBackups();
    });
  }

  function beginRestore(id:string){
    void handleRun(async()=>{
      const r=await prepareSaveRestore(id);
      if(!r.ok||!r.token)throw new Error(r.error||"Restore unavailable");
      setAck(false);
      setDialog({kind:"restoreConfirm",preview:r});
    });
  }

  function doRestore(p:RestorePreview){
    if(!p.token)return;
    void handleRun(async()=>{
      const r=await restoreSaveBackup(p.token!,"RESTORE_OVERWRITE");
      if(!r.ok)throw new Error(r.error||"Restore failed");
      setNotice("Restored "+(r.count||0)+" save files for "+(r.name||p.name)+".");
      setDialog(null);await refresh();
    });
  }

  function openLocationPicker(path:string=""){
    if(!path && dialog?.kind==="backupPreview")setReturnDialog(dialog);
    void handleRun(async()=>{
      const r=await browseBackupFolders(path);
      if(!r.ok)throw new Error(r.error||"Cannot browse folders");
      setDialog({kind:"storagePicker",browser:r});
    });
  }

  function chooseStorage(path:string){
    void handleRun(async()=>{
      const r=await chooseBackupLocation(path);
      if(!r.ok)throw new Error(r.error||"Cannot use selected folder");
      setLocation(r);setDialog(returnDialog);setReturnDialog(null);
      setNotice("Future backups will be saved in "+r.folder+".");
      await loadBackups();
    });
  }

  function defaultStorage(){
    void handleRun(async()=>{
      const r=await resetBackupLocation();
      if(!r.ok)throw new Error(r.error||"Reset failed");
      setLocation(r);setNotice("Backup location reset.");await loadBackups();
    });
  }

  function openSavePicker(item:Entry,rel:string=""){
    void handleRun(async()=>{
      const r=await browseSaveFolders(item.library,item.id,rel);
      if(!r.ok)throw new Error(r.error||"Cannot browse this game prefix");
      setDialog({kind:"savePicker",entry:item,browser:r});
    });
  }

  function chooseSaveDirectory(item:Entry,rel:string){
    void handleRun(async()=>{
      const r=await chooseSaveFolder(item.library,item.id,rel);
      if(!r.ok)throw new Error(r.error||"Invalid save folder");
      const p=await previewSaveBackup(item.library,item.id);
      if(!p.ok||!p.count){setDialog({kind:"notFound",entry:item,message:p.message||"No files found"});return;}
      setDialog({kind:"backupPreview",entry:item,preview:p});
    });
  }

  function resetSaveDirectory(item:Entry){
    void handleRun(async()=>{
      const r=await resetSaveFolder(item.library,item.id);
      if(!r.ok)throw new Error(r.error||"Reset failed");
      const p=await previewSaveBackup(item.library,item.id);
      if(!p.ok||!p.count)setDialog({kind:"notFound",entry:item,message:p.message||"No save files found"});
      else setDialog({kind:"backupPreview",entry:item,preview:p});
    });
  }

  function lookupName(item:Entry){
    void handleRun(async()=>{
      const r=await resolveName(item.id);
      if(!r.found)throw new Error(r.error||"No Steam Store name matches this AppID.");
      setNotice("Resolved "+item.id+": "+r.name);
      setEntry(null);await refresh();
    });
  }

  function checkForUpdates(){
    if(updateLoading)return;
    setUpdateLoading(true);setError("");
    void checkUpdate().then(setUpdate).catch(e=>setError(String(e))).finally(()=>setUpdateLoading(false));
  }

  function installUpdate(){
    if(!update)return;
    void handleRun(async()=>{await requestDeckyUpdate(update);});
  }

  function shortcutAllowed(event:GamepadEvent){
    return view==="games"&&!dialog&&!entry&&!loading&&!busyRef.current&&!scanningRef.current&&!event.detail?.is_repeat;
  }
  function consumeShortcut(event:GamepadEvent){
    event.preventDefault();event.stopPropagation();event.stopImmediatePropagation();
  }
  function selectionShortcut(event:GamepadEvent,item?:Entry){
    if(!shortcutAllowed(event)||event.defaultPrevented)return;
    // Native leaf callback supplies the exact row, even when Steam's custom
    // event target is a focus-tree node rather than a DOM element.
    if(!item){
      const root=rootRef.current;
      const target=event.target;
      if(!root||!(target instanceof Element)||!root.contains(target)||
        target.closest("input,textarea,[contenteditable=true],.gm-native-control"))return;
      const row=target.closest<HTMLElement>("[data-game-key]")||
        root.ownerDocument.activeElement?.closest<HTMLElement>("[data-game-key]")||
        root.querySelector(".gm-game-row-wrap .gpfocus")?.closest<HTMLElement>("[data-game-key]");
      const key=row?.dataset.gameKey;
      item=key?artworkEntries.get(key):undefined;
    }
    consumeShortcut(event);
    if(selectMode){exitSelection();return;}
    enterSelection(item);
  }
  function reviewShortcut(event:GamepadEvent){
    if(!selectMode||!shortcutAllowed(event)||event.defaultPrevented)return;
    consumeShortcut(event);reviewBatch();
  }
  // Steam delivers onButtonDown separately on some clients. Handle only
  // the menu button here; Y is owned by each native DialogButton.
  function batchShortcut(event:GamepadEvent){
    if(event.detail?.button!==GamepadButton.START)return;
    const target=event.target;
    if(!(target instanceof Element)||!rootRef.current?.contains(target)||target.closest(".gm-native-control"))return;
    reviewShortcut(event);
  }

  return <Focusable onCancelButton={back} onOptionsButton={e=>selectionShortcut(e)} onOptionsActionDescription={view==="games"&&!dialog&&!entry?(selectMode?"Exit selection":"Select games"):undefined} onButtonDown={batchShortcut} onGamepadDirection={onDirection} flow-children="row" style={{width:"100%",height:"100%",minHeight:0}}>
    <div ref={rootRef} className="gm-shell">
      <style>{modernStyle}</style>
      <aside className="gm-rail" inert={!!entry||!!dialog} aria-hidden={entry||dialog?true:undefined}>
        <div className="gm-brand" aria-label={APP_NAME}><span className="gm-logo"><UninstallKitIcon/></span><strong>{APP_NAME}</strong></div>
        <Focusable className="gs-nav gm-nav" flow-children="column" role="navigation">
          {SECTIONS.map(section=><div className={"gm-nav-item"+(view===section.id?" active gs-active":"")} key={section.id}>
            <DialogButton onClick={()=>navigate(section.id)}>{section.icon}<span>{section.label}</span></DialogButton>
          </div>)}
          <div className="gm-nav-item gm-exit">
            <DialogButton disabled={loading||artBusy||updateLoading} onClick={requestExit}><FaSignOutAlt/><span>Exit app</span></DialogButton>
          </div>
        </Focusable>
      </aside>
      <main ref={mainRef} className="gs-main gm-main">
        <div className="gm-page" inert={!!entry||!!dialog} aria-hidden={entry||dialog?true:undefined}>
        <Focusable className="gm-inner" flow-children="column">
          <header className="gm-header">
            <div>
              <h1>{view==="overview"?"Overview":view==="games"?"Games":view==="backups"?"Save Backups":"Settings"}</h1>

            </div>
            <div className="gm-header-actions">
              {view==="games"&&!selectMode?<><div className="gm-native-control gm-header-select"><Dropdown selectedOption={disk} rgOptions={[{data:"all",label:"All storage"},...disks.map((d,i)=>({data:d.library,label:driveLabel(d)+" · "+(i+1)}))]} onChange={o=>{setDisk(String(o.data));setVisibleLimit(60);}}/></div><div className="gm-native-control gm-header-select"><Dropdown selectedOption={source} rgOptions={[{data:"all",label:"All sources"},{data:"steam",label:"Steam"},{data:"non_steam",label:"Non-Steam"},{data:"unknown",label:"Unknown source"}]} onChange={o=>setSource(o.data as GameType|"all")}/></div></>:null}
              {!selectMode?<Action kind="primary" onClick={()=>{void refresh();}} disabled={loading}><FaSyncAlt/> {scanning?"Scanning…":"Scan"}</Action>:null}
            </div>
          </header>
          <ErrorBanner message={error} onDismiss={()=>setError("")}/>
          {notice?<div className="gm-banner"><FaInfoCircle style={{marginRight:7}}/>{notice}</div>:null}

          {(view==="overview"||view==="games")&&!selectMode?<StorageStrip disks={disks} entries={all} scanned={scan!==null} potential={scan?.summary.candidate_bytes}/>:null}

          {view==="overview"&&<div className="gm-page-content">
            <div className="gm-overview-metrics">
              <Metric title="Compatdata" value={bytes(prefixTotal)} note="Proton prefix data"/>
              <Metric title="Shader cache" value={bytes(shaderTotal)} note="Rebuildable graphics data"/>
              <Metric title="Save backups" value={String(snapshots.length)} note="Saved snapshots"/>
            </div>
            {reviewCount>0?<div className="gm-review-banner">
              <div><strong>{reviewCount} {reviewCount===1?"game needs":"games need"} review</strong><small>Review uncertain entries before deleting data.</small></div>
              <Action onClick={()=>{setStatus("review");navigate("games");}}>Review games <FaChevronRight/></Action>
            </div>:null}
            <div className="gm-section-head">
              <div><h2>Largest game data</h2><small>Biggest compatdata and shader cache folders</small></div>
              <Action onClick={()=>navigate("games")}>View all games <FaChevronRight/></Action>
            </div>
            <GameTable items={topGames} onOpen={openEntry} artEnabled={artEnabled} artRevision={artRevision}/>
          </div>}

          {view==="games"&&!selectMode?<Focusable className="gm-filters gm-fixed-filters" flow-children="row">
                <div className="gm-native-control gm-search"><TextField aria-label="Search games" placeholder="Search games" value={search} onChange={e=>setSearch(e.currentTarget.value)}/></div>
                <div className="gm-native-control gm-filter-select"><Dropdown selectedOption={status} rgOptions={[{data:"all",label:"All games"},{data:"installed",label:"Installed / registered"},{data:"candidate",label:"Potential leftovers"},{data:"review",label:"Needs review"}]} onChange={o=>setStatus(o.data as Status|"all")}/></div>
                <div className="gm-native-control gm-filter-select"><Dropdown selectedOption={sort} rgOptions={[{data:"size",label:"Size ↓"},{data:"name",label:"Name A–Z"},{data:"status",label:"Status"}]} onChange={o=>setSort(String(o.data))}/></div>
              <div className="gm-scan-state" role="status"><i className={scanning?"pending":scan?"ready":""}/>{scanning?"Scanning…":scan?"Scan complete":"Not scanned"}</div>
              </Focusable>:null}
          {view==="games"&&<div className={"gm-focus-layout"+(selectMode?" selection-mode":"")}>
            <div className="gm-focus-list" data-gs-focus-list="true">
              <div className="gm-focus-list-label"><span>{selectMode?"Select games · A / tap to toggle":visible.length+" of "+all.length+" games"}</span><span>Tracked data</span></div>
              {selectMode?<Focusable className="gm-selection-bar" flow-children="row">
                <div className="gm-selection-count"><strong>{selectedGames.length} selected</strong><small>{bytes(batchTotal)} · total game data</small></div>
                <Action onClick={exitSelection}>Cancel</Action>
                <Action kind="primary" disabled={loading||!selectedGames.length||!!scan?.missing_libraries?.length} onClick={reviewBatch}>Review cleanup</Action>
              </Focusable>:null}
              <div className="gm-list-scroll" ref={listRef}><GameTable items={visibleGames} onOpen={selectMode?toggleGame:openPreview} onPreview={selectMode?undefined:focusPreview} previewKey={selectMode?undefined:activePreviewKey}
                onHold={!selectMode?holdGame:undefined} onSelectionShortcut={selectionShortcut} onReviewShortcut={reviewShortcut} onCancelShortcut={cancelShortcut} storageLabels={storageLabels} selected={selectMode?selected:undefined} artEnabled={artEnabled} artRevision={artRevision}/>
              {visible.length>visibleLimit?<div className="gm-section-head">
                <span className="gm-smallnote">Showing {Math.min(visibleLimit,visible.length)} of {visible.length} entries</span>
                <Action onClick={()=>setVisibleLimit(v=>v+60)}>Show more games</Action>
              </div>:null}</div>
            </div>
            {!selectMode?<>{preview?<FocusDetails item={preview} artEnabled={artEnabled} artRevision={artRevision} loading={loading}
              onCleanup={()=>beginCleanup(preview)} onBackup={()=>beginSave(preview)} onDetails={()=>openEntry(preview)}
              storageLabel={disks.find(d=>d.library===preview.library)?driveLabel(disks.find(d=>d.library===preview.library)!):preview.library.split("/").pop()||"Storage"}/>:<div className="gm-focus-detail gm-empty">Select a game to see its data.</div>}</>:null}
          </div>}

          {view==="backups"&&<div className="gm-page-content">
            <div className="gm-card gm-settings-card">
              <div className="gm-setting-line">
                <div><div className="gm-card-title">Backup destination</div>
                  <div className="gm-note">Choose internal SSD, microSD or a mounted drive</div></div>
                <Action onClick={()=>openLocationPicker()}><FaFolderOpen/> Choose folder</Action>
              </div>
              <div className="gm-setting-path">{location?.folder||"Default: ~/.local/share/GameSweep/save-backups"}</div>
              <div className="gm-setting-line"><span className="gm-smallnote">{location?.free!==undefined?bytes(location.free)+" free":"Select a destination to view free space"}</span>
                <Action onClick={defaultStorage} disabled={loading}>Use default</Action></div>
            </div>
            <div className="gm-section-head">
              <div><h2>Backup history</h2><small>{snapshots.length} saved snapshots; no full-prefix copies</small></div>
              <Action onClick={()=>{void loadBackups();}}>Refresh <FaSyncAlt/></Action>
            </div>
            <div className="gm-card">
              {!snapshots.length?<div className="gm-empty">No save backups yet. Open Games, select a game and choose Backup Saves.</div>:
                snapshots.map(s=><div className="gm-backup-row" key={s.id}>
                  <GameArtwork game={artworkEntries.get(s.library+"|"+s.appid)||{id:s.appid,name:s.name,game_type:"unknown"}} enabled={artEnabled} revision={artRevision}/>
                  <div className="gm-backup-info"><strong>{s.name}</strong><small>AppID {s.appid} · {s.count} save files · {bytes(s.bytes)} · {new Date(s.created_at).toLocaleString()}</small>
                    <small>{s.backup_folder||s.library}</small>
                  </div>
                  <Action onClick={()=>beginRestore(s.id)} disabled={loading}><FaUndo/> Restore</Action>
                </div>)}
            </div>
          </div>}

          {view==="settings"&&<div className="gm-page-content">
            <div className="gm-card gm-settings-card">
              <div className="gm-setting-line">
                <div><div className="gm-card-title">{APP_NAME} v{APP_VERSION}</div><div className="gm-note">Fullscreen interface · GameSweep upgrade</div></div>
                <Action onClick={checkForUpdates} disabled={updateLoading}><FaSyncAlt/> {updateLoading?"Checking…":"Check updates"}</Action>
              </div>
              {update?.error?<div className="gm-banner error">{update.error}</div>:
                update?<div className="gm-banner">{update.available?"Update available: "+update.version:"You are on the latest available release."}</div>:null}
              {update?.available?<Action kind="primary" onClick={installUpdate} disabled={loading}><FaDownload/> Install {update.version}</Action>:null}
            </div>
            <div className="gm-card gm-settings-card">
              <div className="gm-setting-line"><div><div className="gm-card-title">Steam libraries</div><div className="gm-note">Registered Steam directories</div></div><span>{scan?.libraries.length||0} found</span></div>
              {(scan?.libraries||[]).map(p=><div key={p} className="gm-setting-path"><FaHdd/> {p}</div>)}
              {(scan?.missing_libraries||[]).map(p=><div key={p} className="gm-banner error">Library offline: {p}</div>)}
            </div>
            <div className="gm-card gm-settings-card">
              <div className="gm-setting-line"><div><div className="gm-card-title">Backup storage</div><div className="gm-note">Snapshots survive plugin updates</div></div>
                <Action onClick={()=>navigate("backups")}>Manage backups</Action></div>
              <div className="gm-setting-path">{location?.folder||"Default"}</div>
            </div>
            <div className="gm-card gm-settings-card">
              <div className="gm-setting-line">
                <div><div className="gm-card-title">Game artwork</div><div className="gm-note">Local Steam images, Steam CDN, optional SteamGridDB fallback.</div></div>
                <Action disabled={artBusy||!artSettings?.ok} onClick={()=>void changeArtwork(()=>setArtworkEnabled(!artEnabled))}>{artEnabled?"Disable artwork":"Enable artwork"}</Action>
              </div>
              <div className="gm-setting-line"><span>Downloaded image cache · {bytes(artSettings?.cache_bytes||0)} (64 MB limit)</span>
                <Action disabled={artBusy||!artSettings?.ok} onClick={()=>void changeArtwork(clearArtworkCache)}>Clear image cache</Action></div>
              <div className="gm-note">SteamGridDB: {artSettings?.has_key?"API key configured":"No API key configured"}. Optional; non-Steam artwork uses exact game-title matching. Get a key at steamgriddb.com/profile/preferences/api.</div>
              <div className="gm-native-control gm-art-key"><TextField bIsPassword={true} aria-label="SteamGridDB API key" placeholder="Enter SteamGridDB API key" value={artKey} onChange={e=>setArtKey(e.currentTarget.value)}/></div>
              <div className="gm-setting-line">
                <Action disabled={artBusy||!artKey.trim()||!artSettings?.ok} onClick={()=>void changeArtwork(()=>setArtworkKey(artKey.trim()))}>{artBusy?"Working…":"Verify and save key"}</Action>
                <Action disabled={artBusy||!artSettings?.has_key} onClick={()=>void changeArtwork(()=>setArtworkKey(""))}>Remove key</Action>
              </div>
            </div>
            <div className="gm-card gm-settings-card">
              <div className="gm-setting-line">
                <div><div className="gm-card-title">Classic interface</div><div className="gm-note">Return to the classic UI if the new layout causes issues</div></div>
                <Action onClick={()=>Navigation.Navigate("/gamesweep-classic")}>Open classic UI</Action>
              </div>
            </div>
          </div>}

        </Focusable>
        </div>
        {entry&&!dialog?<><div className="gm-scrim" onClick={()=>setEntry(null)}/>
          <Focusable className="gm-drawer" flow-children="column" role="dialog" aria-modal="true" aria-label="Game details">
            <div className="gm-drawer-body">
              <div className="gm-drawer-top"><span>Game details</span>
                <Action drawerAction="close" onClick={()=>setEntry(null)}><FaArrowLeft/> Close</Action></div>
              <GameArtwork game={entry} kind="hero" enabled={artEnabled} revision={artRevision}/>
              <h2>{entry.name}</h2>
              <div className="gm-drawer-meta"><Source value={entry.game_type}/><span aria-hidden="true">·</span><Badge entry={entry}/></div>
              <div className="gm-drawer-section"><h3>Storage breakdown</h3>
                <div className="gm-breakdown">
                  <div><strong>{bytes(entry.prefix_bytes)}</strong><small>Compatdata</small></div>
                  <div><strong>{bytes(entry.shader_bytes)}</strong><small>Shader cache</small></div>
                </div>
              </div>
              <div className="gm-drawer-section">
                <h3>Actions</h3>
                <Focusable className="gm-drawer-buttons" flow-children="column">
                  <Action drawerAction="cleanup" kind="primary" onClick={()=>beginCleanup(entry)} disabled={loading}><FaBroom/> Cleanup options</Action>
                  <Focusable className="gm-drawer-action-row" flow-children="row">
                    <Action drawerAction="backup" onClick={()=>beginSave(entry)} disabled={loading||!entry.prefix_path}><FaSave/> Backup saves</Action>
                    <Action drawerAction="folder" onClick={()=>openSavePicker(entry)} disabled={loading||!entry.prefix_path}><FaFolderOpen/> Find save folder</Action>
                  </Focusable>
                  {entry.name_source==="unknown"?<Action drawerAction="lookup" onClick={()=>lookupName(entry)} disabled={loading}><FaSearch/> Lookup title</Action>:null}
                </Focusable>
                <p className="gm-note">A Proton prefix may contain unique save files. Back up recognized saves before deleting it.</p>
              </div>
              <div className="gm-drawer-section">
                <h3>Advanced details</h3>
                <div className="gm-details">
                  <div>AppID: {entry.id}</div>
                  <div>Classification: {entry.status==="installed"?"Registered in Steam":entry.status}</div>
                  <div>Evidence: {entry.type_source} · Name: {entry.name_source}</div>
                  <div>{entry.reason}</div>
                  <div className="gm-storage-paths">
                    <Action drawerAction="paths" onClick={()=>setPathsOpen(v=>!v)}>{pathsOpen?"Hide storage paths":"Storage paths"} <FaChevronRight style={{transform:pathsOpen?"rotate(90deg)":undefined}}/></Action>
                    {pathsOpen?<div className="gm-storage-path-values"><code>{entry.library}</code>
                      <code>{entry.prefix_path||"No prefix"}</code><code>{entry.shader_path||"No shader cache"}</code></div>:null}
                  </div>
                </div>
              </div>
            </div>
          </Focusable>
        </>:null}
        {dialog?<Modal title={
          dialog.kind==="batchOptions"?"Cleanup options":
          dialog.kind==="batchReview"?"Review batch cleanup":
          dialog.kind==="batchProgress"?"Cleaning game data":
          dialog.kind==="batchReport"?"Batch cleanup report":
          dialog.kind==="cleanupChoice"?"Clean up game data":
          dialog.kind==="cleanupConfirm"?"Confirm permanent deletion":
          dialog.kind==="uninstallConfirm"?"Uninstall & Cleanup":
          dialog.kind==="uninstallWait"?"Finish Steam uninstall":
          dialog.kind==="backupPreview"?"Back up save files":
          dialog.kind==="notFound"?"Save files not detected":
          dialog.kind==="restoreConfirm"?"Restore save files":
          dialog.kind==="storagePicker"?"Choose backup destination":"Locate game save folder"
        } onCancel={back} closeLabel={dialog.kind==="batchProgress"?(batchStopping?"Stopping…":"Stop after current game"):dialog.kind==="batchReport"?"Close report":"Cancel / Back"} closeDisabled={dialog.kind==="batchProgress"&&batchStopping}>
          <ErrorBanner message={error} onDismiss={()=>setError("")}/>
          {dialog.kind==="batchOptions"?<>
            <p>{selectedGames.length} selected games. Choose which game data to remove.</p>
            {([["all","Compatdata + shader cache"],["prefix","Compatdata only"],["shader","Shader cache only"]] as Array<[CleanupKind,string]>).map(([kind,label])=><div className="gm-modal-option gm-choice" key={kind}>
              <ButtonItem layout="below" disabled={busy} onClick={()=>setBatchKind(kind)}>
                <span className="gm-choice-mark" aria-hidden="true">{batchKind===kind?"◉":"○"}</span><span>{label}</span>
              </ButtonItem>
            </div>)}
            {batchKind!=="shader"?<ConfirmCheck value={batchBackup} onChange={setBatchBackup}>Back up saves first (skip game if unsuccessful)</ConfirmCheck>:null}
            <div className="gm-modal-rows"><strong>Estimated game data: {bytes(optionTotal)}</strong>
              {selectedGames.some(e=>e.status==="installed")?<span>Registered games selected; a separate confirmation is required.</span>:null}
            </div>
            <Action kind="primary" disabled={busy||scanning||!selectedGames.length} onClick={prepareBatchReview}>{busy?"Checking game data…":"Continue to review"}</Action>
          </>:null}
          {dialog.kind==="batchReview"?<>
            <p>Review these exact games and data before confirming. Game installations are not removed.</p>
            <div className="gm-modal-rows">
              <strong>{(dialog.preview.rows||[]).filter(r=>r.ready).length} ready · {(dialog.preview.rows||[]).filter(r=>!r.ready).length} skipped</strong>
              <span>Compatdata: {bytes((dialog.preview.rows||[]).reduce((n,r)=>n+r.prefix_bytes,0))}</span>
              <span>Shader cache: {bytes((dialog.preview.rows||[]).reduce((n,r)=>n+r.shader_bytes,0))}</span>
              <strong>Estimated game data: {bytes((dialog.preview.rows||[]).reduce((n,r)=>n+r.bytes,0))}</strong>
              <span>Save backup: {dialog.preview.backup?"Required before prefix removal":"Off / shader only"}</span>
            </div>
            <div className="gm-batch-results">{(dialog.preview.rows||[]).map(r=><div key={r.library+"|"+r.appid}><strong>{r.name}</strong><small>{r.ready?bytes(r.bytes)+" · "+r.status:r.reason}</small><small>{r.library}</small></div>)}</div>
            <div className="gm-modal-warning">Permanent deletion. Prefixes may contain undetected saves even after a successful backup. Close all games. Combined removal may be partially completed if an I/O error occurs.</div>
            <ConfirmCheck value={ack} onChange={setAck}>I understand the selected data will be permanently removed.</ConfirmCheck>
            {dialog.preview.installed?<ConfirmCheck value={installedAck} onChange={setInstalledAck}>I also authorize cleanup of registered games.</ConfirmCheck>:null}
            <Action kind="danger" disabled={busy||!ack||!!dialog.preview.installed&&!installedAck||!(dialog.preview.rows||[]).some(r=>r.ready)} onClick={()=>void runBatch(dialog.preview)}>Confirm batch cleanup</Action>
          </>:null}
          {dialog.kind==="batchProgress"||dialog.kind==="batchReport"?<>
            <div className="gm-modal-rows">
              <strong>{batchResults.length} of {dialog.preview.rows?.length||0} processed</strong>
              <progress className="gm-batch-progress" value={batchResults.length} max={dialog.preview.rows?.length||1}/>
              {batchCurrent?<span>Processing: {batchCurrent}</span>:null}
              <span>{batchResults.filter(r=>r.state==="completed").length} completed · {batchResults.filter(r=>r.state==="skipped").length} skipped · {batchResults.filter(r=>r.state==="failed").length} failed · {batchResults.filter(r=>r.state==="stopped").length} stopped</span>
              <strong>Removed game data (estimate): {bytes(batchResults.reduce((n,r)=>n+r.bytes,0))}</strong>
              <small>Actual free space may differ after backups, sparse files or partial removal.</small>
            </div>
            <div className="gm-batch-results">{batchResults.map(r=><div key={r.library+"|"+r.appid}><strong>{r.name} · {r.state}</strong><small>{r.reason||bytes(r.bytes)}{r.backup_id?" · save backup created":""}</small></div>)}</div>
            {dialog.kind==="batchProgress"?<p>{batchStopping?"Stopping before the next game. Current operation cannot be undone.":"Games are processed sequentially. Do not close Steam or disconnect storage."}</p>:null}
          </>:null}
          {dialog.kind==="cleanupChoice"?<>
            <p>Choose what to remove from <strong>{dialog.entry.name}</strong>. Cleanup only leaves the game installed.</p>
            <div className="gm-modal-rows"><span>Compatdata: {bytes(dialog.entry.prefix_bytes)}</span><span>Shader cache: {bytes(dialog.entry.shader_bytes)}</span></div>
            {([
              ["prefix","Proton prefix / compatdata",dialog.entry.prefix_path],
              ["shader","Shader cache",dialog.entry.shader_path],
              ["all","Both prefix and shader cache",dialog.entry.prefix_path&&dialog.entry.shader_path]
            ] as Array<[CleanupKind,string,string]>).map(([kind,label,present])=><div className="gm-modal-option gm-choice" key={kind}>
              <ButtonItem layout="below" disabled={!present||busy} onClick={()=>setChoice(kind)}>
                <span className="gm-choice-mark" aria-hidden="true">{choice===kind?"◉":"○"}</span>
                <span>{label}</span><span className="gm-sr-only">{choice===kind?"Selected":""}</span>
              </ButtonItem>
            </div>)}
            <div className="gm-modal-warning">Deleting compatdata may erase local saves and settings. Close the game first.</div>
            <div className="gm-modal-actions">
              <Action kind="primary" disabled={busy} onClick={()=>prepareDelete(dialog.entry,choice)}>Review selected cleanup</Action>
              {dialog.entry.status==="installed"&&dialog.entry.game_type==="steam"&&dialog.entry.prefix_path?
                <Action kind="danger" disabled={busy||!!scan?.missing_libraries?.length} onClick={()=>{setAck(false);setDialog({kind:"uninstallConfirm",entry:dialog.entry});}}>Uninstall & Cleanup</Action>:null}
            </div>
          </>:null}
          {dialog.kind==="uninstallConfirm"?<>
            <p>Uninstall <strong>{dialog.entry.name}</strong> using Steam, then clean its remaining Proton prefix and shader cache.</p>
            <div className="gm-modal-rows"><span>AppID: {dialog.entry.id}</span><span>Game data: {bytes(dialog.entry.bytes)} (excludes installed game size)</span><span>Save backup: required before Steam uninstall</span></div>
            <div className="gm-modal-warning">Close the game and allow Steam Cloud to sync. Only identified Proton saves are backed up; other files and settings may be lost. If no saves are found, select the save folder manually first. Native Linux saves are not supported.</div>
            <ConfirmCheck value={ack} onChange={setAck}>I authorize Steam to uninstall this game and permanent cleanup of its local game data.</ConfirmCheck>
            <Action kind="danger" disabled={busy||!ack} onClick={()=>startUninstall(dialog.entry)}>{busy?"Creating save backup…":"Back up & open Steam uninstall"}</Action>
          </>:null}
          {dialog.kind==="uninstallWait"?<>
            <p>Save backup created for <strong>{dialog.plan.name}</strong>. Confirm the uninstall in Steam, then return here.</p>
            <div className="gm-modal-info">GameSweep will not remove any leftover data until Steam has removed the installation and the backup is verified. Cancel / Back stops GameSweep cleanup, not Steam's own uninstall.</div>
            <Action kind="danger" disabled={busy} onClick={()=>finishUninstall(dialog.plan)}>Check uninstall & finish cleanup</Action>
          </>:null}
          {dialog.kind==="cleanupConfirm"?<>
            <p>Double-check the selection. This operation cannot be undone and does not uninstall the game.</p>
            <div className="gm-modal-rows"><strong>{dialog.preview.name}</strong>
              <span>AppID: {dialog.preview.appid} · {dialog.preview.game_type}</span>
              <span>Selected: {dialog.preview.kind==="all"?"Prefix + shader cache":dialog.preview.kind}</span>
              <span>Estimated size: {bytes(dialog.preview.bytes||0)}</span>
              {dialog.preview.targets?.map(t=><small key={t.kind}>{t.path}</small>)}
              {dialog.preview.path?<small>{dialog.preview.path}</small>:null}
            </div>
            <div className="gm-modal-warning">Permanent removal. Save files inside compatdata can be lost. Combined cleanup can be partially completed if disk I/O fails.</div>
            <ConfirmCheck value={ack} onChange={setAck}>I understand that deleted files cannot be recovered.</ConfirmCheck>
            {dialog.preview.status==="installed"?<ConfirmCheck value={installedAck} onChange={setInstalledAck}>This game is still registered in Steam and its local saves may be deleted.</ConfirmCheck>:null}
            <div className="gm-modal-actions">
              {(dialog.preview.kind==="prefix"||dialog.preview.kind==="all")?
                <Action onClick={()=>beginSave(dialog.entry)} disabled={busy}><FaSave/> Back up saves first</Action>:null}
              <Action kind="danger" disabled={busy||!ack||(dialog.preview.status==="installed"&&!installedAck)} onClick={()=>confirmDelete(dialog.preview)}>
                {busy?"Removing…":"Delete selected data permanently"}
              </Action>
            </div>
          </>:null}
          {dialog.kind==="notFound"?<>
            <p>{dialog.message}</p><div className="gm-modal-info">
              GameSweep does not assume that missing matches mean missing save files. No backup was created or cleanup performed.
            </div>
            <div className="gm-modal-actions">
              <Action kind="primary" onClick={()=>openSavePicker(dialog.entry)} disabled={busy}>Find save folder manually</Action>
            </div>
          </>:null}
          {dialog.kind==="backupPreview"?<>
            <p>Only recognized save files will be copied, not the full Proton prefix.</p>
            <div className="gm-modal-rows">
              <strong>{dialog.entry.name}</strong>
              <span>{dialog.preview.count} file(s) · {bytes(dialog.preview.bytes||0)}</span>
              <span>Detected via: {dialog.preview.method}</span>
              <span>Destination: {location?.folder||"Default backup location"}</span>
              {(dialog.preview.sample||[]).map((p,i)=><small key={i}>{p}</small>)}
            </div>
            <div className="gm-modal-info">Close the game first. Files stored outside recognized save directories might not be included.</div>
            <div className="gm-modal-actions">
              <Action onClick={()=>openLocationPicker()} disabled={busy}>Change destination</Action>
              <Action onClick={()=>openSavePicker(dialog.entry)} disabled={busy}>Choose save folder</Action>
              <Action kind="primary" onClick={()=>doBackup(dialog.entry)} disabled={busy}>Create save backup</Action>
            </div>
          </>:null}
          {dialog.kind==="restoreConfirm"?<>
            <p>This will write backed-up save files to their original locations.</p>
            <div className="gm-modal-rows">
              <strong>{dialog.preview.name}</strong><span>{dialog.preview.count} file(s) · {bytes(dialog.preview.bytes||0)}</span>
              <span>{dialog.preview.conflicts||0} files already exist and will be overwritten</span>
            </div>
            <div className="gm-modal-warning">Restore can replace newer progress. The archive is hash-checked before writing, but interrupted restores may be partial.</div>
            <ConfirmCheck value={ack} onChange={setAck}>I understand that existing save files may be overwritten.</ConfirmCheck>
            <div className="gm-modal-actions"><Action kind="primary" onClick={()=>doRestore(dialog.preview)} disabled={busy||!ack}>Restore these saves</Action></div>
          </>:null}
          {dialog.kind==="storagePicker"?<>
            <p>Choose a storage folder. UninstallKit creates a save-backups subfolder inside it.</p>
            <div className="gm-modal-rows"><span>{dialog.browser.path||"Storage locations"}</span>
              <small>{dialog.browser.free?bytes(dialog.browser.free)+" available":""}</small></div>
            <div className="gm-folder-list">
              {(dialog.browser.folders||[]).map(folder=><Action key={folder.path} onClick={()=>openLocationPicker(folder.path)} disabled={busy}>
                <FaFolderOpen/> {folder.name}
              </Action>)}
            </div>
            <div className="gm-modal-actions">
              <Action onClick={()=>openLocationPicker(dialog.browser.parent||"")} disabled={busy}><FaArrowUp/> Parent folder</Action>
              <Action kind="primary" onClick={()=>chooseStorage(dialog.browser.path||"")} disabled={busy||!dialog.browser.selectable}>Use selected folder</Action>
            </div>
          </>:null}
          {dialog.kind==="savePicker"?<>
            <p>Select a specific save folder within the game's Proton C: drive. Entire system directories cannot be selected.</p>
            <div className="gm-modal-rows"><span>C:/{dialog.browser.relative||""}</span>
              <small>{dialog.browser.count||0} files · {bytes(dialog.browser.bytes||0)}</small></div>
            <div className="gm-folder-list">
              {(dialog.browser.folders||[]).map(folder=><Action key={folder.relative} onClick={()=>openSavePicker(dialog.entry,folder.relative)} disabled={busy}>
                <FaFolderOpen/> {folder.name}
              </Action>)}
            </div>
            <div className="gm-modal-info">A manually selected directory backs up every regular file within that folder, possibly including configuration files.</div>
            <div className="gm-modal-actions">
              <Action onClick={()=>openSavePicker(dialog.entry,dialog.browser.parent||"")} disabled={busy}><FaArrowUp/> Parent folder</Action>
              <Action kind="primary" disabled={busy||!dialog.browser.selectable||!dialog.browser.relative} onClick={()=>chooseSaveDirectory(dialog.entry,dialog.browser.relative||"")}>Use this save folder</Action>
              <Action onClick={()=>resetSaveDirectory(dialog.entry)} disabled={busy}>Reset automatic detection</Action>
            </div>
          </>:null}
        </Modal>:null}
      </main>
      <footer className="gm-footer"><div><span className="gm-key">A</span>{selectMode?"Toggle":"Select"}<span className="gm-key">Y</span>{selectMode?"Exit selection":"Select games"}<span className="gm-key">B</span>Back / Exit{selectMode?<><span className="gm-key gm-start">START</span>Review</>:null}</div><div>{scan?.scanned_at?"Last scan: "+new Date(scan.scanned_at).toLocaleTimeString():"Not scanned"} <span className="gm-footer-sep">·</span> v{APP_VERSION}</div></footer>
    </div>
  </Focusable>;
}
