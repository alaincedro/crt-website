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
  // each page: its type's small stylesheet blocks; the full one follows without blocking
  let rewritten = 0;
  for(const [type, rels] of Object.entries(byType)){
    if(!sizes[type]) continue;
    for(const rel of rels){
      const f = path.join(SITE, rel); let html = fs.readFileSync(f, 'utf8');
      const m = html.match(/<link rel="stylesheet" href="((?:\.\.\/)*)site\.min\.css(\?v=[A-Za-z0-9]+)?">/);
      if(!m) continue;
      const pre = m[1], v = m[2] || '';
      html = html.replace(m[0], `<link rel="stylesheet" href="${pre}css/${type}.css${v}"><link rel="preload" as="style" href="${pre}site.min.css${v}" onload="this.onload=null;this.rel='stylesheet'"><noscript><link rel="stylesheet" href="${pre}site.min.css${v}"></noscript>`);
      fs.writeFileSync(f, html); rewritten++;
    }
  }
  console.log(`css_split: full ${Math.round(fs.statSync(cssFile).size / 1024)} KB; per type: ${Object.entries(sizes).map(([k, v]) => k + ' ' + v).join(', ')}; ${rewritten} pages rewritten`);
})().catch(e => { console.log('css_split: failed, pages keep the full stylesheet: ' + e.message); });
