#!/usr/bin/env python3
import concurrent.futures
import datetime as dt
import json
import os
import re
import sys
import time
from pathlib import Path
from urllib.parse import urljoin, urlparse, unquote, quote

import requests
from bs4 import BeautifulSoup

BASE = "https://kumarism.jp"
OUT_POSTS = Path("src/content/posts")
OUT_IMAGES = Path("public/images/wordpress")
MAX_IMAGE_BYTES = 90 * 1024 * 1024
PAGE_WORKERS = 6
IMAGE_WORKERS = 12
HEADERS = {"User-Agent": "Kumarism-Migration/1.0 (+https://github.com/kumarismweb/kumarism-claud)"}

def get(url, timeout=25, stream=False):
    return requests.get(url, headers=HEADERS, timeout=timeout, allow_redirects=True, stream=stream)

def sitemap_urls():
    r = get(BASE + "/post-sitemap.xml", timeout=40)
    r.raise_for_status()
    soup = BeautifulSoup(r.content, "xml")
    urls = [x.get_text(strip=True) for x in soup.find_all("loc")]
    return list(dict.fromkeys(u for u in urls if u.startswith(BASE + "/")))

def page_slug(url):
    p = unquote(urlparse(url).path).strip("/")
    return p.split("/")[-1] if p else ""

def fetch_page(url):
    try:
        r = get(url, timeout=35)
        if r.status_code != 200 or "text/html" not in r.headers.get("content-type", ""):
            return {"url": url, "error": f"HTTP {r.status_code} {r.headers.get('content-type','')}"}
        soup = BeautifulSoup(r.content, "html.parser")
        article = soup.select_one(".entry-content")
        if article is None:
            article = soup.select_one("article")
        if article is None:
            return {"url": url, "error": "article content selector not found"}
        title_el = soup.select_one(".entry-title") or soup.select_one("h1")
        title = title_el.get_text(" ", strip=True) if title_el else ""
        if not title:
            m = soup.select_one('meta[property="og:title"]')
            title = m.get("content", "").strip() if m else page_slug(url)
        desc_el = soup.select_one('meta[property="og:description"]') or soup.select_one('meta[name="description"]')
        description = desc_el.get("content", "").strip() if desc_el else ""
        date_el = soup.select_one('time[datetime]')
        date = date_el.get("datetime", "")[:10] if date_el else ""
        if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", date):
            date = ""
        author_el = soup.select_one('meta[name="author"]') or soup.select_one('meta[property="article:author"]')
        author = author_el.get("content", "").strip() if author_el else "Kumarism"
        cat_el = (soup.select_one('meta[property="article:section"]')
                  or soup.select_one('.post-categories a')
                  or soup.select_one('.cat-links a')
                  or soup.select_one('.entry-categories a'))
        category = cat_el.get("content", "").strip() if cat_el and cat_el.name == "meta" else (cat_el.get_text(" ", strip=True) if cat_el else "未分類")
        og = soup.select_one('meta[property="og:image"]')
        thumbnail = urljoin(url, og.get("content", "").strip()) if og and og.get("content") else ""
        return {
            "url": url, "slug": page_slug(url), "title": title,
            "description": description, "date": date or "2000-01-01",
            "author": author or "Kumarism", "category": category or "未分類",
            "thumbnail_url": thumbnail, "body": article,
        }
    except Exception as e:
        return {"url": url, "error": f"{type(e).__name__}: {e}"}

def image_candidates(img):
    candidates = []
    src = img.get("src") or img.get("data-src") or img.get("data-lazy-src")
    if src:
        candidates.append((1, src))
    for attr in ("srcset", "data-srcset"):
        value = img.get(attr, "")
        for part in value.split(","):
            bits = part.strip().split()
            if not bits:
                continue
            width = 0
            if len(bits) > 1:
                m = re.match(r"(\d+)w", bits[1])
                if m:
                    width = int(m.group(1))
            candidates.append((width, bits[0]))
    normalized = []
    for width, raw in candidates:
        u = urljoin(BASE, raw.strip())
        if urlparse(u).scheme not in ("http", "https"):
            continue
        path = urlparse(u).path.lower()
        if not re.search(r"\.(?:jpe?g|png|gif|webp|avif|svg)$", path):
            continue
        if "/wp-content/uploads/" not in urlparse(u).path:
            continue
        normalized.append((width, u))
    if not normalized:
        return ""
    # Prefer the largest reasonable srcset variant for article quality.
    under = [x for x in normalized if x[0] <= 1600 and x[0] > 0]
    chosen = max(under or normalized, key=lambda x: x[0])
    return chosen[1]

