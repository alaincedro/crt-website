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

Usage:  python3 tools/build_posts.py [--out docs] [--offline]
  --out      folder to write into (the deploy runs it on its _site copy)
  --offline  use docs/data/case-studies.json instead of Supabase (for testing)
"""
import argparse, html, json, os, re, sys, unicodedata, urllib.parse, urllib.request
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
    photos = ''.join(f'<img src="{esc(p["url"])}" alt="{esc(p.get("caption") or title)}" loading="lazy"'
                     + (f' width="{int(p["w"])}" height="{int(p["h"])}"' if p.get('w') and p.get('h') else '') + '>'
                     for p in c.get('photos') or [] if p and p.get('url'))
    art = (f'<article class="cs3-ssr"><p class="cs2-crumb"><a href="../work/index.html">← All work</a><span>·</span>{esc(c.get("kicker"))}</p>'
           f'<p class="cs2-client">{esc(title)}</p><h1>{esc(head)}</h1>'
           + (f'<img{focus} src="{esc(cimg)}" alt="{esc(title)}" fetchpriority="high">' if cimg else '')
           + f'<dl>{facts}</dl>{text}<div>{photos}</div></article>')
    data = jdump({'case': c, 'index': index})
    return (f'<main class="case-page cs2 cs3" id="main" data-case3="{esc(key)}">{art}'
            f'<script type="application/json" id="case3-data">{data}</script></main>')


def build_work(out, content, today):
    seed = json.loads(rd(os.path.join(out, 'data', 'case-studies.json')))
    cp = json.loads(rd(os.path.join(out, 'data', 'case-copy.json')))
    built_seo = json.loads(rd(os.path.join(ROOT, 'tools', 'seo-built.json')))
    live = content.get('case_studies') or {}
    seo_items = content.get('cms_seo') or {}
    seo_items = seo_items.get('items', seo_items) if isinstance(seo_items, dict) else seo_items
    seo = {x.get('path'): x for x in seo_items or [] if isinstance(x, dict)}
    tpl = rd(os.path.join(TPL, 'work.html'))

    cases = {}
    for key in sorted(set(seed) | set(live)):
        own = live.get(key)
        c = with_copy(normalise(seed.get(key), own), key, cp, own)
        if c.get('title'):
            cases[key] = c
    pub = [k for k, c in cases.items() if not c.get('deleted') and c.get('published') is not False
           and (url_of(c.get('cover')) or url_of(c.get('card')) or any(p and p.get('url') for p in c.get('photos') or []))]
    pub.sort(key=lambda k: (cases[k].get('order') if cases[k].get('order') is not None else 999, k))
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
                     'preload': f'<link rel="preload" as="image" data-seo href="{esc(img)}" fetchpriority="high">' if img else '',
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

    build_work_grid(out, cases, pub)
    update_sitemap(out, [MOVED.get(k, k) for k in pub], gone + [MOVED.get(k, k) for k in cases if k not in pub], 'work-', today)
    return written, gone


def card_html(key, c, existing):
    if key in existing:   # keep the hand-optimised image (local srcset) of cards that already exist
        a = existing[key]
        d = ' '.join(c.get('services') or []) or 'photography'
        a = re.sub(r'data-d="[^"]*"', f'data-d="{esc(d)}"', a, count=1)
        return re.sub(r'data-s="[^"]*"', f'data-s="{esc(" ".join(c.get("industries") or []))}"', a, count=1)
    slug = MOVED.get(key, key)
    img = url_of(c.get('card')) or url_of(c.get('cover')) or next((p['url'] for p in c.get('photos') or [] if p and p.get('url')), '')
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
        keys = [k for k in pub if g in [cases[k].get('category')] + list(cases[k].get('sections') or [])]
        cards = ''.join(card_html(k, cases[k], existing) for k in keys)
        if first and cards:   # the very first card loads at once
            cards = cards.replace(' loading="lazy"', ' fetchpriority="high"', 1); first = False
        s, n = re.subn(r'(<section class="wk-group" id="wk-' + g + r'" data-wk-group="' + g + r'">.*?<div class="wk-grid">).*?(</div></section>)',
                       lambda m: m.group(1) + cards + m.group(2), s, count=1, flags=re.S)
        s = re.sub(r'(id="wk-' + g + r'".*?data-wk-gcount>)\d*', lambda m: m.group(1) + str(len(keys)), s, count=1, flags=re.S)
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
        main = (f'<main id="main" data-offer-page><section class="ts-hero ts-cover op-hero"><img class="ts-bg" src="{esc(rel(hero))}" alt="" fetchpriority="high" decoding="async">'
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
                     'preload': f'<link rel="preload" as="image" data-seo href="{esc(rel(hero))}" fetchpriority="high">',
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


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--out', default=os.path.join(ROOT, 'docs'))
    ap.add_argument('--offline', action='store_true')
    a = ap.parse_args()
    out = os.path.abspath(a.out)
    if a.offline:
        content = {'case_studies': json.loads(rd(os.path.join(out, 'data', 'case-studies.json')))}
    else:
        try:
            content = fetch_content(out, ['case_studies', 'cms_seo', 'cms_offers'])
        except Exception as e:
            print(f'build_posts: Supabase not reachable ({e}); keeping the committed pages.', file=sys.stderr)
            return 0
    if not content.get('case_studies'):
        print('build_posts: no case studies returned; keeping the committed pages.', file=sys.stderr)
        return 0
    written, gone = build_work(out, content, date.today().isoformat())
    print(f'build_posts: {len(written)} work pages built; {len(gone)} turned into redirects: {", ".join(gone) or "none"}')
    if content.get('cms_offers'):
        b, h, g = build_offers(out, content, date.today().isoformat())
        print(f'build_posts: offers on: {", ".join(b) or "none"}; off (noindex): {", ".join(h) or "none"}; redirected: {", ".join(g) or "none"}')
    return 0


if __name__ == '__main__':
    sys.exit(main())
