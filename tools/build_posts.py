#!/usr/bin/env python3
"""Build crt.rw posts: one template per category, filled from what's published in /admin.

Work case studies (admin -> Case studies, Supabase site_content.case_studies):
  every published work gets /<slug>/index.html from tools/templates/work.html,
  the /work/ grid is rebuilt from the same data, and the sitemap follows.
  A work that is unpublished or deleted keeps its URL as a redirect stub to /work/.

Reads Supabase with the public (publishable) key only. Never writes to Supabase.
If Supabase can't be reached, nothing is changed (the committed pages stay as they are).

Offers (admin -> Offers, site_content.cms_offers): every offer that is on gets /offer-<name>/ from
  tools/templates/offer.html; one that is switched off keeps its page but leaves Google (noindex) and the sitemap;
  one removed from the admin becomes a redirect to /offers/.

Services (docs/data/services.json, or site_content.cms_services once the admin has it): every service gets
  /<slug>/ from tools/templates/service.html, with its related work cards drawn from the published works.

Photos: with --images CACHE_DIR, admin photos get 800/1400 px copies under /img/w/ (see make_sizes).

Usage:  python3 tools/build_posts.py [--out docs] [--offline]
  --out      folder to write into (the deploy runs it on its _site copy)
  --offline  use docs/data/case-studies.json instead of Supabase (for testing)
"""
import argparse, html, json, os, re, sys, time, unicodedata, urllib.parse, urllib.request
from datetime import date

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TPL = os.path.join(ROOT, 'tools', 'templates')
SITE = 'https://crt.rw'
# admin case-study key -> URL slug, for works whose URL was renamed (same map as CRT_MOVED in site.js)
MOVED = {'work-mutoni-s-thesis-presentation': 'work-ever-retreat',
         'work-client-acquisition-ai-workshop': 'work-6figureclub-ai-workshop'}
GROUPS = ['business', 'events', 'weddings', 'photoshoots']

def rd(p):
    with open(p, encoding='utf-8') as f:
        return f.read()


def wr(p, text):
    with open(p, 'w', encoding='utf-8') as f:
        f.write(text)


esc = lambda s: html.escape(str(s if s is not None else ''), quote=True)


def cut(s, n):
    s = re.sub(r'\s+', ' ', str(s or '')).strip()
    return s if len(s) <= n else s[:n - 1].rsplit(' ', 1)[0] + '…'


def jdump(o):
    return json.dumps(o, ensure_ascii=False).replace('</', '<\\/')


def config(out):
    s = rd(os.path.join(out, 'crt-config.js'))
    url = re.search(r"SUPABASE_URL:\s*'([^']+)'", s).group(1)
    key = re.search(r"SUPABASE_ANON_KEY:\s*'([^']+)'", s).group(1)
    return url.rstrip('/'), key


def fetch_content(out, keys):
    url, key = config(out)
    req = urllib.request.Request(f"{url}/rest/v1/site_content?select=key,value&key=in.({','.join(keys)})",
                                 headers={'apikey': key, 'User-Agent': 'crt-build'})
    if not key.startswith('sb_'):
        req.add_header('Authorization', 'Bearer ' + key)
    with urllib.request.urlopen(req, timeout=30) as r:
        return {x['key']: x['value'] for x in json.load(r)}


def normalise(seed, live):
    """Same merge as site.js normalise() for v2 data: the admin copy wins, seed wedding days stay."""
    c = json.loads(json.dumps(seed or {}))
    if not live:
        return c
    seed_days, seed_day = c.get('days'), {p['url']: p['day'] for p in c.get('photos') or [] if p and p.get('day')}
    c.update(json.loads(json.dumps(live)))
    if not isinstance(live.get('days'), list) and isinstance(seed_days, list):
        c['days'] = seed_days
    for p in c.get('photos') or []:
        if p and 'day' not in p and p.get('url') in seed_day:
            p['day'] = seed_day[p['url']]
    return c


def with_copy(c, slug, cp, own):
    """Same as site.js withCopy(): a newer copy round (data/case-copy.json) wins over an older admin copy."""
    x = cp and cp.get('cases', {}).get(slug)
    if not c or not x or int((own or {}).get('copy_rev') or 0) >= int(x.get('rev') or cp.get('rev') or 0):
        return c
    o = dict(c)
    for k in ['title', 'category', 'kicker', 'headline', 'summary', 'card_line', 'brief', 'approach', 'results', 'gallery_title']:
        if k in x:
            o[k] = x[k]
    if x.get('facts'):
        o['facts'] = {**(c.get('facts') or {}), **x['facts']}
    return o


def url_of(c):
    u = c.get('url') if isinstance(c, dict) else c
    return u or ''


def stub(target, title, note):
    return (f'<!doctype html><html lang="en"><head><meta charset="utf-8"><title>{esc(title)} | CRT Media Agency</title>'
            f'<meta name="robots" content="noindex"><link rel="canonical" href="{SITE}/{target}/">'
            f'<meta http-equiv="refresh" content="0; url=../{target}/index.html">'
            f'<script>location.replace("../{target}/index.html" + location.search + location.hash)</script></head>'
            f'<body><p><a href="../{target}/index.html">{esc(note)}</a></p></body></html>\n')


def top_still(c):
    """The still of the highlight video, when it is at the top of the page instead of the cover photo (as site.js picks it)."""
    vids = c.get('videos') if isinstance(c.get('videos'), list) else [c['video']] if isinstance(c.get('video'), dict) else []
    v = next((x for x in vids if isinstance(x, dict) and x.get('url')), None)
    if c.get('top') == 'photo' or not v or re.search(r'instagram\.com/', v['url']):
        return ''
    own = v.get('poster') or ''
    if own and not v.get('poster_auto') and (v.get('poster_gallery') or not re.search(r'\.(mp4|webm|mov|m4v)(\?|$)', v['url'], re.I)):
        return own
    cv = c.get('cover') if isinstance(c.get('cover'), dict) else {}
    u = cv.get('url') or ''
    if u and any(u in (p.get('url'), p.get('sm')) and (p.get('w') or 0) > (p.get('h') or 0) for p in c.get('photos') or [] if p):
        return u
    return own or u


def phone_of(c):
    p = c.get('cover_phone')
    return (p.get('url') or '') if isinstance(p, dict) else ''


def cover_preload(c, img):
    """Preload the case-study cover in the same sizes site.js offers it, so the browser fetches it once, early."""
    cv = c.get('cover') if isinstance(c.get('cover'), dict) else {}
    u = cv.get('url') or ''
    still = top_still(c)
    if still:
        return f'<link rel="preload" as="image" data-seo href="{esc(still)}" fetchpriority="high">'
    if not u:
        return f'<link rel="preload" as="image" data-seo href="{esc(img)}" fetchpriority="high">' if img else ''
    if phone_of(c):
        return (f'<link rel="preload" as="image" data-seo href="{esc(phone_of(c))}" media="(max-width: 734px)" fetchpriority="high">'
                f'<link rel="preload" as="image" data-seo href="{esc(u)}" media="(min-width: 735px)" fetchpriority="high">')
    if cv.get('sm'):
        ss = f'{cv["sm"]} 800w, ' + (f'{cv["md"]} 1400w, ' if cv.get('md') else '') + f'{u} 2000w'
        return f'<link rel="preload" as="image" data-seo href="{esc(cv["sm"])}" imagesrcset="{esc(ss)}" imagesizes="(max-width: 760px) 266px, 100vw" fetchpriority="high">'
    return f'<link rel="preload" as="image" data-seo href="{esc(u)}" fetchpriority="high">'


