#!/usr/bin/env python3
"""Fetch, enhance, and wire real Wikimedia Commons HD photos for the other 6 departure cities (6x30 = 180 destinations)."""
import os
import re
import io
import json
import time
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from PIL import Image, ImageOps, ImageEnhance, ImageFilter

PROJ = '/Users/rojamzhou/Desktop/Travel Assistant'
JS_PATH = os.path.join(PROJ, 'preview', 'cities_data.js')
JSON_PATH = os.path.join(PROJ, 'data', 'weekend_all_7cities.json')
CACHE_DIR = os.path.join(PROJ, 'scripts', '_wiki_cache')
os.makedirs(CACHE_DIR, exist_ok=True)

UA = 'TravelAssistantBlindBox/1.0 (https://example.local; local-preview)'
BAD_WORDS = (
    'map', 'logo', 'icon', 'flag', 'diagram', 'chart', 'svg', 'stamp', 'poster',
    'coat_of_arms', 'plan', 'route', 'metro', 'subway', 'sign', 'ticket', 'book',
    'painting', 'drawing', 'coin', 'seal', 'banner', 'emblem', 'location', 'locator',
    'schema', 'graph', 'table', 'pdf', 'djvu', 'timeline', 'bus', 'station_sign',
    '纪念碑文', '地图', '标志', '图标', '线路图', '示意图', '平面图', '邮票', '海报', '招牌', '门票'
)
TARGET_KEYS = ['beijing', 'shenzhen', 'guangzhou', 'chengdu', 'xian', 'zhengzhou']


def safe_name(s: str) -> str:
    s = re.sub(r'[\\/:*?"<>|\s·•]+', '_', s).strip('_')
    return s[:24] or 'photo'


def http_get_json(url: str, timeout: int = 12):
    req = urllib.request.Request(url, headers={'User-Agent': UA})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode('utf-8', errors='replace'))


def http_get_bytes(url: str, timeout: int = 20) -> bytes:
    req = urllib.request.Request(url, headers={'User-Agent': UA})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return resp.read()


def is_good_title(title: str) -> bool:
    tl = title.lower()
    if not tl.endswith(('.jpg', '.jpeg', '.png')):
        return False
    for bw in BAD_WORDS:
        if bw in tl:
            return False
    return True


def search_wikimedia(query: str, limit: int = 8):
    params = urllib.parse.urlencode({
        'action': 'query',
        'format': 'json',
        'generator': 'search',
        'gsrsearch': f'{query} filetype:bitmap',
        'gsrnamespace': '6',
        'gsrlimit': str(limit),
        'prop': 'imageinfo',
        'iiprop': 'url|size|mime',
        'iiurlwidth': '1280',
    })
    url = f'https://commons.wikimedia.org/w/api.php?{params}'
    data = http_get_json(url)
    pages = (data.get('query') or {}).get('pages') or {}
    cands = []
    for p in pages.values():
        title = p.get('title', '')
        if not is_good_title(title):
            continue
        infos = p.get('imageinfo') or []
        if not infos:
            continue
        ii = infos[0]
        mime = ii.get('mime', '')
        if mime not in ('image/jpeg', 'image/png'):
            continue
        w = ii.get('width', 0)
        h = ii.get('height', 0)
        if w < 600 or h < 400:
            continue
        ratio = w / float(h)
        if ratio < 0.55 or ratio > 2.4:
            continue
        dl_url = ii.get('thumburl') or ii.get('url')
        if not dl_url:
            continue
        # Score: prefer high-res landscapes/near-square photographs
        score = min(w, 2000) / 100.0
        if 0.75 <= ratio <= 1.85:
            score += 10
        if any(k in title.lower() for k in ('view', 'sunset', 'night', 'scenery', 'landscape', 'temple', 'bridge', 'food', 'soup', 'noodle', 'dish')):
            score += 4
        cands.append((score, title, dl_url))
    cands.sort(key=lambda x: x[0], reverse=True)
    return cands


def enhance_and_save(raw: bytes, dst: str) -> bool:
    try:
        with Image.open(io.BytesIO(raw)) as im:
            im = ImageOps.exif_transpose(im)
            if im.mode != 'RGB':
                im = im.convert('RGB')
            w, h = im.size
            if w < 1000:
                scale = 1080.0 / float(w)
                im = im.resize((int(round(w * scale)), int(round(h * scale))), Image.Resampling.LANCZOS)
            elif w > 1600:
                scale = 1440.0 / float(w)
                im = im.resize((int(round(w * scale)), int(round(h * scale))), Image.Resampling.LANCZOS)
            im = ImageOps.autocontrast(im, cutoff=0.3)
            im = ImageEnhance.Color(im).enhance(1.12)
            im = ImageEnhance.Contrast(im).enhance(1.04)
            im = ImageEnhance.Brightness(im).enhance(1.03)
            im = im.filter(ImageFilter.UnsharpMask(radius=1.2, percent=65, threshold=3))
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            im.save(dst, 'JPEG', quality=92, optimize=True)
        return os.path.getsize(dst) > 15000
    except Exception:
        return False