def image_relpath(url):
    path = unquote(urlparse(url).path)
    marker = "/wp-content/uploads/"
    if marker not in path:
        return None
    rel = path.split(marker, 1)[1].lstrip("/")
    parts = Path(rel).parts
    if not rel or any(p in ("", ".", "..") for p in parts):
        return None
    return Path("images/wordpress") / Path(*parts)

def download_image(url):
    rel = image_relpath(url)
    if rel is None:
        return {"url": url, "ok": False, "error": "unsupported upload path"}
    dest = Path("public") / rel
    if dest.exists() and dest.stat().st_size:
        return {"url": url, "ok": True, "path": "/" + rel.as_posix(), "size": dest.stat().st_size, "cached": True}
    try:
        r = get(url, timeout=40, stream=True)
        if r.status_code != 200:
            return {"url": url, "ok": False, "error": f"HTTP {r.status_code}"}
        ctype = r.headers.get("content-type", "").lower()
        if not ctype.startswith("image/"):
            return {"url": url, "ok": False, "error": f"not image: {ctype}"}
        dest.parent.mkdir(parents=True, exist_ok=True)
        tmp = dest.with_suffix(dest.suffix + ".part")
        size = 0
        with open(tmp, "wb") as f:
            for chunk in r.iter_content(1024 * 128):
                if not chunk:
                    continue
                size += len(chunk)
                if size > MAX_IMAGE_BYTES:
                    f.close()
                    tmp.unlink(missing_ok=True)
                    return {"url": url, "ok": False, "error": "over 90MB"}
                f.write(chunk)
        if size == 0:
            tmp.unlink(missing_ok=True)
            return {"url": url, "ok": False, "error": "empty file"}
        tmp.replace(dest)
        return {"url": url, "ok": True, "path": "/" + rel.as_posix(), "size": size}
    except Exception as e:
        return {"url": url, "ok": False, "error": f"{type(e).__name__}: {e}"}

def yaml_quote(s):
    return json.dumps(str(s), ensure_ascii=False)

