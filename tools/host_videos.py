#!/usr/bin/env python3
"""Videos linked from Google Drive play on the first tap (Alain 2026-12-23).

Drive's own player always needs a second tap and ~4 MB before it shows, so the deploy (never a person's computer) makes
light copies of each Drive video the site uses and publishes them with the site:
    /video/<id>.mp4      up to 1280 px, for laptops        /video/<id>-sd.mp4   up to 854 px, for phones / data saver
    /video/<id>-loop.mp4 10 silent seconds (about 2 MB) that play at the top of the work page, plus its first frame .jpg
Then it writes data/video-files.json ({"gd:<id>": {url, sd, loop, poster, w, h}}, read by site.js) and turns the play buttons already
in the pages into file buttons. A new Drive link in the dashboard is picked up by the next deploy (daily at the latest).
Only files shared as "anyone with the link" can be read. Anything that fails or runs out of time keeps Drive's player.

Run: python3 tools/host_videos.py --out _site --cache .vidcache [--minutes 25]
"""
import argparse, glob, html, http.cookiejar, json, os, re, shutil, subprocess, sys, tempfile, time, urllib.parse, urllib.request

ID = r'drive\.google\.com/(?:file/d/|open\?id=|uc\?(?:export=\w+&(?:amp;)?)?id=)([\w-]{20,})'
MAX_SITE_MB = 600          # GitHub Pages allows 1 GB for the whole site
SIZES = (('', 1280, 23, '2800k'), ('-sd', 854, 25, '1000k'))


def used(out):
    """Drive ids in the pages, most used first."""
    n = {}
    for f in glob.glob(os.path.join(out, '**', 'index.html'), recursive=True):
        if os.sep + 'admin' + os.sep in f: continue
        for i in set(re.findall(ID, open(f, encoding='utf-8').read().replace('\\/', '/'))): n[i] = n.get(i, 0) + 1
    return sorted(n, key=lambda i: (-n[i], i))


def download(i, path, deadline):
    op = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()))
    op.addheaders = [('User-Agent', 'Mozilla/5.0 crt-build')]
    r = op.open('https://drive.google.com/uc?export=download&id=' + i, timeout=60)
    if 'text/html' in r.headers.get('Content-Type', ''):      # large file: Drive asks to confirm it can't be virus-scanned
        page = r.read().decode('utf-8', 'replace')
        q = dict(re.findall(r'<input type="hidden" name="([^"]+)" value="([^"]*)"', page))
        act = re.search(r'<form[^>]*action="(https://drive\.usercontent\.google\.com/[^"]+)"', page)
        if not act or not q: raise RuntimeError('not shared with "anyone with the link", or over its daily limit')
        r = op.open(html.unescape(act.group(1)) + '?' + urllib.parse.urlencode(q), timeout=60)
        if 'text/html' in r.headers.get('Content-Type', ''): raise RuntimeError('Drive did not return the file')
    with open(path, 'wb') as f:
        while True:
            b = r.read(1 << 20)
            if not b: break
            f.write(b)
            if time.time() > deadline: raise TimeoutError('time budget used up while downloading')


def probe(path):
    d = json.loads(subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries',
                                            'stream=width,height:format=duration', '-of', 'json', path]))
    return d['streams'][0]['width'], d['streams'][0]['height'], float(d['format']['duration'])


def preview(cache, i, deadline):
    """The silent loop for the top of the page (nobody should download a whole video just by opening it), and its first frame."""
    src = os.path.join(cache, i + '.mp4')
    length = probe(src)[2]
    start = max(0.0, min(length * 0.2, length - 10))
    loop, still = os.path.join(cache, i + '-loop.mp4'), os.path.join(cache, i + '.jpg')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{start:.2f}', '-t', '10', '-i', src, '-map', '0:v:0', '-an', '-c:v', 'libx264',
                    '-preset', 'medium', '-crf', '27', '-maxrate', '1600k', '-bufsize', '3200k', '-map_metadata', '-1',
                    '-movflags', '+faststart', loop + '.part.mp4'], check=True, timeout=max(30, deadline - time.time()))
    os.replace(loop + '.part.mp4', loop)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', loop, '-frames:v', '1', '-q:v', '4', still], check=True, timeout=60)