def fetch_best_photo(queries: list, cache_key: str, used_titles: set):
    cache_file = os.path.join(CACHE_DIR, f'{safe_name(cache_key)}.jpg')
    if os.path.exists(cache_file) and os.path.getsize(cache_file) > 15000:
        with open(cache_file, 'rb') as f:
            return f.read(), 'CACHE'
    for q in queries:
        q = q.strip()
        if not q:
            continue
        try:
            cands = search_wikimedia(q, limit=8)
        except Exception:
            time.sleep(0.4)
            continue
        for _, title, url in cands:
            if title in used_titles:
                continue
            try:
                raw = http_get_bytes(url)
                if len(raw) < 15000:
                    continue
                # Validate image decodes cleanly
                with Image.open(io.BytesIO(raw)) as test_im:
                    test_im.verify()
                used_titles.add(title)
                with open(cache_file, 'wb') as cf:
                    cf.write(raw)
                return raw, title
            except Exception:
                continue
    return None, None


def process_one(task):
    key, d = task
    dest = d['dest']
    folder = d['folder']
    spot_main = d['spot'].split('+')[0].strip()
    spot_alt = d['spot'].split('+')[1].strip() if '+' in d['spot'] else ''
    food_main = re.split(r'[、,，]', d['food'])[0].strip()
    parts = [p.strip() for p in re.split(r'[·•/]', dest) if p.strip()]
    city_part = parts[0]
    sub_part = parts[-1] if len(parts) > 1 else ''

    used = set()
    spot_queries = [spot_main, dest, sub_part, spot_alt, city_part, f'{city_part} 风景']
    food_queries = [food_main, f'{city_part} {food_main}', f'{food_main} 美食', f'{city_part} 美食', spot_alt or city_part]

    pdir = os.path.join(PROJ, folder, 'photos')
    os.makedirs(pdir, exist_ok=True)
    spot_fn = f'01_{safe_name(spot_main)}.jpg'
    food_fn = f'02_美食_{safe_name(food_main)}.jpg'
    spot_dst = os.path.join(pdir, spot_fn)
    food_dst = os.path.join(pdir, food_fn)

    photos = []
    # Spot cover
    raw_spot, t_spot = fetch_best_photo(spot_queries, f'spot_{dest}_{spot_main}', used)
    if raw_spot and enhance_and_save(raw_spot, spot_dst):
        photos.append({
            'src': f'../{folder}/photos/{spot_fn}',
            'title': spot_main,
            'kind': 'spot'
        })
    # Food photo
    raw_food, t_food = fetch_best_photo(food_queries, f'food_{dest}_{food_main}', used)
    if raw_food and enhance_and_save(raw_food, food_dst):
        photos.append({
            'src': f'../{folder}/photos/{food_fn}',
            'title': food_main,
            'kind': 'food'
        })

    return key, d['index'], dest, photos, bool(raw_spot), bool(raw_food)


def main():
    with open(JS_PATH, 'r', encoding='utf-8') as f:
        js_text = f.read()
    prefix, rest = js_text.split('window.WEEKEND_CITY_DB =', 1)
    m = re.search(r'(\{.*\})(\s*;?\s*)$', rest, re.S)
    data = json.loads(m.group(1))
    suffix = m.group(2)

    tasks = []
    for k in TARGET_KEYS:
        for d in data[k]['destinations']:
            tasks.append((k, d))

    print(f'Starting fetch+enhance for {len(tasks)} destinations across 6 departure cities...')
    results = {}
    ok_spot = 0
    ok_food = 0
    t0 = time.time()
    with ThreadPoolExecutor(max_workers=6) as ex:
        futs = [ex.submit(process_one, t) for t in tasks]
        for idx, fut in enumerate(as_completed(futs), 1):
            k, di, dest, photos, hs, hf = fut.result()
            results[(k, di)] = photos
            if hs:
                ok_spot += 1
            if hf:
                ok_food += 1
            if idx % 15 == 0 or idx == len(tasks):
                print(f'  [{idx:3d}/{len(tasks)}] spot_ok={ok_spot} food_ok={ok_food} elapsed={time.time()-t0:.1f}s')

    # Write back into data
    missing = []
    total_photos = 0
    for k in TARGET_KEYS:
        for d in data[k]['destinations']:
            photos = results.get((k, d['index']), [])
            d['photos'] = photos
            total_photos += len(photos)
            if not photos:
                missing.append((k, d['dest']))

    new_js = prefix + 'window.WEEKEND_CITY_DB = ' + json.dumps(data, ensure_ascii=False, indent=2) + suffix
    with open(JS_PATH, 'w', encoding='utf-8') as f:
        f.write(new_js)
    with open(JSON_PATH, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)

    print(f'\n=== DONE ===')
    print(f'Total destinations processed: {len(tasks)}')
    print(f'Spot photos saved: {ok_spot}/{len(tasks)}')
    print(f'Food photos saved: {ok_food}/{len(tasks)}')
    print(f'Total new photos mounted: {total_photos}')
    print(f'Missing any photo: {len(missing)} -> {missing[:15]}')
    for k in ['shanghai'] + TARGET_KEYS:
        dests = data[k]['destinations']
        pcount = sum(len(x.get('photos', [])) for x in dests)
        covered = sum(1 for x in dests if x.get('photos'))
        print(f'  {k:10s}: {covered:2d}/{len(dests)} cities with photos | total={pcount}')


if __name__ == '__main__':
    main()
