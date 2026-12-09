#!/usr/bin/env node
/* CSS split (2026-12-09): each page type gets a small stylesheet with only the rules its pages use, so the
 * page waits for ~10 KB instead of the whole site.min.css. The full site.min.css still loads right after,
 * without blocking, so hover states, menus, pop-ups and anything rarer keep working exactly as before.
 *
 * How: every page of a type is opened in a real browser (phone, tablet, desktop width) after the admin
 * content is drawn; a rule is kept when one of its selectors matches something on any of those pages.
 * Run at deploy on the built site:  node tools/css_split.js _site
 * If anything fails, the pages are left as they were (one blocking site.min.css).
 * Needs: postcss + playwright (or playwright-core with CHROME_PATH set). */
const fs = require('fs'), path = require('path'), http = require('http');

const SITE = path.resolve(process.argv[2] || 'docs');
// [width, height, phone, has the visitor already answered the cookie notice?]
const WIDTHS = [[390, 844, true, false], [820, 1180, true, true], [1280, 900, false, false], [1440, 900, false, true]];

function typeOf(rel, services){
  const p = '/' + rel.replace(/index\.html$/, '');
  if(p === '/') return 'home';
  if(p === '/work/') return 'work';
  if(/^\/work-|^\/case\//.test(p)) return 'case';
  if(/^\/offer-|^\/offer\//.test(p)) return 'offer';
  if(services.includes(p.replace(/\//g, ''))) return 'service';
  if(/^\/(business|events|weddings|print)\//.test(p)) return 'hub';
  if(/^\/(privacy|terms)\//.test(p)) return 'legal';
  const one = p.replace(/\//g, '');
  return /^[a-z0-9-]+$/.test(one) ? one : null;   // offers, about, book, call, review …: their own file
}

function pages(){
  const out = [];
  (function walk(d){
    for(const f of fs.readdirSync(d)){
      const p = path.join(d, f), rel = path.relative(SITE, p).split(path.sep).join('/');
      if(fs.statSync(p).isDirectory()){ if(!['admin', 'img', 'assets', 'data', 'css', 'overlay', 'patch'].includes(f)) walk(p); continue; }
      if(f !== 'index.html') continue;
      const html = fs.readFileSync(p, 'utf8');
      if(/http-equiv="refresh"/.test(html) || !/site\.min\.css/.test(html)) continue;
      out.push(rel);
    }
  })(SITE);
  return out;
}

const strip = s => s
  .replace(/::?(before|after|placeholder|selection|marker|first-line|first-letter|backdrop|file-selector-button|-webkit-[\w-]+|-moz-[\w-]+)(\([^)]*\))?/g, '')
  .replace(/:(hover|focus-visible|focus-within|focus|active|visited|target|link|any-link|autofill|-webkit-autofill)\b/g, '')
  .trim().replace(/[>+~,\s]+$/, '') || '*';

function serve(){
  const types = {'.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2'};
  const srv = http.createServer((q, r) => {
    let u = decodeURIComponent(q.url.split('?')[0]); if(u.endsWith('/')) u += 'index.html';
    const f = path.join(SITE, u);
    if(!f.startsWith(SITE) || !fs.existsSync(f) || fs.statSync(f).isDirectory()){ r.writeHead(404); return r.end(); }
    r.writeHead(200, {'Content-Type': types[path.extname(f)] || 'application/octet-stream'}); fs.createReadStream(f).pipe(r);
  });
  return new Promise(res => srv.listen(0, '127.0.0.1', () => res(srv)));
}

// Cover photos (2026-12-09): on pages without a photo of their own, site.js adds the cover picture after it runs,
// so the browser finds the page's biggest image late (LCP). Each page is opened once; when its cover photo isn't in
// the page's HTML, a preload with the same srcset/sizes goes into <head>, so the photo starts loading with the page.
async function preloadCovers(browser, port, rels){
  const ctx = await browser.newContext({viewport: {width: 390, height: 844}, isMobile: true, hasTouch: true});
  let added = 0, laid = 0;
  try{
    for(const rel of rels){
      const f = path.join(SITE, rel); let html = fs.readFileSync(f, 'utf8');
      const pg = await ctx.newPage();
      try{
        await pg.goto(`http://127.0.0.1:${port}/${rel.replace(/index\.html$/, '')}`, {waitUntil: 'load', timeout: 45000});
        await pg.waitForTimeout(600);
        // offer pages: the whole page as site.js draws it from /admin (with its data-drawn signature), so it shows at once
        const om = await pg.evaluate(() => { const m = document.querySelector('main[data-offer-page][data-drawn]'); return m ? m.outerHTML : ''; });
        const ms = html.indexOf('<main id="main" data-offer-page'), me = ms < 0 ? -1 : html.indexOf('</main>', ms);
        if(om && ms > 0 && me > ms && !/[?&]o=/.test(rel)){ html = html.slice(0, ms) + om + html.slice(me + '</main>'.length); fs.writeFileSync(f, html); laid++; }
        // the hero as site.js lays it out (cover template): saved into the page, so it shows before the script runs
        const sec = om ? '' : await pg.evaluate(() => { const s = document.querySelector('main>section.cv:not(.cs3-hero):not(.hero-home)'); return s && s === document.querySelector('main>section') ? s.outerHTML : ''; });
        const mi = html.indexOf('<main'), m = mi < 0 ? null : html.slice(mi).match(/<section class="([^"]*)"[^>]*>/);
        const st = m ? mi + m.index : -1, en = st < 0 ? -1 : html.indexOf('</section>', st);
        if(sec && m && st > 0 && en > st && !/\bcv\b/.test(m[1]) && /\b(page-hero|landing-hero|sv-hero|ab2-hero|st-head|legal-hero|op-hero)\b/.test(m[1])
           && !html.slice(st + 8, en).includes('<section')){
          html = html.slice(0, st) + sec + html.slice(en + '</section>'.length); fs.writeFileSync(f, html); laid++;
        }
        const c = await pg.evaluate(() => { const i = document.querySelector('main>section.cv .cv-pic img'); return i && {src: i.getAttribute('src'), srcset: i.getAttribute('srcset') || '', sizes: i.getAttribute('sizes') || ''}; });
        if(c && c.src && !/^data:/.test(c.src) && !html.includes('src="' + c.src + '"') && !/<link rel="preload" as="image"/.test(html)){
          const e = x => x.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
          const tag = `<link rel="preload" as="image" href="${e(c.src)}"` + (c.srcset ? ` imagesrcset="${e(c.srcset)}" imagesizes="${e(c.sizes)}"` : '') + ' fetchpriority="high">';
          html = html.replace(/<link rel="stylesheet"/, tag + '<link rel="stylesheet"');
          if(html.includes(tag)){ fs.writeFileSync(f, html); added++; }
        }
      }catch(e){ console.log(`css_split: ${rel} cover not checked (${e.message.split('\n')[0]})`); }
      await pg.close();
    }
  } finally { await ctx.close(); }
  console.log(`css_split: ${laid} heroes saved in their cover layout; ${added} pages preload the cover photo site.js adds`);
}

// /offers/ (2026-12-09): the offer cards come from /admin, and the built-in cards stay hidden until they arrive (up to
// 2.5 s on a slow phone). Here the page is opened once, site.js draws the admin's offers, and that section is saved
// into the built page, so visitors see the right offers at once (site.js still redraws them with the newest data).
// If anything is off, the page is left as it was.
async function prerenderOffers(browser, port){
  const f = path.join(SITE, 'offers', 'index.html');
  if(!fs.existsSync(f)) return;
  const html = fs.readFileSync(f, 'utf8');
  const start = html.indexOf('<section class="section offers2" id="offers" data-offer-filter>'), end = start < 0 ? -1 : html.indexOf('</section>', start);
  if(start < 0 || end < 0 || html.slice(start + 8, end).includes('<section')){ console.log('css_split: /offers/ not prerendered (section not found)'); return; }
  const ctx = await browser.newContext({viewport: {width: 1280, height: 900}});
  try{
    const pg = await ctx.newPage();
    await pg.goto(`http://127.0.0.1:${port}/offers/`, {waitUntil: 'load', timeout: 45000});
    await pg.waitForSelector('[data-offer-filter].cms-ready', {timeout: 15000});
    await pg.waitForTimeout(500);
    const sec = await pg.evaluate(() => {
      const s = document.querySelector('[data-offer-filter]').cloneNode(true);
      if(!s.querySelector('[data-cms]')) return '';
      s.querySelectorAll('article[data-cat][hidden]').forEach(a => a.removeAttribute('hidden'));   // the "All" tab shows everything
      return s.outerHTML;
    });
    if(!sec || !/^<section class="section offers2[^"]*" id="offers" data-offer-filter/.test(sec)){ console.log('css_split: /offers/ not prerendered (no admin offers drawn)'); return; }
    fs.writeFileSync(f, html.slice(0, start) + sec + html.slice(end + '</section>'.length));
    console.log('css_split: /offers/ prerendered with the admin offers');
  }catch(e){ console.log('css_split: /offers/ not prerendered (' + e.message.split('\n')[0] + ')'); }
  finally{ await ctx.close(); }
}

(async () => {
  let postcss, chromium;
  try{ postcss = require('postcss'); }catch(e){ console.log('css_split: postcss missing, skipped'); return; }
  try{ ({chromium} = require('playwright')); }catch(e){ try{ ({chromium} = require('playwright-core')); }catch(e2){ console.log('css_split: playwright missing, skipped'); return; } }
  const cssFile = path.join(SITE, 'site.min.css');
  const root = postcss.parse(fs.readFileSync(cssFile, 'utf8'));
  // every style rule's selectors (stripped of states the page isn't in yet)
  const sels = new Map(); let n = 0;
  root.walkRules(r => { if(r.parent && r.parent.type === 'atrule' && /keyframes/i.test(r.parent.name)) return; r._ids = r.selectors.map(s => { const k = strip(s); if(!sels.has(k)) sels.set(k, n++); return sels.get(k); }); });
  const list = [...sels.keys()];
  let services = [];
  try{ services = JSON.parse(fs.readFileSync(path.join(SITE, 'data', 'services.json'), 'utf8')).services.map(s => s.slug); }catch(e){}
  const byType = {};
  for(const rel of pages()){ const t = typeOf(rel, services); if(t) (byType[t] = byType[t] || []).push(rel); }
  // checking every case study takes long; a spread of 12 per type finds nearly every rule. A rule only one
  // unchecked page uses is still there a moment later, when the full stylesheet arrives.
  const MAX = 12, check = {};
  for(const [t, rels] of Object.entries(byType)) check[t] = rels.length <= MAX ? rels : Array.from({length: MAX}, (_, i) => rels[Math.floor(i * rels.length / MAX)]);

  const srv = await serve(), port = srv.address().port;
  const browser = await chromium.launch(process.env.CHROME_PATH ? {executablePath: process.env.CHROME_PATH} : {});
  const used = {};
  try{
    await prerenderOffers(browser, port);
    await preloadCovers(browser, port, pages());
    for(const [type, rels] of Object.entries(check)){
      const hit = new Set();
      for(const [w, h, mobile, answered] of WIDTHS){
        const ctx = await browser.newContext({viewport: {width: w, height: h}, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1});
        await ctx.addInitScript(a => { try{ if(a) localStorage.setItem('crt_consent', 'no'); else localStorage.removeItem('crt_consent'); }catch(e){} }, answered);   // both: with and without the cookie notice
        for(const rel of rels){
          const pg = await ctx.newPage();
          try{
            await pg.goto(`http://127.0.0.1:${port}/${rel.replace(/index\.html$/, '')}`, {waitUntil: 'load', timeout: 45000});
            await pg.waitForLoadState('networkidle', {timeout: 6000}).catch(() => {});   // admin content drawn
            await pg.evaluate(async () => { for(let y = 0; y < document.body.scrollHeight; y += 700){ scrollTo(0, y); await new Promise(r => setTimeout(r, 40)); } scrollTo(0, 0); });
            await pg.waitForTimeout(1800);
            const got = await pg.evaluate(list => { const out = []; list.forEach((s, i) => { try{ if(document.querySelector(s)) out.push(i); }catch(e){ out.push(i); } }); return out; }, list);
            got.forEach(i => hit.add(i));
          }catch(e){ console.log(`css_split: ${rel} at ${w}px not checked (${e.message.split('\n')[0]}); its type keeps the full stylesheet`); hit.add(-1); }
          await pg.close();
        }
        await ctx.close();
      }
      used[type] = hit;
    }
  } finally { await browser.close(); srv.close(); }

  fs.mkdirSync(path.join(SITE, 'css'), {recursive: true});
  const sizes = {};
  for(const [type, hit] of Object.entries(used)){
    if(hit.has(-1)) continue;   // a page couldn't be checked: leave this type on the full stylesheet
    const copy = root.clone();
    copy.walkRules(r => {
      if(r.parent && r.parent.type === 'atrule' && /keyframes/i.test(r.parent.name)) return;
      const ids = r.selectors.map(s => sels.get(strip(s)));
      if(!ids.some(i => hit.has(i))) r.remove();
    });
    let changed = true;
    while(changed){ changed = false; copy.walkAtRules(a => { if(/^(media|supports|layer|container)$/i.test(a.name) && (!a.nodes || !a.nodes.length)){ a.remove(); changed = true; } }); }
    copy.walkComments(c => c.remove());
    // these files live one folder down (css/), so relative url()s (fonts, images) need one more ../
    const out = copy.toString().replace(/url\(\s*(['"]?)(?![a-z][\w+.-]*:|\/|#|data:)([^'")]+)\1\s*\)/gi, (m, q, u) => `url(${q}../${u}${q})`);
    fs.writeFileSync(path.join(SITE, 'css', type + '.css'), out);
    sizes[type] = Math.round(out.length / 1024) + ' KB';
  }
  // each page: its type's small stylesheet blocks; the full one follows without blocking, at low priority
  // (media=print until it loads), so it never takes bandwidth from the main photo (LCP)
  let rewritten = 0;
  for(const [type, rels] of Object.entries(byType)){
    if(!sizes[type]) continue;
    for(const rel of rels){
      const f = path.join(SITE, rel); let html = fs.readFileSync(f, 'utf8');
      const m = html.match(/<link rel="stylesheet" href="((?:\.\.\/)*)site\.min\.css(\?v=[A-Za-z0-9]+)?">/);
      if(!m) continue;
      const pre = m[1], v = m[2] || '';
      html = html.replace(m[0], `<link rel="stylesheet" href="${pre}css/${type}.css${v}"><link rel="stylesheet" href="${pre}site.min.css${v}" media="print" onload="this.onload=null;this.media='all'"><noscript><link rel="stylesheet" href="${pre}site.min.css${v}"></noscript>`);
      fs.writeFileSync(f, html); rewritten++;
    }
  }
  console.log(`css_split: full ${Math.round(fs.statSync(cssFile).size / 1024)} KB; per type: ${Object.entries(sizes).map(([k, v]) => k + ' ' + v).join(', ')}; ${rewritten} pages rewritten`);
})().catch(e => { console.log('css_split: failed, pages keep the full stylesheet: ' + e.message); });