def convert(src, cache, i, deadline):
    for suf, side, crf, rate in SIZES:
        tmp = os.path.join(cache, i + suf + '.part.mp4')
        vf = f"scale='if(gte(iw,ih),min({side},iw),-2)':'if(gte(iw,ih),-2,min({side},ih))',format=yuv420p"
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-map', '0:v:0', '-map', '0:a:0?', '-vf', vf, '-c:v', 'libx264',
                        '-preset', 'medium', '-crf', str(crf), '-maxrate', rate, '-bufsize', str(int(rate[:-1]) * 2) + 'k',
                        '-c:a', 'aac', '-b:a', '128k' if not suf else '96k', '-ac', '2', '-map_metadata', '-1',
                        '-movflags', '+faststart', tmp], check=True, timeout=max(30, deadline - time.time()))
        os.replace(tmp, os.path.join(cache, i + suf + '.mp4'))
    # a cut-off download would make a short copy: both copies must be as long as the source
    want = probe(src)[2]
    for suf, *_ in SIZES:
        if abs(probe(os.path.join(cache, i + suf + '.mp4'))[2] - want) > 1.5: raise RuntimeError('copy is shorter than the original')


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--out', required=True); ap.add_argument('--cache', required=True); ap.add_argument('--minutes', type=float, default=25)
    a = ap.parse_args(); deadline = time.time() + a.minutes * 60; os.makedirs(a.cache, exist_ok=True)
    hosted, mb = {}, 0.0
    for i in used(a.out):
        files = [os.path.join(a.cache, i + s + '.mp4') for s, *_ in SIZES]
        extra = [os.path.join(a.cache, i + '-loop.mp4'), os.path.join(a.cache, i + '.jpg')]
        ok = os.path.join(a.cache, i + '.ok')                    # written last, so a half-made pair is never published
        try:
            if not (os.path.exists(ok) and all(os.path.exists(f) for f in files)):
                if time.time() > deadline - 60: print('host_videos:', i, 'left for the next deploy (time)'); continue
                with tempfile.TemporaryDirectory(dir=a.cache) as t:
                    src = os.path.join(t, 'src'); download(i, src, deadline); convert(src, a.cache, i, deadline)
                open(ok, 'w').close()
            if not all(os.path.exists(f) for f in extra): preview(a.cache, i, deadline)
            size = sum(os.path.getsize(f) for f in files + extra) / 1e6
            if mb + size > MAX_SITE_MB: print('host_videos:', i, 'skipped (site size limit)'); continue
            w, h, _ = probe(files[0]); mb += size
            os.makedirs(os.path.join(a.out, 'video'), exist_ok=True)
            for f in files + extra: shutil.copyfile(f, os.path.join(a.out, 'video', os.path.basename(f)))
            hosted[i] = {'url': f'/video/{i}.mp4', 'sd': f'/video/{i}-sd.mp4', 'loop': f'/video/{i}-loop.mp4', 'poster': f'/video/{i}.jpg', 'w': w, 'h': h}
        except Exception as e:
            print('host_videos:', i, "keeps Drive's player:", str(e)[:140])
    m = os.path.join(a.out, 'data', 'video-files.json')
    cur = json.load(open(m)) if os.path.exists(m) else {}
    cur.update({'gd:' + i: v for i, v in hosted.items()}); json.dump(cur, open(m, 'w'), indent=1)

    def button(b):
        i = re.search(ID, b.group(0)); v = hosted.get(i.group(1)) if i else None
        if not v or 'data-vf-kind="gd"' not in b.group(0): return b.group(0)
        s = re.sub(r'data-vf="[^"]*"', f'data-vf="{v["url"]}" data-vf-sd="{v["sd"]}"', b.group(0), count=1)
        return s.replace('data-vf-kind="gd"', 'data-vf-kind="file"')
    n = 0
    for f in glob.glob(os.path.join(a.out, '**', 'index.html'), recursive=True):
        s = open(f, encoding='utf-8').read(); t = re.sub(r'<button[^>]*class="vf[^>]*>', button, s)
        if t != s: open(f, 'w', encoding='utf-8').write(t); n += 1
    print(f'host_videos: {len(hosted)} of {len(used(a.out)) or len(hosted)} Drive videos hosted ({mb:.0f} MB), {n} pages switched')


if __name__ == '__main__':
    main()
