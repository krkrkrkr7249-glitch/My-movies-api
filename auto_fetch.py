import json
import os
import re
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed

TMDB_KEY = "169ec5f5f94d37df29bb3803bcad89b2"
IMG_W500 = "https://image.tmdb.org/t/p/w500"
IMG_ORIG = "https://image.tmdb.org/t/p/original"

GENRE_MAP = {
    28: "أكشن", 12: "مغامرة", 16: "أنمي وكرتون", 35: "كوميديا", 80: "جريمة",
    99: "وثائقي", 18: "دراما", 10751: "عائلي", 14: "فانتازيا", 36: "تاريخي",
    27: "رعب", 10402: "موسيقى", 9648: "غموض", 10749: "رومانسي", 878: "خيال علمي",
    53: "إثارة", 10752: "حرب", 37: "غربي", 10759: "أكشن ومغامرة", 10765: "خيال علمي وفانتازيا"
}

M3U_SOURCES = [
    ("قنوات عربية", "https://iptv-org.github.io/iptv/languages/ara.m3u"),
    ("قنوات السعودية", "https://iptv-org.github.io/iptv/countries/sa.m3u"),
    ("قنوات الخليج", "https://iptv-org.github.io/iptv/countries/ae.m3u"),
    ("قنوات مصر", "https://iptv-org.github.io/iptv/countries/eg.m3u"),
    ("قنوات رياضية", "https://iptv-org.github.io/iptv/categories/sports.m3u"),
    ("قنوات أفلام 24/7", "https://iptv-org.github.io/iptv/categories/movies.m3u"),
    ("Pluto TV أفلام وترفيه", "https://i.mjh.nz/PlutoTV/us.m3u8"),
    ("Samsung TV Plus", "https://i.mjh.nz/SamsungTVPlus/us.m3u8"),
    ("قنوات عالمية مختارة", "https://raw.githubusercontent.com/Free-TV/IPTV/master/playlist.m3u8"),
]

HEADERS = {
    "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15"
}

def fetch_text(url, timeout=20):
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return resp.read().decode("utf-8", errors="ignore")

def fetch_tmdb_page(task):
    kind, base_url, page = task
    try:
        raw = fetch_text(f"{base_url}{page}", timeout=15)
        return kind, page, json.loads(raw).get("results", [])
    except Exception:
        return kind, page, []

def is_stream_alive(item):
    url = item.get("stream_url", "")
    if not url or not url.startswith("http"):
        return None
    try:
        req = urllib.request.Request(
            url,
            headers={**HEADERS, "Range": "bytes=0-1024"}
        )
        with urllib.request.urlopen(req, timeout=5) as resp:
            code = resp.getcode()
            chunk = resp.read(256)
            if code in (200, 206, 301, 302) and len(chunk) > 0:
                return item
    except Exception:
        return None
    return None

