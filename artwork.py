"""Read-only Steam artwork and a bounded, separate GameSweep image cache."""
from __future__ import annotations
import base64
import hashlib
import json
import os
import re
import ssl
import tempfile
import threading
import time
import urllib.parse
import urllib.request
from collections import OrderedDict
from pathlib import Path

from scanner import steam_roots, read_cache
import steamgriddb

MAX_IMAGE = 3 * 1024 * 1024
MAX_CACHE = 64 * 1024 * 1024
MAX_FILES = 512
ID = re.compile(r"[0-9]{1,20}")
CACHE_NAME = re.compile(r"[0-9a-f]{64}\.img")
STEAM_HOSTS = {"shared.akamai.steamstatic.com", "cdn.akamai.steamstatic.com",
               "cdn.cloudflare.steamstatic.com", "shared.fastly.steamstatic.com"}
BUNDLE = Path(__file__).resolve().parent / "cacert.pem"

def context():
    return ssl.create_default_context(cafile=str(BUNDLE)) if BUNDLE.is_file() else ssl.create_default_context()

def mime(data):
    if data.startswith(b"\xff\xd8\xff"):
        return "image/jpeg"
    if data.startswith(b"\x89PNG\r\n\x1a\n"):
        return "image/png"
    if len(data)>=12 and data[:4]==b"RIFF" and data[8:12]==b"WEBP":
        return "image/webp"
    return None

def read_image(path, root):
    try:
        if path.is_symlink() or not path.is_file() or not path.resolve().is_relative_to(root.resolve()):
            return None
        with path.open("rb") as handle:
            data = handle.read(MAX_IMAGE+1)
        return data if len(data)<=MAX_IMAGE and mime(data) else None
    except (OSError, ValueError, RuntimeError):
        return None

def local_candidates(root, appid, kind):
    # Custom Steam artwork, including Non-Steam shortcut IDs.
    suffix = "_hero" if kind == "hero" else ""
    userdata = root/"userdata"
    try:
        users = sorted((p for p in userdata.iterdir() if p.name.isascii() and p.name.isdigit()
                        and p.is_dir() and not p.is_symlink()),key=lambda p:p.name)
    except OSError:
        users = []
    for user in users:
        for ext in ("png","jpg","jpeg","webp"):
            yield user/"config/grid"/(appid+suffix+"."+ext)
    cache = root/"appcache/librarycache"
    names = ("library_hero","hero") if kind=="hero" else ("header","library_header","capsule_616x353")
    for name in names:
        for ext in ("jpg","png","webp"):
            yield cache/(appid+"_"+name+"."+ext)
            yield cache/appid/(name+"."+ext)
    # Recent Steam clients put named images inside per-app hash directories.
    try:
        children = sorted((p for p in (cache/appid).iterdir() if p.is_dir() and not p.is_symlink()
                           and re.fullmatch(r"[0-9a-fA-F]{16,128}",p.name)),key=lambda p:p.name)[:32]
    except OSError:
        children = []
    for child in children:
        for name in names:
            for ext in ("jpg","png","webp"):
                yield child/(name+"."+ext)

def local_art(home, appid, kind):
    for root in steam_roots(home):
        for path in local_candidates(root,appid,kind):
            result = read_image(path,root)
            if result:
                return result
    return None

def allowed_image_url(url):
    try:
        p = urllib.parse.urlsplit(url)
        return (p.scheme=="https" and not p.username and not p.password
                and p.port in (None,443) and p.hostname in STEAM_HOSTS
                and p.path.startswith(("/store_item_assets/steam/apps/","/steam/apps/"))) or steamgriddb.allowed_url(url)
    except (TypeError, ValueError):
        return False

class SafeRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        if not allowed_image_url(newurl):
            return None
        return super().redirect_request(req, fp, code, msg, headers, newurl)

def download(url):
    if not allowed_image_url(url):
        return None
    try:
        req=urllib.request.Request(url,headers={"User-Agent":"GameSweep/0.8.4","Accept":"image/*"})
        opener=urllib.request.build_opener(SafeRedirect(),urllib.request.HTTPSHandler(context=context()))
        with opener.open(req,timeout=6) as reply:
            if not allowed_image_url(reply.geturl()):
                return None
            data=reply.read(MAX_IMAGE+1)
        return data if len(data)<=MAX_IMAGE and mime(data) else None
    except (OSError, ValueError, RuntimeError):
        return None

def atomic_write(path,data):
    path.parent.mkdir(parents=True,exist_ok=True)
    fd,name=tempfile.mkstemp(prefix=".art-",dir=path.parent)
    try:
        with os.fdopen(fd,"wb") as handle:
            handle.write(data)
        os.replace(name,path)
    finally:
        if os.path.exists(name):
            os.unlink(name)

