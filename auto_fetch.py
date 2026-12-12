import json
import os
import urllib.request

TMDB_KEY = "169ec5f5f94d37df29bb3803bcad89b2"
IMG_W500 = "https://image.tmdb.org/t/p/w500"
IMG_ORIG = "https://image.tmdb.org/t/p/original"

GENRE_MAP = {
    28: "أكشن", 12: "مغامرة", 16: "أنمي وكرتون", 35: "كوميديا", 80: "جريمة",
    99: "وثائقي", 18: "دراما", 10751: "عائلي", 14: "فانتازيا", 36: "تاريخي",
    27: "رعب", 10402: "موسيقى", 9648: "غموض", 10749: "رومانسي", 878: "خيال علمي",
    53: "إثارة", 10752: "حرب", 37: "غربي", 10759: "أكشن ومغامرة", 10765: "خيال علمي وفانتازيا"
}

def fetch_json(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=20) as resp:
        return json.loads(resp.read().decode("utf-8"))

def add_to_category(cat_list, cat_name, item):
    for cat in cat_list:
        if cat.get("name") == cat_name:
            if not any(x.get("title") == item["title"] for x in cat["items"]):
                cat["items"].insert(0, item)
            return
    cat_list.append({"name": cat_name, "items": [item]})

def main():
    db = {
        "app_name": "ServTV",
        "app_badge": "SERV TV",
        "logo_url": "",
        "site_icon_url": "",
        "whatsapp_number": "",
        "telegram_user": "",
        "telegram_channel": "",
        "default_player": "ask",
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
                db.update(existing)
        except Exception as e:
            print("Starting fresh movies.json:", e)

    sources = [
        ("trending", f"https://api.themoviedb.org/3/trending/all/day?api_key={TMDB_KEY}&language=ar&page=", 3),
        ("movie", f"https://api.themoviedb.org/3/movie/popular?api_key={TMDB_KEY}&language=ar&page=", 5),
        ("movie_ar", f"https://api.themoviedb.org/3/discover/movie?api_key={TMDB_KEY}&language=ar&with_original_language=ar&sort_by=popularity.desc&page=", 3),
        ("tv", f"https://api.themoviedb.org/3/tv/popular?api_key={TMDB_KEY}&language=ar&page=", 4),
        ("tv_ar", f"https://api.themoviedb.org/3/discover/tv?api_key={TMDB_KEY}&language=ar&with_original_language=ar&sort_by=popularity.desc&page=", 3),
    ]

    new_featured = []
    new_top10 = []

    for kind, base_url, pages in sources:
        for page in range(1, pages + 1):
            try:
                data = fetch_json(f"{base_url}{page}")
            except Exception as e:
                print(f"Skip {kind} page {page}: {e}")
                continue

            for r in data.get("results", []):
                is_tv = (r.get("media_type") == "tv") or kind.startswith("tv")
                title = r.get("title") or r.get("name") or r.get("original_title") or r.get("original_name")
                if not title or not r.get("poster_path"):
                    continue

                year = (r.get("release_date") or r.get("first_air_date") or "2026")[:4]
                g_ids = r.get("genre_ids") or [18]
                genre_name = GENRE_MAP.get(g_ids[0], "مسلسلات متنوعة" if is_tv else "أفلام متنوعة")

                item = {
                    "tmdb_id": r.get("id"),
                    "title": title,
                    "year": year,
                    "language": "عربي" if r.get("original_language") == "ar" else "مترجم",
                    "type": "مسلسل" if is_tv else "فيلم",
                    "rating": str(round(r.get("vote_average", 8.0), 1)),
                    "description": r.get("overview") or "مشاهدة ممتعة بأعلى جودة على ServTV.",
                    "poster_url": f"{IMG_W500}{r['poster_path']}",
                    "backdrop_url": f"{IMG_ORIG}{r['backdrop_path']}" if r.get("backdrop_path") else f"{IMG_ORIG}{r['poster_path']}",
                    "stream_url": ""
                }

                if is_tv:
                    if not any(s.get("title") == item["title"] for s in db["series"]):
                        db["series"].insert(0, item)
                    add_to_category(db["series_categories"], genre_name, item)
                else:
                    add_to_category(db["movie_categories"], genre_name, item)
                    if len(new_top10) < 10 and not any(t.get("title") == item["title"] for t in new_top10):
                        top_item = dict(item)
                        top_item["rank"] = len(new_top10) + 1
                        new_top10.append(top_item)
                    if len(new_featured) < 6 and r.get("backdrop_path") and not any(f.get("title") == item["title"] for f in new_featured):
                        new_featured.append(item)

    if new_featured:
        db["featured"] = new_featured
    if new_top10:
        db["top_10"] = new_top10

    with open("movies.json", "w", encoding="utf-8") as f:
        json.dump(db, f, ensure_ascii=False, indent=2)

    print("Successfully updated movies.json!")

if __name__ == "__main__":
    main()
