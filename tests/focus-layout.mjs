import assert from "node:assert/strict";
import {diskUsage,uniqueDisks,driveLabel,selectedPreview,driveBreakdowns,sumTracked,trackedShare} from "../src/focusLayout.ts";
import {navigateGameSweep,GAME_SWEEP_PATH,STEAM_HOME_PATH} from "../src/navigation.ts";
import {readFileSync} from "node:fs";

const a={library:"/home/deck/Steam",id:"42"}, b={library:"/run/media/deck/sd",id:"42"},c={library:"/home/deck/Steam",id:"9"};
assert.equal(selectedPreview([a,b,c],b.library+"|"+b.id),b);
assert.equal(selectedPreview([a,c],b.library+"|"+b.id),a);
assert.equal(selectedPreview([],""),undefined);
const d={library:"/home/deck/Steam",device_id:"1",storage_kind:"ssd",total:1000,used:679,free:321};
const e={library:"/run/media/deck/sd",device_id:"2",storage_kind:"microsd",total:512,used:355,free:157};
assert.equal(Math.round(diskUsage(d)),68);
assert.equal(Math.round(diskUsage(e)),69);
assert.equal(diskUsage({...d,total:0}),null);
assert.equal(diskUsage({...d,used:1100}),100);
assert.deepEqual(uniqueDisks([d,{...d,library:"/home/deck/other"},e]),[d,e]);
assert.equal(driveLabel(d),"Internal SSD");
assert.equal(driveLabel(e),"microSD");
assert.equal(driveLabel({...e,storage_kind:"removable"}),"Removable drive");
const sameDevice={...d,library:"/home/deck/Other"};
const samples=[
  {library:d.library,id:"42",prefix_bytes:150,shader_bytes:50},
  {library:sameDevice.library,id:"42",prefix_bytes:80,shader_bytes:20},
  {library:e.library,id:"42",prefix_bytes:60,shader_bytes:40},
  {library:"/offline",id:"7",prefix_bytes:12,shader_bytes:3}
];
const grouped=driveBreakdowns([d,sameDevice,e],samples);
assert.deepEqual(grouped.drives.map(x=>x.tracked),[{compat:230,shader:70},{compat:60,shader:40}]);
assert.deepEqual(grouped.unmapped,{compat:12,shader:3});
assert.deepEqual(sumTracked([...samples,samples[0]]),{compat:302,shader:113});
assert.equal(trackedShare({compat:3,shader:1}),75);
assert.equal(trackedShare({compat:0,shader:1}),0);
assert.equal(trackedShare({compat:0,shader:0}),null);
assert.deepEqual(sumTracked([{library:"x",id:"1",prefix_bytes:-1,shader_bytes:NaN}]),{compat:0,shader:0});
assert.deepEqual(driveBreakdowns([d,e],[]).drives.map(x=>x.tracked),[{compat:0,shader:0},{compat:0,shader:0}]);
const css=readFileSync(new URL("../src/modernStyles.ts",import.meta.url),"utf8");
assert.match(css,/\.gm-list-scroll\{[^}]*overflow-y:auto/);
assert.match(css,/\.gm-page\{height:100%;min-height:0;overflow:hidden/);
const manifest=JSON.parse(readFileSync(new URL("../plugin.json",import.meta.url),"utf8"));
assert.equal(manifest.name,"GameSweep","legacy manifest ID remains stable for in-place updates");


let calls=[];
let router={CloseSideMenus(){calls.push("close");},Navigate(path){calls.push("fallback:"+path)}};
navigateGameSweep(STEAM_HOME_PATH,{Navigate:path=>calls.push("navigate:"+path)},router);
assert.deepEqual(calls,["close","navigate:/library/home"]);
calls=[];
navigateGameSweep(GAME_SWEEP_PATH,{Navigate(){throw Error("unavailable");}},router);
assert.deepEqual(calls,["close","fallback:/gamesweep"]);
calls=[];
navigateGameSweep(STEAM_HOME_PATH,{Navigate:path=>calls.push(path)},{...router,CloseSideMenus(){throw Error("unavailable");}});
assert.deepEqual(calls,["/library/home"]);
const launcher=readFileSync(new URL("../src/index.tsx",import.meta.url),"utf8");
assert.match(launcher,/onClick=\{open\}>Open \{APP_NAME\}/);
assert.doesNotMatch(launcher,/useEffect|setTimeout/);
const modern=readFileSync(new URL("../src/modern.tsx",import.meta.url),"utf8");
assert.match(modern,/onGamepadFocus=\{\(\)=>onPreview\?\.\(entry\)\}/);
assert.match(modern,/onClick=\{requestExit\}><FaSignOutAlt/);
assert.match(modern,/function requestExit\(\)\{\n\s*if\(busyRef.current\|\|batchRunning.current/);
assert.match(modern,/onCleanup=\{\(\)=>beginCleanup\(preview\)\}/);
assert.match(modern,/onBackup=\{\(\)=>beginSave\(preview\)\}/);
assert.match(modern,/onDetails=\{\(\)=>openEntry\(preview\)\}/);
assert.match(modern,/onSelectionShortcut=\{selectionShortcut\}/);
console.log("Focus layout: exact library/AppID selection, disk metrics, route exit and launcher wiring passed.");