def static_cover(c):
    """The case-study cover as site.js draws it (cover template: words left, photo right), written into the page so
    the photo shows before any script runs (LCP) and nothing moves when site.js redraws it in the same place."""
    cv = c.get('cover') if isinstance(c.get('cover'), dict) else {}
    u = cv.get('url') or ''
    title, kicker, head = c.get('title') or '', c.get('kicker') or '', c.get('headline') or ''
    eyebrow = ' · '.join(esc(x) for x in [title if head else '', kicker] if x).replace(' · ', '<span aria-hidden="true"> · </span>')
    h = head or title
    words = h.rsplit(' ', 1)
    h1 = esc(h)   # 2026-12-09: no coloured word in headlines
    img = ''
    if top_still(c):
        img = f'<figure class="cv-pic"><img src="{esc(top_still(c))}" alt="{esc(title)}" fetchpriority="high" referrerpolicy="no-referrer"></figure>'
    elif u:
        ss = (f' srcset="{esc(cv["sm"])} 800w, ' + (f'{esc(cv["md"])} 1400w, ' if cv.get('md') else '') + f'{esc(u)} 2000w" sizes="(max-width: 760px) 266px, 100vw"') if cv.get('sm') else ''
        pic = (f'<img src="{esc(u)}"{ss} alt="{esc(title)}" fetchpriority="high"'
               f' style="object-position:{esc(cv.get("pos") or "50% 50%")}">')
        if phone_of(c):
            pic = f'<picture><source media="(max-width: 734px)" srcset="{esc(phone_of(c))}">{pic}</picture>'
        img = f'<figure class="cv-pic">{pic}</figure>'
    return (f'<section class="cs3-hero cv cs3-static"><div class="cv-text">' + (f'<p class="cs3-client cv-label">{eyebrow}</p>' if eyebrow else '')
            + f'<h1>{h1}</h1>' + (f'<p class="cs3-lead cv-lead">{esc(c["summary"])}</p>' if c.get('summary') else '') + f'</div>{img}</section>')


def work_main(key, c, index):
    f = c.get('facts') or {}
    title, head = c.get('title') or '', c.get('headline') or c.get('title') or ''
    cover = c.get('cover') or {}
    pos = cover.get('pos')
    cimg = url_of(cover)
    focus = f' data-focus style="object-position:{esc(pos)};/*f*/"' if pos and pos != '50% 50%' else ''
    facts = ''.join(f'<div><dt>{l}</dt><dd>{esc(f[k])}</dd></div>' for l, k in
                    [('Client', 'client'), ('Type', 'type'), ('Location', 'location'), ('Date', 'date'), ('Services', 'services')] if f.get(k))
    text = ''.join(f'<p>{esc(c[k])}</p>' for k in ['summary', 'brief', 'approach'] if c.get(k))
    # The photo list before site.js draws the gallery: each photo waits (data-dsrc) until the page has loaded and it is
    # near the screen, so it never competes with the cover photo (LCP). site.js usually replaces the list first.
    photos = ''.join(f'<img src="{BLANK}" data-dsrc="{esc((SIZED.get(p["url"]) or {}).get("sm") or p["url"])}" alt="{esc(p.get("caption") or title)}" loading="lazy"'
                     + (f' width="{int(p["w"])}" height="{int(p["h"])}"' if p.get('w') and p.get('h') else '') + '>'
                     for p in c.get('photos') or [] if p and p.get('url'))
    sc = static_cover(c)   # one H1 per page: when the static hero shows the headline as H1, the fallback article repeats it as text
    art = (f'<article class="cs3-ssr"><p class="cs2-crumb"><a href="../work/index.html">← All work</a><span>·</span>{esc(c.get("kicker"))}</p>'
           f'<p class="cs2-client">{esc(title)}</p>' + (f'<p class="cs2-h1">{esc(head)}</p>' if sc else f'<h1>{esc(head)}</h1>')
           + (f'<img{focus} src="{BLANK}" data-dsrc="{esc(cimg)}" alt="{esc(title)}" loading="lazy">' if cimg else '')
           + f'<dl>{facts}</dl>{text}<div>{photos}</div></article>')
    data = jdump({'case': c, 'index': index})
    return (f'<main class="case-page cs2 cs3" id="main" data-case3="{esc(key)}">{sc}{art}'
            f'<script type="application/json" id="case3-data">{data}</script></main>')


# ---------------------------------------------------------------- photo sizes
# Work photos uploaded in /admin are kept full size on Supabase (about 2000 px). With --images DIR the build
# makes 800 px and 1400 px WebP copies of each one (once: DIR is a cache kept between deploys), serves them
# from /img/w/ and records them as photo.sm / photo.md, so phones load the small copy and the full-screen
# view still opens the original. Without Pillow or --images, nothing changes.
SIZES = {'sm': 800, 'md': 1400}
IMG_OPTS = {}
BLANK = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=='
SIZED = {}   # photo URL -> {'sm': '/img/w/…-800.webp', 'md': …}


def make_sizes(out, cases, pub):
    cache = IMG_OPTS.get('cache')
    if not cache:
        return 0
    try:
        from PIL import Image
    except ImportError:
        print('build_posts: Pillow not installed; photos keep one size.', file=sys.stderr)
        return 0
    import io
    from concurrent.futures import ThreadPoolExecutor
    os.makedirs(cache, exist_ok=True)
    jobs = {}
    for k in pub:
        c = cases[k]
        for p in (c.get('photos') or []) + [x for x in (c.get('cover'), c.get('card')) if isinstance(x, dict)]:
            u = (p or {}).get('url') or ''
            if u.startswith('https://') and '/storage/v1/object/public/' in u and not p.get('sm'):
                jobs.setdefault(u, []).append(p)
    for u in EXTRA_PHOTOS:   # offer covers and hero photos from /admin: same copies, used by site.js via crtSized()
        if u.startswith('https://') and '/storage/v1/object/public/' in u:
            jobs.setdefault(u, []).append({})

    def one(u):
        # named after the photo's Supabase path, so site.js can find a copy from the URL alone (crtSized)
        base = re.sub(r'\.\w+$', '', u.split('/storage/v1/object/public/', 1)[1].split('?')[0])
        if not re.fullmatch(r'[\w./-]+', base) or '..' in base:
            return u, None, 'unusual file name'
        names = {k: f'{base}-{w}.webp' for k, w in SIZES.items()}
        for n in names.values():
            os.makedirs(os.path.dirname(os.path.join(cache, n)), exist_ok=True)
        if not all(os.path.exists(os.path.join(cache, n)) for n in names.values()):
            im = None
            for wait in (0, 2, 6, 15):   # Supabase rate-limits bursts (HTTP 429): wait and try again
                time.sleep(wait)
                try:
                    with urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'crt-build'}), timeout=60) as r:
                        im = Image.open(io.BytesIO(r.read()))
                        im.load()
                    break
                except Exception as e:
                    err = str(e)
            if im is None:
                return u, None, err
            im = im.convert('RGB') if im.mode not in ('RGB', 'RGBA') else im
            for k, w in SIZES.items():
                x = im.copy()
                if x.width > w:
                    x = x.resize((w, round(x.height * w / x.width)), Image.LANCZOS)
                x.save(os.path.join(cache, names[k]), 'WEBP', quality=78, method=5)
        return u, names, None

    done = 0
    dest = os.path.join(out, 'img', 'w')
    os.makedirs(dest, exist_ok=True)
    with ThreadPoolExecutor(4) as ex:
        for u, names, err in ex.map(one, list(jobs)):
            if err:
                print(f'build_posts: photo skipped ({err}): {u}', file=sys.stderr)
                continue
            for k, n in names.items():
                src, dst = os.path.join(cache, n), os.path.join(dest, n)
                os.makedirs(os.path.dirname(dst), exist_ok=True)
                if not os.path.exists(dst):
                    with open(src, 'rb') as a, open(dst, 'wb') as b:
                        b.write(a.read())
            for p in jobs[u]:
                p['sm'], p['md'] = '/img/w/' + names['sm'], '/img/w/' + names['md']
            SIZED[u] = {k: '/img/w/' + n for k, n in names.items()}
            done += 1
    return done



