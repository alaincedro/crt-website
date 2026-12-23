#!/usr/bin/env python3
"""Google ratings on the home page, kept up to date automatically (Alain 2026-12-23: "make it dynamic").

Listings live in <docs>/data/google-places.json:
    [{"name": "CRT Media Agency", "query": "CRT Media Agency, 1 KN 78 St, Kigali", "url": "https://..."},
     {"name": "Unicorn Studio - Kigali", "query": "Unicorn Studio Kigali", "url": "..."}]
With GOOGLE_PLACES_KEY set (free Google Places API key; a few calls a day stays inside Google's free monthly
allowance), each listing's rating and review count are fetched (Places API (New), Text Search) and saved to
<docs>/data/google-reviews.json. Without a key, or if Google can't be reached, the last saved numbers are kept.
A listing Google doesn't find, or with no reviews, is not shown (nothing entered = nothing shown).
Then the badge under "In our clients' words." in index.html is rewritten from the saved numbers.
Run: python3 redesign/google_reviews.py redesign/docs   (build_live.sh and the daily deploy run it)
"""
import json, os, re, sys, html, urllib.request

E = lambda s: html.escape(str(s or ''), quote=True)


def fetch(listing, key):
    body = json.dumps({'textQuery': listing['query'], 'maxResultCount': 1}).encode()
    req = urllib.request.Request('https://places.googleapis.com/v1/places:searchText', data=body, method='POST', headers={
        'Content-Type': 'application/json', 'X-Goog-Api-Key': key,
        'X-Goog-FieldMask': 'places.id,places.displayName,places.rating,places.userRatingCount,places.googleMapsUri'})
    with urllib.request.urlopen(req, timeout=15) as r:
        places = json.load(r).get('places') or []
    if not places: return None
    p = places[0]
    found = (p.get('displayName') or {}).get('text', '')
    # only accept the listing we asked for (first word of the name must match), never a lookalike business
    if listing['name'].split()[0].lower() not in found.lower(): return None
    return {'name': listing['name'], 'rating': p.get('rating'), 'count': p.get('userRatingCount') or 0,
            'url': listing.get('url') or p.get('googleMapsUri') or ''}


def badge(items):
    shown = [x for x in items if x.get('count') and x.get('rating')]
    if not shown: return '<div class="pd-gbadge" data-gr></div>'   # empty box kept: site.js fills it from the dashboard
    one = lambda x: (f'<a class="pd-gbadge-i" href="{E(x["url"])}" target="_blank" rel="noopener" data-track="google_reviews">'
                     f'<span class="st" aria-hidden="true">★★★★★</span><b>{float(x["rating"]):.1f}</b> on Google'
                     + (f'<span class="d"> · </span><span class="who">{E(x["name"])}</span>' if len(shown) > 1 else '')
                     + (f'<span class="n"> · {x["count"]} reviews ›</span></a>' if x['count'] >= 5 else '<span class="n"> · See on Google ›</span></a>'))   # "1 review" undersells; the count shows from 5 (2026-12-23 audit)
    return '<div class="pd-gbadge" data-gr>' + ''.join(one(x) for x in shown) + '</div>'


def from_dashboard(docs):
    """admin -> Content -> Reviews & client logos -> Google ratings (site_content.google_reviews), the free way to
    keep the numbers current (no paid API, Alain 2026-12-23). Returns the list, or None if not reachable/empty."""
    try:
        cfg = open(os.path.join(docs, 'crt-config.js'), encoding='utf-8').read()
        url = re.search(r"SUPABASE_URL\s*:\s*'([^']+)'", cfg).group(1).rstrip('/'); key = re.search(r"SUPABASE_ANON_KEY\s*:\s*'([^']+)'", cfg).group(1)
        h = {'apikey': key} if key.startswith('sb_') else {'apikey': key, 'Authorization': 'Bearer ' + key}
        with urllib.request.urlopen(urllib.request.Request(url + '/rest/v1/site_content?select=value&key=eq.google_reviews', headers=h), timeout=15) as r:
            rows = json.load(r)
        v = rows[0]['value'] if rows else None
        return [x for x in v if isinstance(x, dict) and x.get('name')] if isinstance(v, list) else None
    except Exception as e:
        print('google_reviews: dashboard not reachable (' + str(e)[:50] + ')'); return None


def apply(docs):
    lst = json.load(open(os.path.join(docs, 'data', 'google-places.json')))
    saved_f = os.path.join(docs, 'data', 'google-reviews.json')
    saved = json.load(open(saved_f)) if os.path.exists(saved_f) else []
    by = {x['name']: x for x in saved}
    dash = from_dashboard(docs)
    if dash is not None:   # the dashboard wins: numbers typed there are the current ones
        by = {x['name']: {'name': x['name'], 'rating': x.get('rating'), 'count': int(x.get('count') or 0), 'url': x.get('url') or (by.get(x['name']) or {}).get('url', '')} for x in dash}
        json.dump(list(by.values()), open(saved_f, 'w'), ensure_ascii=False, indent=1)
        lst = lst + [{'name': n} for n in by if n not in {l['name'] for l in lst}]
    key = os.environ.get('GOOGLE_PLACES_KEY', '').strip()
    if key:
        for l in lst:
            try:
                got = fetch(l, key)
                if got: by[l['name']] = got
                else: by.pop(l['name'], None)
            except Exception as e:
                print('google_reviews:', l['name'], 'kept last numbers (' + str(e)[:60] + ')')
        json.dump([by[l['name']] for l in lst if l['name'] in by], open(saved_f, 'w'), ensure_ascii=False, indent=1)
    items = [by[l['name']] for l in lst if l['name'] in by]
    f = os.path.join(docs, 'index.html'); s = open(f, encoding='utf-8').read()
    s = re.sub(r'<(?:div|a) class="pd-gbadge"[^>]*>.*?</(?:div|a)>(?=<div class="rv3)', '', s, flags=re.S)
    b = badge(items)
    s = s.replace('<div class="rv3 pd-rv2"', b + '<div class="rv3 pd-rv2"', 1)
    open(f, 'w', encoding='utf-8').write(s)
    # the same ratings next to the prices on Business, Events and Weddings (2026-12-23): fill their badge box
    for page in ('business', 'events', 'weddings'):
        pf = os.path.join(docs, page, 'index.html')
        if not os.path.exists(pf): continue
        t = open(pf, encoding='utf-8').read()
        t2 = re.sub(r'<div class="pd-gbadge" data-gr>(?:(?!</div>).)*</div>', lambda m: b, t, count=1, flags=re.S)
        if t2 != t: open(pf, 'w', encoding='utf-8').write(t2)
    print('google_reviews:', ', '.join(f'{x["name"]} {x["rating"]} ({x["count"]})' for x in items if x.get('count')) or 'nothing to show',
          '' if key else '(no GOOGLE_PLACES_KEY: last saved numbers)')


if __name__ == '__main__':
    apply(os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else 'redesign/docs'))
