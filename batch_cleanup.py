"""Sequential, explicitly confirmed batch cleanup using the existing guarded operations."""
from __future__ import annotations
from pathlib import Path
from cleanup import (CleanupError, preview_cleanup, preview_all_cleanup,
                     execute_cleanup, execute_all_cleanup)
from saves import create_backup, SaveError
from backup_locations import backup_root_for
from scanner import scan

MAX_BATCH = 100
CONFIRM = "PERMANENT_BATCH_DELETE"
INSTALLED_CONFIRM = "PERMANENT_BATCH_DELETE_INSTALLED"

def prepare_batch(home, cache, selections, kind, include_installed, backup):
    if kind not in ("prefix","shader","all") or type(include_installed) is not bool or type(backup) is not bool:
        raise CleanupError("Invalid batch options")
    if not isinstance(selections,list) or not 1 <= len(selections) <= MAX_BATCH:
        raise CleanupError("Select between 1 and 100 games")
    seen=set()
    plans=[]
    rows=[]
    for selected in selections:
        if not isinstance(selected,dict):
            raise CleanupError("Invalid game selection")
        library,appid=selected.get("library"),selected.get("appid")
        if not isinstance(library,str) or not isinstance(appid,str):
            raise CleanupError("Invalid game identity")
        key=(library,appid)
        if key in seen:
            raise CleanupError("Duplicate game selection")
        seen.add(key)
        row={"library":library,"appid":appid,"name":"AppID "+appid,"bytes":0,
             "prefix_bytes":0,"shader_bytes":0,"status":"unknown","ready":False}
        try:
            data=scan(home,cache,selection=key,measure=False)
            if data["missing_libraries"]:
                raise CleanupError("A Steam library is offline; batch cleanup blocked")
            item=next((e for e in data["entries"] if (e["library"],e["id"])==key),None)
            if item is None:
                raise CleanupError("Game data no longer found")
            row.update(name=item["name"],status=item["status"])
            if item["status"] not in ("candidate","installed"):
                raise CleanupError("Needs individual review")
            if item["status"]=="installed" and not include_installed:
                raise CleanupError("Registered game not authorized")
            # Authorize only games registered at review time, not later installations.
            allow=item["status"]=="installed" and include_installed
            plan=(preview_all_cleanup if kind=="all" else preview_cleanup)
            p=plan(home,cache,library,appid,allow) if kind=="all" else plan(home,cache,library,appid,kind,allow)
            if p["status"] != item["status"] or p["status"] not in ("candidate","installed"):
                raise CleanupError("Game classification changed; review again")
            targets=p["targets"] if kind=="all" else [p]
            row.update(ready=True,bytes=p["bytes"],
                prefix_bytes=sum(t["bytes"] for t in targets if t["kind"]=="prefix"),
                shader_bytes=sum(t["bytes"] for t in targets if t["kind"]=="shader"))
            plans.append(p)
        except (CleanupError,OSError,ValueError,RuntimeError) as e:
            row["reason"]=str(e)
        rows.append(row)
    return {"plans":plans,"rows":rows,"backup":backup,"kind":kind,
            "installed":any(p["status"]=="installed" for p in plans)}

def execute_game(home,cache,plan,backup):
    row={"library":plan["library"],"appid":plan["appid"],"name":plan["name"],
         "bytes":0,"state":"skipped"}
    targets=plan["targets"] if plan["kind"]=="all" else [plan]
    # Recheck identity before backup; existing execute_* independently rechecks
    # the original preview again immediately before removal.
    try:
        data=scan(home,cache,selection=(plan["library"],plan["appid"]),measure=False)
        item=next((e for e in data["entries"] if e["id"]==plan["appid"] and e["library"]==plan["library"]),None)
        if data["missing_libraries"] or not item or item["status"]!=plan["status"] or item["game_type"]!=plan["game_type"]:
            raise CleanupError("Library or game classification changed")
        if backup and any(t["kind"]=="prefix" for t in targets):
            # Ensure the selected destination cannot be destroyed by this batch.
            root=backup_root_for(home,cache).resolve()
            if any(part.lower() in ("compatdata","shadercache","steamapps") for part in root.parts):
                raise SaveError("Backup destination is inside Steam game data")
            snapshot=create_backup(home,cache,plan["library"],plan["appid"])
            if not snapshot.get("id") or not snapshot.get("count"):
                raise SaveError("No verified save files backed up")
            row["backup_id"]=snapshot["id"]
    except (SaveError,CleanupError,OSError,ValueError,RuntimeError) as e:
        row["reason"]=("Backup/preflight blocked cleanup: " if backup else "Preflight blocked cleanup: ")+str(e)
        return row
    try:
        outcome=(execute_all_cleanup if plan["kind"]=="all" else execute_cleanup)(home,cache,plan)
        if not outcome.get("success"):
            raise CleanupError("Removal did not report success")
        row.update(state="completed",bytes=outcome.get("bytes",0))
    except (CleanupError,OSError,ValueError,RuntimeError) as e:
        row.update(state="failed",reason=str(e))
    return row