def video_posters(out, cases, pub):
    """Every linked video gets a poster served from crt.rw (deploy-time, automatic for new videos):
    Google Drive: its thumbnail, downloaded once (Drive often refuses to show it on other sites).
    Instagram: Instagram images can't be shown on other sites, so the poster is one of the work's own photos;
    the reel itself loads only when someone presses play. Saved as video.poster."""
    cache = IMG_OPTS.get('cache')
    done = 0
    for k in pub:
        c = cases[k]
        photos = [p for p in c.get('photos') or [] if p and p.get('url')]
        vids = c.get('videos') if isinstance(c.get('videos'), list) else ([c['video']] if isinstance(c.get('video'), dict) else [])
        for i, v in enumerate(vids):
            if not isinstance(v, dict) or v.get('poster') or not v.get('url'):
                continue
            u = v['url']
            gd = re.search(r'drive\.google\.com/(?:file/d/|open\?id=|uc\?(?:export=\w+&)?id=)([\w-]{20,})', u)
            if gd and cache:
                try:
                    from PIL import Image
                    import io
                    name = f'v-{gd.group(1)}.webp'
                    cp = os.path.join(cache, name)
                    if not os.path.exists(cp):
                        req = urllib.request.Request(f'https://drive.google.com/thumbnail?id={gd.group(1)}&sz=w1280', headers={'User-Agent': 'Mozilla/5.0 crt-build'})
                        with urllib.request.urlopen(req, timeout=60) as r:
                            im = Image.open(io.BytesIO(r.read())); im.load()
                        im.convert('RGB').save(cp, 'WEBP', quality=78)
                    sm = name.replace('.webp', '-800.webp')
                    if not os.path.exists(os.path.join(cache, sm)):
                        x = Image.open(cp); x.thumbnail((800, 800)); x.save(os.path.join(cache, sm), 'WEBP', quality=78)
                    os.makedirs(os.path.join(out, 'img', 'w'), exist_ok=True)
                    for n in (name, sm):
                        with open(os.path.join(cache, n), 'rb') as a, open(os.path.join(out, 'img', 'w', n), 'wb') as b:
                            b.write(a.read())
                    v['poster'], v['poster_auto'] = '/img/w/' + name, 1
                    done += 1
                except Exception as e:
                    print(f'build_posts: Drive poster skipped ({e}): {u}', file=sys.stderr)
            elif re.search(r'instagram\.com/(?:[\w.]+/)?(?:reel|reels|p|tv)/', u) and photos:
                p = photos[(i * 3 + 1) % len(photos)]
                v['poster'], v['poster_auto'] = p.get('sm') or p['url'], 1
                done += 1
        if isinstance(c.get('video'), dict) and vids and c['video'].get('url') == vids[0].get('url') and vids[0].get('poster'):
            c['video']['poster'], c['video']['poster_auto'] = vids[0]['poster'], vids[0].get('poster_auto')
    return done


def build_work(out, content, today):
    seed = json.loads(rd(os.path.join(out, 'data', 'case-studies.json')))
    cp = json.loads(rd(os.path.join(out, 'data', 'case-copy.json')))
    built_seo = json.loads(rd(os.path.join(ROOT, 'tools', 'seo-built.json')))
    live = content.get('case_studies') or {}
    seo_items = content.get('cms_seo') or {}
    seo_items = seo_items.get('items', seo_items) if isinstance(seo_items, dict) else seo_items
    seo = {x.get('path'): x for x in seo_items or [] if isinstance(x, dict)}
    tpl = rd(os.path.join(TPL, 'work.html'))

    outcomes = json.loads(rd(os.path.join(out, 'data', 'outcomes.json'))).get('outcomes', {}) if os.path.exists(os.path.join(out, 'data', 'outcomes.json')) else {}
    cases = {}
    for key in sorted(set(seed) | set(live)):
        own = live.get(key)
        c = with_copy(normalise(seed.get(key), own), key, cp, own)
        if outcomes.get(key) and not c.get('outcome'):   # optional outcome line (admin field later, else data/outcomes.json)
            c['outcome'] = outcomes[key]
        if c.get('title'):
            cases[key] = c
    pub = [k for k, c in cases.items() if not c.get('deleted') and c.get('published') is not False
           and (url_of(c.get('cover')) or url_of(c.get('card')) or any(p and p.get('url') for p in c.get('photos') or []))]
    pub.sort(key=lambda k: (cases[k].get('order') if cases[k].get('order') is not None else 999, k))
    sized = make_sizes(out, cases, pub)
    for k in pub:   # covers stored with the site (assets/…) already have an -800 copy next to them
        cv = cases[k].get('cover')
        if isinstance(cv, dict) and not cv.get('sm') and re.match(r'^(\.\./)?/?assets/.+\.webp$', cv.get('url') or '') and not re.search(r'-\d{3,4}\.webp$', cv['url']):
            small = re.sub(r'\.webp$', '-800.webp', cv['url'])
            if os.path.exists(os.path.join(out, re.sub(r'^(\.\./|/)', '', small))):
                cv['sm'] = small
    vp = video_posters(out, cases, pub)
    if vp:
        print(f'build_posts: {vp} videos have a poster served from crt.rw')
    if sized:
        print(f'build_posts: {sized} photos have phone and laptop copies')
    index = [{'slug': k, 'page': True, 'title': cases[k].get('title'), 'kicker': cases[k].get('kicker'),
              'category': cases[k].get('category'), 'card': url_of(cases[k].get('card')) or url_of(cases[k].get('cover')),
              'cover': url_of(cases[k].get('cover')), 'published': True, 'order': cases[k].get('order'),
              'services': cases[k].get('services') or [], 'industries': cases[k].get('industries') or []} for k in pub]

    written = []
    for key in pub:
        c, slug = cases[key], MOVED.get(key, key)
        url = f'{SITE}/{slug}/'
        s = seo.get(f'/{slug}/') or {}
        b = built_seo.get(slug) or {}
        kicker = c.get('kicker') or 'Work'
        title = s.get('title') or b.get('title') or f"{c['title']}: {kicker}{'' if 'kigali' in kicker.lower() else ' in Kigali'} | CRT"
        desc = cut(s.get('description') or b.get('description') or c.get('summary') or c.get('card_line') or c.get('headline') or '', 160)
        img = url_of(c.get('cover')) or url_of(c.get('card')) or next((p['url'] for p in c.get('photos') or [] if p and p.get('url')), '')
        if img.startswith('../'):
            img = SITE + '/' + img[3:]
        head = c.get('headline') or c['title']
        crumbs = {'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [
            {'@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': SITE + '/'},
            {'@type': 'ListItem', 'position': 2, 'name': 'Work', 'item': SITE + '/work/'},
            {'@type': 'ListItem', 'position': 3, 'name': c['title'], 'item': url}]}
        loc = (c.get('facts') or {}).get('location') or 'Kigali'
        work = {'@context': 'https://schema.org', '@type': 'CreativeWork', 'name': f"{c['title']}: {head}", 'headline': head,
                'description': desc, 'url': url, 'genre': kicker, 'image': [img] if img else [],
                'creator': {'@id': SITE + '/#org', '@type': 'Organization', 'name': 'CRT Media Agency', 'url': SITE + '/'},
                'publisher': {'@id': SITE + '/#org', '@type': 'Organization', 'name': 'CRT Media Agency', 'url': SITE + '/'},
                'locationCreated': {'@type': 'Place', 'name': loc if 'rwanda' in loc.lower() else f'{loc}, Rwanda'}, 'inLanguage': 'en'}
        page = tpl
        for k, v in {'title': esc(title), 'desc': esc(desc), 'url': url, 'og_title': esc(f"{c['title']}: {head}"), 'image': esc(img),
                     'preload': cover_preload(c, img),
                     'jsonld_work': f'<script type="application/ld+json" data-seo="work">{jdump(work)}</script>',
                     'jsonld_crumbs': f'<script type="application/ld+json" data-seo="crumbs">{jdump(crumbs)}</script>',
                     'main': work_main(key, c, index)}.items():
            page = page.replace('{{' + k + '}}', v)
        os.makedirs(os.path.join(out, slug), exist_ok=True)
        wr(os.path.join(out, slug, 'index.html'), page)
        written.append(slug)

    # works that exist as pages but are no longer published -> redirect stub to /work/
    gone = []
    for key, c in cases.items():
        slug = MOVED.get(key, key)
        p = os.path.join(out, slug, 'index.html')
        if key not in pub and os.path.exists(p) and 'http-equiv="refresh"' not in rd(p):
            wr(p, stub('work', 'Our work', 'See our work.'))
            gone.append(slug)

    # renamed works: the old address becomes a redirect to the new one, never a second full copy (duplicate content)
    for old, new in MOVED.items():
        p = os.path.join(out, old, 'index.html')
        if old in pub and os.path.exists(p) and 'http-equiv="refresh"' not in rd(p):
            c = cases[old]
            wr(p, stub(new, c.get('title') or 'Our work', f'This page has moved: {c.get("title") or "see the work"}.'))

    build_work_grid(out, cases, pub)
    update_sitemap(out, [MOVED.get(k, k) for k in pub], gone + [MOVED.get(k, k) for k in cases if k not in pub] + list(MOVED), 'work-', today)
    return written, gone, cases, pub