def result(data,source):
    return {"url":"data:"+mime(data)+";base64,"+base64.b64encode(data).decode("ascii"),"source":source}

class Artwork:
    def __init__(self,home,settings):
        self.home=Path(home)
        self.settings=Path(settings)
        self.cache=self.settings/"artwork-cache"
        self.config=self.settings/"artwork-settings.json"
        self.keyfile=self.settings/"artwork-steamgriddb.key"
        self.lock=threading.RLock()
        self.misses=OrderedDict()
        self.generation=0

    def _enabled(self):
        try:
            if not self.config.is_symlink() and self.config.stat().st_size<2048:
                return json.loads(self.config.read_text()).get("enabled") is not False
        except (OSError, ValueError, AttributeError):
            pass
        return True

    def _key(self):
        try:
            if not self.keyfile.is_symlink() and self.keyfile.stat().st_size<256:
                key=self.keyfile.read_text().strip()
                return key if steamgriddb.valid_key(key) else ""
        except (OSError, UnicodeError):
            pass
        return ""

    def _files(self):
        if self.cache.is_symlink() or not self.cache.is_dir():
            return []
        files=[]
        for p in self.cache.iterdir():
            if not CACHE_NAME.fullmatch(p.name) or p.is_symlink():
                continue
            try:
                if p.is_file():
                    st=p.stat()
                    files.append((st.st_mtime,st.st_size,p))
            except OSError:
                continue
        return files

    def status(self):
        with self.lock:
            return {"ok":True,"enabled":self._enabled(),"has_key":bool(self._key()),
                    "cache_bytes":sum(size for _,size,_ in self._files())}

    def set_enabled(self,enabled):
        if type(enabled) is not bool:
            raise ValueError("Invalid artwork setting")
        with self.lock:
            atomic_write(self.config,json.dumps({"enabled":enabled}).encode())
            self.generation+=1
            self.misses.clear()
            return self.status()

    def set_key(self,key):
        if key:
            steamgriddb.verify(key,context())
        with self.lock:
            if key:
                atomic_write(self.keyfile,key.encode())
            else:
                self.keyfile.unlink(missing_ok=True)
            # Clear old provider results when key changes.
            self.clear()
            return self.status()

    def clear(self):
        with self.lock:
            self.generation+=1
            self.misses.clear()
            for _,_,p in self._files():
                p.unlink(missing_ok=True)
            return self.status()

    def _put(self,path,data):
        if self.cache.is_symlink():
            return
        atomic_write(path,data)
        files=sorted(self._files())
        total=sum(size for _,size,_ in files)
        count=len(files)
        for _,size,p in files:
            if total<=MAX_CACHE and count<=MAX_FILES:
                break
            p.unlink(missing_ok=True)
            total-=size
            count-=1

    def get(self,appid,title,game_type,kind):
        if (not isinstance(appid,str) or not ID.fullmatch(appid)
                or not isinstance(title,str) or len(title)>180
                or kind not in ("header","hero") or game_type not in ("steam","non_steam","unknown")):
            return {"url":None}
        with self.lock:
            if not self._enabled():
                return {"url":None}
            generation=self.generation
            key=self._key()
        data=local_art(self.home,appid,kind)
        if data:
            return result(data,"steam-local")
        if game_type=="unknown":
            known=read_cache(self.settings/"known_types.json").get(appid)
            if known in ("steam","non_steam"):
                game_type=known
        identity=hashlib.sha256(json.dumps([appid,title,game_type,kind]).encode()).hexdigest()
        path=self.cache/(identity+".img")
        with self.lock:
            if not self.cache.is_symlink():
                data=read_image(path,self.cache)
                if data:
                    try: os.utime(path,None)
                    except OSError: pass
                    return result(data,"cache")
            if self.misses.get(identity,0)>time.monotonic():
                return {"url":None}
        source="steam-cdn"
        data=None
        if game_type=="steam" and int(appid)<2147483648:
            name="library_hero.jpg" if kind=="hero" else "header.jpg"
            for base in ("https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/",
                         "https://cdn.akamai.steamstatic.com/steam/apps/"):
                data=download(base+appid+"/"+name)
                if data: break
        if not data and key and title and not title.lower().startswith("unknown game"):
            try:
                for url in steamgriddb.lookup(title,kind,key,context()):
                    data=download(url)
                    if data:
                        source="steamgriddb"
                        break
            except (OSError,ValueError,TypeError,RuntimeError):
                pass
        with self.lock:
            if generation!=self.generation or not self._enabled():
                return {"url":None}
            if data:
                try: self._put(path,data)
                except OSError: pass
                return result(data,source)
            self.misses[identity]=time.monotonic()+300
            while len(self.misses)>512:
                self.misses.popitem(last=False)
        return {"url":None}