def main():
    OUT_POSTS.mkdir(parents=True, exist_ok=True)
    urls = sitemap_urls()
    print(f"WordPress sitemap articles: {len(urls)}", flush=True)
    if not urls:
        raise RuntimeError("No article URLs found in post sitemap")

    pages = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=PAGE_WORKERS) as ex:
        futures = [ex.submit(fetch_page, u) for u in urls]
        for i, f in enumerate(concurrent.futures.as_completed(futures), 1):
            pages.append(f.result())
            if i % 25 == 0:
                print(f"Fetched article pages: {i}/{len(urls)}", flush=True)
    failed_pages = [p for p in pages if p.get("error")]
    pages = [p for p in pages if not p.get("error")]
    print(f"Article pages fetched: {len(pages)}; failed: {len(failed_pages)}", flush=True)
    if len(pages) < len(urls) * 0.95:
        raise RuntimeError(f"Too many article pages failed ({len(failed_pages)}); stopping before commit")

    # Build a mapping of old public article URLs to new article routes.
    route_map = {p["url"].rstrip("/") + "/": "/kumarism/articles/" + quote(p["slug"], safe="") + "/" for p in pages}

    # Collect one selected image per inline img plus each featured image.
    image_owner = {}
    for p in pages:
        body = p["body"]
        for img in body.select("img"):
            u = image_candidates(img)
            if u:
                image_owner.setdefault(u, set()).add(p["slug"])
        if p.get("thumbnail_url"):
            u = p["thumbnail_url"]
            if image_relpath(u):
                image_owner.setdefault(u, set()).add(p["slug"])
    image_urls = list(image_owner)
    print(f"Unique WordPress image URLs to fetch: {len(image_urls)}", flush=True)

    image_results = {}
    with concurrent.futures.ThreadPoolExecutor(max_workers=IMAGE_WORKERS) as ex:
        futures = {ex.submit(download_image, u): u for u in image_urls}
        for i, f in enumerate(concurrent.futures.as_completed(futures), 1):
            res = f.result()
            image_results[res["url"]] = res
            if i % 100 == 0:
                good = sum(1 for x in image_results.values() if x["ok"])
                print(f"Images checked: {i}/{len(image_urls)}; downloaded: {good}", flush=True)

    success_images = sum(1 for x in image_results.values() if x["ok"])
    missing_images = [x for x in image_results.values() if not x["ok"]]
    total_bytes = sum(x.get("size", 0) for x in image_results.values() if x["ok"])
    print(f"Images downloaded: {success_images}; unavailable: {len(missing_images)}; bytes: {total_bytes}", flush=True)

    # Convert each rendered article to a content file. Missing images are removed, not left broken.
    created = []
    used_names = set()
    for p in pages:
        body = p["body"]
        for bad in body.select("script,style,noscript"):
            bad.decompose()
        # Replace each inline image with a local path or remove it if unavailable.
        for img in list(body.select("img")):
            u = image_candidates(img)
            result = image_results.get(u) if u else None
            if result and result.get("ok"):
                img["src"] = "/kumarism/" + result["path"].lstrip("/")
                for attr in ("srcset", "data-srcset", "data-src", "data-lazy-src", "sizes", "loading"):
                    img.attrs.pop(attr, None)
            else:
                img.decompose()
        # Remove empty picture/figure wrappers left after failed image removal.
        for el in list(body.select("picture,figure")):
            if not el.get_text(" ", strip=True) and not el.select("img"):
                el.decompose()
        # Rewrite links to migrated articles and locally downloaded image files.
        for a in body.select("a[href]"):
            href = urljoin(BASE, a.get("href", ""))
            key = href.rstrip("/") + "/"
            if key in route_map:
                a["href"] = route_map[key]
            elif "/wp-content/uploads/" in urlparse(href).path:
                ir = image_results.get(href)
                if ir and ir.get("ok"):
                    a["href"] = "/kumarism/" + ir["path"].lstrip("/")
                elif a.select_one("img") is None and not a.get_text(" ", strip=True):
                    a.unwrap()
        # Remove empty paragraphs to avoid large gaps.
        for el in list(body.select("p")):
            if not el.get_text(" ", strip=True) and not el.select("img,iframe,video,table,hr"):
                el.decompose()

        thumb_url = p.get("thumbnail_url", "")
        thumb_res = image_results.get(thumb_url) if thumb_url else None
        thumb_path = ("/" + thumb_res["path"].replace("images/wordpress/", "images/wordpress/")) if thumb_res and thumb_res.get("ok") else ""
        # Use a local path in frontmatter; layout's sitePath adds the GitHub Pages base.
        if thumb_path:
            thumb_path = thumb_path

        desc = p["description"] or body.get_text(" ", strip=True)[:160]
        slug = p["slug"] or "article"
        filename_slug = slug
        n = 2
        while filename_slug in used_names or (OUT_POSTS / f"{filename_slug}.md").exists():
            filename_slug = f"{slug}-{n}"
            n += 1
        used_names.add(filename_slug)

        front = (
            "---\n"
            f"title: {yaml_quote(p['title'])}\n"
            f"slug: {yaml_quote(slug)}\n"
            f"description: {yaml_quote(desc)}\n"
            f"category: {yaml_quote(p['category'])}\n"
            f"publishedAt: {yaml_quote(p['date'])}\n"
            f"author: {yaml_quote(p['author'])}\n"
            f"thumbnail: {yaml_quote(thumb_path)}\n"
            "draft: false\n"
            "---\n\n"
        )
        html_body = body.decode_contents(formatter="html")
        (OUT_POSTS / f"{filename_slug}.md").write_text(front + html_body + "\n", encoding="utf-8")
        created.append({"slug": slug, "file": f"src/content/posts/{filename_slug}.md", "title": p["title"]})

    report = {
        "generatedAt": dt.datetime.now(dt.timezone.utc).isoformat(),
        "source": "https://kumarism.jp/post-sitemap.xml",
        "sitemapArticleCount": len(urls),
        "migratedArticleCount": len(created),
        "failedArticlePages": failed_pages,
        "uniqueImageUrls": len(image_urls),
        "downloadedImages": success_images,
        "unavailableImages": missing_images,
        "downloadedImageBytes": total_bytes,
        "articles": created,
    }
    Path("migration-report.json").write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Generated markdown articles: {len(created)}", flush=True)
    print("Migration report written to migration-report.json", flush=True)

if __name__ == "__main__":
    main()