def small_of(c):
    """The card picture: the work's card or cover, as its 800 px copy when the build made one."""
    u = url_of(c.get('card')) or url_of(c.get('cover')) or next((p['url'] for p in c.get('photos') or [] if p and p.get('url')), '')
    for p in (c.get('photos') or []) + [c.get('cover') or {}, c.get('card') or {}]:
        if isinstance(p, dict) and p.get('url') == u and p.get('sm'):
            return p['sm']
    return u


def card_html(key, c, existing):
    if key in existing:   # keep the hand-optimised image (local srcset) of cards that already exist
        a = existing[key]
        d = ' '.join(c.get('services') or []) or 'photography'
        a = re.sub(r'data-d="[^"]*"', f'data-d="{esc(d)}"', a, count=1)
        return re.sub(r'data-s="[^"]*"', f'data-s="{esc(" ".join(c.get("industries") or []))}"', a, count=1)
    slug = MOVED.get(key, key)
    img = small_of(c)
    d = ' '.join(c.get('services') or []) or 'photography'
    return (f'<a class="wk-card" href="../{slug}/index.html" data-slug="{esc(key)}" data-d="{esc(d)}" data-s="{esc(" ".join(c.get("industries") or []))}">'
            f'<div class="wk-img"><img src="{esc(img)}" alt="" width="600" height="750" loading="lazy" decoding="async"></div>'
            f'<div class="wk-body"><h3>{esc(c["title"])}</h3><span class="wk-kicker">{esc(c.get("kicker"))}</span></div></a>')


def build_work_grid(out, cases, pub):
    p = os.path.join(out, 'work', 'index.html')
    s = rd(p)
    existing = {}
    for m in re.finditer(r'<a class="wk-card"[^>]*data-slug="([^"]+)"[^>]*>.*?</a>(?=<a class="wk-card"|</div>)', s, re.S):
        existing.setdefault(m.group(1), re.sub(r' fetchpriority="high"', ' loading="lazy"', m.group(0)))
    first = True
    for g in GROUPS:
        keys = [k for k in pub if k not in OFF_GRID and g in [cases[k].get('category')] + list(cases[k].get('sections') or [])]
        cards = ''.join(card_html(k, cases[k], existing) for k in keys)
        cards = re.sub(r'(<img\b[^>]*?)\s(?:loading|fetchpriority)="[^"]*"', r'\1', cards)   # start clean (attributes piled up on rebuilds)
        while re.search(r'<img\b[^>]*\s(?:loading|fetchpriority)="', cards):
            cards = re.sub(r'(<img\b[^>]*?)\s(?:loading|fetchpriority)="[^"]*"', r'\1', cards)
        cards = re.sub(r'<img(?![^>]*\bloading=)', '<img loading="lazy"', cards)   # every card waits until it is near the screen…
        cards = re.sub(r'sizes="[^"]*"', 'sizes="(max-width: 760px) 50vw, (max-width: 1200px) 33vw, 25vw"', cards)
        if first and cards:   # …except the first row (2 on phones, 4 on desktop); the very first card loads first
            for i in range(4):
                cards = cards.replace(' loading="lazy"', ' loading="eager"' + (' fetchpriority="high"' if i == 0 else ''), 1)
            first = False
        s, n = re.subn(r'(<section class="wk-group" id="wk-' + g + r'" data-wk-group="' + g + r'">.*?<div class="wk-grid">).*?(</div></section>)',
                       lambda m: m.group(1) + cards + m.group(2), s, count=1, flags=re.S)
        s = re.sub(r'(id="wk-' + g + r'".*?data-wk-gcount>)\d*', lambda m: m.group(1) + str(len(keys)), s, count=1, flags=re.S)
    # preload the first card exactly as the card asks for it (same srcset and sizes), so it is fetched once
    fm = re.search(r'<a class="wk-card"[^>]*>.*?<img([^>]*)>', s, re.S)
    if fm:
        at = dict(re.findall(r'(srcset|sizes|src)="([^"]*)"', fm.group(1)))
        if at.get('src'):
            pl = (f'<link rel="preload" as="image" data-seo href="{at["src"]}"' + (f' imagesrcset="{at["srcset"]}" imagesizes="{at.get("sizes", "100vw")}"' if at.get('srcset') else '') + ' fetchpriority="high">')
            s, k = re.subn(r'<link rel="preload" as="image"[^>]*>', pl, s, count=1)
            if not k:
                s = s.replace('</head>', pl + '</head>', 1)
    # ItemList schema on /work/
    items = [{'@type': 'ListItem', 'position': i + 1, 'url': f'{SITE}/{MOVED.get(k, k)}/', 'name': cases[k]['title']} for i, k in enumerate(pub)]
    s = re.sub(r'("@type": "ItemList", "itemListElement": )\[.*?\](?=\})', lambda m: m.group(1) + json.dumps(items, ensure_ascii=False), s, count=1, flags=re.S)
    wr(p, s)


def update_sitemap(out, keep, drop, prefix, today):
    p = os.path.join(out, 'sitemap.xml')
    s = rd(p)
    for slug in drop:
        s = re.sub(r'<url><loc>' + re.escape(f'{SITE}/{slug}/') + r'</loc>.*?</url>\n?', '', s, flags=re.S)
    for slug in keep:
        if f'<loc>{SITE}/{slug}/</loc>' not in s:
            s = s.replace('</urlset>', f'<url><loc>{SITE}/{slug}/</loc><lastmod>{today}</lastmod><priority>0.6</priority></url>\n</urlset>')
    wr(p, s)


# ---------------------------------------------------------------- offers
# Offers retired on purpose (Phase 1, 2026-12-08): their URLs stay redirect stubs even if the admin still lists them.
RETIRED_OFFERS = {'offer-launch-bundle', 'offer-brand-starter-kit', 'offer-website-launch',
                  'offer-commercial-content-session', 'offer-event-social-bundle'}
OFFER_HERO = {'business': '/assets/work/cases/digital-axis/01.webp', 'events': '/assets/work/cases/old-mutual/08.webp',
              'weddings': '/assets/work/cases/wedding-sandra-mathias/06.webp'}
WA = 'https://wa.me/250796356035?text='


def slugify(s):
    s = unicodedata.normalize('NFKD', str(s or '').lower())
    return re.sub(r'[^a-z0-9]+', '-', s).strip('-')[:60].rstrip('-')


def offer_slug(o):
    """Same as site.js: the admin link (/offer-x/), else offer-<title words>."""
    m = re.search(r'/(offer-[a-z0-9-]+)/?(index\.html)?$', str(o.get('link') or ''), re.I)
    return m.group(1).lower() if m else 'offer-' + slugify(o.get('title') or o.get('id'))


def offer_on(o, today):
    return o.get('live') is not False and not (o.get('start') and today < o['start']) and not (o.get('end') and today > o['end'])


def rwf(n):
    return f'{int(n):,} RWF'


def rel(u):   # site path -> link from a page one folder deep
    return '..' + u if str(u).startswith('/') else str(u)


