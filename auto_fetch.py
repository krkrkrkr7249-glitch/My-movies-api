import json
import os
import re
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed

# جميع مصادر الأفلام والترفيه المجانية (M3U)
MOVIE_M3U_SOURCES = [
    ("Pluto TV أفلام", "https://i.mjh.nz/PlutoTV/us.m3u8"),
    ("Plex أفلام", "https://i.mjh.nz/Plex/us.m3u8"),
    ("Samsung TV Plus", "https://i.mjh.nz/SamsungTVPlus/us.m3u8"),
    ("أفلام 24/7", "https://iptv-org.github.io/iptv/categories/movies.m3u"),
]

# جميع مصادر البث المباشر العربية والعالمية والرياضية (M3U)
LIVE_M3U_SOURCES = [
    ("قنوات عربية", "https://iptv-org.github.io/iptv/languages/ara.m3u"),
    ("قنوات السعودية", "https://iptv-org.github.io/iptv/countries/sa.m3u"),
    ("قنوات الإمارات", "https://iptv-org.github.io/iptv/countries/ae.m3u"),
    ("قنوات مصر", "https://iptv-org.github.io/iptv/countries/eg.m3u"),
    ("قنوات الرياضة", "https://iptv-org.github.io/iptv/categories/sports.m3u"),
    ("قنوات Free-TV", "https://raw.githubusercontent.com/Free-TV/IPTV/master/playlist.m3u8"),
]

HEADERS = {
    "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15"
}

def fetch_text(url, timeout=20):
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return resp.read().decode("utf-8", errors="ignore")

def is_stream_alive(item):
    url = item.get("stream_url", "")
    if not url or not url.startswith("http"):
        return None
    try:
        req = urllib.request.Request(url, headers={**HEADERS, "Range": "bytes=0-512"})
        with urllib.request.urlopen(req, timeout=4) as resp:
            if resp.getcode() in (200, 206, 301, 302):
                return item
    except Exception:
        return None
    return None

def clean_poster(url):
    url = (url or "").strip()
    if not url or not url.startswith("https://"):
        return ""
    if any(bad in url.lower() for bad in ["localhost", "127.0.0.1", "null", "undefined"]):
        return ""
    return url

def parse_and_verify(sources_list, default_type="بث مباشر"):
    raw_candidates = []
    seen_urls = set()

    for default_group, m3u_url in sources_list:
        try:
            text = fetch_text(m3u_url, timeout=25)
        except Exception as e:
            print(f"Skip {default_group}: {e}")
            continue

        lines = text.splitlines()
        meta = None

        for line in lines:
            line = line.strip()
            if line.startswith("#EXTINF"):
                logo_m = re.search(r'tvg-logo="([^"]*)"', line, re.I)
                group_m = re.search(r'group-title="([^"]*)"', line, re.I)
                comma_idx = line.rfind(",")
                title = line[comma_idx + 1:].strip() if comma_idx > -1 else "قناة"
                title = re.sub(r'\s+', ' ', title)[:60]
                raw_grp = group_m.group(1).strip() if (group_m and group_m.group(1).strip()) else ""
                if raw_grp.lower() in ("undefined", "general", "other", ""):
                    grp = default_group
                else:
                    grp = f"{default_group} • {raw_grp}"

                meta = {
                    "title": title or "قناة مباشرة",
                    "poster_url": clean_poster(logo_m.group(1) if logo_m else ""),
                    "group": grp
                }
            elif line and not line.startswith("#") and meta:
                if line not in seen_urls and line.startswith("http"):
                    seen_urls.add(line)
                    is_series = any(k in (meta["group"] + " " + meta["title"]).lower() for k in [
                        "series", "drama", "مسلسلات", "دراما", "sitcom", "anime", "tv shows", "comedy tv"
                    ])
                    item_type = "مسلسل" if (default_type == "فيلم" and is_series) else default_type
                    raw_candidates.append({
                        "title": meta["title"],
                        "code": re.sub(r"[^A-Za-z0-9\u0600-\u06FF]", "", meta["title"])[:4].upper() or "LIVE",
                        "type": item_type,
                        "year": "2026",
                        "language": "عربي" if any("\u0600" <= c <= "\u06FF" for c in meta["title"]) else "عالمي",
                        "poster_url": meta["poster_url"],
                        "backdrop_url": meta["poster_url"],
                        "stream_url": line,
                        "_group": meta["group"]
                    })
                meta = None

    verified = []
    groups = {}
    with ThreadPoolExecutor(max_workers=40) as executor:
        futures = [executor.submit(is_stream_alive, ch) for ch in raw_candidates]
        for fut in as_completed(futures):
            res = fut.result()
            if res:
                grp_name = res.pop("_group", "متنوع")
                verified.append(res)
                groups.setdefault(grp_name, []).append(res)

    categories = [{"name": g_name, "items": items} for g_name, items in groups.items() if items]
    return verified, categories