def fetch_and_verify_live_channels():
    raw_candidates = []
    seen_urls = set()

    for default_group, m3u_url in M3U_SOURCES:
        try:
            text = fetch_text(m3u_url, timeout=25)
        except Exception as e:
            print(f"Skip M3U {default_group}: {e}")
            continue

        lines = text.splitlines()
        meta = None

        for line in lines:
            line = line.strip()
            if line.startswith("#EXTINF"):
                logo_m = re.search(r'tvg-logo="([^"]*)"', line, re.I)
                group_m = re.search(r'group-title="([^"]*)"', line, re.I)
                comma_idx = line.rfind(",")
                title = line[comma_idx + 1:].strip() if comma_idx > -1 else "قناة مباشرة"
                raw_grp = group_m.group(1).strip() if (group_m and group_m.group(1).strip()) else ""

                # تمييز قنوات Pluto TV و Samsung TV Plus بوضوح
                if "Pluto TV" in default_group:
                    grp = f"Pluto TV • {raw_grp}" if raw_grp else default_group
                elif "Samsung TV" in default_group:
                    grp = f"Samsung TV • {raw_grp}" if raw_grp else default_group
                else:
                    grp = raw_grp or default_group

                meta = {
                    "title": title[:60],
                    "poster_url": logo_m.group(1).strip() if logo_m else "",
                    "group": grp
                }
            elif line and not line.startswith("#") and meta:
                if line not in seen_urls and line.startswith("http"):
                    seen_urls.add(line)
                    raw_candidates.append({
                        "title": meta["title"],
                        "code": re.sub(r"[^A-Za-z0-9\u0600-\u06FF]", "", meta["title"])[:4].upper() or "LIVE",
                        "poster_url": meta["poster_url"],
                        "stream_url": line,
                        "_group": meta["group"]
                    })
                meta = None

    print(f"Checking {len(raw_candidates)} streams for availability...")
    verified_channels = []
    groups = {}

    # فحص متوازي سريع (30 اتصالاً) لحذف الروابط المعطلة تلقائياً
    with ThreadPoolExecutor(max_workers=30) as executor:
        futures = [executor.submit(is_stream_alive, ch) for ch in raw_candidates]
        for fut in as_completed(futures):
            res = fut.result()
            if res:
                grp_name = res.pop("_group", "قنوات متنوعة")
                verified_channels.append(res)
                groups.setdefault(grp_name, []).append(res)

    live_categories = [{"name": g_name, "items": items} for g_name, items in groups.items()]
    print(f"Verified working streams: {len(verified_channels)} / {len(raw_candidates)}")
    return verified_channels, live_categories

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
        except Exception as e:
            print("Config load note:", e)

    sources = [
        ("trending", f"https://api.themoviedb.org/3/trending/all/day?api_key={TMDB_KEY}&language=ar&page=", 5),
        ("movie", f"https://api.themoviedb.org/3/movie/popular?api_key={TMDB_KEY}&language=ar&page=", 160),
        ("movie_top", f"https://api.themoviedb.org/3/movie/top_rated?api_key={TMDB_KEY}&language=ar&page=", 110),
        ("movie_now", f"https://api.themoviedb.org/3/movie/now_playing?api_key={TMDB_KEY}&language=ar&page=", 25),
        ("movie_ar", f"https://api.themoviedb.org/3/discover/movie?api_key={TMDB_KEY}&language=ar&with_original_language=ar&sort_by=popularity.desc&page=", 40),
        ("tv", f"https://api.themoviedb.org/3/tv/popular?api_key={TMDB_KEY}&language=ar&page=", 120),
        ("tv_top", f"https://api.themoviedb.org/3/tv/top_rated?api_key={TMDB_KEY}&language=ar&page=", 70),
        ("tv_ar", f"https://api.themoviedb.org/3/discover/tv?api_key={TMDB_KEY}&language=ar&with_original_language=ar&sort_by=popularity.desc&page=", 30),
    ]

    tasks = []
    for kind, base_url, pages in sources:
        for page in range(1, pages + 1):
            tasks.append((kind, base_url, page))

    results_by_order = {}
    with ThreadPoolExecutor(max_workers=12) as executor:
        futures = {executor.submit(fetch_tmdb_page, t): idx for idx, t in enumerate(tasks)}
        for fut in as_completed(futures):
            idx = futures[fut]
            results_by_order[idx] = fut.result()

    seen_movies = set()
    seen_series = set()
    movie_cats_map = {}
    series_cats_map = {}
    series_list = []
    new_featured = []
    new_top10 = []

    for idx in range(len(tasks)):
        kind, _, items = results_by_order.get(idx, ("", 0, []))
        for r in items:
            tmdb_id = r.get("id")
            if not tmdb_id or not r.get("poster_path"):
                continue

            is_tv = (r.get("media_type") == "tv") or kind.startswith("tv")
            title = (r.get("title") or r.get("name") or r.get("original_title") or r.get("original_name") or "").strip()
            if not title:
                continue

            year = (r.get("release_date") or r.get("first_air_date") or "2026")[:4]
            g_ids = r.get("genre_ids") or [18]
            genre_name = GENRE_MAP.get(g_ids[0], "مسلسلات متنوعة" if is_tv else "أفلام متنوعة")
            desc = (r.get("overview") or "").strip()
            if len(desc) > 220:
                desc = desc[:217] + "..."

            item = {
                "tmdb_id": tmdb_id,
                "title": title,
                "year": year,
                "language": "عربي" if r.get("original_language") == "ar" else "مترجم",
                "type": "مسلسل" if is_tv else "فيلم",
                "rating": str(round(r.get("vote_average", 8.0), 1)),
                "description": desc,
                "poster_url": f"{IMG_W500}{r['poster_path']}",
                "backdrop_url": f"{IMG_ORIG}{r['backdrop_path']}" if r.get("backdrop_path") else f"{IMG_W500}{r['poster_path']}",
                "stream_url": ""
            }

            if is_tv:
                if tmdb_id in seen_series:
                    continue
                seen_series.add(tmdb_id)
                series_list.append(item)
                series_cats_map.setdefault(genre_name, []).append(item)
            else:
                if tmdb_id in seen_movies:
                    continue
                seen_movies.add(tmdb_id)
                movie_cats_map.setdefault(genre_name, []).append(item)

                if len(new_top10) < 10:
                    top_item = dict(item)
                    top_item["rank"] = len(new_top10) + 1
                    new_top10.append(top_item)

                if len(new_featured) < 6 and r.get("backdrop_path"):
                    new_featured.append(item)

    db["featured"] = new_featured
    db["top_10"] = new_top10
    db["series"] = series_list
    db["movie_categories"] = [{"name": k, "items": v} for k, v in movie_cats_map.items()]
    db["series_categories"] = [{"name": k, "items": v} for k, v in series_cats_map.items()]

    # سحب القنوات المباشرة + Pluto TV + Samsung TV Plus مع فحص صلاحية كل رابط
    live_ch, live_cats = fetch_and_verify_live_channels()
    db["live_channels"] = live_ch
    db["live_categories"] = live_cats

    with open("movies.json", "w", encoding="utf-8") as f:
        json.dump(db, f, ensure_ascii=False, separators=(",", ":"))

    print(f"Completed! Movies: {len(seen_movies)}, Series: {len(seen_series)}, Working Live: {len(live_ch)}")

if __name__ == "__main__":
    main()