def absu(u):
    return SITE + u if str(u).startswith('/') else str(u)


def home_prices(out):
    """Home "Our services" list: each row's "From ... RWF" is copied from that service page's own price (sv-price),
    so a price changed on a service page shows on the home page too. A page without a price leaves the row as it is."""
    hp = os.path.join(out, 'index.html')
    if not os.path.exists(hp):
        return 0
    t, n = rd(hp), 0

    def one(m):
        nonlocal n
        sp = os.path.join(out, m.group(2), 'index.html')
        pm = re.search(r'<p class="sv-price">([^<]{3,60})</p>', rd(sp)) if os.path.exists(sp) else None
        if not pm:
            return m.group(0)
        n += 1
        return f'{m.group(1)}{pm.group(1)}</span>'
    t2 = re.sub(r'(<span class="svl-price" data-from="([\w-]+)">)[^<]*</span>', one, t)
    if t2 != t:
        wr(hp, t2)
    return n


def build_offers(out, content, today):
    items = content.get('cms_offers') or {}
    items = items.get('items', items) if isinstance(items, dict) else items
    seo_items = content.get('cms_seo') or {}
    seo_items = seo_items.get('items', seo_items) if isinstance(seo_items, dict) else seo_items
    seo = {x.get('path'): x for x in seo_items or [] if isinstance(x, dict)}
    tpl = rd(os.path.join(TPL, 'offer.html'))
    built, hidden, keep = [], [], set()
    for o in items or []:
        if not isinstance(o, dict) or not o.get('title'):
            continue
        slug = offer_slug(o)
        if slug in RETIRED_OFFERS or not re.fullmatch(r'offer-[a-z0-9-]+', slug):
            continue
        live = offer_on(o, today)
        p = os.path.join(out, slug, 'index.html')
        if not live and not os.path.exists(p):
            continue   # never built, not on: nothing to do
        keep.add(slug)
        old = rd(p) if os.path.exists(p) else ''
        fm = re.search(r'<script type="application/json" data-offer-fallback>(.*?)</script>', old, re.S)
        fb = json.loads(fm.group(1)) if fm else {}
        cat = o.get('cat') if o.get('cat') in OFFER_HERO else 'business'
        book = o.get('book') or (o.get('link') if o.get('link') and not re.search(r'/offer-', o['link']) else '') or fb.get('book') or f'/book/?s={cat}'
        hero = o.get('hero') or fb.get('hero') or OFFER_HERO[cat]
        wa = WA + urllib.parse.quote(f'Hi CRT, I saw the “{o["title"]}” offer and I’d like to know more.')
        price = o.get('price')
        per = f' / {o["per"]}' if o.get('per') else ''
        save = o.get('was') and price and o['was'] > price
        price_html = ('<p>' + (f'<small>{esc(o.get("price_label"))}</small>' if not save and price and o.get('price_label') else '')
                      + f'<strong>{esc(rwf(price) + per) if price else "Price on request"}</strong>'
                      + (f'<s><span class="sr-only">Usual price </span>{esc(rwf(o["was"]) + per)}</s><em>Save {round((o["was"] - price) / o["was"] * 100)}%</em>' if save else '') + '</p>')
        full = [x for x in (o.get('page_incl') or []) if x] or [f'{k}: {v}' for k, v in (fb.get('incl') or {}).items()] or [x for x in o.get('incl') or [] if x]
        lis = ''
        for i, line in enumerate(full):
            name, _, det = str(line).partition(': ')
            det = det or (fb.get('incl') or {}).get(name.strip(), '')
            lis += f'<li><span class="op-n">{i + 1:02d}</span><div><h3>{esc(name.strip())}</h3>' + (f'<p>{esc(det.strip())}</p>' if det else '') + '</div></li>'
        hz = SIZED.get(hero)   # admin photo with deploy copies: phones load the 800 px copy (same srcset as site.js draws)
        hss = f'{hz["sm"]} 800w, {hz["md"]} 1400w, {hero} 2000w' if hz else ''
        main = (f'<main id="main" data-offer-page><section class="ts-hero ts-cover op-hero"><img class="ts-bg" src="{esc(rel(hero))}"'
                + (f' srcset="{esc(hss)}" sizes="100vw"' if hss else '') + ' alt="" fetchpriority="high">'
                f'<div class="ts-top">' + (f'<span class="offer-page-badge">{esc(o["badge"])}</span>' if o.get('badge') else '')
                + f'<h1>{esc(o["title"])}</h1>' + (f'<p>{esc(o.get("hook"))}</p>' if o.get('hook') else '') + '</div>'
                f'<div class="ts-bottom"><div class="ts-facts op-hp">{price_html}</div><div class="ts-cta">'
                f'<a class="btn" href="{esc(wa)}" target="_blank" rel="noopener" data-track="lp_whatsapp">Chat on WhatsApp</a>'
                f'<a class="ts-ghost" href="{esc(rel(book))}" data-track="lp_primary_cta">Book</a></div></div></section>'
                + (f'<section class="op-deal" id="inquiry"><div class="op-wrap op-deal-in"><div class="op-deal-main"><h2 class="op-h2">What’s included.</h2><ol class="op-list">{lis}</ol></div></div></section>' if lis else '')
                + '</main>')
        url = f'{SITE}/{slug}/'
        s = seo.get(f'/{slug}/') or {}
        title = s.get('title') or f'{o["title"]} | CRT Media Agency, Kigali'
        desc = cut(s.get('description') or ' '.join(x for x in [o.get('hook'), (f'From {rwf(price)}{per}.' if price else ''), 'CRT Media Agency, Kigali.'] if x), 160)
        img = absu(o.get('cover') if str(o.get('cover') or '').startswith('http') else hero)
        svc = {'@context': 'https://schema.org', '@type': 'Service', 'name': o['title'], 'description': desc, 'url': url,
               'provider': {'@id': SITE + '/#org', '@type': 'ProfessionalService', 'name': 'CRT Media Agency', 'url': SITE + '/'},
               'areaServed': {'@type': 'Country', 'name': 'Rwanda'}}
        if price:
            svc['offers'] = {'@type': 'Offer', 'price': str(int(price)), 'priceCurrency': 'RWF', 'url': url,
                             'availability': 'https://schema.org/InStock' if live else 'https://schema.org/Discontinued'}
            if o.get('end'):
                svc['offers']['priceValidUntil'] = o['end']
        crumbs = {'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [
            {'@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': SITE + '/'},
            {'@type': 'ListItem', 'position': 2, 'name': 'Offers', 'item': SITE + '/offers/'},
            {'@type': 'ListItem', 'position': 3, 'name': o['title'], 'item': url}]}
        fallback = {'hero': hero, 'book': book, 'incl': fb.get('incl') or {}}
        page = tpl
        for k, v in {'title': esc(title), 'desc': esc(desc), 'url': url, 'image': esc(img),
                     'robots': '' if live else '<meta name="robots" content="noindex">',
                     'preload': (f'<link rel="preload" as="image" data-seo href="{esc(hz["sm"])}" imagesrcset="{esc(hss)}" imagesizes="100vw" fetchpriority="high">' if hss
                                 else f'<link rel="preload" as="image" data-seo href="{esc(rel(hero))}" fetchpriority="high">'),
                     'jsonld_offer': f'<script type="application/ld+json" data-seo="offer">{jdump(svc)}</script>',
                     'jsonld_crumbs': f'<script type="application/ld+json" data-seo="crumbs">{jdump(crumbs)}</script>',
                     'main': main, 'fallback': f'<script type="application/json" data-offer-fallback>{jdump(fallback)}</script>',
                     'wa': esc(wa), 'book': esc(rel(book))}.items():
            page = page.replace('{{' + k + '}}', v)
        os.makedirs(os.path.dirname(p), exist_ok=True)
        wr(p, page)
        (built if live else hidden).append(slug)
    # offer pages no longer in the admin at all -> redirect to /offers/
    gone = []
    for d in sorted(os.listdir(out)):
        p = os.path.join(out, d, 'index.html')
        if d.startswith('offer-') and d not in keep and os.path.exists(p) and 'http-equiv="refresh"' not in rd(p):
            wr(p, stub('offers', 'Offers', 'See our current offers.'))
            gone.append(d)
    update_sitemap(out, built, hidden + gone, 'offer-', today)
    return built, hidden, gone


