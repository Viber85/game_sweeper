"""One-game native Steam uninstall plan. Never deletes the game install or manifests.

The caller asks Steam to uninstall after a verified save backup. Only after Steam
has removed the original installation can the user finish the pinned cleanup.
"""
from pathlib import Path
import hashlib
import re
import stat

from backup_locations import backup_root_for
from cleanup import (CleanupError, CATEGORIES, preview_all_cleanup,
                     execute_all_cleanup, _running_app_or_prefix)
from scanner import discover_libraries, vdf_pairs
from saves import create_backup, _load_backup, _safe_relative, _no_link_parents


def _fingerprint(path):
    info = path.stat()
    return (info.st_dev, info.st_ino)


def _libraries(home):
    apps, missing = discover_libraries(home)
    if missing or not apps:
        raise CleanupError("Steam libraries offline or unavailable")
    return {str(p): _fingerprint(p) for p in apps}


def _present(path):
    try:
        path.lstat()
        return True
    except FileNotFoundError:
        return False


def _verify_backup(home, cache, snapshot, expected=None):
    root, metadata = _load_backup(home, snapshot["id"], cache)
    manifest = root / "manifest.json"
    if manifest.is_symlink() or not manifest.is_file():
        raise CleanupError("Backup manifest unavailable or linked")
    identity = (str(root), *_fingerprint(root), hashlib.sha256(manifest.read_bytes()).hexdigest())
    if expected is not None and identity != expected:
        raise CleanupError("Backup manifest or location changed")
    if metadata["appid"] != snapshot["appid"] or metadata["library"] != snapshot["library"]:
        raise CleanupError("Backup identity changed")
    for item in metadata["files"]:
        path = root / "files" / _safe_relative(item["relative"])
        _no_link_parents(root, path)
        info = path.lstat()
        if not stat.S_ISREG(info.st_mode) or info.st_size != item["size"]:
            raise CleanupError("Backup file missing or changed")
        with path.open("rb") as handle:
            digest = hashlib.sha256()
            for block in iter(lambda: handle.read(1024 * 1024), b""):
                digest.update(block)
            if digest.hexdigest() != item["sha256"]:
                raise CleanupError("Backup checksum mismatch")
    return identity


def _targets(plan):
    return {t["kind"]: (t["target"], t["device"], t["inode"]) for t in plan["targets"]}


def prepare(home, cache, library, appid):
    if not isinstance(appid, str) or not re.fullmatch(r"[1-9][0-9]{0,9}", appid) or int(appid) >= 2**31:
        raise CleanupError("Only verified Steam game AppIDs are supported")
    libraries = _libraries(home)
    apps = Path(library) / "steamapps"
    if str(apps) not in libraries:
        raise CleanupError("Selected Steam library is unavailable")
    manifests = [Path(p) / f"appmanifest_{appid}.acf" for p in libraries]
    present = [m for m in manifests if _present(m)]
    manifest = apps / f"appmanifest_{appid}.acf"
    if present != [manifest] or manifest.is_symlink() or not manifest.is_file():
        raise CleanupError("The installed Steam game must have one manifest in this library")
    manifest_content = manifest.read_bytes()
    manifest_identity = _fingerprint(manifest)
    data = dict(vdf_pairs(manifest_content.decode("utf-8-sig")))
    name, directory = data.get("name", ""), data.get("installdir", "")
    if (data.get("appid") != appid or not name or data.get("stateflags") != "4"
            or not directory or directory in (".", "..") or "/" in directory or "\\" in directory):
        raise CleanupError("Game is not in a verified, fully installed Steam state")
    install = apps / "common" / directory
    if install.parent.is_symlink() or install.is_symlink() or not install.is_dir():
        raise CleanupError("Installed game directory unavailable or linked")
    if _running_app_or_prefix(appid, apps / "compatdata" / appid):
        raise CleanupError("Close the game before uninstalling")
    for other in libraries:
        if other != str(apps) and any(_present(Path(other) / category / appid) for category in CATEGORIES.values()):
            raise CleanupError("Game data spans multiple libraries; use Steam separately")
    plan = preview_all_cleanup(home, cache, library, appid, allow_installed=True)
    if plan["game_type"] != "steam" or plan["status"] != "installed" or "prefix" not in _targets(plan):
        raise CleanupError("A verified Proton prefix and save backup are required")
    backup_root = backup_root_for(home, cache).resolve()
    if any(backup_root.is_relative_to(Path(p).resolve()) for p in libraries):
        raise CleanupError("Select a backup destination outside Steam libraries")
    snapshot = create_backup(home, cache, library, appid)
    backup_identity = _verify_backup(home, cache, snapshot)
    after = preview_all_cleanup(home, cache, library, appid, allow_installed=True)
    if (_targets(after) != _targets(plan) or after["status"] != "installed"
            or after["game_type"] != "steam" or _libraries(home) != libraries
            or not manifest.is_file() or manifest.is_symlink()
            or _fingerprint(manifest) != manifest_identity or manifest.read_bytes() != manifest_content):
        raise CleanupError("Game or storage changed during backup; uninstall not started")
    return {"appid": appid, "name": name, "library": library, "libraries": libraries,
            "install": str(install), "targets": _targets(plan), "snapshot": snapshot,
            "backup_identity": backup_identity,
            "bytes": plan["bytes"]}


def finish(home, cache, plan):
    libraries = _libraries(home)
    if libraries != plan["libraries"]:
        raise CleanupError("Steam library changed; no leftover cleanup performed")
    appid, library = plan["appid"], plan["library"]
    if any(_present(Path(p) / f"appmanifest_{appid}.acf") for p in libraries):
        return {"done": False, "message": "Steam still reports the game installed. Finish the Steam uninstall, or cancel."}
    install = Path(plan["install"])
    if install.parent.is_symlink():
        raise CleanupError("Steam game directory parent changed")
    if _present(install):
        # Even if the manifest disappeared, do not claim a complete uninstall
        # while a game directory remains. Never remove game installation files.
        return {"done": False, "message": "The original game directory remains. Check Steam; no leftover cleanup performed."}
    if _running_app_or_prefix(appid, Path(library) / "steamapps/compatdata" / appid):
        raise CleanupError("Game process still running")
    _verify_backup(home, cache, plan["snapshot"], plan["backup_identity"])
    apps = Path(library) / "steamapps"
    remaining = {}
    for location in libraries:
        for kind, category in CATEGORIES.items():
            path = Path(location) / category / appid
            if not _present(path):
                continue
            if location != str(apps) or kind not in plan["targets"]:
                raise CleanupError("New game data found; no leftover cleanup performed")
            if path.parent.is_symlink() or path.is_symlink() or not path.is_dir():
                raise CleanupError("Linked or changed game data; cleanup blocked")
            fingerprint = (str(path), *_fingerprint(path))
            if fingerprint != plan["targets"][kind]:
                raise CleanupError("Game data changed; no leftover cleanup performed")
            remaining[kind] = fingerprint
    removed = []
    size = 0
    if remaining:
        fresh = preview_all_cleanup(home, cache, library, appid, allow_installed=False)
        if fresh["status"] != "candidate" or fresh["game_type"] != "steam" or _targets(fresh) != remaining:
            raise CleanupError("Remaining game data no longer matches the original selection")
        result = execute_all_cleanup(home, cache, fresh)
        removed, size = result["removed_kinds"], result["bytes"]
    return {"done": True, "name": plan["name"], "backup_id": plan["snapshot"]["id"],
            "removed_kinds": removed, "bytes": size,
            "already_removed": sorted(set(plan["targets"]) - set(remaining))}
