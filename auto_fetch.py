import json
import os
import re
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed

# 1. مصادر أفلام M3U (أضف هنا أي رابط M3U لأفلام VOD تحصل عليه)
MOVIE_M3U_SOURCES = [
    ("Pluto TV أفلام", "https://i.mjh.nz/PlutoTV/us.m3u8"),
    ("Plex أفلام", "https://i.mjh.nz/Plex/us.m3u8"),
    ("قنوات أفلام 24/7", "https://iptv-org.github.io/iptv/categories/movies.m3u"),
    # أضف روابط M3U الخاصة بالأفلام هنا بنفس الصيغة:
    # ("أفلام حديثة", "https://example.com/movies.m3u"),
]

# 2. مصادر البث المباشر M3U
LIVE_M3U_SOURCES = [
    ("قنوات عربية", "https://iptv-org.github.io/iptv/languages/ara.m3u"),
    ("قنوات السعودية", "https://iptv-org.github.io/iptv/countries/sa.m3u"),
    ("قنوات رياضية", "https://iptv-org.github.io/iptv/categories/sports.m3u"),
    ("Samsung TV Plus", "https://i.mjh.nz/SamsungTVPlus/us.m3u8"),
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
        req = urllib.request.Request(url, headers={**HEADERS, "Range": "bytes=0-1024"})
        with urllib.request.urlopen(req, timeout=5) as resp:
            if resp.getcode() in (200, 206, 301, 302):
                return item
    except Exception:
        return None
    return None

def parse_m3u_sources(sources_list, item_type="بث مباشر"):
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
                title = line[comma_idx + 1:].strip() if comma_idx > -1 else "بدون عنوان"
                raw_grp = group_m.group(1).strip() if (group_m and group_m.group(1).strip()) else ""
                grp = f"{default_group} • {raw_grp}" if raw_grp and raw_grp.lower() != "undefined" else default_group

                meta = {
                    "title": title[:65],
                    "poster_url": logo_m.group(1).strip() if logo_m else "",
                    "group": grp
                }
            elif line and not line.startswith("#") and meta:
                if line not in seen_urls and line.startswith("http"):
                    seen_urls.add(line)
                    raw_candidates.append({
                        "title": meta["title"],
                        "code": re.sub(r"[^A-Za-z0-9\u0600-\u06FF]", "", meta["title"])[:4].upper() or "M3U",
                        "type": item_type,
                        "year": "2026",
                        "language": "مباشر",
                        "poster_url": meta["poster_url"],
                        "backdrop_url": meta["poster_url"],
                        "stream_url": line,
                        "_group": meta["group"]
                    })
                meta = None

    verified = []
    groups = {}
    with ThreadPoolExecutor(max_workers=30) as executor:
        futures = [executor.submit(is_stream_alive, ch) for ch in raw_candidates]
        for fut in as_completed(futures):
            res = fut.result()
            if res:
                grp_name = res.pop("_group", "متنوع")
                verified.append(res)
                groups.setdefault(grp_name, []).append(res)

    categories = [{"name": g_name, "items": items} for g_name, items in groups.items()]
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

    # الحفاظ على إعدادات الهوية والتواصل فقط وحذف كل أفلام TMDB القديمة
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

    # سحب وفحص أفلام M3U فقط
    movies_list, movie_cats = parse_m3u_sources(MOVIE_M3U_SOURCES, item_type="فيلم")
    db["movie_categories"] = movie_cats
    db["featured"] = [m for m in movies_list if m.get("poster_url")][:6]
    db["top_10"] = [dict(m, rank=i + 1) for i, m in enumerate(movies_list[:10])]

    # سحب وفحص القنوات المباشرة فقط
    live_list, live_cats = parse_m3u_sources(LIVE_M3U_SOURCES, item_type="بث مباشر")
    db["live_channels"] = live_list
    db["live_categories"] = live_cats

    with open("movies.json", "w", encoding="utf-8") as f:
        json.dump(db, f, ensure_ascii=False, separators=(",", ":"))

    print(f"Done! M3U Movies: {len(movies_list)}, Live Channels: {len(live_list)}")

if __name__ == "__main__":
    main()
