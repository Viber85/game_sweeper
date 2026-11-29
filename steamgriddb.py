"""Optional, exact-title SteamGridDB fallback. No credentials in image URLs."""
import json
import re
import unicodedata
import urllib.parse
import urllib.request

API = "https://www.steamgriddb.com/api/v2/"

def valid_key(key):
    return isinstance(key, str) and bool(re.fullmatch(r"[A-Za-z0-9_-]{20,128}", key))

def normalize(title):
    title = unicodedata.normalize("NFKC", re.sub("[™®©]", "", title)).casefold()
    return "".join(c for c in title if c.isalnum())

def allowed_url(url):
    try:
        p = urllib.parse.urlsplit(url)
        host = p.hostname or ""
        return (p.scheme == "https" and not p.username and not p.password
                and p.port in (None, 443) and host.endswith(".steamgriddb.com")
                and bool(p.path) and len(url) <= 2048)
    except (TypeError, ValueError, AttributeError):
        return False

class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None

def query(endpoint, key, context):
    req = urllib.request.Request(API + endpoint, headers={
        "Authorization": "Bearer " + key, "Accept": "application/json",
        "User-Agent": "GameSweep/0.8.4"})
    opener = urllib.request.build_opener(NoRedirect(), urllib.request.HTTPSHandler(context=context))
    with opener.open(req, timeout=6) as reply:
        raw = reply.read(1_500_001)
    if len(raw) > 1_500_000:
        raise ValueError("Artwork metadata too large")
    data = json.loads(raw)
    if not isinstance(data, dict) or data.get("success") is not True:
        raise ValueError("SteamGridDB rejected the request")
    return data

def verify(key, context):
    if not valid_key(key):
        raise ValueError("Invalid SteamGridDB API key format")
    query("search/autocomplete/Portal", key, context)

def choose_game(title, response):
    rows = response.get("data")
    if not isinstance(rows, list):
        return None
    target = normalize(title)
    matches = {row["id"] for row in rows[:30] if isinstance(row, dict)
               and isinstance(row.get("name"), str) and normalize(row["name"]) == target
               and type(row.get("id")) is int and row["id"] > 0}
    return next(iter(matches)) if len(matches) == 1 else None

def choose_art(response, kind):
    rows = response.get("data")
    if not isinstance(rows, list):
        return []
    options = []
    for row in rows[:80]:
        if not isinstance(row, dict) or any(row.get(k) is True for k in ("nsfw","humor","epilepsy")):
            continue
        if row.get("mime") == "image/gif" or not allowed_url(row.get("url")):
            continue
        w,h = row.get("width"),row.get("height")
        if type(w) is not int or type(h) is not int or w <= 0 or h <= 0:
            continue
        ratio = w / h
        if not (1.65 <= ratio <= 3.9):
            continue
        if kind == "hero" and ratio < 2.2:
            continue
        votes = row.get("score",0)
        votes = votes if type(votes) is int else 0
        options.append((-abs(ratio-(3.1 if kind=="hero" else 2.14))*100+min(40,max(-40,votes)),row["url"]))
    return [url for _,url in sorted(options,reverse=True)[:3]]

def lookup(title, kind, key, context):
    if not valid_key(key) or len(normalize(title)) < 2:
        return []
    game = choose_game(title, query("search/autocomplete/"+urllib.parse.quote(title,safe=""),key,context))
    if game is None:
        return []
    endpoint = ("heroes/game/" if kind=="hero" else "grids/game/")+str(game)
    params = "?types=static&nsfw=false&humor=false&epilepsy=false"
    if kind == "header":
        params += "&dimensions=460x215,920x430"
    return choose_art(query(endpoint+params,key,context),kind)