# ---------------------------------------------------------------- services
# One template (tools/templates/service.html) for every service page. Content: site_content.cms_services when the
# admin has a Services section, else docs/data/services.json. The related work cards come from the published works.
def a_attr(href):   # booking links keep their quotes/escaping consistent
    return esc(href)


def build_services(out, content, cases, pub, today):
    data = content.get('cms_services')
    data = data.get('items', data) if isinstance(data, dict) else data
    if not data:
        data = json.loads(rd(os.path.join(out, 'data', 'services.json')))['services']
    tpl = rd(os.path.join(TPL, 'service.html'))
    built = []
    for sv in data:
        slug = sv.get('slug') or ''
        if not re.fullmatch(r'[a-z0-9-]+', slug) or sv.get('live') is False:
            continue
        _ex = os.path.join(out, slug, 'index.html')   # Pen redesign (2026-12-10): a service page already in the new design stays as committed
        if os.path.exists(_ex) and 'class="pd-hero"' in rd(_ex):
            built.append(slug); continue
        h = sv['hero']; im = h.get('image') or {}
        more = h.get('more')
        hero = (f'<section class="sv-hero"><div class="sv-hero-in"><h1>{esc(h["title"])}</h1>'
                + (f'<p class="lead">{esc(h["lead"])}</p>' if h.get('lead') else '')
                + (f'<p class="sv-price">{esc(h["price"])}</p>' if h.get('price') else '')
                + '<div class="sv-cta"><a class="btn" href="' + esc(WA + urllib.parse.quote(f'Hi CRT Media Agency, I’d like to know more about {sv.get("name") or h["title"]}.'))
                + '" target="_blank" rel="noopener" data-track="service_whatsapp">Chat on WhatsApp</a>'
                + f'<a class="sv-more" href="{esc(h["book"])}" data-track="service_primary_cta">Book ›</a></div></div>'
                + f'<figure class="sv-hero-img{" sv-contain" if h.get("contain", True) else ""}"><img src="{esc(im.get("src"))}"'
                + (f' srcset="{esc(im["srcset"])}" sizes="{esc(im.get("sizes") or "100vw")}"' if im.get('srcset') else '')
                + f' alt="{esc(im.get("alt"))}"' + (f' width="{esc(im["width"])}" height="{esc(im["height"])}"' if im.get('width') else '')
                + ' fetchpriority="high" decoding="async"></figure></section>')
        w = sv.get('work') or {}
        keys = [k for k in (w.get('works') or []) if k in pub] if w else []
        keys = [next((k for k, v in MOVED.items() if v == x), x) for x in keys]
        keys = [k for k in keys if k in cases and k in pub]
        cards = ''
        for k in keys:
            c = cases[k]
            img = small_of(c)
            cards += (f'<li><a class="cs2-more-card" href="../{MOVED.get(k, k)}/index.html"><span class="cs2-more-img">'
                      f'<img src="{esc(img)}" alt="{esc(c["title"])}: {esc((c.get("kicker") or "").lower())} by CRT" width="600" height="750" loading="lazy" decoding="async"></span>'
                      f'<span class="cs2-more-body"><strong>{esc(c["title"])}</strong><span class="cs2-label">{esc(c.get("kicker"))}</span></span></a></li>')
        work = (f'<section class="section svc-work" id="work-in-category"><div class="container"><div class="deal-group-head"><h2>{esc(w.get("title"))}</h2>'
                f'<p>{esc(w.get("intro"))} <a class="group-link" href="../work/index.html">All case studies →</a></p></div>'
                f'<ul class="cs2-more-grid{" is-two" if len(keys) == 2 else ""}">{cards}</ul></div></section>') if cards else ''
        inc = sv.get('included')
        inc_html = (f'<section class="section soft svc-inc" id="included"><div class="container content-split"><div><h2>{esc(inc["title"])}</h2>'
                    + (f'<p>{esc(inc["note"])}</p>' if inc.get('note') else '')
                    + f'<div class="cta-row" style="justify-content:flex-start"><a class="btn" href="{esc(inc.get("book") or h["book"])}" data-track="svc_included_book">Book</a></div></div>'
                    + '<div class="value-list">' + ''.join(f'<div class="value-item"><span class="value-icon">✓</span><p><strong>{esc(a)}</strong>{esc(b)}</p></div>' for a, b in inc.get('items') or [])
                    + '</div></div></section>') if inc else ''
        pl = sv.get('plans')
        pl_html = (f'<section class="section" id="plans"><div class="container"><div class="section-intro"><h2>{esc(pl["title"])}</h2>'
                   + (f'<p>{esc(pl["intro"])}</p>' if pl.get('intro') else '') + '</div><div class="card-grid">'
                   + ''.join(f'<article class="package-card{" featured" if x.get("featured") else ""}"><h3>{esc(x["name"])}</h3>'
                             f'<p class="package-price"><strong>{esc(x["price"])}</strong>' + (f' <small>{esc(x["per"])}</small>' if x.get('per') else '') + '</p>'
                             + (f'<p class="package-note">{esc(x["note"])}</p>' if x.get('note') else '')
                             + '<ul class="package-list">' + ''.join(f'<li>{esc(i)}</li>' for i in x.get('items') or []) + '</ul>'
                             + f'<div class="package-action"><a class="btn {"light" if x.get("featured") else "secondary"}"'
                             + (f' data-prefill-offer="{esc(x["prefill"])}" data-prefill-service="{esc(sv.get("name"))}"' if x.get('prefill') else '')
                             + f' href="{esc(x["book"])}">Book</a></div></article>' for x in pl.get('items') or [])
                   + '</div></div></section>') if pl else ''
        end = ''   # 2026-12-09: the closing call to action is the footer's (Tell us what you’re making.)
        url = f'{SITE}/{slug}/'
        seo = sv.get('seo') or {}
        title = seo.get('title') or f'{sv.get("name")} in Kigali | CRT Media Agency'
        desc = cut(seo.get('description') or h.get('lead') or '', 160)
        price_n = re.sub(r'[^0-9]', '', (re.search(r'[\d,]+', h.get('price') or '') or [''])[0])
        ld = [{'@context': 'https://schema.org', '@type': 'Service', 'name': sv.get('name') or h['title'], 'serviceType': sv.get('name'),
               'description': desc, 'url': url, 'areaServed': [{'@type': 'City', 'name': 'Kigali'}, {'@type': 'Country', 'name': 'Rwanda'}],
               'provider': {'@id': SITE + '/#org', '@type': 'ProfessionalService', 'name': 'CRT Media Agency', 'url': SITE + '/'}},
              {'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [
                  {'@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': SITE + '/'},
                  {'@type': 'ListItem', 'position': 2, 'name': 'Businesses', 'item': SITE + '/business/'},
                  {'@type': 'ListItem', 'position': 3, 'name': sv.get('name') or h['title'], 'item': url}]}]
        if price_n:
            ld[0]['offers'] = {'@type': 'Offer', 'price': price_n, 'priceCurrency': 'RWF', 'url': url}
        page = tpl
        for k, v in {'title': esc(title), 'desc': esc(desc), 'url': url,
                     'preload': f'<link rel="preload" as="image" data-seo href="{esc(im.get("src"))}"' + (f' imagesrcset="{esc(im["srcset"])}" imagesizes="{esc(im.get("sizes") or "100vw")}"' if im.get('srcset') else '') + ' fetchpriority="high">',
                     'jsonld': ''.join(f'<script type="application/ld+json">{jdump(x)}</script>' for x in ld),
                     'main': f'<main id="main">{hero}{work}{inc_html}{pl_html}{end}</main>'}.items():
            page = page.replace('{{' + k + '}}', v)
        os.makedirs(os.path.join(out, slug), exist_ok=True)
        wr(os.path.join(out, slug, 'index.html'), page)
        built.append(slug)
    update_sitemap(out, built, [], '', today)
    return built