def main():
    db = {
        "app_name": "ServTV",
        "app_badge": "SERV TV",
        "logo_url": "",
        "site_icon_url": "",
        "whatsapp_number": "",
        "telegram_user": "",
        "telegram_channel": "",
        "default_player": "avplayer",
        "enable_vlc": True,
        "activation_enabled": False,
        "activation_codes": [],
        "top_notice": "",
        "popup_text": "",
        "popup_link": "",
        "featured": [],
        "top_10": [],
        "series": [],
        "live_channels": [],
        "live_categories": [],
        "movie_categories": [],
        "series_categories": []
    }

    # الحفاظ على إعدادات الهوية والتواصل فقط
    if os.path.exists("movies.json"):
        try:
            with open("movies.json", "r", encoding="utf-8") as f:
                existing = json.load(f)
                for k in [
                    "app_name", "app_badge", "logo_url", "site_icon_url",
                    "whatsapp_number", "telegram_user", "telegram_channel",
                    "default_player", "enable_vlc", "activation_enabled",
                    "activation_codes", "top_notice", "popup_text", "popup_link"
                ]:
                    if k in existing:
                        db[k] = existing[k]
        except Exception:
            pass

    # 1. سحب وفحص قنوات الأفلام والمسلسلات المباشرة
    ent_items, ent_cats = parse_and_verify(MOVIE_M3U_SOURCES, default_type="فيلم")
    movies_only = [i for i in ent_items if i["type"] == "فيلم"]
    series_only = [i for i in ent_items if i["type"] == "مسلسل"]

    movie_cats = []
    series_cats = []
    for c in ent_cats:
        m_list = [i for i in c["items"] if i["type"] == "فيلم"]
        s_list = [i for i in c["items"] if i["type"] == "مسلسل"]
        if m_list:
            movie_cats.append({"name": c["name"], "items": m_list})
        if s_list:
            series_cats.append({"name": c["name"], "items": s_list})

    # 2. سحب وفحص القنوات المباشرة العربية والرياضية
    live_items, live_cats = parse_and_verify(LIVE_M3U_SOURCES, default_type="بث مباشر")

    # اختيار الواجهة المميزة وأفضل 10 من العناصر التي تملك بوستراً شغالاً فقط
    with_posters = [m for m in movies_only if m.get("poster_url")]
    db["featured"] = (with_posters[:6] if len(with_posters) >= 6 else (movies_only + live_items)[:6])
    db["top_10"] = [dict(m, rank=i + 1) for i, m in enumerate((with_posters or movies_only)[:10])]
    db["movie_categories"] = movie_cats
    db["series"] = series_only
    db["series_categories"] = series_cats
    db["live_channels"] = live_items
    db["live_categories"] = live_cats

    with open("movies.json", "w", encoding="utf-8") as f:
        json.dump(db, f, ensure_ascii=False, separators=(",", ":"))

    print(f"Ready! Movies: {len(movies_only)}, Series: {len(series_only)}, Live: {len(live_items)}")

if __name__ == "__main__":
    main()