def add_srcset(out):
    """Any page (home cards, service cards, hubs…) that shows an admin photo at full size gets the
    phone/laptop copies as srcset, so the browser picks the smallest one that is still sharp."""
    if not SIZED:
        return 0
    n = 0
    pat = re.compile(r'<img\b([^>]*?)\bsrc="(https://[^"]+/storage/v1/object/public/[^"]+)"([^>]*)>')
    for root, dirs, files in os.walk(out):
        dirs[:] = [d for d in dirs if d not in ('admin', 'img')]
        for fn_ in files:
            if not fn_.endswith('.html'):
                continue
            p = os.path.join(root, fn_)
            s = rd(p)

            def fix(m):
                nonlocal n
                pre, u, post = m.groups()
                z = SIZED.get(u)
                if not z or 'srcset=' in pre + post:
                    return m.group(0)
                n += 1
                return (f'<img{pre}src="{z["sm"]}" srcset="{z["sm"]} 800w, {z["md"]} 1400w, {u} 2000w" '
                        f'sizes="(max-width: 760px) 100vw, 50vw" data-full="{u}"{post}>')
            s2 = pat.sub(fix, s)
            if s2 != s:
                wr(p, s2)
    return n



def apply_fixes(out, content):
    """The admin fixes kept in site.js (CRT_FIXES): applied here too, so built pages match what visitors see.
    A fix applies only while the admin still holds the old value."""
    m = re.search(r'/\*FIXES\*/(.*?)/\*END\*/', rd(os.path.join(out, 'site.js')), re.S)
    if not m:
        return 0
    fixes, n = json.loads(m.group(1)), 0
    cases = content.get('case_studies')
    if isinstance(cases, dict):   # one object keyed by work slug
        for f in fixes:
            it = cases.get(f['match'].get('key')) if f['col'] == 'case_studies' else None
            if isinstance(it, dict) and all(it.get(k) == v for k, v in f['when'].items()):
                cases[f['match']['key']] = {**it, **f['set']}
                n += 1
    for key in ('cms_seo', 'cms_offers', 'cms_hero'):
        col = key[4:]
        box = content.get(key)
        items = box.get('items') if isinstance(box, dict) else box
        if not isinstance(items, list):
            continue
        for i, it in enumerate(items):
            if not isinstance(it, dict):
                continue
            for f in fixes:
                if f['col'] == col and all(it.get(k) == v for k, v in f['match'].items()) and all(it.get(k) == v for k, v in f['when'].items()):
                    items[i] = it = {**it, **f['set']}
                    n += 1
    return n


def busiest_box(im, ratio):
    """Crop box of the given width:height ratio, placed where the picture has the most detail (edge energy),
    so a share image keeps the people or product rather than sky or foliage. Ties go to the upper part."""
    from PIL import ImageFilter, ImageOps
    w, h = im.size
    small = ImageOps.grayscale(im).resize((max(1, w // 8), max(1, h // 8))).filter(ImageFilter.FIND_EDGES)
    sw, sh = small.size
    px = small.load()
    if w / h > ratio:   # too wide: slide horizontally
        cw = round(h * ratio); scw = max(1, round(cw / 8))
        cols = [sum(px[x, y] for y in range(sh)) for x in range(sw)]
        best = max(range(0, max(1, sw - scw + 1)), key=lambda i: (sum(cols[i:i + scw]), -abs(i - (sw - scw) / 2)))
        left = min(w - cw, best * 8)
        return (left, 0, left + cw, h)
    ch = round(w / ratio); sch = max(1, round(ch / 8))
    rows = [sum(px[x, y] for x in range(sw)) for y in range(sh)]
    best = max(range(0, max(1, sh - sch + 1)), key=lambda i: (sum(rows[i:i + sch]), -i))
    top = min(h - ch, best * 8)
    return (0, top, w, top + ch)


def og_images(out, content=None):
    """Share images (WhatsApp, LinkedIn, Facebook previews) must be 1200x630. At deploy, every page whose share
    image isn't about 1.9:1 gets a 1200x630 crop (kept in the image cache, so each is made once), and the page's
    share tags say the real size and carry an alt text. Only with --images (it needs Pillow and the cache)."""
    cache = IMG_OPTS.get('cache')
    if not cache:
        return 0
    try:
        from PIL import Image
    except ImportError:
        return 0
    import hashlib, io
    os.makedirs(os.path.join(cache, 'og'), exist_ok=True)
    os.makedirs(os.path.join(out, 'assets', 'og', 'p'), exist_ok=True)
    made, src_cache = 0, {}
    items = (content or {}).get('cms_seo') or {}
    items = items.get('items', items) if isinstance(items, dict) else items
    seo_img = {x.get('path'): x.get('image') for x in items or [] if isinstance(x, dict) and x.get('image')}

    def load(u):
        if u in src_cache:
            return src_cache[u]
        im = None
        try:
            if u.startswith(SITE + '/'):
                lp = os.path.join(out, u[len(SITE) + 1:].split('?')[0])
                if os.path.exists(lp):
                    im = Image.open(lp); im.load()
            elif u.startswith('https://') and '/storage/v1/object/public/' in u:
                with urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'crt-build'}), timeout=60) as r:
                    im = Image.open(io.BytesIO(r.read())); im.load()
        except Exception as e:
            print(f'build_posts: share image not read ({e}): {u}', file=sys.stderr)
        src_cache[u] = im
        return im

    for root, dirs, files in os.walk(out):
        dirs[:] = [d for d in dirs if d not in ('admin', 'img', 'assets', 'data', 'css', 'overlay', 'patch')]
        if 'index.html' not in files:
            continue
        p = os.path.join(root, 'index.html')
        h = rd(p)
        if 'http-equiv="refresh"' in h:
            continue
        m = re.search(r'<meta property="og:image" content="([^"]+)">', h)
        if not m:
            continue
        u = html.unescape(m.group(1))
        path = '/' + os.path.relpath(root, out).replace(os.sep, '/').strip('.').strip('/') + '/'
        path = '/' if path == '//' else path
        if seo_img.get(path):   # the share image chosen in /admin → Pages (SEO), if any
            u = seo_img[path] if seo_img[path].startswith('http') else SITE + seo_img[path]
        im = load(u)
        if im is None:
            continue
        w, hgt = im.size
        new_u, nw, nh = u, w, hgt
        if not (w >= 1200 and abs(w / hgt - 1200 / 630) < 0.06):
            key = hashlib.sha1(u.encode()).hexdigest()[:16]
            cp = os.path.join(cache, 'og', key + '.jpg')
            if not os.path.exists(cp):
                x = im.convert('RGB')
                tr = 1200 / 630
                x = x.crop(busiest_box(x, tr))   # the band with the most detail: faces, products, text
                x = x.resize((1200, 630), Image.LANCZOS)
                for q in (84, 76, 68):
                    x.save(cp, 'JPEG', quality=q, optimize=True, progressive=True)
                    if os.path.getsize(cp) <= 200 * 1024:
                        break
            rel = 'assets/og/p/' + key + '.jpg'
            with open(cp, 'rb') as a, open(os.path.join(out, rel), 'wb') as b:
                b.write(a.read())
            new_u, nw, nh = f'{SITE}/{rel}', 1200, 630
            made += 1
        t = re.search(r'<title>([^<]*)</title>', h)
        alt = html.unescape(t.group(1)).strip() if t else 'CRT Media Agency, Kigali'   # the page title describes the page and its picture
        alt = esc(alt)
        h = re.sub(r'(<meta property="og:image" content=")[^"]+(">)', lambda mm: mm.group(1) + esc(new_u) + mm.group(2), h, count=1)
        h = re.sub(r'(<meta name="twitter:image" content=")[^"]+(">)', lambda mm: mm.group(1) + esc(new_u) + mm.group(2), h, count=1)
        h = re.sub(r'<meta property="og:image:(?:width|height|alt)" content="[^"]*">', '', h)
        h = re.sub(r'<meta name="twitter:image:alt" content="[^"]*">', '', h)
        tags = (f'<meta property="og:image:width" content="{nw}"><meta property="og:image:height" content="{nh}">'
                f'<meta property="og:image:alt" content="{alt}"><meta name="twitter:image:alt" content="{alt}">')
        tag = f'<meta property="og:image" content="{esc(new_u)}">'
        h = h.replace(tag, tag + tags, 1)
        wr(p, h)
    return made


CLEAN_HREF = re.compile(r'(\shref=)(["\'])((?:https://(?:www\.)?crt\.rw/)?(?![a-z][a-z0-9+.-]*:|//|#)[^"\'<>]*?)(?:(?<=/)|(?<=["\']))index\.html(?=[?#"\'])')
ICONS = ('<link rel="icon" href="/assets/favicon-32.png" sizes="32x32" type="image/png">'
         '<link rel="manifest" href="/site.webmanifest">')


def clean_links(out):
    """Internal links point at folders (/book/), never at /book/index.html. Runs at deploy on every page,
    so pages added later get it too. The source keeps index.html links so the site also opens from a folder."""
    n = 0
    for dp, dn, fn in os.walk(out):
        if os.path.relpath(dp, out).split(os.sep)[0] == 'admin':
            dn[:] = []
            continue
        for f in fn:
            if not f.endswith('.html'):
                continue
            fp = os.path.join(dp, f)
            t = rd(fp)
            t2, k = CLEAN_HREF.subn(lambda m: m.group(1) + m.group(2) + (m.group(3) or './'), t)
            if 'favicon.svg' in t2 and 'site.webmanifest' not in t2:   # PNG icons + manifest next to the SVG icon
                t2 = re.sub(r'(<link rel="icon" href="[^"]*favicon\.svg"[^>]*>)', r'\1' + ICONS, t2, count=1)
            if t2 != t:
                wr(fp, t2)
                n += k
    return n


SKIP_TEXT = ('script', 'style', 'textarea', 'code', 'pre', 'noscript')
APOS = re.compile(r"(?<=[A-Za-z])(?:'|&#x27;|&#39;|&apos;)(?=[A-Za-z])")


def curly(t):
    """Curly apostrophes in visible text (Diane's -> Diane’s). Tags, attributes, scripts and styles are left alone."""
    parts = re.split(r'(<!--.*?-->|<[^>]*>)', t, flags=re.S)
    skip, n = None, 0
    for i in range(0, len(parts), 2):
        if i:
            tag = re.match(r'<(/?)([a-zA-Z]+)', parts[i - 1])
            if tag:
                name = tag.group(2).lower()
                if skip and tag.group(1) and name == skip:
                    skip = None
                elif not skip and not tag.group(1) and name in SKIP_TEXT:
                    skip = name
        if not skip:
            parts[i], k = APOS.subn('\u2019', parts[i])
            n += k
    return ''.join(parts), n


def typography(out):
    """Every built page gets curly apostrophes; the deploy fails if one is still straight (a bug in this step)."""
    fixed, left = 0, []
    for dp, dn, fn in os.walk(out):
        if os.path.relpath(dp, out).split(os.sep)[0] == 'admin':
            dn[:] = []
            continue
        for f in fn:
            if f.endswith('.html'):
                fp = os.path.join(dp, f)
                t = rd(fp)
                t2, k = curly(t)
                if k:
                    wr(fp, t2)
                    fixed += k
                if curly(t2)[1]:
                    left.append(os.path.relpath(fp, out))
    return fixed, left


def type_check(out):
    """CRT type system (final plan 2026-12-09): only 7 sizes exist. Every font-size in site.min.css must be one of
    var(--t-display|title1|title2|lead|body|small|label) (or inherit / 0); anything else fails the deploy."""
    css = rd(os.path.join(out, 'site.min.css'))
    ok = re.compile(r'^(var\(--t-(display|title1|title2|lead|body|small|label)\)|inherit|0)$')
    bad = [v.strip() for v in re.findall(r'font-size\s*:\s*([^;}!]+)', css) if not ok.match(v.strip())]
    for v in re.findall(r'[;{]\s*font\s*:\s*([^;}]+)', css):
        if re.sub(r'\s*!important$', '', v.strip()) != 'inherit' and not re.match(r'^(\d{3}\s+)?var\(--t-\w+\)', v.strip()):
            bad.append('font:' + v.strip())
    return bad


def main():
    rc = build()
    out = os.path.abspath(ARGS.out)
    if os.path.realpath(out) != os.path.realpath(os.path.join(ROOT, 'docs')):
        print(f'build_posts: {clean_links(out)} internal links now end in / instead of index.html')
        bad = type_check(out)
        if bad:
            print('build_posts: font sizes outside the CRT type system in site.min.css: ' + ', '.join(bad[:8]), file=sys.stderr)
            return 1
        fixed, left = typography(out)
        print(f'build_posts: {fixed} straight apostrophes made curly')
        if left:
            print('build_posts: straight apostrophes left in ' + ', '.join(left), file=sys.stderr)
            return 1
    return rc


def build():
    global ARGS
    ap = argparse.ArgumentParser()
    ap.add_argument('--out', default=os.path.join(ROOT, 'docs'))
    ap.add_argument('--offline', action='store_true')
    ap.add_argument('--images', metavar='CACHE_DIR', help='make phone/laptop copies of admin photos (needs Pillow)')
    a = ARGS = ap.parse_args()
    out = os.path.abspath(a.out)
    IMG_OPTS['cache'] = a.images
    if a.offline:
        content = {'case_studies': json.loads(rd(os.path.join(out, 'data', 'case-studies.json')))}
    else:
        try:
            content = fetch_content(out, ['case_studies', 'cms_seo', 'cms_offers', 'cms_services', 'cms_hero'])
        except Exception as e:
            print(f'build_posts: Supabase not reachable ({e}); keeping the committed pages.', file=sys.stderr)
            return 0
    fx = apply_fixes(out, content)
    for key in ('cms_offers', 'cms_hero'):   # every admin photo of an offer or hero slide (cover, hero, proof_img, image)
        box = content.get(key)
        for it in (box.get('items') if isinstance(box, dict) else box) or []:
            for v in (it.values() if isinstance(it, dict) else []):
                if isinstance(v, str) and re.search(r'/storage/v1/object/public/[\w./-]+\.(?:webp|jpe?g|png)$', v, re.I):
                    EXTRA_PHOTOS.add(v)
    if fx:
        print(f'build_posts: {fx} admin fixes from site.js applied')
    if not content.get('case_studies'):
        print('build_posts: no case studies returned; keeping the committed pages.', file=sys.stderr)
        return 0
    written, gone, cases, pub = build_work(out, content, date.today().isoformat())
    print(f'build_posts: {len(written)} work pages built; {len(gone)} turned into redirects: {", ".join(gone) or "none"}')
    print('build_posts: service pages built:', ', '.join(build_services(out, content, cases, pub, date.today().isoformat())))
    print(f'build_posts: home services list prices: {home_prices(out)} from the service pages')
    if content.get('cms_offers'):
        b, h, g = build_offers(out, content, date.today().isoformat())
        print(f'build_posts: offers on: {", ".join(b) or "none"}; off (noindex): {", ".join(h) or "none"}; redirected: {", ".join(g) or "none"}')
    if SIZED:
        print(f'build_posts: {add_srcset(out)} more pictures on other pages use the smaller copies')
    og = og_images(out, content)
    if og:
        print(f'build_posts: {og} share images cropped to 1200x630')
    return 0


ARGS = None
OFF_GRID = set()   # (empty since 2026-12-11: websites have their own tab) published works that are not cards on /work/ (same list as CRT_OFF_GRID in site.js)
EXTRA_PHOTOS = set()

if __name__ == '__main__':
    sys.exit(main())
