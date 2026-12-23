// Image fallback: if a resized variant (e.g. -800) is missing, drop srcset so the full image loads.
(function(){
  function fix(img){
    if(!img || img.tagName !== 'IMG' || img.dataset.srcsetFallback) return;
    const pic = img.parentElement && img.parentElement.tagName === 'PICTURE' ? img.parentElement.querySelectorAll('source') : [];
    if(!img.getAttribute('srcset') && !pic.length) return;
    img.dataset.srcsetFallback = '1'; pic.forEach(x => x.remove()); img.removeAttribute('srcset'); img.removeAttribute('sizes');
    if(pic.length || img.currentSrc !== img.src) img.src = img.getAttribute('src');   // load the plain file
  }
  document.addEventListener('error', e => fix(e.target), true);
  function scan(){ document.querySelectorAll('img[srcset], picture img').forEach(i => { if(i.complete && i.naturalWidth === 0) fix(i); }); }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', scan); else scan();
  window.addEventListener('load', scan);
})();
// Renamed work pages (2026-12-08): the URL changed, the admin's case-study key did not.
// CRT_MOVED maps the admin key -> the page's URL slug; crtUrlSlug/crtKeySlug convert both ways.
const CRT_MOVED = {'work-mutoni-s-thesis-presentation': 'work-ever-retreat', 'work-client-acquisition-ai-workshop': 'work-6figureclub-ai-workshop'};
function crtUrlSlug(k){ return CRT_MOVED[k] || k; }
function crtKeySlug(u){ for(const k in CRT_MOVED) if(CRT_MOVED[k] === u) return k; return u; }
function crtMovedPath(p){ return String(p || '').replace(/\/(work-[\w-]+)\//, (m, k) => '/' + crtUrlSlug(k) + '/'); }
// Links added from /admin data (reviews, logos) may still use an old work URL: send them straight to the new one.
document.addEventListener('click', e => { const l = e.target.closest && e.target.closest('a[href*="/work-"]'); if(!l) return; const h = l.getAttribute('href'), n = crtMovedPath(h); if(n !== h) l.setAttribute('href', n); }, true);
// Admin fixes in code (Alain, 2026-12-08): small corrections laid over the admin's saved content
// (site_content cms_*). Each applies ONLY while the admin still holds the old value ("when"), so an edit made
// later in /admin always wins. tools/build_posts.py reads this same list (between the markers) for built pages.
const CRT_FIXES = /*FIXES*/[{"col": "seo", "match": {"path": "/"}, "when": {"title": "CRT Media Agency | Photography, Video & Branding in Kigali, Rwanda"}, "set": {"title": "CRT Media Agency | Photo, Video & Branding in Kigali"}}, {"col": "seo", "match": {"path": "/offers/"}, "when": {"title": "Offers and Prices: Business, Events & Weddings in Kigali | CRT Media Agency"}, "set": {"title": "Offers & Prices in Kigali | CRT Media Agency"}}, {"col": "seo", "match": {"path": "/print/"}, "when": {"title": "Print: business, event and wedding print in Kigali | CRT Media Agency"}, "set": {"title": "Print in Kigali: Banners, Roll-ups & More | CRT"}}, {"col": "seo", "match": {"path": "/weddings/"}, "when": {"title": "Wedding Photographer & Videographer in Kigali | CRT Media Agency"}, "set": {"title": "Wedding Photographer & Videographer in Kigali | CRT"}}, {"col": "seo", "match": {"path": "/social-media-content/"}, "when": {"title": "Social Media Management & Content in Kigali | CRT Media Agency"}, "set": {"title": "Social Media Management in Kigali | CRT Media Agency"}}, {"col": "seo", "match": {"path": "/offer-monthly-content/"}, "when": {"title": "Monthly content plan | CRT Media Agency, Kigali"}, "set": {"title": "Monthly Content for Companies in Kigali | CRT"}}, {"col": "seo", "match": {"path": "/offer-wedding-early-booking/"}, "when": {"title": "Book early, save 30% | CRT Media Agency, Kigali"}, "set": {"title": "Book Your Wedding in December, Save 30% | CRT"}}, {"col": "offers", "match": {"id": "offer-wedding-early-booking"}, "when": {"title": "Book a wedding this december, save 30%"}, "set": {"title": "Book your wedding in December, save 30%", "hook": "Book any wedding package before 31 December and save 30%.", "end": "2026-12-31"}}, {"col": "offers", "match": {"id": "offer-monthly-content"}, "when": {"title": "Monthly content plan", "live": false}, "set": {"title": "Monthly content for companies", "badge": "For businesses", "hook": "Your brand posted every week, without hiring a content team.", "incl": ["Monthly content calendar", "12 Reels or short videos a month", "Captions, hashtags and a monthly report"], "page_incl": ["Monthly content calendar: Agreed with you before anything goes out.", "12 Reels or short videos: Three a week, filmed and edited by us.", "Captions and hashtags: Written for your customers.", "Monthly report: What worked, and next month’s plan."], "cta": "Chat about a plan", "spotlight": true, "bar": true, "live": true}}, {"col": "hero", "match": {"id": "default"}, "when": {"cta": "Book your date"}, "set": {"cta": "Chat on WhatsApp", "cta_link": "https://wa.me/250796356035"}, "first": true}, {"col": "hero", "match": {"id": "photos-videos-and-branding"}, "when": {"cta": "Book your date"}, "set": {"cta": "Chat on WhatsApp", "cta_link": "https://wa.me/250796356035"}}, {"col": "hero", "match": {"id": "new-5p07"}, "when": {"cta": "Book your date"}, "set": {"cta": "Chat on WhatsApp", "cta_link": "https://wa.me/250796356035"}}, {"col": "hero", "match": {"id": "new-d6m5"}, "when": {"cta": "Book your date"}, "set": {"cta": "Chat on WhatsApp", "cta_link": "https://wa.me/250796356035"}}, {"col": "hero", "match": {"id": "default"}, "when": {"image": "https://www.crt.rw/assets/work/cases/rwanda-mining-week/site-presswall.webp"}, "set": {"image": "https://xwymonxbaokdjhywqydu.supabase.co/storage/v1/object/public/media/case-studies/work-payaza/photo-mx696rny14-mx6976yf4sd.webp", "image_alt": "The Payaza team at work at Norrsken House Kigali, photographed by CRT"}}, {"col": "hero", "match": {"id": "default"}, "when": {"title": "Branding, Photos  & videos", "title_sub": "for events & businesses"}, "set": {"title": "Photos, video and branding.", "title_sub": "", "lead": "For *businesses and events* in Kigali, Rwanda and beyond."}}, {"col": "seo", "match": {"path": "/"}, "when": {"image": "https://xwymonxbaokdjhywqydu.supabase.co/storage/v1/object/public/media/site/cms/seo/1795470525585-xqiac.webp"}, "set": {"image": "/assets/work/cases/old-mutual/04.webp"}}, {"col": "seo", "match": {"path": "/work/"}, "when": {"image": "https://xwymonxbaokdjhywqydu.supabase.co/storage/v1/object/public/media/site/cms/seo/1795473630457-tti8h.webp"}, "set": {"image": "/assets/work/cases/sanlam-allianz-agents-day/01.webp"}}, {"col": "case_studies", "match": {"key": "work-alice-s-graduation"}, "when": {"title": "Alice's Graduation"}, "set": {"title": "Alice’s graduation"}}, {"col": "case_studies", "match": {"key": "work-alice-and-jessica-s-graduation"}, "when": {"title": "Alice and Jessica's Graduation"}, "set": {"title": "Alice and Jessica’s graduation"}}, {"col": "case_studies", "match": {"key": "work-doreen-s-bridal-shower"}, "when": {"title": "Doreen's Bridal Shower Photoshoot"}, "set": {"title": "Doreen’s bridal shower photoshoot"}}, {"col": "case_studies", "match": {"key": "work-bridal-shower-cheers"}, "when": {"title": "Cheers to the Bride-to-Be"}, "set": {"title": "Cheers to the bride-to-be"}}, {"col": "case_studies", "match": {"key": "work-bridal-shower-diane"}, "when": {"title": "Diane's bridal shower"}, "set": {"title": "Diane’s bridal shower"}}, {"col": "case_studies", "match": {"key": "work-idra-s-pre-birthday-shoot"}, "when": {"title": "Idra's pre-birthday shoot"}, "set": {"title": "Idra’s pre-birthday shoot"}}]/*END*/;
function crtFix(col, items){
  if(!Array.isArray(items)) return items;
  let out = items.map(it => {
    if(!it || typeof it !== 'object') return it;
    const fs = CRT_FIXES.filter(x => x.col === col && Object.keys(x.match).every(k => it[k] === x.match[k]) && Object.keys(x.when).every(k => it[k] === x.when[k]));
    return fs.length ? Object.assign({}, it, ...fs.map(x => x.set), {_fixed: 1}) : it;
  });
  CRT_FIXES.filter(x => x.col === col && x.first).forEach(x => { const i = out.findIndex(it => it && Object.keys(x.match).every(k => it[k] === x.match[k])); if(i > 0) out = [out[i]].concat(out.slice(0, i), out.slice(i + 1)); });
  return out;
}
// Case studies are one object keyed by work slug: a fix {"col":"case_studies","match":{"key":slug},"when":{...},"set":{...}}.
function crtFixCases(live){
  if(!live || typeof live !== 'object') return live;
  CRT_FIXES.filter(x => x.col === 'case_studies' && live[x.match.key]).forEach(x => { const it = live[x.match.key];
    if(Object.keys(x.when).every(k => it[k] === x.when[k])) live[x.match.key] = Object.assign({}, it, x.set); });
  return live;
}
// Gallery photos after the third wait until they are near the screen (2026-12-09: pages stay under 1.5 MB on phones;
// the browser's own lazy loading starts far too early). The address waits in data-dsrc / data-dsrcset.
const CRT_BLANK = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
function crtDefer(html, keep){
  let n = 0; keep = keep == null ? 3 : keep;
  return String(html).replace(/(<figure class="cs-tile[^>]*>\s*<img)([^>]*)>/g, (m, a, attrs) => {
    if(n++ < keep || !/\ssrc="/.test(attrs)) return m;
    return a + attrs.replace(/\ssrc="([^"]*)"/, ` src="${CRT_BLANK}" data-dsrc="$1"`).replace(/\ssrcset="/, ' data-dsrcset="') + '>';
  });
}
// Works that stay published but are not cards on /work/. Empty since 2026-12-11: websites are found under the Websites tab.
const CRT_OFF_GRID = new Set([]);
const CRT_COVER_SIZES = '(max-width: 760px) 266px, 50vw', CRT_CASE_COVER_SIZES = '(max-width: 760px) 266px, 100vw';
function crtDsrc(img){ return img.getAttribute('data-dsrc') || img.getAttribute('src') || ''; }
(function(){
  const show = img => { if(!img.dataset.dsrc) return; if(img.dataset.dsrcset) img.srcset = img.dataset.dsrcset; img.src = img.dataset.dsrc; img.removeAttribute('data-dsrc'); img.removeAttribute('data-dsrcset'); };
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if(e.isIntersecting){ io.unobserve(e.target); show(e.target); } }), {rootMargin: '600px 0px'}) : null;
  const scan = root => (root.querySelectorAll ? root.querySelectorAll('img[data-dsrc]') : []).forEach(i => io ? io.observe(i) : show(i));
  window.crtShowDeferred = show;
  // starts after the page's load event, so the main photo (LCP) never shares the connection with these
  const go = () => { scan(document); new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(x => { if(x.nodeType === 1){ if(x.matches('img[data-dsrc]')) io ? io.observe(x) : show(x); else scan(x); } }))).observe(document.body, {childList: true, subtree: true}); };
  if(document.readyState === 'complete') go(); else window.addEventListener('load', go);
  window.addEventListener('beforeprint', () => document.querySelectorAll('img[data-dsrc]').forEach(show));
})();
// Phone/laptop copies made at deploy (tools/build_posts.py): an admin photo at
// …/storage/v1/object/public/<path>.webp has copies at /img/w/<path>-800.webp and -1400.webp; a Drive video poster
// /img/w/v-<id>.webp has /img/w/v-<id>-800.webp. A missing copy falls back to the original (srcset fallback above).
function crtSized(u){
  const m = String(u || '').match(/\/storage\/v1\/object\/public\/([\w./-]+)\.(?:webp|jpe?g|png)(?:\?|$)/i);
  if(m) return {sm: '/img/w/' + m[1] + '-800.webp', md: '/img/w/' + m[1] + '-1400.webp'};
  const v = String(u || '').match(/^(.*\/img\/w\/v-[\w-]+?)(?<!-800)\.webp$/);
  return v ? {sm: v[1] + '-800.webp', md: ''} : null;
}
function crtSrcset(u, sizes){ const z = crtSized(u); return z ? ` srcset="${z.sm} 800w, ${z.md ? z.md + ' 1400w, ' : ''}${u} 2000w" sizes="${sizes}"` : ''; }
// Supabase headers: the new publishable keys (sb_publishable_…) go on apikey only; the old JWT keys also on Authorization.
function crtSbH(k){ return /^sb_/.test(k || '') ? {'apikey': k} : {'apikey': k, 'Authorization': 'Bearer ' + k}; }
// WhatsApp links: phones open the app via wa.me; computers go straight to WhatsApp Web in a new tab,
// skipping the api.whatsapp.com share page (which can ask visitors to update their browser).
let CRT_WA = '250796356035';
function crtIsDesktop(){ return !/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) && window.matchMedia('(hover: hover) and (pointer: fine)').matches; }
function crtWaUrl(text){
  const t = encodeURIComponent(text || '');
  return crtIsDesktop() ? 'https://web.whatsapp.com/send?phone=' + CRT_WA + (t ? '&text=' + t : '') : 'https://wa.me/' + CRT_WA + (t ? '?text=' + t : '');
}
// ---------------------------------------------------------------
// v17 Prices, edited in /admin → Content → Prices & packages. Saved as site_content.price_map
// {"1200000": 1300000, ...} (old amount → new amount). Every place that shows an amount follows it:
// page text, menus, guides, offers, the Book page (data-price), the project builder and the print shop.
// The wedding early-booking prices (30% off) follow their package automatically.
// Each text and price is always worked out from its original value, so applying twice never changes it twice.
// ---------------------------------------------------------------
window.crtPrices = (function(){
  const KEY = 'crt-price-map', fmt = n => Number(n).toLocaleString('en-US');
  const WEDDING = [1200000, 2000000, 3000000, 4500000];
  let num = {}, fmtMap = {}, re = null, waiting = [], ready = false;
  function setMap(m){
    num = {};
    Object.keys(m || {}).forEach(k => { const a = parseInt(String(k).replace(/\D/g, ''), 10), b = parseInt(String(m[k]).replace(/\D/g, ''), 10); if(a >= 1000 && b > 0 && a !== b) num[a] = b; });
    WEDDING.forEach(a => { if(num[a] && !num[Math.round(a * 0.7)]) num[Math.round(a * 0.7)] = Math.round(num[a] * 0.7 / 1000) * 1000; });
    fmtMap = {}; Object.keys(num).forEach(a => { fmtMap[fmt(a)] = fmt(num[a]); });
    const keys = Object.keys(fmtMap).sort((x, y) => y.length - x.length).map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    re = keys.length ? new RegExp('(^|[^\\d,])(' + keys.join('|') + ')(?![\\d,])', 'g') : null;
    window.__CRT_PRICE_MAP = fmtMap;
  }
  const swapText = t => re ? t.replace(re, (m, pre, k) => pre + fmtMap[k]) : t;
  function patchData(o){   // builder / print data: numbers and text inside
    if(Array.isArray(o)) return o.map(patchData);
    if(o && typeof o === 'object'){ const r = {}; Object.keys(o).forEach(k => { const v = o[k]; r[k] = (typeof v === 'number' && num[v] && /^(p|pr|price|from|min|max)$/.test(k)) ? num[v] : patchData(v); }); return r; }
    return typeof o === 'string' ? swapText(o) : o;
  }
  function apply(root){
    root = root || document.body; if(!root) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {acceptNode: n => (n.parentElement && n.parentElement.closest('script,style,textarea,input')) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT});
    const nodes = []; while(w.nextNode()) nodes.push(w.currentNode);
    nodes.forEach(n => {
      if(n._crtPriceFrom === undefined){ if(!/\d,\d{3}/.test(n.nodeValue)) return; n._crtPriceFrom = n.nodeValue; }
      const v = swapText(n._crtPriceFrom); if(n.nodeValue !== v) n.nodeValue = v;
    });
    root.querySelectorAll('[data-price]').forEach(el => {
      if(el.dataset.priceFrom === undefined) el.dataset.priceFrom = el.dataset.price;
      const a = parseInt(el.dataset.priceFrom, 10); el.dataset.price = num[a] ? String(num[a]) : el.dataset.priceFrom;
    });
  }
  function load(m){ setMap(m); if(document.body) apply(); }
  function done(){ if(ready) return; ready = true; waiting.splice(0).forEach(f => { try{ f(); }catch(e){ console.error(e); } }); }
  // 1) the copy this browser saved last time: applies before anything is drawn
  try{ const c = JSON.parse(localStorage.getItem(KEY) || 'null'); if(c){ setMap(c); done(); } }catch(e){}
  document.addEventListener('DOMContentLoaded', () => apply());
  // 2) the live copy
  const CFG = window.CRT_CONFIG || {};
  if(CFG.SUPABASE_URL && CFG.SUPABASE_ANON_KEY){
    fetch(CFG.SUPABASE_URL.replace(/\/$/, '') + '/rest/v1/site_content?select=key,value&key=in.(price_map,prices_v2)', {headers: {...crtSbH(CFG.SUPABASE_ANON_KEY)}})
      .then(r => r.ok ? r.json() : []).then(rows => {
        const c = {}; (rows || []).forEach(r => { c[r.key] = r.value; });
        let m = c.price_map || null;
        if(!m && c.prices_v2){ const B = {basic: 1200000, standard: 2000000, premium: 3000000, vip: 4500000}; m = {}; Object.keys(B).forEach(k => { if(+c.prices_v2[k] > 0 && +c.prices_v2[k] !== B[k]) m[B[k]] = +c.prices_v2[k]; }); }
        m = m || {};
        try{ localStorage.setItem(KEY, JSON.stringify(m)); }catch(e){}
        load(m); done();
      }).catch(done);
    setTimeout(done, 1500);   // never hold the builder back for long
  } else done();
  window.addEventListener('load', () => apply());
  return {apply, patchData, swapText, after: f => { if(ready) f(); else waiting.push(f); }};
})();

// ---------------------------------------------------------------
// v19 CMS: offers, packages and extras, availability, print products, home hero campaigns, questions,
// and search & sharing, edited in /admin → Content and published to Supabase site_content (cms_<name>).
// A collection that was never published leaves the page exactly as built. Published items are cached in
// the browser so they draw before first paint on later visits; the live copy refreshes in the background.
// ?cms_preview=1 shows the dashboard's unpublished drafts (same browser only), and the dashboard's live
// preview sends drafts by postMessage as you type.
// ---------------------------------------------------------------
window.crtCMS = (function(){
  const KEY = 'crt-cms-v1', COLS = ['offers', 'packages', 'availability', 'print', 'seo'];   // 'hero' removed 2026-12-23: the home hero comes from live offers (redesign/home_hero.py)
  const CFG = window.CRT_CONFIG || {};
  const PREVIEW = /[?&]cms_preview=1/.test(location.search);
  let pub = null, live = null, ready = false, waiting = [];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  const fmt = n => Number(n).toLocaleString('en-US') + ' RWF';
  const day = (d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'))(new Date());
  const path = (location.pathname.replace(/index\.html$/, '').replace(/\/?$/, '/')).replace(/^\/+/, '/');
  // links and images are saved site-absolute (/offers/); keep them working when the site is opened from a sub-folder
  const url = u => { u = String(u || ''); return /^(https?:|mailto:|tel:|data:|#)/.test(u) ? u : u; };
  const on = it => !!it && it.live !== false && !(it.start && day < it.start) && !(it.end && day > it.end);
  // the offer page a link points at: '/offer-launch-bundle/', '../offer-launch-bundle/index.html' → 'offer-launch-bundle'
  const slugOf = h => { try{ const m = new URL(String(h || ''), location.href).pathname.match(/\/(offer-[a-z0-9-]+)\/?(index\.html)?$/i); return m ? m[1].toLowerCase() : ''; }catch(e){ return ''; } };
  function data(){
    const d = Object.assign({}, pub || {});
    if(PREVIEW){ try{ const dr = JSON.parse(localStorage.getItem('crt-cms-draft') || '{}'); Object.keys(dr).forEach(k => { d[k] = {items: dr[k]}; }); }catch(e){} }
    if(live) Object.keys(live).forEach(k => { d[k] = {items: live[k]}; });
    return d;
  }
  const items = col => { const c = data()[col]; return c && Array.isArray(c.items) ? c.items : null; };

  // ---- offers: the Offers page grid; an offer page whose offer ended or is hidden says so
  function offers(){
    const list = items('offers'); if(!list) return;
    const root = document.querySelector('[data-offer-filter] .container');
    if(root){
      const show = list.filter(on), wa = t => 'https://wa.me/250796356035?text=' + encodeURIComponent('Hi CRT, I’m interested in the “' + t + '” offer.');
      const price = o => { const off = o.was && o.price && o.was > o.price ? Math.round((o.was - o.price) / o.was * 100) : 0; return `<span>${esc(o.price_label || 'From')}</span><strong>${o.price ? fmt(o.price) + (o.per ? ' / ' + esc(o.per) : '') : 'Price on request'}</strong>${off ? `<span class="op-was-line"><s><span class="sr-only">Usual price </span>${fmt(o.was)}</s><em>Save ${off}%</em></span>` : ''}${o.price_note ? `<small>${esc(o.price_note)}</small>` : ''}`; };
      const proof = (o, cls) => o.proof_link && o.proof_text ? `<a class="${cls}" href="${esc(url(o.proof_link))}" data-track="deal_proof">${o.proof_img ? `<img src="${esc(url(o.proof_img))}" alt="" width="80" height="100" loading="lazy" decoding="async">` : ''}<span>${esc(o.proof_text)} <i aria-hidden="true">→</i></span></a>` : '';
      const incl = (o, cls) => (o.incl || []).filter(Boolean).length ? `<ul class="${cls}">${o.incl.filter(Boolean).map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '';
      // v52 one card for every offer (Airbnb): the featured offer is simply the first card, with its badge on the picture
      const spot = null, rest = show.slice().sort((a, b) => (b.spotlight ? 1 : 0) - (a.spotlight ? 1 : 0));
      const catName = {business: 'Business', events: 'Events', weddings: 'Weddings'};
      let html = '';
      if(spot) html += `<article class="offer-spotlight" data-cat="${esc(spot.cat)}" data-cms><a class="spot-art${/\.svg$/.test(spot.cover || '') ? ' icon-cover' : ''}" href="${esc(url(pageOf(spot)))}" tabindex="-1" aria-hidden="true"><img src="${esc(url(spot.cover))}"${crtSrcset(spot.cover, '(max-width: 760px) 100vw, 60vw')} alt="" width="800" height="500" decoding="async"></a><div class="spot-body"><div class="spot-tags">${spot.badge ? `<span class="spot-badge">${esc(spot.badge)}</span>` : ''}<span class="offer2-cat">${esc(spot.label || catName[spot.cat] || '')}</span></div><h2><a href="${esc(url(pageOf(spot)))}">${esc(spot.title)}</a></h2><p class="spot-hook">${esc(spot.hook)}</p>${incl(spot, 'spot-incl')}${proof(spot, 'offer2-proof')}<div class="spot-foot"><p class="spot-price">${price(spot)}</p><div class="spot-actions"><a class="btn" href="${esc(url(pageOf(spot)))}" data-track="deal_cta">${esc(spot.cta || 'See the offer')}</a><a class="btn secondary" href="${wa(spot.title)}" target="_blank" rel="noopener" data-track="deal_whatsapp">Ask on WhatsApp ↗</a></div></div></div></article>`;
      // Pen design (2026-12-10): colour cards (title, line, price, one button to the offer page), magenta and navy in turn
      // the badge is its own pill, not part of the price line; "save 30%" only when the title doesn't already say it (2026-12-23)
      const pdLine = o => { const off = o.was && o.price && o.was > o.price ? Math.round((o.was - o.price) / o.was * 100) : 0; return [o.price ? (o.price_label || 'From') + ' ' + fmt(o.price) + (o.per ? ' / ' + o.per : '') : '', off && String(o.title || '').indexOf(off + '%') < 0 ? 'save ' + off + '%' : ''].filter(Boolean).join(' · '); };
      html += '<div class="offer2-grid pd-ogrid" data-cms>' + rest.map((o, i) => `<article class="offer2 pd-ocard${i % 2 ? ' is-navy' : ''}" data-cat="${esc(o.cat)}">${o.badge ? `<span class="pd-os-badge">${esc(o.badge)}</span>` : ''}<h3><a href="${esc(url(pageOf(o)))}">${esc(o.title)}</a></h3>${o.hook ? `<p class="pd-otext">${esc(o.hook)}</p>` : ''}<span class="pd-osp"></span>${pdLine(o) ? `<p class="pd-oprice">${esc(pdLine(o))}</p>` : ''}<a class="pd-octa" href="${esc(url(pageOf(o)))}" data-track="deal_cta">${esc(String(o.cta || 'See the offer').replace(/\s*[→›↗]\s*$/, ''))}</a></article>`).join('') + '</div>';
      root.querySelectorAll('.offer-spotlight,.offer2-grid,.offer-none').forEach(el => el.remove());
      root.insertAdjacentHTML('beforeend', show.length ? html : '<p class="offer-none" data-cms>New offers are on the way. <a href="../book/">Book any package ›</a></p>');
      const n = c => show.filter(o => c === 'all' || o.cat === c).length;
      { const tb = root.querySelector('.offer-tabs'); if(tb) tb.hidden = show.length <= 4; }   // Pen design: filter tabs only when there are more than four offers
      root.querySelectorAll('[data-filter]').forEach(t => { const b = t.querySelector('b'); if(b) b.textContent = n(t.dataset.filter); t.hidden = t.dataset.filter !== 'all' && !n(t.dataset.filter); });
      const fr = root.closest('[data-offer-filter]'); if(fr) fr.classList.add('cms-ready');
      const cur = root.querySelector('[data-filter][aria-selected="true"]');
      if(cur && cur.dataset.filter !== 'all') root.querySelectorAll('article[data-cat]').forEach(a => { a.hidden = a.dataset.cat !== cur.dataset.filter; });
    }
    offerPage(list);
    pdOfferLines(list);
  }
  // Pen design (2026-12-10): sentences about a section's live offer ("Book before 31 December and save 30%") follow
  // admin → Offers: filled from the section's live offer with a saving, hidden when there is none.
  function pdOfferLines(list){
    document.querySelectorAll('[data-pd-offer]').forEach(el => {
      const o = list.filter(on).find(x => x.cat === el.dataset.pdOffer && x.was && x.price && x.was > x.price);
      if(!o){ el.hidden = true; return; }
      const pct = Math.round((o.was - o.price) / o.was * 100);
      let when = ''; try{ if(o.end) when = new Date(o.end + 'T12:00:00').toLocaleDateString('en-GB', {day: 'numeric', month: 'long'}); }catch(e){}
      const lead = when ? 'Book before ' + when + ' and save ' + pct + '%' : 'Save ' + pct + '%';
      el.textContent = el.dataset.pdTpl === 'close' ? lead + ', from ' + fmt(o.price) + (o.per ? ' / ' + o.per : '') + '.' : lead + '.';
      el.hidden = false;
    });
  }

  // ---- the offer page: ONE template for every offer, drawn from admin → Content → Offers. It serves the offer's
  // own address (/offer-launch-bundle/, baked by tools/build_offers.py) and /offer/?o=<id> for any new offer.
  // Only the offer: the hero, everything included, the details and the booking buttons.
  const pageOf = o => o.link && slugOf(o.link) ? o.link : '/offer/?o=' + encodeURIComponent(o.id || '');
  // the address tools/build_posts.py gives an offer with no link: offer-<title words>
  const crtOfferSlug = o => 'offer-' + String(o.title || o.id || '').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60).replace(/-+$/, '');
  const CATN = {business: 'Business', events: 'Events', weddings: 'Weddings'};
  const WHERE = {business: 'Online and in Kigali.', events: 'In Kigali and across Rwanda.', weddings: 'In Kigali and across Rwanda.'};
  const HERO = {business: '/assets/work/cases/digital-axis/01.webp', events: '/assets/work/cases/old-mutual/08.webp', weddings: '/assets/work/cases/wedding-sandra-mathias/06.webp'};
  const longDate = d => { try{ return new Date(d + 'T12:00:00').toLocaleDateString('en-GB', {day: 'numeric', month: 'long', year: 'numeric'}); }catch(e){ return d; } };
  const shortDate = d => { try{ return new Date(d + 'T12:00:00').toLocaleDateString('en-GB', {day: 'numeric', month: 'short'}); }catch(e){ return d; } };
  const WORD = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'];
  function offerPage(list){
    const main = document.querySelector('main[data-offer-page]'); if(!main) return;
    const q = new URLSearchParams(location.search).get('o'), slug = slugOf(path);
    let fb = {}; try{ fb = JSON.parse((document.querySelector('script[data-offer-fallback]') || {}).textContent || '{}'); }catch(e){}
    const o = list.find(x => slug ? (slugOf(x.link) || crtOfferSlug(x)) === slug : (q && String(x.id) === q));
    if(!o || !on(o)){
      const soon = o && o.start && day < o.start && o.live !== false;
      main.innerHTML = `<section class="pd-hero offer-gone" role="status"><h1><span class="l1">This offer</span> <span class="l2">${soon ? 'opens soon.' : 'has ended.'}</span></h1><p class="sub">See what’s on today, or book any package with a clear price.</p><div class="pd-actions"><a class="btn" href="/offers/">See today’s offers</a><a class="btn secondary" href="/book/" data-book-ok>Book a package</a></div></section>`;
      document.title = (soon ? 'Offer opens soon' : 'Offer ended') + ' | CRT Media Agency';
      if(!document.querySelector('meta[name="robots"]')) document.head.insertAdjacentHTML('beforeend', '<meta name="robots" content="noindex">');
      document.querySelectorAll('.mobile-booking').forEach(el => el.hidden = true);
      return;
    }
    const cat = CATN[o.cat] ? o.cat : 'business';
    const book = o.book || (o.link && !slugOf(o.link) ? o.link : '') || fb.book || '/book/?s=' + cat;
    const wa = 'https://wa.me/250796356035?text=' + encodeURIComponent('Hi CRT, I saw the “' + o.title + '” offer and I’d like to know more.');
    const split = l => { const i = String(l).search(/:\s/); return i > 0 ? [l.slice(0, i).trim(), l.slice(i + 1).trim()] : [String(l).trim(), (fb.incl || {})[String(l).trim()] || '']; };
    const full = (o.page_incl || []).filter(Boolean).length ? o.page_incl : (fb.incl && Object.keys(fb.incl).length ? Object.keys(fb.incl).map(k => k + ': ' + fb.incl[k]) : (o.incl || []));
    const inc = full.filter(Boolean).map(split);
    const hero = o.hero || fb.hero || HERO[cat];
    const priceTxt = o.price ? fmt(o.price) + (o.per ? ' / ' + o.per : '') : 'Price on request';
    const save = o.was && o.price && o.was > o.price ? o.was - o.price : 0;
    // the hero's three numbers (tesla.com): the price, the saving or how much is included, and the deadline or reply time
    const pct = save ? Math.round(save / o.was * 100) : 0;
    const per = o.per ? ' / ' + o.per : '', wasTxt = save ? fmt(o.was) + per : '';
    const big = /\.(webp|jpe?g|png)$/i.test(hero) ? hero.replace(/-800(\.\w+)$/, '$1') : hero, small = big.replace(/(\.\w+)$/, '-800$1');
    const heroZ = crtSized(big), heroSS = heroZ ? `${heroZ.sm} 800w, ${heroZ.md} 1400w, ${url(big)} 2000w` : `${url(small)} 800w, ${url(big)} 1600w`;   // admin photos: the deploy's copies
    const B = esc(url(book)), A = `href="${wa}" target="_blank" rel="noopener"`;
    // the price, said once in the hero (the offer price, the usual price crossed out, the saving) and in full in the card
    const heroPrice = `<div class="ts-facts op-hp"><p>${!save && o.price && o.price_label ? `<small>${esc(o.price_label)}</small>` : ''}<strong>${esc(priceTxt)}</strong>${save ? `<s><span class="sr-only">Usual price </span>${esc(wasTxt)}</s><em>Save ${pct}%</em>` : ''}</p></div>`;
    const cmp = save ? `<div class="op-cmp" role="group" aria-label="Price comparison">${o.price_label ? `<p class="op-cmp-cap">${esc(o.price_label)}</p>` : ''}` +
      `<div class="op-cmp-row is-was"><span>Usual price</span><s>${esc(wasTxt)}</s><i aria-hidden="true"><b style="width:100%"></b></i></div>` +
      `<div class="op-cmp-row is-now"><span>Offer price</span><strong>${esc(priceTxt)}</strong><i aria-hidden="true"><b style="width:${100 - pct}%"></b></i></div>` +
      `<p class="op-save"><span>You save <b>${esc(fmt(save) + per)}</b></span><em>${pct}% off</em></p></div>`
      : `<p class="op-price">${o.price && o.price_label ? `<small>${esc(o.price_label)}</small>` : ''}<strong>${esc(priceTxt)}</strong></p>`;
    const CAL = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5.5" width="16" height="14" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/></svg>';
    // Pen design (2026-12-10): cover (headline in two tones, line, photo) + navy price card; "What you get"; "More offers".
    const acc2 = t => { t = String(t || ''); const i = t.lastIndexOf(','); if(i > 0 && i < t.length - 1) return [t.slice(0, i + 1), t.slice(i + 1).trim()]; const w = t.trim().split(/\s+/); return w.length > 1 ? [w.slice(0, -1).join(' '), w[w.length - 1]] : ['', t]; };
    const [h1a, h1b] = acc2(o.title);
    const CHEV = '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m6 3.5 4.5 4.5L6 12.5"/></svg>';
    const others = list.filter(x => x !== o && on(x)).slice(0, 2);
    const oLine = x => [x.badge, x.price ? ((x.price_label ? x.price_label + ' ' : '') + fmt(x.price) + (x.per ? ' / ' + x.per : '')) : ''].filter(Boolean).join(' · ');
    const opHTML =
      `<section class="pd-op-cover"><div class="pd-op-in"><div class="pd-op-story">${o.badge ? `<span class="pd-op-badge">${esc(o.badge)}</span>` : ''}` +
      `<h1 class="pd-op-h1">${h1a ? `<span>${esc(h1a)}</span>` : ''}<span class="pd-op-acc">${esc(h1b)}</span></h1>${o.hook ? `<p class="pd-op-lead">${esc(o.hook)}</p>` : ''}` +
      `<figure class="pd-op-photo op-hero"><img src="${esc(url(big))}" srcset="${esc(heroSS)}" sizes="(max-width: 734px) 92vw, 640px" alt="" fetchpriority="high" decoding="async"></figure></div>` +
      `<aside class="pd-op-card" id="inquiry">${o.price && o.price_label ? `<p class="pd-op-lbl">${esc(o.price_label)}</p>` : ''}<p class="pd-op-price">${esc(priceTxt)}</p>` +
      `${save ? `<p class="pd-op-save"><span><span class="sr-only">Usual price: </span>Instead of ${esc(wasTxt)}</span><em>Save ${esc(fmt(save) + per)}</em></p>` : ''}` +
      `${o.price_note ? `<p class="pd-op-note">${esc(o.price_note)}</p>` : ''}${o.end ? `<p class="pd-op-end">Book by ${esc(longDate(o.end))}</p>` : ''}<hr>` +
      `<a class="btn pd-op-book" href="${B}" data-book-ok data-track="end_book">Book now</a><a class="pd-op-wa" ${A} data-track="end_whatsapp"><svg class="wa-ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2zm0 18.15h-.01a8.23 8.23 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24 2.2 0 4.27.86 5.83 2.42a8.18 8.18 0 0 1 2.41 5.83c0 4.54-3.7 8.24-8.24 8.24zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.12-.17.25-.64.81-.78.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.14.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.23.25-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.1-.22-.16-.47-.28z"/></svg><span>Ask on WhatsApp</span></a></aside></div></section>` +
      (inc.length ? `<section class="pd-op-get"><div class="pd-op-wrap"><div class="pd-op-head"><h2><span>What you get.</span><span class="pd-op-acc">Nothing left out.</span></h2>` +
        `${save ? `<p>The usual price is ${esc(wasTxt)}. With this offer it’s ${esc(priceTxt)}, so you keep ${esc(fmt(save) + per)}.</p>` : ''}</div>` +
        `<ol class="pd-op-grid">${inc.map(([t, d], i) => `<li><span class="n">${String(i + 1).padStart(2, '0')}</span><h3>${esc(t)}</h3>${d ? `<p>${esc(d)}</p>` : ''}</li>`).join('')}</ol></div></section>` : '') +
      (others.length ? `<section class="pd-op-more"><div class="pd-op-wrap"><div class="pd-op-morehead"><h2><span>Not quite right?</span><span class="pd-op-acc">More offers.</span></h2><a class="pd-op-quiet" href="/offers/">See all offers ${CHEV}</a></div>` +
        `<div class="pd-op-row">${others.map((x, i) => `<a class="pd-op-offer${i % 2 ? ' is-magenta' : ''}" href="${esc(url(pageOf(x)))}" data-track="op_more_offer"><span class="t">${esc(x.title)}</span>${x.hook ? `<span class="d">${esc(x.hook)}</span>` : ''}<span class="sp"></span>${oLine(x) ? `<span class="p">${esc(oLine(x))}</span>` : ''}<span class="c">${esc(String(x.cta || 'See the offer').replace(/\s*[→›]\s*$/, ''))}</span></a>`).join('')}</div></div></section>` : '');
    // the deploy saves the drawn page (tools/css_split.js) with this signature: when the offer hasn't changed since,
    // the page is already right and isn't drawn again (no second paint, no layout jump)
    let sig = 5381; for(let i = 0; i < opHTML.length; i++) sig = (sig * 33 + opHTML.charCodeAt(i)) >>> 0;
    if(main.dataset.drawn !== String(sig)){
      main.innerHTML = opHTML; main.dataset.drawn = String(sig);
    }
    document.querySelectorAll('.site-header .header-book').forEach(a => { a.href = url(book); });
    const hd = document.querySelector('.site-header'); if(hd) document.documentElement.style.setProperty('--hdr', Math.round(Math.max(0, hd.getBoundingClientRect().bottom)) + 'px');
    document.querySelectorAll('.mobile-booking').forEach(el => { el.hidden = false; const a = el.querySelector('a'); if(a) a.href = url(book); });
    document.querySelectorAll('.whatsapp-float').forEach(a => a.href = wa);
    if(slug === '' && q){ document.title = o.title + ' | CRT Media Agency, Kigali'; const m = document.querySelector('meta[name="description"]'); if(m && o.hook) m.setAttribute('content', o.hook); }
  }

  // ---- links to offers, everywhere (menus, footer, cards, guides): a deleted, hidden or ended offer disappears
  const HIDE = el => { el.style.setProperty('display', 'none', 'important'); el.setAttribute('data-cms-off', ''); };
  function liveOffers(){ const l = items('offers'); return l ? l.filter(on) : null; }
  // an offer link that is no longer live: /offer-<name>/ whose offer is off, or /offer/?o=<id> for an offer that is off or gone
  function offerOff(h){
    const l = liveOffers(); if(!l) return false;
    const s = slugOf(h); if(s) return !l.some(o => slugOf(o.link) === s);
    try{ const x = new URL(String(h || ''), location.href); if(/\/offer\/?(index\.html)?$/.test(x.pathname) && x.searchParams.get('o')) return !l.some(o => String(o.id) === x.searchParams.get('o')); }catch(e){}
    return false;
  }
  function sweep(){
    document.querySelectorAll('[data-cms-off]').forEach(el => { el.style.removeProperty('display'); el.removeAttribute('data-cms-off'); });
    if(!items('offers')) return;
    document.querySelectorAll('a[href]').forEach(a => {
      if(a.closest('[data-cms], .offer-bar') || !offerOff(a.href)) return;
      // Alain 2026-12-10: an offer that is no longer live has no link anywhere. A card or list item built around the
      // link goes; a link inside a sentence becomes plain text; any other link (a button) goes.
      const box = a.closest('.offer-card, .pd-ocard, .pd-op-offer, article, li, .gd-sec');
      if(box && box.querySelector('a[href]') === a){ HIDE(box); return; }
      if(!a.classList.contains('btn') && a.closest('p, blockquote, td, dd')){ a.replaceWith(document.createTextNode(a.textContent)); return; }
      HIDE(a);
    });
    // a row of offer cards with nothing left hides its whole section
    document.querySelectorAll('.deals-grid').forEach(g => { if(g.children.length && [...g.children].every(c => c.hasAttribute('data-cms-off'))){ const sec = g.closest('section'); if(sec) HIDE(sec); } });
    // menu groups left empty lose their heading
    document.querySelectorAll('.mm-col, .footer-cols > div, .ft-grp').forEach(col => { const ls = col.querySelectorAll('a'); if(ls.length && [...ls].every(a => a.hasAttribute('data-cms-off'))) HIDE(col); });
  }

  // ---- the offer bar, under the header like apple.com's ribbon: an offer set to “Show in the bar” (the one for this
  // section first), otherwise the dashboard's announcement. It can't be closed and scrolls away with the page.
  // Only pages that carry a bar slot (.announcement in the HTML) show it; booking pages and offer pages don't.
  // Offer bar (2026-12-02, Alain): the home page shows the main offer; every other page shows an offer from its own
  // section (business / events / weddings, from the page or the work's path), never another section's. No offer in the
  // section = no bar. The Offers page has none (it lists them all); Print shows one only if a print offer exists.
  // a work page's section, read once before the work template redraws the page (it replaces the embedded data)
  const CASE_CAT = (() => { try{ return ((JSON.parse((document.getElementById('case3-data') || {}).textContent || '{}').case) || {}).category || ''; }catch(e){ return ''; } })();
  function barSection(p){
    p = p || path;
    if(/^\/offers\b|^\/offer-|^\/book\b|^\/call\b/.test(p)) return 'none';
    if(/^\/print\b/.test(p)) return 'print';
    if(/^\/work-|^\/case\b/.test(p)){   // a work page: its own section, from the work's data
      const c = CASE_CAT; if(c) return ['business', 'events', 'weddings'].includes(c) ? c : 'none';
    }
    if(/wedding|bridal|proposal/.test(p)) return 'weddings';
    if(/event|conference|workshop|summer-camp|leadership|agents-day|year-end|aerobics|karibeau/.test(p)) return 'events';
    if(/business|commercial|brand|web-digital|social-media/.test(p)) return 'business';
    return '';   // home and pages outside the sections: the main offer
  }
  function barOffer(l, sec){
    if(sec === 'none') return null;
    const flagged = l.filter(o => o.bar);
    // chosen per offer in the dashboard (2026-12-11): home page ribbon = "Show in the ribbon on the home page";
    // a section's pages = "Show in the ribbon on its section's pages" for an offer of that section
    if(!sec) return l.find(o => o.home) || null;
    return flagged.find(o => o.cat === sec) || null;
  }
  function bar(){
    const header = document.querySelector('.site-header'), slot = document.querySelector('.announcement');
    const old = document.querySelector('.offer-bar');
    let name = '', text = '', href = '', link = '', track = 'bar_offer';
    if(header && slot){
      const sec = barSection(), o = barOffer(liveOffers() || [], sec);
      const A = window.CRT_ANNOUNCE;
      if(o){
        name = o.title || ''; text = o.bar_text && o.bar_text !== o.title ? o.bar_text : ''; href = url(pageOf(o));
        link = o.price ? (o.price_label || 'From') + ' ' + fmt(o.price) + (o.per ? ' / ' + o.per : '') : String(o.cta || 'See the offer').replace(/\s*[→›]\s*$/, '');
      } else if(!sec && A && A.on !== false && String(A.text || '').trim() && !/wedding|bridal/i.test(String(A.text) + ' ' + String(A.href || ''))){   // wedding news stays in the weddings section
        text = String(A.text).trim().slice(0, 120); track = 'bar_announcement';
        href = String(A.href || '').trim().replace(/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i, ''); if(href && !/^(https?:\/\/|\/)/i.test(href)) href = '/' + href.replace(/^\.?\//, '');
        link = href ? String(A.link || 'See more').trim().slice(0, 40) : '';
      }
    }
    if(!name && !text){ if(old) old.remove(); return; }
    const el = old || document.createElement('div');
    el.className = 'offer-bar'; el.setAttribute('role', 'region'); el.setAttribute('aria-label', 'Offer');
    el.innerHTML = `<p>${name ? `<strong>${esc(name)}</strong>` : ''}${text ? `<span>${esc(text)}</span>` : ''}${link ? `<a href="${esc(href)}" data-track="${track}">${esc(link)}<i aria-hidden="true"> ›</i></a>` : ''}</p>`;
    if(header.nextElementSibling !== el) header.after(el);   // under the menu (Alain 2026-12-11)
  }

  // Book page, one screen (2026-12-02, Alain: "way simpler … the booking can be done without scrolling"):
  // the extras of each service fold behind "Add extras (optional)"; the layout itself is in site.css (v48).
  function bookFold(){
    // fields the page fills in itself stay in the form (they go with the message) but out of sight
    const f = document.querySelector('[data-book-form]');
    if(f){ const t = f.querySelector('textarea[name="details"]'), dt = f.querySelector('input[name="date"]');
      if(t && t.closest('.field')) t.closest('.field').classList.add('bk-auto');
      if(dt && dt.closest('.field') && document.querySelector('[data-book] .cms-date')) dt.closest('.field').classList.add('bk-auto'); }
    document.querySelectorAll('.bk-group').forEach(g => {
      const steps = [...g.querySelectorAll(':scope > section.bk-step')];
      const ex = steps.find((st, i) => i > 0 && !st.classList.contains('bk-offers') && st.querySelector('.bk-x'));
      if(!ex || ex.closest('details')) return;
      const d = document.createElement('details'); d.className = 'bk-more';
      const n = ex.querySelectorAll('.bk-opt:not([hidden])').length;
      d.innerHTML = `<summary>Add extras <span>optional${n ? ' · ' + n + ' available' : ''}</span></summary>`;
      ex.parentNode.insertBefore(d, ex); d.appendChild(ex);
      d.addEventListener('toggle', () => { if(d.open) d.scrollIntoView({block: 'nearest', behavior: 'smooth'}); });
    });
  }
  if(document.querySelector('[data-book]')){ if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bookFold); else bookFold(); setTimeout(bookFold, 1500); }

  // ---- packages and extras: the Book page
  function packages(){
    const list = items('packages'), root = document.querySelector('[data-book]'); if(!list || !root) return;
    const priceTxt = (p, per) => p == null || p === '' ? 'Priced on request' : (+p === 0 ? 'Included' : 'From ' + fmt(p) + (per ? ' / ' + per : ''));
    root.querySelectorAll('.bk-group[data-svc]').forEach(g => {
      const s = g.dataset.svc; if(s === 'print') return;
      const mine = list.filter(x => x.service === s && x.live !== false);
      const grids = g.querySelectorAll('.bk-grid'), pGrid = grids[0], xGrid = [...grids].filter(x => !x.closest('.bk-offers')).pop();
      const chosen = (root.querySelector(`input[name="bk-p-${s}"]:checked`) || {}).value, ticked = [...root.querySelectorAll(`input[name="bk-x-${s}"]:checked`)].map(i => i.value);
      const pid = x => x.id.split(':').pop();
      if(pGrid) pGrid.innerHTML = mine.filter(x => x.kind === 'package').map(x => `<label class="bk-opt" data-cms><input type="radio" name="bk-p-${s}" value="${esc(pid(x))}" data-name="${esc(x.name)}" data-price="${x.price == null ? '' : +x.price}" data-per="${x.per ? ' / ' + esc(x.per) : ''}"${pid(x) === chosen ? ' checked' : ''}><span><strong>${esc(x.name)}</strong><small>${esc(x.line || '')}</small><em>${priceTxt(x.price, x.per)}</em></span></label>`).join('');
      if(xGrid && xGrid !== pGrid){
        const xs = mine.filter(x => x.kind === 'extra');
        xGrid.innerHTML = xs.map(x => `<label class="bk-opt bk-x" data-cms${x.days ? ' data-only="days" hidden' : ''}><input type="checkbox" name="bk-x-${s}" value="${esc(pid(x))}" data-name="${esc(x.name)}" data-price="${x.price == null ? '' : +x.price}"${ticked.includes(pid(x)) ? ' checked' : ''}><span><strong>${esc(x.name)}</strong><em>${x.price == null || x.price === '' ? 'Priced on request' : (+x.price ? 'From ' + fmt(x.price) : 'Free')}</em></span></label>`).join('');
        const step = xGrid.closest('.bk-step'); if(step) step.hidden = !xs.length;
      }
    });
    if(ready) root.dispatchEvent(new Event('change', {bubbles: true}));
  }

  // ---- availability: a date check on the Book page and on every "Check your date" section
  function availability(){
    const list = items('availability'); if(!list) return;
    const svcOf = () => { const r = document.querySelector('input[name="bk-s"]:checked'); return r ? r.value : (path.match(/^\/(weddings|events|business)\//) || [])[1] || ''; };
    const state = (d, s) => { const hit = list.filter(x => x.date === d && (!x.service || x.service === 'all' || !s || x.service === s)); return hit.some(x => x.status === 'booked') ? 'booked' : (hit.length ? 'limited' : 'free'); };
    const say = {free: ['is-free', ' is free.', 'Book now to hold it.'], limited: ['is-limited', ' is almost full.', 'Book soon, or ask us on WhatsApp.'], booked: ['is-booked', ' is booked.', 'Try another date, or ask us about a second team.']};
    const nice = v => new Date(v + 'T12:00').toLocaleDateString('en-GB', {weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'});
    let n = 0;
    const box = (cls, label) => { const id = 'cms-date-' + (++n); return `<div class="cms-date ${cls}" data-cms><label class="cms-date-l" for="${id}">${label}</label><div class="cms-date-f"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/></svg><input type="date" id="${id}" min="${day}" data-cms-date aria-describedby="${id}-out"></div><p class="cms-date-out" id="${id}-out" role="status" aria-live="polite"></p></div>`; };
    const wire = el => {
      if(el._cms) return; el._cms = 1;
      const inp = el.querySelector('[data-cms-date]'), out = el.querySelector('.cms-date-out');
      const run = () => { const v = inp.value; el.classList.remove('is-free', 'is-limited', 'is-booked'); if(!v){ out.textContent = ''; return; } const st = state(v, svcOf()); el.classList.add(say[st][0]); out.innerHTML = '<i aria-hidden="true"></i><span><b>' + esc(nice(v)) + say[st][1] + '</b> ' + say[st][2] + '</span>';
        const f = document.querySelector('[data-book-form] [name="date"]'); if(f && el.closest('[data-book]') && (!f.value || f.dataset.cmsSet || /^\d{4}-\d\d-\d\d$/.test(f.value))){ f.dataset.cmsSet = 1; f.value = new Date(v + 'T12:00').toLocaleDateString('en-GB', {day: 'numeric', month: 'long', year: 'numeric'}); }
        const b = el.parentElement.querySelector('.bk-end-cta .btn[href*="book"], .ft4-cta-a a[href*="book"]'); if(b){ const u = new URL(b.href, location.href); u.searchParams.set('date', v); b.href = u.href; } };
      inp.addEventListener('change', run); inp.addEventListener('input', run);
      document.addEventListener('change', e => { if(e.target.name === 'bk-s') run(); });
      const q = new URLSearchParams(location.search).get('date'); if(q && /^\d{4}-\d\d-\d\d$/.test(q)){ inp.value = q; run(); setTimeout(run, 0); window.addEventListener('load', run); }
    };
    const f = document.querySelector('[data-book-form] [name="date"]');
    if(f && !document.querySelector('[data-book] .cms-date')) f.closest('.field').insertAdjacentHTML('beforebegin', box('cms-date-book', 'Check your date'));
    // Weddings and Events pages: "Is your date free?" sits in the footer's call to action (2026-12-09; it was in the closing box)
    document.querySelectorAll('footer .ft4-cta-a').forEach(c => { if(!/^\/(weddings|events)\//.test(location.pathname.replace(/index\.html$/, '')) || c.parentElement.querySelector('.cms-date')) return; c.insertAdjacentHTML('beforebegin', box('cms-date-end', 'Is your date free?')); });
    document.querySelectorAll('.cms-date').forEach(wire);
  }

  // ---- print products: the Print page tiles and the data its quick view reads
  function printShop(){
    const list = items('print'), el = document.getElementById('shop-data'); if(!list || !el) return;
    const D = {};
    list.filter(x => x.live !== false && x.name).forEach(x => {
      const o = {}; (x.options || []).forEach(g => { const v = (g.values || []).filter(Boolean); if(g.name && v.length) o[g.name] = v; });
      D[x.id] = {n: x.name, c: x.cat, l: x.line || '', o, p: x.price ? +x.price : null, u: [x.unit_one || 'item', x.unit_many || 'items'],
        m: x.image ? `<div class="sp-m sp-canvas"><div class="cv"><img src="${esc(url(x.image))}" alt="" loading="lazy" decoding="async"></div></div>` : (x.mock || '<div class="sp-m sp-canvas"><div class="cv"></div></div>')};
    });
    if(!ready) el.textContent = JSON.stringify(D);
    if(window.__CRT_SHOP){ Object.keys(window.__CRT_SHOP).forEach(k => delete window.__CRT_SHOP[k]); Object.assign(window.__CRT_SHOP, D); }
    const grid = document.querySelector('[data-shop-grid]');
    if(grid){
      const cat = (document.querySelector('.sp-tab.is-on') || {dataset: {}}).dataset.shopCat || '';
      const ORD = ['business', 'events', 'weddings', 'custom'], GH = {business: 'Business print', events: 'Event print', weddings: 'Wedding print', custom: 'Custom print'};
      const ids = Object.keys(D).sort((a, b) => (ORD.indexOf(D[a].c) + 9) % 9 - (ORD.indexOf(D[b].c) + 9) % 9); let lastC = '';
      grid.innerHTML = ids.map(id => { const p = D[id]; const head = p.c !== lastC && GH[p.c] ? `<li class="sp-tile sp-ghead" data-cat="${esc(p.c)}"${cat && p.c !== cat ? ' hidden' : ''}><h3>${esc(GH[p.c])}</h3></li>` : ''; lastC = p.c; return head + `<li class="sp-tile" data-cat="${esc(p.c)}" data-cms${cat && p.c !== cat ? ' hidden' : ''}><button type="button" class="sp-open" data-product="${esc(id)}"><span class="sp-stage">${p.m}</span><span class="sp-name">${esc(p.n)}</span>${p.p ? `<span class="sp-price">From ${fmt(p.p)}</span>` : '<span class="sp-price is-ask">Get your price ›</span>'}</button></li>`; }).join('');
    }
  }


  // ---- questions: the "Before you book" list on any page (added before the closing section when the page has none)
  // Questions were taken off the website (2026-11-24): clear any list a page or an older cache still carries.
  function faq(){ document.querySelectorAll('[data-cms-faq]').forEach(x => x.remove()); }

  // ---- search & sharing: page title, description and share image (also written into the pages at each upload)
  function seo(){
    const list = items('seo'); if(!list) return;
    const m = list.find(x => (x.path || '').replace(/\/?$/, '/') === path); if(!m) return;
    const set = (sel, attr, v) => { const el = document.head.querySelector(sel); if(el && v) el.setAttribute(attr, v); };
    if(m.title) document.title = m.title;
    set('meta[name="description"]', 'content', m.desc); set('meta[property="og:description"]', 'content', m.desc); set('meta[name="twitter:description"]', 'content', m.desc);
    set('meta[property="og:title"]', 'content', m.title); set('meta[name="twitter:title"]', 'content', m.title);
    // share images (og:image) are made at deploy from this same admin image, cropped to 1200x630 (tools/build_posts.py)
    // the page's cover photo chosen in Content → Pages (works, offers and home keep their own)
    if(m.cover && !/^\/(work-|offer-)/.test(path) && path !== '/'){ const ci = document.querySelector('main>section.cv .cv-pic img'); if(ci && ci.getAttribute('src') !== m.cover){ ci.removeAttribute('srcset'); ci.removeAttribute('sizes'); const sm = /^(\.\.)?\/assets\/.+\.webp$/.test(m.cover) && !/-\d{3,4}\.webp$/.test(m.cover) ? m.cover.replace(/\.webp$/, '-800.webp') : ''; if(sm){ ci.srcset = sm + ' 800w, ' + m.cover + ' 1600w'; ci.sizes = '(max-width: 760px) 100vw, 600px'; } ci.src = m.cover; } }   // a missing -800 copy falls back to the full image (srcset fallback at the top)
  }

  // ---- offer cards on chosen pages (2026-12-11, admin → Offers → "Show a card on these pages"): right under the page's
  // opening section, Pen colour cards (magenta / navy). Not chosen yet = the offer's own section page.
  const OFFER_PAGE_KEY = (path.match(/^\/([a-z-]+)\/$/) || [])[1] || '';
  const offerPagesOf = o => Array.isArray(o.pages) ? o.pages : (['business', 'events', 'weddings'].includes(o.cat) ? [o.cat] : []);
  function offerCards(){
    const list = liveOffers(); const main = document.querySelector('main'); if(!list || !main || !OFFER_PAGE_KEY) return;
    main.querySelectorAll('.pd-offer-strip').forEach(x => x.remove());
    // never another section's offer (a wedding offer on a product-photo page, 2026-12-23 audit), whatever the page list says
    const SEC = {business: 'business', 'commercial-photography-video': 'business', 'branding-graphic-design': 'business', 'social-media-content': 'business', 'web-digital': 'business', events: 'events', weddings: 'weddings', print: 'print'}[OFFER_PAGE_KEY];
    const fits = o => !SEC || !['business', 'events', 'weddings'].includes(o.cat) || o.cat === SEC;
    const mine = list.filter(o => offerPagesOf(o).includes(OFFER_PAGE_KEY) && fits(o)); if(!mine.length) return;
    const line = o => { const off = o.was && o.price && o.was > o.price ? Math.round((o.was - o.price) / o.was * 100) : 0; return [o.price ? (o.price_label || 'From') + ' ' + fmt(o.price) + (o.per ? ' / ' + o.per : '') : '', off && String(o.title || '').indexOf(off + '%') < 0 ? 'save ' + off + '%' : ''].filter(Boolean).join(' · '); };   // the title already saying "save 30%" is enough (2026-12-23)
    const html = `<section class="pd-offer-strip" data-cms aria-label="Offers"><div class="pd-in"><div class="pd-ostrip-grid pd-n${Math.min(mine.length, 2)}">` + mine.map((o, i) => `<article class="pd-ocard pd-ocard-s${i % 2 ? ' is-navy' : ''}" data-cat="${esc(o.cat)}"><div class="pd-os-copy">${o.badge ? `<span class="pd-os-badge">${esc(o.badge)}</span>` : ''}<h2 class="pd-os-t"><a href="${esc(url(pageOf(o)))}">${esc(o.title)}</a></h2>${o.hook ? `<p class="pd-otext">${esc(o.hook)}</p>` : ''}</div><div class="pd-os-act">${line(o) ? `<p class="pd-oprice">${esc(line(o))}</p>` : ''}<a class="pd-octa" href="${esc(url(pageOf(o)))}" data-track="offer_card">${esc(String(o.cta || 'See the offer').replace(/\s*[→›↗]\s*$/, ''))}</a></div></article>`).join('') + '</div></div></section>';
    const first = main.querySelector(':scope > section'); if(first) first.insertAdjacentHTML('afterend', html); else main.insertAdjacentHTML('afterbegin', html);
  }
  function apply(){ [seo, offers, packages, availability, printShop, faq, bar, offerCards, sweep].forEach(f => { try{ f(); }catch(e){ console.error(e); } }); if(window.crtPrices) window.crtPrices.apply(); document.dispatchEvent(new CustomEvent('crt:cms')); }
  function done(){ if(ready) return; apply(); ready = true; waiting.splice(0).forEach(f => { try{ f(); }catch(e){ console.error(e); } }); }
  try{ pub = JSON.parse(localStorage.getItem(KEY) || 'null'); if(pub) Object.keys(pub).forEach(c => { if(pub[c] && Array.isArray(pub[c].items)) pub[c].items = crtFix(c, pub[c].items); }); }catch(e){}
  if(pub || PREVIEW) done();
  if(CFG.SUPABASE_URL && CFG.SUPABASE_ANON_KEY){
    fetch(CFG.SUPABASE_URL.replace(/\/$/, '') + '/rest/v1/site_content?select=key,value&key=in.(' + COLS.map(c => 'cms_' + c).join(',') + ')', {headers: {...crtSbH(CFG.SUPABASE_ANON_KEY)}})
      .then(r => r.ok ? r.json() : Promise.reject(r.status)).then(rows => {
        const next = {}; (rows || []).forEach(r => { if(r.value && Array.isArray(r.value.items)) next[r.key.slice(4)] = {items: crtFix(r.key.slice(4), r.value.items)}; });
        const changed = JSON.stringify(next) !== JSON.stringify(pub || {});
        pub = next; try{ localStorage.setItem(KEY, JSON.stringify(next)); }catch(e){}
        if(!ready) done(); else if(changed) apply();
      }).catch(done);
    setTimeout(done, 1200);   // never hold a page back for long
  } else done();
  document.addEventListener('crt:content', () => { try{ bar(); }catch(e){} });   // the dashboard's announcement arrived
  // the dashboard's live preview: drafts arrive as you type
  window.addEventListener('message', e => {
    if(e.origin !== location.origin || !e.data || !e.data.crtCms) return;
    live = e.data.crtCms; apply();
  });
  // pages that draw links after load (work pages, the work list) are swept again
  ['crt:case-drawn', 'crt:work-list'].forEach(ev => document.addEventListener(ev, () => { if(ready) setTimeout(sweep, 0); }));
  return {after: f => { if(ready) f(); else waiting.push(f); }, items, on, liveOffers, offerOff, sweep, slugOf, bar, pageOf};
})();

// ---------------------------------------------------------------
// v9.6 Content layer: words, photos, links and site-wide details edited in /admin → Content.
// The pages keep their built-in content as the fallback. Saved changes are stored in Supabase
// (site_content: page_edits, site_settings), cached in the browser so they apply before first paint
// on later visits, and refreshed in the background.
//   page_edits    {"*": [...], "/weddings": [...]}   each item {k:"text"|"img"|"link", from, to}
//   site_settings {contact:{phone,email}, announcement:{on,text,link,href}, showreel:{mp4}}
// ---------------------------------------------------------------
(function(){
  const CFG = window.CRT_CONFIG || {};
  const me = document.currentScript, ROOT = me ? new URL('.', me.src).href : new URL('.', location.href).href;
  const EDIT = /[?&]crt_edit=1/.test(location.search) && window.parent !== window;   // page shown inside the admin editor
  if(EDIT){ window.__CRT_EDIT = true; document.documentElement.classList.add('crt-edit'); }
  const KEY = 'crt-content-v1';
  const norm = s => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
  const rel = href => { try{ const h = new URL(href, location.href).href; return h.startsWith(ROOT) ? '/' + h.slice(ROOT.length) : h; }catch(e){ return String(href || ''); } };
  const page = (() => { const k = rel(location.href.split(/[?#]/)[0]).replace(/(^|\/)index\.html$/, '$1').replace(/\/$/, ''); return k || '/'; })();
  const keyOfImg = img => img._crtFrom || rel(img.getAttribute('src') || '');
  const keyOfLink = a => a._crtFrom || rel(a.getAttribute('href') || '');
  const resolve = to => /^\//.test(to) && !/^\/\//.test(to) ? new URL(to.slice(1), ROOT).href : to;
  const safe = u => { try{ const x = new URL(resolve(u), location.href); return /^(https?:|mailto:|tel:)$/.test(x.protocol); }catch(e){ return false; } };
  const textNodes = root => {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {acceptNode: n => (!n.nodeValue.trim() || (n.parentElement && n.parentElement.closest('script,style,textarea,noscript,select'))) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT});
    const out = []; while(w.nextNode()) out.push(w.currentNode); return out;
  };
  const setText = (n, to) => { const v = n.nodeValue; n.nodeValue = (/^\s/.test(v) ? ' ' : '') + to + (/\s$/.test(v) ? ' ' : ''); };
  function stamp(){ textNodes(document.body).forEach(n => { if(n._crtFrom === undefined) n._crtFrom = norm(n.nodeValue); }); }
  function applyEdits(list){
    if(!Array.isArray(list) || !list.length || !document.body) return;
    const T = new Map(), I = new Map(), L = new Map();
    list.forEach(e => { if(!e || typeof e.from !== 'string' || typeof e.to !== 'string') return; (e.k === 'img' ? I : e.k === 'link' ? L : T).set(e.from, e.to); });
    if(T.size) textNodes(document.body).forEach(n => {
      const from = n._crtFrom !== undefined ? n._crtFrom : norm(n.nodeValue);
      if(T.has(from)){ n._crtFrom = from; if(norm(n.nodeValue) !== T.get(from)) setText(n, T.get(from)); }
    });
    if(I.size) document.querySelectorAll('img[src]').forEach(img => {
      const from = keyOfImg(img); if(!I.has(from) || !safe(I.get(from))) return;
      img._crtFrom = from; const to = resolve(I.get(from)); if(img.src !== to){ img.removeAttribute('srcset'); img.removeAttribute('sizes'); img.src = to; }
    });
    if(L.size) document.querySelectorAll('a[href]').forEach(a => {
      const from = keyOfLink(a); if(!L.has(from) || !safe(L.get(from))) return;
      a._crtFrom = from; a.href = resolve(L.get(from));
    });
  }
  const PHONE = {digits:'250796356035', shown:'+250 796 356 035'}, MAIL = 'hello@crt.rw';
  function applySettings(st){
    if(!st) return;
    const c = st.contact || {};
    const digits = String(c.phone || '').replace(/\D/g, '');
    if(digits.length >= 10 && digits !== PHONE.digits){
      const shown = norm(c.phone);
      CRT_WA = digits;
      document.querySelectorAll('a[href]').forEach(a => { const h = a.getAttribute('href'); if(h.indexOf(PHONE.digits) > -1) a.setAttribute('href', h.split(PHONE.digits).join(digits)); });
      textNodes(document.body).forEach(n => { if(n.nodeValue.indexOf(PHONE.shown) > -1) n.nodeValue = n.nodeValue.split(PHONE.shown).join(shown); });
    }
    const mail = norm(c.email);
    if(/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail) && mail !== MAIL){
      document.querySelectorAll('a[href^="mailto:' + MAIL + '"]').forEach(a => a.setAttribute('href', a.getAttribute('href').replace(MAIL, mail)));
      textNodes(document.body).forEach(n => { if(n.nodeValue.indexOf(MAIL) > -1) n.nodeValue = n.nodeValue.split(MAIL).join(mail); });
    }
    if(st.announcement) window.CRT_ANNOUNCE = st.announcement;
    if(st.showreel && st.showreel.mp4 && safe(st.showreel.mp4)) window.CRT_SHOWREEL = {mp4: resolve(st.showreel.mp4)};
  }
  let current = null;
  // Client logos on the home page: {"oryx-energies": "/work-oryx-energies/", "norrsken": ""}.
  // A page address makes that logo a link to the work; an empty value removes the link. Logos not listed keep the page's own setting.
  function applyLogos(map){
    if(!map || typeof map !== 'object') return;
    document.querySelectorAll('.logo-marquee .lm-slot[data-logo]').forEach(li => {
      const k = li.dataset.logo; if(!(k in map)) return;
      const to = String(map[k] || '').trim(), hidden = !!li.closest('[aria-hidden="true"]');
      let a = li.querySelector('.lm-link'); const img = li.querySelector('img'); if(!img) return;
      if(!to || !safe(to)){ if(a){ li.appendChild(img); a.remove(); } return; }
      if(!a){
        a = document.createElement('a'); a.className = 'lm-link';
        if(hidden) a.tabIndex = -1; else a.setAttribute('aria-label', img.alt || 'Client');
        li.appendChild(a); a.append(img);   // no 'See the work' label on logos (Alain, 2026-12-08)
      }
      a.href = resolve(to);
    });
  }
  // Photo crops (2026-11-24), edited in /admin (a photo → Adjust crop). site_content.photo_focus:
  //   {"/assets/work/cases/x/01": {x: 50, y: 30, z: 1, at: {carousel: {x, y, z}}}}
  // x/y is the point that must stay in view (percent of the photo), z a zoom. One entry covers every size of the
  // file (01.webp, 01-800.webp). "at" holds a different crop for one place where the photo appears.
  const PLACES = window.CRT_PLACES = [
    ['hero', '.pd-hphoto,.hm-grid,.hero-single,.showreel,.tz-bg,.ph-bg,.lp-media,.lp-hero,.sp-hero-bg,.landing-art,.wd-shot'],
    ['cover', '.cs3-hero .cv-pic,.cs3-cover,.cs-cover,.cs3-ssr,.cs-card-img'],
    ['svcover', '.cv-pic,.sv-hero-img,.op-hero'],
    ['tiles', '.hp-img,.hero-paths,.cat3-img'],
    ['carousel', '.hx-img,.sw-img,.sw-row'],
    ['cards', '.pd-wmedia,.pd-simg,.pd-mimg,.pd-case2,.pd-ftile,.pd-ctile,.wk-img,.svc-img,.gd-pic,.bento-tile,.lp-work-tile,.path-img'],
    ['more', '.cs2-more-img,.cs2-next-img,.lp-case-img'],
    ['offers', '.offer2-cover,.offer-art,.spot-art,.deal-img,.offer2-proof'],
    ['tour', '.pt-index-img'],
    ['menu', '.mm-thumb,.mm-fimg,.menu-thumb,.mm-panel'],
    ['team', '.team2-photo,.team-photo']];
  const fkey = window.CRT_FKEY = src => rel(String(src || '')).replace(/^https?:\/\/(www\.)?crt\.rw\//, '/').split(/[?#]/)[0].replace(/-\d{2,4}w?(?=\.[a-z0-9]+$)/i, '').replace(/\.[a-z0-9]+$/i, '');
  const placeOf = img => { for(let el = img.parentElement; el && el !== document.body; el = el.parentElement){ for(const [id, q] of PLACES) if(el.matches(q)) return id; } return ''; };   // the nearest place wins
  let FOCUS = {}, fobs = null, FOCUS_ADMIN = null;   // FOCUS_ADMIN: the crops the admin editor is showing (wins over the cache)
  function focusImg(img){
    const f = FOCUS[fkey(img.getAttribute('src'))];
    if(!f){
      if(img._crtF || img.hasAttribute('data-focus')){ img.style.objectPosition = img._crtF0 || ''; img.style.scale = ''; img.style.transformOrigin = ''; img._crtF = 0; img.removeAttribute('data-focus'); }
      return;
    }
    const at = (f.at || {})[placeOf(img)], v = at || f;
    const x = +v.x, y = +v.y, z = +v.z || 1; if(!isFinite(x) || !isFinite(y)) return;
    if(!img._crtF) img._crtF0 = img.hasAttribute('data-focus') ? '' : img.style.objectPosition;
    const pos = x + '% ' + y + '%';
    img.style.objectPosition = pos;
    const zoom = z > 1 && getComputedStyle(img).objectFit === 'cover';
    img.style.scale = zoom ? String(z) : ''; img.style.transformOrigin = zoom ? pos : '';
    img._crtF = 1;
  }
  function applyFocus(map){
    FOCUS = map && typeof map === 'object' ? map : {};
    if(!document.body) return;
    document.querySelectorAll('img[src]').forEach(focusImg);
    // the menu, the carousel and work pages add photos later: crop those too
    if(!fobs && Object.keys(FOCUS).length && window.MutationObserver){
      let q = new Set(), t = 0;
      const flush = () => { t = 0; q.forEach(focusImg); q = new Set(); };
      fobs = new MutationObserver(ms => {
        ms.forEach(m => {
          if(m.type === 'attributes'){ if(m.target.tagName === 'IMG') q.add(m.target); return; }
          m.addedNodes.forEach(n => { if(n.nodeType !== 1) return; if(n.tagName === 'IMG') q.add(n); else n.querySelectorAll && n.querySelectorAll('img[src]').forEach(i => q.add(i)); });
        });
        if(q.size && !t) t = requestAnimationFrame(flush);
      });
      fobs.observe(document.documentElement, {childList: true, subtree: true, attributes: true, attributeFilter: ['src']});
    }
  }
  // Client logos edited in /admin → Content → Reviews & client logos (2026-11-24). site_content.client_list =
  // [{id, name, src, link, white, hidden}]. Redraws every logo wall: the home marquee, About, and the dark strips on Book and Offers.
  function applyClientList(list){
    if(!Array.isArray(list)) return;
    const live = list.filter(l => l && !l.hidden && l.src && safe(l.src)), e = t => String(t || '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
    const img = l => `<img src="${e(resolve(l.src))}" alt="${e(l.name)}" loading="lazy" decoding="async"${l.white ? ' class="is-white"' : ''}>`;
    document.querySelectorAll('.logo-marquee .lm-set').forEach(ul => {
      const hidden = ul.getAttribute('aria-hidden') === 'true';
      ul.innerHTML = live.map(l => `<li class="lm-slot" data-logo="${e(l.id)}">` + (l.link && safe(l.link)
        ? `<a class="lm-link" href="${e(resolve(l.link))}"${hidden ? ' tabindex="-1"' : ` aria-label="${e(l.name)}"`}>${img(l)}</a>` : img(l)) + '</li>').join('');
    });
    document.querySelectorAll('.ab2-clients ul').forEach(ul => { ul.innerHTML = live.map(l => '<li>' + (l.link && safe(l.link) ? `<a href="${e(resolve(l.link))}">${img(l)}</a>` : img(l)) + '</li>').join(''); });
    document.querySelectorAll('.logo-strip').forEach(st => { const lab = st.querySelector('.strip-label'); st.innerHTML = ''; if(lab) st.appendChild(lab); st.insertAdjacentHTML('beforeend', live.map(img).join('')); st.classList.add('is-list'); });
  }
  function run(c){
    if(!c) return;
    current = c; window.crtContent = c;
    applyFocus(FOCUS_ADMIN || c.photo_focus);
    if(!EDIT){ const pe = c.page_edits || {}; applyEdits([].concat(pe['*'] || [], pe[page] || [])); }
    applySettings(c.site_settings);
    if(Array.isArray(c.client_list)) applyClientList(c.client_list); else applyLogos(c.client_logos);
    document.dispatchEvent(new CustomEvent('crt:content', {detail: c}));
  }
  if(EDIT){ stamp(); window.__CRT_EDITOR = {page, norm, rel, keyOfImg, keyOfLink, textNodes, setText, apply: applyEdits, stamp, focus: map => { FOCUS_ADMIN = map || {}; applyFocus(FOCUS_ADMIN); }, fkey, placeOf}; }
  let cached = null; try{ cached = JSON.parse(localStorage.getItem(KEY) || 'null'); }catch(e){}
  run(cached);
  // The menu, forms and other parts are built by script after this point: apply again once they exist.
  const again = () => run(current);
  document.addEventListener('DOMContentLoaded', () => setTimeout(again, 0));
  window.addEventListener('load', () => setTimeout(again, 1600));
  if(CFG.SUPABASE_URL && CFG.SUPABASE_ANON_KEY){
    fetch(CFG.SUPABASE_URL.replace(/\/$/, '') + '/rest/v1/site_content?select=key,value&key=in.(page_edits,site_settings,client_logos,client_list,work_categories,photo_focus)',
      {headers: {...crtSbH(CFG.SUPABASE_ANON_KEY)}})
      .then(r => r.ok ? r.json() : null)
      .then(rows => {
        if(!rows) return;
        const c = {}; rows.forEach(r => { c[r.key] = r.value; });
        const txt = JSON.stringify(c);
        try{ localStorage.setItem(KEY, txt); }catch(e){}
        if(txt !== JSON.stringify(cached || {})) run(c);
      }).catch(() => {});
  }
})();

document.addEventListener('click', e => {
  const a = e.target.closest && e.target.closest('a[href*="wa.me/"]'); if(!a || !crtIsDesktop()) return;
  try{ const u = new URL(a.href); const num = u.pathname.replace(/\D/g, '') || CRT_WA;
    a.href = 'https://web.whatsapp.com/send?phone=' + num + (u.searchParams.get('text') ? '&text=' + encodeURIComponent(u.searchParams.get('text')) : '');
    a.target = '_blank'; a.rel = 'noopener'; }catch(err){}
}, true);
// Clean URLs (2026-12-09): on the web, internal links point at folders (/book/), never /book/index.html. The deploy
// rewrites the built pages; this covers links drawn later from admin content. Opened from a folder (file:), links stay.
(function(){
  if(location.protocol === 'file:') return;
  const fix = root => { if(!root || root.nodeType !== 1) return; const l = root.matches && root.matches('a[href*="index.html"]') ? [root] : []; root.querySelectorAll && l.push(...root.querySelectorAll('a[href*="index.html"]'));
    l.forEach(a => { const h = a.getAttribute('href'); try{ const z = new URL(h, location.href); if(z.origin !== location.origin || !/(^|\/)index\.html$/.test(z.pathname)) return; a.setAttribute('href', h.replace(/(^|\/)index\.html(?=[?#]|$)/, (m, p) => p || './')); }catch(e){} }); };
  const go = () => { fix(document.body); new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(fix))).observe(document.body, {childList: true, subtree: true}); };
  if(document.body) go(); else document.addEventListener('DOMContentLoaded', go);
})();
(function(){
  // The site works straight from a folder (no server), so links are built relative
  // to the folder that holds this script. u('/contact#inquiry') -> .../contact/index.html#inquiry
  const ROOT = (document.currentScript && document.currentScript.src)
    ? new URL('.', document.currentScript.src).href : new URL('/', location.href).href;
  const u = p=>{
    if(!p || p[0] !== '/') return p;
    const m = p.match(/^([^?#]*)(.*)$/); let path = m[1];
    if(path === '/' && location.protocol !== 'file:') return new URL(m[2], ROOT).href;   // home is crt.rw/, never /index.html
    const file = location.protocol === 'file:';   // opened from a folder: link the file; on the web: clean folder URLs (/book/)
    if(path === '/' || path.endsWith('/')){ if(file) path += 'index.html'; }
    else if(!/\.[a-z0-9]+$/i.test(path.split('/').pop())) path += file ? '/index.html' : '/';
    return new URL(path.slice(1) + m[2], ROOT).href;
  };
  // '.../business/index.html' -> '/business' (used to match menu entries)
  const pageKey = href=>{
    const h = new URL(href, location.href).href.split(/[?#]/)[0];
    if(!h.startsWith(ROOT)) return null;
    return '/' + h.slice(ROOT.length).replace(/(^|\/)index\.html$/, '').replace(/\/$/, '');
  };
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.querySelector('.nav-links');
  if(nav) nav.querySelectorAll(':scope > a').forEach(a=>{ if(pageKey(a.href) === '/about') a.classList.add('nav-about'); });
  if(toggle && nav){
    // Phone menu: Escape closes, focus moves into the menu and back to the button, Tab stays inside, page behind stops scrolling.
    const isOpenNav = ()=>nav.classList.contains('open');
    const focusables = ()=>[toggle, ...nav.querySelectorAll('a[href], button')].filter(el=>!el.hidden && el.offsetParent !== null);
    const setNav = (open, moveFocus)=>{
      nav.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.textContent = open ? 'Close' : 'Menu';
      document.documentElement.classList.toggle('nav-locked', open);
      if(moveFocus){ if(open){ const f = focusables()[1]; if(f) f.focus({preventScroll:true}); } else toggle.focus({preventScroll:true}); }
    };
    toggle.addEventListener('click', e=>setNav(!isOpenNav(), e.detail === 0));
    document.addEventListener('click', e=>{ if(isOpenNav() && !e.target.closest('.site-header')) setNav(false, false); });
    nav.addEventListener('click', e=>{ if(e.target.closest('a')) setNav(false, false); });
    document.addEventListener('keydown', e=>{
      if(!isOpenNav()) return;
      if(e.key === 'Escape'){ e.preventDefault(); setNav(false, true); return; }
      if(e.key !== 'Tab') return;
      const f = focusables(); if(!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if(e.shiftKey && document.activeElement === first){ e.preventDefault(); last.focus(); }
      else if(!e.shiftKey && document.activeElement === last){ e.preventDefault(); first.focus(); }
    });
    const navWide = window.matchMedia('(min-width: 761px)');
    navWide.addEventListener && navWide.addEventListener('change', ()=>{ if(navWide.matches && isOpenNav()) setNav(false, false); });
  }
  const params = new URLSearchParams(window.location.search);

  // Swap prices in visible text, e.g. {"600,000":"1,200,000"}. One pass, so a new
  // price is never swapped twice. Skips scripts, styles and form fields.
  function crtReplaceNumbers(root, map){
    const keys = Object.keys(map);
    if(!root || !keys.length) return;
    const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp('(^|[^\\d,])(' + keys.map(esc).join('|') + ')(?![\\d,])', 'g');
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: n => (n.parentElement && n.parentElement.closest('script,style,textarea,input')) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT
    });
    const nodes = []; while(walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(n => { const t = n.nodeValue; if(re.test(t)){ re.lastIndex = 0; n.nodeValue = t.replace(re, (m, a, b) => a + map[b]); } re.lastIndex = 0; });
  }

  // ---------------------------------------------------------------
  // Analytics: paste your IDs here to switch tracking on.
  //   GA_ID         e.g. 'G-XXXXXXXXXX'   (Google Analytics 4)
  //   META_PIXEL_ID e.g. '123456789012345' (Meta / Facebook Pixel)
  // While they are empty, no tracking code loads at all.
  // ---------------------------------------------------------------
  // Enquiries are saved as leads; the database files each one into the hello@ mailbox (Dashboard → Mail).
  // Public address shown to visitors if sending fails.
  const PUBLIC_EMAIL = 'hello@crt.rw';
  const GA_ID = 'G-J6F328BM6H';
  const META_PIXEL_ID = '1506800021342255';
  // Cloudflare Web Analytics (2026-12-17): visits for the dashboard's Analytics tab. crt.rw is DNS only on Cloudflare,
  // so the beacon must be on the page. Cookieless (no consent needed); not on localhost previews or files.
  if(/(^|\.)crt\.rw$/.test(location.hostname) && !document.querySelector('script[data-cf-beacon]')){
    const cf = document.createElement('script'); cf.defer = true; cf.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    cf.setAttribute('data-cf-beacon', '{"token": "ddd3e389d5534e61b8520e5d61e86dd4"}'); document.head.appendChild(cf);
  }
  // Tracking (GA4 + Meta Pixel) loads on every page by default (Alain, 2026-12-09: no cookie bar). A visitor who
  // turns it off on the Privacy page (#cookies) is remembered as 'no' and nothing loads for them.
  const CONSENT_KEY = 'crt_consent';
  const getConsent = ()=>{ try{ return localStorage.getItem(CONSENT_KEY); }catch(e){ return null; } };
  const setConsent = v=>{ try{ if(v === null) localStorage.removeItem(CONSENT_KEY); else localStorage.setItem(CONSENT_KEY, v); }catch(e){} };
  // Tracking queues are set up at once (so clicks in the first seconds still count); the two scripts download
  // only after the page has loaded, so ~220 KB of third-party code never competes with the first paint.
  // Only on crt.rw: local previews stay out of the numbers (2026-12-23).
  const addScript = src=>{ const s=document.createElement('script'); s.async=true; s.src=src; document.head.appendChild(s); };
  function loadTracking(){
    const scripts = [];
    if(GA_ID){
      window.dataLayer=window.dataLayer||[]; window.gtag=function(){dataLayer.push(arguments);}; gtag('js', new Date()); gtag('config', GA_ID, {anonymize_ip:true});
      scripts.push('https://www.googletagmanager.com/gtag/js?id='+GA_ID);
    }
    if(META_PIXEL_ID && !window.fbq){
      const n = window.fbq = function(){ n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if(!window._fbq) window._fbq = n; n.push = n; n.loaded = true; n.version = '2.0'; n.queue = [];
      fbq('init', META_PIXEL_ID); fbq('track','PageView');
      scripts.push('https://connect.facebook.net/en_US/fbevents.js');
    }
    const go = ()=> scripts.forEach(addScript);
    const later = ()=> ('requestIdleCallback' in window) ? requestIdleCallback(go, {timeout:3000}) : setTimeout(go, 1);
    if(document.readyState === 'complete') later(); else window.addEventListener('load', later, {once:true});
  }
  if((GA_ID || META_PIXEL_ID) && !window.__CRT_EDIT && getConsent() !== 'no' && /(^|\.)crt\.rw$/.test(location.hostname)) loadTracking();
  // Privacy page: one button turns tracking off (or back on) for this browser.
  const resetBtns = document.querySelectorAll('[data-consent-reset]');
  const label = ()=> resetBtns.forEach(b=>{ b.textContent = getConsent() === 'no' ? 'Turn tracking back on' : 'Turn tracking off'; });
  label();
  document.addEventListener('click', e=>{
    if(!e.target.closest('[data-consent-reset]')) return;
    setConsent(getConsent() === 'no' ? null : 'no');
    location.reload();
  });
  const trackLead = (label)=>{
    if(typeof window.gtag==='function') gtag('event','generate_lead',{form_location:location.pathname,label:label});
    if(typeof window.fbq==='function') fbq('track','Lead',{content_name:label});
  };

  // Where did this visitor come from? Remember the ad / campaign for the session.
  const SOURCE_KEY = 'crt_source';
  (function(){
    const utm = ['utm_source','utm_medium','utm_campaign'].map(k=>params.get(k)).filter(Boolean);
    let src = utm.length ? utm.join(' / ') : (params.get('fbclid') ? 'facebook / instagram ad' : (params.get('gclid') ? 'google ad' : ''));
    try{
      if(src) sessionStorage.setItem(SOURCE_KEY, src);
      else if(!sessionStorage.getItem(SOURCE_KEY)){
        const ref = document.referrer && new URL(document.referrer).hostname;
        sessionStorage.setItem(SOURCE_KEY, ref && ref !== location.hostname ? ref : 'direct');
      }
    }catch(e){}
  })();
  const getSource = ()=>{ try{ return sessionStorage.getItem(SOURCE_KEY) || 'direct'; }catch(e){ return 'unknown'; } };

  document.querySelectorAll('[data-booking-form]').forEach(form=>{
    const formService = form.dataset.service || params.get('service') || 'Creative project';
    const formOffer = form.dataset.offer || params.get('offer') || '';
    const serviceField = form.querySelector('[name="service"]');
    const offerField = form.querySelector('[name="offer"]');
    if(serviceField) serviceField.value = params.get('service') || formService;
    if(offerField) offerField.value = params.get('offer') || formOffer;
    if(params.get('date')) { const dateField=form.querySelector('[name="date"]'); if(dateField) dateField.value=params.get('date'); }
    // Contact form: tick the matching "What do you need?" chips from ?service=
    const pre = (params.get('service') || '').toLowerCase();
    if(pre) [['photo','Photography'],['video','Video'],['film','Video'],['event','Event coverage'],['brand','Branding & design'],['design','Branding & design'],['social','Social media'],['web','Website'],['wedding','Wedding']]
      .forEach(([k, v]) => { if(pre.includes(k)){ const c = form.querySelector('[name="need"][value="' + v + '"]'); if(c) c.checked = true; } });
    const status = form.querySelector('.form-status');
    const sendBtn = form.querySelector('button[type="submit"]');
    const waBtn = form.querySelector('[data-send-whatsapp]');
    const sendLabel = sendBtn ? sendBtn.textContent : '';
    const collect = ()=>{
      const set = (n,v)=>{ const f=form.querySelector('[name="'+n+'"]'); if(f) f.value=v; };
      set('page', location.pathname);
      set('source', getSource());
      const data = new FormData(form);
      const needs = data.getAll('need');
      return {data, service: needs.length ? needs.join(', ') : (data.get('service') || formService), offer: data.get('offer') || formOffer};
    };
    // A copy of every enquiry goes to the admin dashboard (Supabase), if connected.
    const saveLead = ({data, service, offer}, channel)=>{
      const CFG = window.CRT_CONFIG || {};
      if(!CFG.SUPABASE_URL || !CFG.SUPABASE_ANON_KEY || data.get('bot-field')) return Promise.resolve(false);
      const cut = (v,n)=> (v||'').toString().slice(0,n) || null;
      try{
        return fetch(CFG.SUPABASE_URL.replace(/\/$/,'') + '/rest/v1/leads', {
          method:'POST', keepalive:true,
          headers:{...crtSbH(CFG.SUPABASE_ANON_KEY),'Content-Type':'application/json','Prefer':'return=minimal'},
          body: JSON.stringify({
            name: cut(data.get('name'),120) || 'Unknown', contact: cut(data.get('contact'),160) || 'Unknown',
            service: cut(service,120), offer: cut(offer,120), event_date: cut(data.get('date'),120),
            details: cut([data.get('company') ? 'Company: ' + data.get('company') : '', data.get('budget') ? 'Budget: ' + data.get('budget') : '', data.get('details')].filter(Boolean).join('\n'),2000), page: cut(location.pathname,200),
            source: cut(getSource() + ' · via ' + channel, 200)
          })
        }).then(r => r.ok).catch(() => false);
      }catch(err){ return Promise.resolve(false); }
    };
    const show = (kind, html)=>{ if(!status) return; status.className = 'form-status is-' + kind; status.innerHTML = html; status.hidden = false; };
    const waLink = ({data, service, offer})=>{
      const lines = [
        'Hi CRT Media Agency, I would like to enquire about a project.',
        'Service: ' + service,
        offer ? 'Offer/package: ' + offer : '',
        data.get('name') ? 'Name: ' + data.get('name') : '',
        data.get('company') ? 'Company: ' + data.get('company') : '',
        data.get('budget') ? 'Budget: ' + data.get('budget') : '',
        data.get('contact') ? 'Email or phone: ' + data.get('contact') : '',
        data.get('date') ? 'Preferred date/timeline: ' + data.get('date') : '',
        data.get('details') ? 'Project details: ' + data.get('details') : '',
      ].filter(Boolean);
      return crtWaUrl(lines.join('\n'));
    };

    // /book/ after sending: the steps fold away and the thank-you with the summary stays in view. It used to reset the
    // form, the page collapsed and people landed on the footer without seeing any confirmation (2026-12-23).
    const bookingSent = (f, st, who) => {
      f.classList.add('is-sent');
      st.textContent = 'We have your request. We usually reply within 2 hours, on the contact you gave us.';
      const sm = f.querySelector('.bk4-sum'); if(sm && !f.querySelector('.bk-again')) sm.insertAdjacentHTML('afterend', '<a class="bk-again" href="' + location.pathname + '">Make another booking ›</a>');
      const h = f.querySelector('.pd-bk-title'); if(h){ h.textContent = 'Thank you' + (who ? ', ' + who : '') + '.'; h.after(st); }
      try{ localStorage.removeItem('crt-print-request'); }catch(e){}
      const card = f.querySelector('.bk-summary') || st;
      st.tabIndex = -1; st.focus({preventScroll: true});
      window.scrollTo({top: Math.max(0, card.getBoundingClientRect().top + window.scrollY - 88), behavior: 'auto'});
    };
    // Choice 1 (default): email the enquiry to our inbox.
    form.addEventListener('submit', function(e){
      e.preventDefault();
      const info = collect(), data = info.data;
      if(data.get('bot-field')) return;
      const leadSaved = saveLead(info, 'email');
      trackLead(info.offer || info.service);
      if(sendBtn){ sendBtn.disabled = true; sendBtn.textContent = 'Sending…'; }
      if(status) status.hidden = true;
      // Saved as a lead; the database also files it into the hello@ mailbox (Dashboard → Mail) and forwards a copy if set.
      leadSaved
        .then(l => {
          if(!l) throw new Error('not sent');
          const name = (data.get('name') || '').toString().split(' ')[0];
          show('ok', '<strong>Thank you' + (name ? ', ' + name.replace(/[<>&]/g,'') : '') + '!</strong> Your enquiry has reached us.');
          if(form.matches('[data-book-form]')){ bookingSent(form, status, name.replace(/[<>&]/g,'')); return; }   // keeps the summary on screen
          form.reset();
          const sf = form.querySelector('[name="service"]'), of = form.querySelector('[name="offer"]');
          if(sf) sf.value = info.service; if(of) of.value = info.offer;
        })
        .catch(() => {
          show('error', 'Sorry, we couldn’t send that just now. Please <a href="' + waLink(info) + '" target="_blank" rel="noopener">send it on WhatsApp</a> or write to <a href="mailto:' + PUBLIC_EMAIL + '">' + PUBLIC_EMAIL + '</a>.');
        })
        .finally(() => { if(sendBtn){ sendBtn.disabled = false; sendBtn.textContent = sendLabel; } });
    });

    // Choice 2: send the same details on WhatsApp instead.
    if(waBtn) waBtn.addEventListener('click', function(){
      if(!form.reportValidity()) return;
      const info = collect();
      if(info.data.get('bot-field')) return;
      saveLead(info, 'WhatsApp');
      trackLead(info.offer || info.service);
      const url = waLink(info);
      if(crtIsDesktop()){
        window.open(url, '_blank', 'noopener');
        show('ok', '<strong>WhatsApp is opening in a new tab</strong> with your message ready. Press send there. Didn’t open? Use <em>Send enquiry</em> instead, or message us on +250 796 356 035.');
      } else window.location.href = url;
    });
  });
  document.querySelectorAll('[data-prefill-service]').forEach(link=>{
    const target = new URL(link.href, window.location.href);
    target.searchParams.set('service', link.dataset.prefillService);
    if(link.dataset.prefillOffer) target.searchParams.set('offer', link.dataset.prefillOffer);
    link.href = target.toString();
  });
  // Bottom action bar on every page: "Chat on WhatsApp" + the page's main action.
  // Replaces the old floating WA circle and phone-only enquiry button.
  (function(){
    // 2026-12-09 final plan: no floating Chat/Call/Book bar on any page (one action at a time: the header and the
    // page's own buttons). The old floating buttons in the HTML are removed too. The code below stays for reference.
    document.querySelectorAll('.whatsapp-float,.mobile-booking').forEach(el => el.remove()); return;
    if(document.querySelector('[data-builder],[data-book]')){ document.querySelectorAll('.whatsapp-float,.mobile-booking').forEach(el => el.remove()); return; } // the builder has its own summary bar with the booking action
    const oldMain = document.querySelector('.mobile-booking a');
    const oldWa = document.querySelector('.whatsapp-float');
    const hasForm = !!document.getElementById('inquiry');
    const bar = document.createElement('div');
    // The page cover (first section of main) owns the first screen: the bar waits until it has scrolled away.
    const COVER_Q = 'main > section:first-of-type, main > header:first-child';
    let cover = document.querySelector(COVER_Q);
    bar.className = 'action-bar' + (cover || document.querySelector('.hero-paths,.cat3,.hsv,.wd-hero,.ts-hero') ? ' is-hidden' : '');
    const ask = document.createElement('a');
    ask.className = 'action-ask';
    ask.href = oldWa ? oldWa.href : 'https://wa.me/250796356035';
    ask.target = '_blank'; ask.rel = 'noopener';
    ask.dataset.track = 'bar_whatsapp';
    ask.innerHTML = '<span class="action-dot"></span><span class="lbl-long">Chat on WhatsApp</span><span class="lbl-short">Chat</span>';
    const main = document.createElement('a');
    main.className = 'btn action-main';
    const BK_FAM = {business:'business','commercial-photography-video':'business','branding-graphic-design':'business','web-digital':'business','social-media-content':'business','business-photo-video-branding-prices-kigali':'business',events:'events','event-photography-prices-kigali':'events',weddings:'weddings','wedding-photography-prices-kigali':'weddings'}[(pageKey(location.href) || '/').split('/')[1]];
    main.href = u('/book/') + (BK_FAM ? '?s=' + BK_FAM : '');
    main.dataset.track = 'bar_main';
    main.textContent = 'Book';
    // "Book a call" (filled with BOOKING_URL below; stays hidden if there is no link)
    const CAL_ICON = '<svg class="cal-ico" viewBox="0 0 20 20" aria-hidden="true"><rect x="3" y="4.5" width="14" height="12.5" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M3 8.5h14M7 2.8v3.4M13 2.8v3.4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
    const call = document.createElement('a');
    call.className = 'action-call';
    call.href = u('/book/?s=custom'); call.hidden = true;
    call.setAttribute('data-booking-link','');
    call.dataset.track = 'bar_book_call';
    call.innerHTML = CAL_ICON + '<span class="lbl-long">Book a free call</span><span class="lbl-short">Call</span>';
    bar.append(ask, call, main);
    document.body.appendChild(bar);
    // Header: "Book a call" beside "Get a quote"
    const navCta = document.querySelector('.nav-links .nav-cta');
    if(navCta){
      const actions = document.createElement('div');
      actions.className = 'nav-actions';
      const navCall = document.createElement('a');
      navCall.className = 'nav-call';
      navCall.href = u('/book/?s=custom'); navCall.hidden = true;
      navCall.setAttribute('data-booking-link','');
      navCall.dataset.track = 'nav_book_call';
      navCall.innerHTML = CAL_ICON + '<span>Book a call</span>';
      navCta.parentNode.insertBefore(actions, navCta);
      actions.append(navCall, navCta);
      const navShop = document.querySelector('.nav-links .nav-shop');
      if(navShop) actions.append(navShop); // Shop sits at the far right, after "Get a quote"
    }
    document.querySelectorAll('.mobile-booking,.whatsapp-float').forEach(el=>el.remove());
    document.body.classList.add('has-action-bar');
    // Get out of the way when the form, the footer or the home hero tiles are on screen.
    const targets = [cover, document.getElementById('inquiry'), document.querySelector('footer'), document.querySelector('.hero-paths,.cat3,.hsv'), document.querySelector('.wd-hero .cta-row'), document.querySelector('.ts-hero .ts-cta')].filter(Boolean);
    if('IntersectionObserver' in window && targets.length){
      const seen = new Set();
      const io = new IntersectionObserver(entries=>{
        entries.forEach(e=>(e.isIntersecting && (e.target !== cover || e.intersectionRect.height > 80)) ? seen.add(e.target) : seen.delete(e.target));
        bar.classList.toggle('is-hidden', seen.size > 0);
      }, {threshold: [0, 0.15, 0.3, 0.6, 1]});
      targets.forEach(t=>io.observe(t));
      // Work pages draw their cover after this runs: follow the new one.
      const recover = () => { const c = document.querySelector(COVER_Q); if(!c || c === cover) return; if(cover){ io.unobserve(cover); seen.delete(cover); } cover = c; io.observe(c); };
      window.addEventListener('load', recover); setTimeout(recover, 1200); document.addEventListener('crt:content', recover);
    }
  })();

  // ---------------------------------------------------------------
  // "Book a call": paste your Cal.com / Calendly / Google Calendar
  // booking-page link here. While it is empty, every "Book a call"
  // button stays hidden, so nothing broken ever shows.
  // ---------------------------------------------------------------
  const BOOKING_URL = u('/call/');   // our own booking page (cal.com retired 2026-11-25)
  document.querySelectorAll('[data-booking-link]').forEach(el=>{
    if(!BOOKING_URL) return;
    el.href = BOOKING_URL;
    el.removeAttribute('target'); el.removeAttribute('rel');
    (el.closest('[data-booking]') || el).hidden = false;
  });

  // ---------------------------------------------------------------
  // Menu panels (desktop): every menu item opens a panel with photos
  // and quick links; the page is blurred behind it.
  // Footer: Kigali local time (helps clients abroad plan a call)
  (function(){
    const el = document.querySelector('[data-kigali-time]'); if(!el || !window.Intl) return;
    let fmt; try{ fmt = new Intl.DateTimeFormat('en-GB', {hour:'2-digit', minute:'2-digit', timeZone:'Africa/Kigali'}); }catch(e){ return; }
    const tick = () => { el.textContent = 'Kigali time ' + fmt.format(new Date()); };
    tick(); el.hidden = false; setInterval(tick, 30000);
  })();

  // ---------------------------------------------------------------
  // Main menu: a plain row of links (2026-12-02). The panel code below only runs if PANELS gets a key again.
  // To change a panel, edit APPLE below. Company pages (About, reviews, guides) live in the footer.
  // ---------------------------------------------------------------
  (function(){
    const nav = document.querySelector('.nav-links'), header = document.querySelector('.site-header');
    if(!nav || !header) return;
  // Menu labels; the columns of each panel are in APPLE below (one place to edit the menu)
  // 2026-12-02 (Alain): no mega menu. Every item is a plain link to its page (like 250brands.com); the service
  // pages are listed on /business and in the footer, the offer pages on /offers. Add a key here only to bring a panel back.
  const PANELS = {}   // Weddings, Our Work and Print are plain links: each leads to one page (2026-12-02, one link per page)
    const esc = s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
    const KEYS = {'/business':'business','/events':'events','/weddings':'weddings','/work':'work','/offers':'offers','/print':'print'};
    const here = pageKey(location.href) || '';
    const triggers = [];
    // Swap the four section links for menu buttons (the plain links stay in the HTML for no-JS and search engines)
    [...nav.querySelectorAll(':scope > a')].forEach(a=>{
      const key = KEYS[pageKey(a.href)], p = key && PANELS[key]; if(!p) return;
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'mm-trigger' + (a.classList.contains('nav-offers') ? ' nav-offers' : ''); b.dataset.key = key;   // Offers keeps its tinted pill
      b.setAttribute('aria-expanded','false'); b.setAttribute('aria-controls','mm-' + key);
      b.innerHTML = `${esc(p.label)}<svg class="mm-chev" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 4.5l3 3 3-3"/></svg>`;
      const root = pageKey(a.href);
      if(here === root || here.startsWith(root + '/') || (key === 'work' && here.startsWith('/work-'))) b.classList.add('is-current');
      const sub = document.createElement('div');
      sub.className = 'mm-sub'; sub.id = 'mm-sub-' + key; sub.hidden = true;
      a.replaceWith(b, sub); triggers.push(b);
    });
    // Desktop: centre the menu in the free space between the logo and the buttons (their widths differ)
    const brand = header.querySelector('.brand');
    const balance = ()=>{
      if(!brand) return;
      const acts = nav.querySelector('.nav-actions');
      const h = header.getBoundingClientRect(), b = brand.getBoundingClientRect();
      if(!acts){ const side = Math.round(b.right - h.left + 24) + 'px'; nav.style.setProperty('--nav-l', side); nav.style.setProperty('--nav-r', side); return; }   // no buttons on the right: centre the menu in the bar, like apple.com
      const a = acts.getBoundingClientRect();
      if(!a.width) return;
      nav.style.setProperty('--nav-l', Math.round(b.right - h.left + 24) + 'px');
      nav.style.setProperty('--nav-r', Math.round(h.right - a.left + 24) + 'px');
    };
    balance(); window.addEventListener('resize', balance, {passive:true}); window.addEventListener('load', balance);
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(balance);
    new MutationObserver(balance).observe(nav, {subtree:true, attributes:true, attributeFilter:['hidden']});
    if(!triggers.length) return;   // plain links: no panel to build
    const panel = document.createElement('div');
    panel.className = 'mm-panel';
    // v10.2 Apple-style panels: a big-link column ("Explore ..."), small link columns, no icons or photos.
    // [name, link, optional grey note]. First group is shown large, the rest small. Edit here to change the menu.
    // Apple's pattern per panel: "Explore" = the lineup (big links), "Shop" = how to buy (quote, help me choose,
    // prices, offers, a call), "More from" = support and proof (questions, what's included, case studies).
    const CALL = '/call/';
    // 2026-12-02 (Alain): only what each menu needs. One "Explore" list of the pages, one way to book.
    // Links that repeat another menu (case studies, print, offers) or point inside a page are gone;
    // the ones still worth having (price comparisons, single wedding days) live in the footer.
    // 2026-12-02 (Alain): one link per page across the menu and the footer. The menu holds the main pages; booking,
    // the free call, price guides and the rest live once, in the footer (and the floating Book/Call bar).
    const APPLE = {
      business: [
        ['Explore Business', [['All business services','/business/'],['Photo & video','/commercial-photography-video/'],['Branding & design','/branding-graphic-design/'],['Websites','/web-digital/'],['Social media content','/social-media-content/']]]
      ],
      events: [
        ['Explore Events', [['Events overview','/events/'],['Event + social bundle','/offer-event-social-bundle/']]]
      ],
      offers: [
        ['Explore Offers', [['All offers','/offers/']]],
        ['For businesses', [['Launch bundle','/offer-launch-bundle/'],['Brand starter kit','/offer-brand-starter-kit/'],['Website launch','/offer-website-launch/'],['Monthly content plan','/offer-monthly-content/']]],
        ['For weddings', [['Book early, save 30%','/offer-wedding-early-booking/']]]
      ]
    };
    const alink = ([n,h,note])=>(window.crtCMS && /\/offer/.test(h) && window.crtCMS.offerOff(u(h))) ? '' : `<a class="mm-link2" href="${u(h)}"${/^https?:/.test(h) ? ' target="_blank" rel="noopener"' : ''}>${esc(n)}${note ? `<small>${esc(note)}</small>` : ''}</a>`;
    // Offers menu: drawn from the live offers in admin → Content → Offers, so an offer added there appears here and a
    // deleted, hidden or ended one disappears (an offer can stay off the menu with “Show in the Offers menu” switched off).
    const fromCMS = ()=>{
      const l = window.crtCMS && window.crtCMS.liveOffers(); if(!l) return;
      const m = l.filter(o => o.menu !== false && o.title), pg = window.crtCMS.pageOf;
      // one column per service category (Business, Events, Weddings), always all three; a category with no live
      // offer shows its packages instead, so the column still sells
      const CATS = [
        ['business', 'For businesses'], ['events', 'For events'], ['weddings', 'For weddings']];
      const cat = o => CATS.some(c => c[0] === o.cat) ? o.cat : 'business';
      const seen = new Set(['/offers/', '/events/', '/weddings/', '/business/', '/offer-event-social-bundle/']);   // pages the menu already links
      APPLE.offers = [['Explore Offers', [['All offers','/offers/']]], ...CATS.map(([k, h]) => [h, m.filter(o => cat(o) === k).map(o => [o.title, pg(o)]).filter(([, href]) => { const p = String(href).split('#')[0].split('?')[0]; if(seen.has(p)) return false; seen.add(p); return true; })]).filter(([, l]) => l.length)];
    };
    fromCMS();
    // Work menu (2026-12-02): the Work page only filters by who it was for, so the menu links to those four tabs.
    // Phone menu: the same Explore / Book / More columns as the desktop panels
    const subHTML = g => g.map(([h, items], i)=>`<p class="mm-glabel">${esc(h)}</p>` + items.map(it=>alink(it).replace('class="mm-link2"', 'class="mm-link2 ' + (i ? 'mm-s' : 'mm-b') + '"')).join('')).join('');
    const paneHTML = g => g.map(([h, items], i)=>`<div class="mm-col ${i ? 'mm-small' : 'mm-big'}"><p class="mm-glabel">${esc(h)}</p>${items.map(alink).join('')}</div>`).join('');
    triggers.forEach(t=>{ const sub = nav.querySelector('#mm-sub-' + t.dataset.key), g = APPLE[t.dataset.key]; if(!sub || !g) return; sub.innerHTML = subHTML(g); });
    panel.innerHTML = triggers.map(t=>{ const key = t.dataset.key, p = PANELS[key], g = APPLE[key];
      return `<div class="mm-pane" id="mm-${key}" data-key="${key}" role="region" aria-label="${esc(p.label)}" hidden><div class="mm-inner">` + paneHTML(g) + `</div></div>`; }).join('');
    const redraw = ()=>{
      fromCMS();
      ['offers', 'work'].forEach(k => { const sub = nav.querySelector('#mm-sub-' + k), pane = panel.querySelector('#mm-' + k + ' .mm-inner');
        if(sub) sub.innerHTML = subHTML(APPLE[k]); if(pane) pane.innerHTML = paneHTML(APPLE[k]); });
      if(window.crtCMS) window.crtCMS.sweep();
    };
    document.addEventListener('crt:cms', ()=>{ if(!redraw.busy){ redraw.busy = true; try{ redraw(); }finally{ redraw.busy = false; } } });
    let workKey = JSON.stringify((window.crtContent || {}).work_categories || null);
    document.addEventListener('crt:content', e => { const k = JSON.stringify((e.detail || {}).work_categories || null); if(k !== workKey){ workKey = k; if(!redraw.busy){ redraw.busy = true; try{ redraw(); }finally{ redraw.busy = false; } } } });
    const scrim = document.createElement('div'); scrim.className = 'mm-scrim';
    // v9.7 Stripe-style morph: a caret that slides to the hovered item, and panes that slide
    // sideways (direction follows the menu order) while the panel eases to the new height.
    const caret = document.createElement('div'); caret.className = 'mm-caret'; caret.setAttribute('aria-hidden','true');
    document.body.append(scrim, panel, caret);
    if(window.crtCMS) window.crtCMS.sweep();
    if(window.crtPrices){ window.crtPrices.apply(panel); window.crtPrices.apply(nav); }

    const wide = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 761px)');
    const desk = window.matchMedia('(min-width: 761px)');
    let current = null, openT, closeT;
    const mv = {x:0, y:0, px:0, py:0};
    document.addEventListener('pointermove', e=>{ if(!current) return; mv.px = mv.x; mv.py = mv.y; mv.x = e.clientX; mv.y = e.clientY; }, {passive:true});
    const place = ()=>{ panel.style.top = Math.round(header.getBoundingClientRect().bottom) + 'px'; };
    const links = key=>[...panel.querySelectorAll('#mm-' + key + ' a')];
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const order = triggers.map(t=>t.dataset.key), EASE = 'cubic-bezier(.22,.8,.24,1)';
    let morphT;
    const aim = (key, instant)=>{
      const t = triggers.find(x=>x.dataset.key === key); if(!t) return;
      const r = t.getBoundingClientRect(), pl = panel.getBoundingClientRect().left, x = Math.round(r.left + r.width / 2);
      caret.classList.toggle('no-anim', !!instant);
      caret.style.left = x + 'px'; caret.style.top = panel.style.top;
      panel.style.transformOrigin = Math.round(x - pl) + 'px 0';
    };
    const settle = ()=>{
      clearTimeout(morphT); panel.classList.remove('mm-morph'); panel.style.height = '';
      panel.querySelectorAll('.mm-pane').forEach(p=>{
        if(p.getAnimations) p.getAnimations().forEach(a=>a.cancel());
        if(p.classList.contains('mm-leave')){ p.classList.remove('mm-leave'); p.style.cssText = ''; }
        p.hidden = p.dataset.key !== current;
      });
    };
    const show = key=>{
      clearTimeout(closeT); place();
      const wasOpen = document.body.classList.contains('mm-open') && !!current;
      if(wasOpen && current === key){ aim(key); return; }
      // Read the live height and opacity first, so a morph interrupted mid-way carries on without a snap
      const from = wasOpen && panel.querySelector('#mm-' + current), to = panel.querySelector('#mm-' + key);
      const h0 = panel.getBoundingClientRect().height, op0 = from ? +getComputedStyle(from).opacity : 1;
      settle();
      if(from && to && !reduce.matches && to.animate){
        const dir = order.indexOf(key) > order.indexOf(current) ? 1 : -1;
        from.style.cssText = `position:absolute;top:${from.offsetTop}px;left:${from.offsetLeft}px;width:${from.offsetWidth}px;margin:0;pointer-events:none`;
        from.classList.add('mm-leave'); to.hidden = false;
        const h1 = panel.offsetHeight;
        panel.classList.add('mm-morph'); panel.style.height = h0 + 'px'; void panel.offsetHeight; panel.style.height = h1 + 'px';
        from.animate([{opacity:op0, transform:'none'}, {opacity:0, transform:`translateX(${-dir * 56}px)`}], {duration:220, easing:EASE, fill:'forwards'});
        to.animate([{opacity:0, transform:`translateX(${dir * 56}px)`}, {opacity:1, transform:'none'}], {duration:340, easing:EASE});
        morphT = setTimeout(settle, 380);
      } else {
        panel.querySelectorAll('.mm-pane').forEach(p=>p.hidden = p.dataset.key !== key);
      }
      current = key; aim(key, !wasOpen);
      triggers.forEach(t=>t.setAttribute('aria-expanded', String(t.dataset.key === key)));
      document.body.classList.add('mm-open');
    };
    const hide = ()=>{ document.body.classList.remove('mm-open'); current = null; triggers.forEach(t=>t.setAttribute('aria-expanded','false')); };
    const close = d=>{ clearTimeout(openT); clearTimeout(closeT); closeT = setTimeout(hide, d == null ? 200 : d); };
    triggers.forEach(t=>{
      const key = t.dataset.key, sub = nav.querySelector('#mm-sub-' + key);
      t.addEventListener('pointerenter', ()=>{ if(!wide.matches) return; clearTimeout(closeT); clearTimeout(openT);
        if(!current){ openT = setTimeout(()=>show(key), 90); return; }
        // Stripe-style intent: a pointer heading down toward the open panel only grazes this item,
        // so wait a beat before switching; it switches at once when moving along the bar.
        const dx = mv.x - mv.px, dy = mv.y - mv.py;
        if(current !== key && dy > 1 && dy > Math.abs(dx) * .6) openT = setTimeout(()=>show(key), 140); else show(key); });
      t.addEventListener('pointerleave', ()=>{ if(wide.matches) close(); });
      t.addEventListener('click', e=>{
        if(desk.matches){
          if(e.detail && wide.matches){ clearTimeout(openT); show(key); return; }   // mouse: hover already opened it, a click keeps it open
          if(current === key){ hide(); return; }
          show(key); if(e.detail === 0){ const f = links(key)[0]; if(f) f.focus(); }
          return;
        }
        const open = sub.hidden; sub.hidden = !open; t.setAttribute('aria-expanded', String(open));
      });
    });
    nav.querySelectorAll(':scope > a, .nav-actions a').forEach(a=>a.addEventListener('pointerenter', ()=>{ if(wide.matches) close(60); }));
    panel.addEventListener('pointerenter', ()=>clearTimeout(closeT));
    panel.addEventListener('pointerleave', ()=>{ if(wide.matches) close(); });
    scrim.addEventListener('click', ()=>close(0));
    // Keyboard: Tab runs through the open panel, then on to the next item in the bar
    panel.addEventListener('keydown', e=>{
      if(e.key !== 'Tab' || !current) return;
      const l = links(current), t = triggers.find(x=>x.dataset.key === current);
      if(e.shiftKey && document.activeElement === l[0]){ e.preventDefault(); t.focus(); }
      else if(!e.shiftKey && document.activeElement === l[l.length - 1]){
        e.preventDefault(); const all = [...nav.querySelectorAll(':scope > button, :scope > a, .nav-actions a')].filter(el=>!el.hidden && el.offsetParent !== null);
        const nx = all[all.indexOf(t) + 1]; hide(); (nx || t).focus();
      }
    });
    document.addEventListener('keydown', e=>{ if(e.key === 'Escape' && current){ const t = triggers.find(x=>x.dataset.key === current); hide(); if(t) t.focus(); } });
    document.addEventListener('focusin', e=>{ if(!current || panel.contains(e.target)) return; const t = e.target.closest && e.target.closest('.mm-trigger'); if(!t || t.dataset.key !== current) hide(); });
    window.addEventListener('scroll', ()=>{ if(current){ place(); aim(current, true); } }, {passive:true});
    desk.addEventListener && desk.addEventListener('change', hide);
  })();

  // One cover template for every page except home (2026-12-02, Alain: "sizes and templates 100% similar").
  // Whatever a page's cover markup, it is rebuilt into the same parts, in the same order:
  //   label · headline · lead · detail line · buttons (main + one outlined) | one 4:3 photo.
  // Text links become the outlined button; extras that fit no part are left out. Pages without a photo get one below.
  const COVER_PICS = {
    '/business/': '/assets/work/cases/oryx-energies/03.webp', '/events/': '/assets/work/cases/old-mutual/03.webp',
    '/work/': '/assets/work/cases/tr5-resort/01.webp', '/guides/': '/assets/work/cases/terrassa-wines/01.webp',
    '/business-photo-video-branding-prices-kigali/': '/assets/work/cases/digital-axis/02.webp',
    '/event-photography-prices-kigali/': '/assets/work/cases/sanlam-allianz-agents-day/05.webp',
    '/wedding-photography-prices-kigali/': '/assets/work/cases/wedding-mirindi-ange/cover.webp',
    '/review/': '/assets/work/cases/eloge-alice/cover.webp', '/offers/': '/assets/work/cases/six-figure-club/01.webp',
    '/print/': '/assets/work/cases/rwanda-mining-week/site-booth.webp', '/privacy/': '/assets/md/workshop.webp', '/terms/': '/assets/md/workshop.webp'};
  const COVER_SEL = 'main>section.page-hero, main>section.landing-hero, main>section.sv-hero, main>section.ab2-hero, main>section.st-head, main>section.legal-hero, main>section.op-hero, main>section.cs3-hero';
  const cleanLabel = t => String(t || '').replace(/[›→↗»]/g, '').replace(/\s+/g, ' ').trim();
  function asButton(a, primary){
    if(!a) return null;
    const b = document.createElement('a');
    b.className = 'btn' + (primary ? '' : ' secondary');
    b.href = a.getAttribute('href') || '#';
    ['target', 'rel', 'data-track', 'data-shop-jump'].forEach(k => { if(a.hasAttribute(k)) b.setAttribute(k, a.getAttribute(k)); });
    const strong = a.querySelector('b');
    b.textContent = cleanLabel(strong ? strong.textContent : a.textContent);
    return b;
  }
  function coverTemplate(sec){
    if(!sec || sec.classList.contains('cv')) return;
    const q = s => sec.querySelector(s), h1 = q('h1');
    if(!h1){ sec.classList.add('cv-skip'); return; }
    h1.style.removeProperty('font-size');
    const label = q('.cs3-client, .ab2-kicker, .offer-page-badge, .legal-switch');
    const lead = q('.cs3-lead, .ab2-lead, .st-sub, .ts-top > p, p.lead');
    const meta = q('.sv-price, .ts-facts, .legal-meta, .proof-note');
    const links = [...sec.querySelectorAll('a.btn, .sv-more, .ts-ghost, .call-link:not([hidden]), .st-help a')].filter(a => !a.closest('.legal-switch, .wd-hero-art, .ab2-mosaic, .cs3-cover'));
    const main = links.find(a => a.classList.contains('btn') && !a.classList.contains('secondary')) || links[0];
    const second = links.find(a => a !== main && (a.classList.contains('btn') ? a.classList.contains('secondary') : true));
    let img = q('.ab2-teamshot img') || q('.sv-hero-img img, .wd-shot-main img, .cs3-cover img, .ab2-tile img') || (sec.classList.contains('op-hero') ? q(':scope > img') : null);
    const path = (location.pathname.replace(/index\.html$/, '') || '/');
    let own = (document.querySelector('meta[name="crt-cover"]') || {}).content || ''; try{ const l = window.crtCMS && window.crtCMS.items && window.crtCMS.items('seo'); const m = l && l.find(x => (x.path || '').replace(/\/?$/, '/') === path); if(m && m.cover && !/^\/(work-|offer-)/.test(path)) own = m.cover; }catch(e){}
    if(own && img){ img.removeAttribute('srcset'); img.removeAttribute('sizes'); img.src = own; }
    if(!img){ const src = own || COVER_PICS[path]; if(src){ img = document.createElement('img'); img.src = src; img.alt = ''; img.decoding = 'async'; } }
    const text = document.createElement('div'); text.className = 'cv-text';
    if(label){ label.classList.add('cv-label'); text.appendChild(label); }
    text.appendChild(h1);
    if(lead){ lead.classList.add('cv-lead'); text.appendChild(lead); }
    if(meta){ meta.classList.add('cv-meta'); text.appendChild(meta); }
    const btns = [asButton(main, true), asButton(second, false)].filter(Boolean);
    if(btns.length){ const row = document.createElement('div'); row.className = 'cv-actions'; btns.forEach(b => row.appendChild(b)); text.appendChild(row); }
    const pic = document.createElement('figure'); pic.className = 'cv-pic';
    if(img){ img.removeAttribute('loading'); img.removeAttribute('style'); img.setAttribute('fetchpriority', 'high');
      // the cover fills half the screen on desktop, all of it on phones: give it a smaller copy to pick from
      const src = img.getAttribute('src') || '', z = crtSized(src), loc = /^(\.\.)?\/?assets\/.+\.webp$/.test(src.replace(/^\.\.\//, '/')) && !/-\d{3,4}\.webp$/.test(src);
      if(!img.getAttribute('srcset')){ if(z) img.srcset = z.sm + ' 800w, ' + (z.md ? z.md + ' 1400w, ' : '') + src + ' 2000w'; else if(loc) img.srcset = src.replace(/\.webp$/, '-800.webp') + ' 800w, ' + src + ' 1600w'; }
      // phones take the 800 px copy (sharp at 2x; the 1400 px one cost a second of LCP); same value as the deploy's preload
      if(img.getAttribute('srcset')) img.sizes = sec.classList.contains('cs3-hero') ? CRT_CASE_COVER_SIZES : CRT_COVER_SIZES;   // case covers run full width
      pic.appendChild(img); }
    sec.textContent = ''; sec.appendChild(text); if(img) sec.appendChild(pic);
    sec.classList.add('cv'); if(!img) sec.classList.add('cv-nopic');
  }
  window.crtCoverTemplate = coverTemplate;
  document.querySelectorAll(COVER_SEL).forEach(coverTemplate);
  document.addEventListener('crt:case-drawn', () => coverTemplate(document.querySelector('main>section.cs3-hero')));

  // Brand accent (2026-12-02, like 250brands): the last word of each cover headline in the accent colour
  const accentWord = h => {
    if(!h || h.querySelector('em') || [...h.childNodes].some(n => n.nodeType !== 3)) return;
    const t = h.textContent.replace(/\s+$/, ''), i = t.lastIndexOf(' ');
    if(i < 1) return;
    h.textContent = t.slice(0, i + 1); const em = document.createElement('em'); em.className = 'acc'; em.textContent = t.slice(i + 1); h.appendChild(em);
  };
  window.crtAccentWord = accentWord;
  document.querySelectorAll('main>section.page-hero h1, main>section.landing-hero h1, main>section.sv-hero h1, main>section.gd-hero h1, main>section.ab2-hero h1, main>section.st-head h1, main>section.legal-hero h1, main>section.op-hero h1').forEach(h => {
    if(h.querySelector('em') || [...h.childNodes].some(n => n.nodeType !== 3)) return;
    const t = h.textContent.replace(/\s+$/, ''), i = t.lastIndexOf(' ');
    if(i < 1) return;
    h.textContent = t.slice(0, i + 1); const em = document.createElement('em'); em.className = 'acc'; em.textContent = t.slice(i + 1); h.appendChild(em);
  });

  // Breadcrumb at the foot of every page, like apple.com ("Apple > Mac > MacBook Air")
  (function(){
    return;   // removed 2026-12-02: the row repeated menu links (one link per page)
    const f = document.querySelector('footer.footer'); if(!f || f.querySelector('.crumbs')) return;
    const path = (pageKey(location.href) || '/').replace(/\/index\.html$/, '').replace(/\/$/, '') || '/';
    const seg = path.split('/')[1] || '';
    const CAT = {business:['Business','/business'], events:['Events','/events'], weddings:['Weddings','/weddings'], work:['Our work','/work'], offers:['Offers','/offers'], print:['Print','/print']};
    const PARENT = {'commercial-photography-video':'business','branding-graphic-design':'business','web-digital':'business','social-media-content':'business',
      'business-photo-video-branding-prices-kigali':'business','offer-launch-bundle':'business','offer-brand-starter-kit':'business','offer-commercial-content-session':'business',
      'offer-monthly-content':'business','offer-website-launch':'business','event-photography-prices-kigali':'events','offer-event-social-bundle':'events',
      'wedding-photography-prices-kigali':'weddings','offer-wedding-early-booking':'weddings'};
    const NAME = {'business-photo-video-branding-prices-kigali':'Compare & prices','event-photography-prices-kigali':'Compare & prices','wedding-photography-prices-kigali':'Compare & prices',
      'commercial-photography-video':'Photo & video','branding-graphic-design':'Branding & design','web-digital':'Websites','social-media-content':'Social media content',
      print:'Print', build:'Help me choose', guides:'Price guides', about:'About CRT', contact:'Contact', review:'Leave a review', privacy:'Privacy policy', terms:'Terms of service'};
    if(!seg) return;
    const trail = [];
    if(CAT[seg]) trail.push([CAT[seg][0]]);
    else {
      const par = seg.startsWith('work-') ? 'work' : PARENT[seg];
      if(par) trail.push(CAT[par]);
      const h1 = document.querySelector('main h1');
      let name = NAME[seg] || (seg.startsWith('work-') ? (document.title.split(':')[0] || '').trim() : (h1 ? h1.textContent.trim() : ''));
      if(name.length > 48) name = name.slice(0, 46).trim() + '…';
      trail.push([name]);
    }
    const nav = document.createElement('nav'); nav.className = 'crumbs'; nav.setAttribute('aria-label', 'Breadcrumb');
    nav.innerHTML = '<ol>' + trail.map(([n, h], i)=> '<li>' + (h && i < trail.length - 1 ? `<a href="${u(h)}">${n.replace(/&/g,'&amp;')}</a>` : `<span aria-current="page">${n.replace(/&/g,'&amp;')}</span>`) + '</li>').join('') + '</ol>';
    const top = f.querySelector('.footer-top'), logo = top && top.querySelector('.footer-logo');
    if(f.classList.contains('ft4')) return;   // 2026-12-09 footer: no breadcrumb row (the JSON-LD breadcrumbs stay)
    if(f.classList.contains('ft')){ nav.querySelector('ol').insertAdjacentHTML('afterbegin', `<li><a href="${u('/')}">CRT</a></li>`); f.prepend(nav); }   // v23 footer: CRT › section › page, on top
    else if(logo){
      if(!logo.closest('a')){ const home = document.createElement('a'); home.href = u('/'); home.className = 'footer-home'; home.setAttribute('aria-label', 'CRT Media Agency home'); logo.replaceWith(home); home.appendChild(logo); }
      (logo.closest('a') || logo).after(nav);
    } else f.prepend(nav);
  })();

  // ---------------------------------------------------------------
  // Live prices + wedding package contents, edited in /admin.
  // The pages keep today's prices as a fallback; when the dashboard
  // has different values, every matching price on the page is swapped.
  // ---------------------------------------------------------------
  (function(){
    const CFG = window.CRT_CONFIG || {};
    if(!CFG.SUPABASE_URL || !CFG.SUPABASE_ANON_KEY) return;
    // Prices exactly as written in the pages today. Don't edit these here; edit them in /admin.
    const BASE = {basic:1200000, standard:2000000, premium:3000000, vip:4500000};
    const fmt = n => Number(n).toLocaleString('en-US');
    // only the keys this block reads (2026-12-23: it used to download the whole table, ~295 KB, on every page)
    const url = CFG.SUPABASE_URL.replace(/\/$/,'') + '/rest/v1/site_content?select=key,value&key=in.(testimonials,prices_v2,wedding_packages)';
    fetch(url, {headers:{...crtSbH(CFG.SUPABASE_ANON_KEY)}})
      .then(r => r.ok ? r.json() : [])
      .then(rows => {
        const c = {}; (rows||[]).forEach(r => { c[r.key] = r.value; });
        c.prices = c.prices_v2; c.packages = c.wedding_packages;
        if(Array.isArray(c.testimonials) && c.testimonials.length){
          // Reviews added in /admin → Content → Testimonials: same card as the built-in one, before the "Leave a review" card.
          const sec = document.querySelector('[data-testimonials]'), list = sec && sec.querySelector('[data-testimonials-list]');
          if(list){
            list.querySelectorAll(':scope > :not([data-static])').forEach(n => n.remove());
            const ask = list.querySelector('[data-ask]');
            const okUrl = x => { try{ const z = new URL(x, document.baseURI); return z.origin === location.origin ? z.href : ''; }catch(e){ return ''; } };
            c.testimonials.slice(0, 6).forEach(t => {
              if(!t || !t.quote || !t.name) return;
              const li = document.createElement('li'); li.className = 'rv3-card';
              const top = document.createElement('div'); top.className = 'rv3-top';
              if(t.tag){ const tg = document.createElement('span'); tg.className = 'rv3-tag'; tg.textContent = String(t.tag).slice(0, 40); top.appendChild(tg); }
              const q = document.createElement('blockquote'); const raw = String(t.quote).trim(); let qt = raw.slice(0, 400); if(raw.length <= 400 && /[\w)]$/.test(qt)) qt += '.'; q.textContent = '“' + qt + '”';   // a review without a closing full stop gets one
              const foot = document.createElement('div'); foot.className = 'rv3-foot';
              const who = document.createElement('div'); who.className = 'rv3-who';
              const b = document.createElement('strong'); b.textContent = t.name; who.appendChild(b);
              // job title and company on their own lines; older reviews kept both in one box ("Title, Company")
              let title = String(t.role || '').trim(), co = String(t.company || '').trim();
              if(!co && title.indexOf(', ') > 0){ const k = title.lastIndexOf(', '); co = title.slice(k + 2); title = title.slice(0, k); }
              if(title){ const r = document.createElement('span'); r.className = 'rv3-title'; r.textContent = title; who.appendChild(r); }
              if(co){ const r = document.createElement('span'); r.className = 'rv3-co'; r.textContent = co; who.appendChild(r); }
              const av = document.createElement('span'); av.className = 'rv3-av'; av.setAttribute('aria-hidden', 'true');
              av.textContent = String(t.name).trim().split(/\s+/).slice(0, 2).map(w => w[0] || '').join('').toUpperCase();
              foot.append(av, who);
              const href = t.link && okUrl(String(t.link).replace(/^\//, ''));
              /* no work link on reviews (Alain, 2026-12-08) */
              li.append(top, q, foot);
              list.insertBefore(li, ask || null);
            });
          }
        }
        if(c.packages){
          document.querySelectorAll('[data-compare]').forEach(el => el.hidden = true);   // admin changed package contents: hide the fixed comparison table rather than show stale rows
          document.querySelectorAll('ul.package-list[data-package]').forEach(ul => {
            const items = c.packages[ul.dataset.package];
            if(!Array.isArray(items) || !items.length) return;
            const short = !!ul.querySelector('li.more');
            const shown = short ? items.slice(0,3) : items;
            ul.innerHTML = '';
            shown.forEach(t => { const li = document.createElement('li'); li.textContent = t; ul.appendChild(li); });
            if(short && items.length > 3){ const li = document.createElement('li'); li.className = 'more'; li.textContent = 'and ' + (items.length - 3) + ' more'; ul.appendChild(li); }
          });
        }
      }).catch(()=>{});
  })();

  // ---------------------------------------------------------------
  // Work pages: ONE template for every case study (v14).
  // Every work page, old or added in /admin → Case studies, is drawn from the same data shape:
  //   title, category, kicker, headline, summary, cover, facts{client,type,location,date,services},
  //   brief, approach, results[], gallery_title, video, photos[], review, credits[], published.
  // Built pages carry their own copy (<script id="case3-data">) so they draw at once; the live copy
  // saved in /admin (site_content.case_studies) then replaces it. /case/?s=slug shows works added in
  // /admin that have no built page yet. Add ?preview=1 to see empty sections as placeholders.
  // ---------------------------------------------------------------
  (function(){
    const main = document.querySelector('main[data-case3]'); if(!main) return;
    const CFG = window.CRT_CONFIG || {}, preview = params.has('preview');
    const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const safeUrl = u => { try{ const x = new URL(u, location.href); return (x.protocol === 'https:' || x.origin === location.origin) ? x.href : ''; }catch(e){ return ''; } };
    const T = (v, n) => String(v == null ? '' : v).trim().slice(0, n || 900);
    const CAT = {business: ['Business', '/business'], events: ['Events', '/events'], weddings: ['Weddings', '/weddings'], photoshoots: ['Photoshoots', '/work/#photoshoots']};
    let seedAll = null, workCats = {services: [], industries: []};
    fetch(u('/data/work-categories.json')).then(r => r.ok ? r.json() : null).then(w => { if(w && !(workCats.services || []).length){ workCats = w; if(lastDraw) render(...lastDraw); } }).catch(() => {});
    let lastDraw = null;
    const embedded = (() => { try{ return JSON.parse((document.getElementById('case3-data') || {}).textContent || 'null'); }catch(e){ return null; } })();
    const slug = main.dataset.case3 || params.get('s') || '';

    // Old dashboard entries (saved before v14) kept their text under "fields": read them into the same shape.
    function normalise(seed, live){
      if(seed && seed.v !== 2 && seed.fields) seed = normalise({}, seed);   // an older copy of the data file
      const c = JSON.parse(JSON.stringify(seed || {}));
      if(!live) return c;
      if(live.v === 2){
        // wedding days picked in the data file stay until the work's days are edited in the dashboard
        const seedDays = c.days, seedDay = {}; (c.photos || []).forEach(p => { if(p && p.day) seedDay[p.url] = p.day; });
        const vposter = {}; (Array.isArray(c.videos) ? c.videos : []).concat(c.video ? [c.video] : []).forEach(v => { if(v && v.url && v.poster) vposter[v.url] = v.poster; });   // posters made at deploy
        const sized = {}; (c.photos || []).concat(c.cover ? [c.cover] : []).forEach(p => { if(p && p.url && (p.sm || p.md)) sized[p.url] = p; });   // phone/laptop copies made at deploy
        Object.assign(c, JSON.parse(JSON.stringify(live)));
        (c.photos || []).concat(c.cover ? [c.cover] : []).forEach(p => { const z = p && sized[p.url]; if(z){ if(!p.sm && z.sm) p.sm = z.sm; if(!p.md && z.md) p.md = z.md; } });
        (Array.isArray(c.videos) ? c.videos : []).concat(c.video ? [c.video] : []).forEach(v => { if(v && v.url && !v.poster && vposter[v.url]) v.poster = vposter[v.url]; });
        if(!Array.isArray(live.days) && Array.isArray(seedDays)) c.days = seedDays;
        (c.photos || []).forEach(p => { if(p && p.day === undefined && seedDay[p.url]) p.day = seedDay[p.url]; });
        return c;
      }
      const F = live.fields || {};
      const pick = (...k) => { for(const x of k){ if(F[x] != null) return F[x]; } return undefined; };
      const set = (obj, key, val) => { if(val !== undefined) obj[key] = val; };
      set(c, 'title', pick('client')); set(c, 'headline', pick('headline')); set(c, 'summary', pick('summary'));
      set(c, 'brief', pick('challenge')); set(c, 'approach', pick('approach'));
      c.facts = c.facts || {};
      set(c.facts, 'client', pick('fact-Client', 'fact-Couple', 'fact-Clients')); set(c.facts, 'type', pick('fact-Industry', 'fact-Event'));
      set(c.facts, 'location', pick('fact-Location')); set(c.facts, 'date', pick('fact-Year', 'fact-Date', 'fact-When')); set(c.facts, 'services', pick('fact-Services', 'fact-Delivered'));
      if(['result-0','result-1','result-2','result-3'].some(k => F[k] != null)) c.results = [0,1,2,3].map(i => F['result-' + i] || '').filter(Boolean);
      // a photo saved in the dashboard before wedding days existed keeps the day picked for it in the data file
      if(live.photos && (live.photos.length || live.gallery_full)){ const seedDay = {}; (c.photos || []).forEach(p => { if(p && p.day) seedDay[p.url] = p.day; });
        c.photos = live.photos.map(p => p && p.day === undefined && seedDay[p.url] ? Object.assign({}, p, {day: seedDay[p.url]}) : p); }
      if(live.video && live.video.url) c.video = live.video;
      if(Array.isArray(live.videos)) c.videos = live.videos;
      ['services', 'industries', 'days'].forEach(k => { if(Array.isArray(live[k])) c[k] = live[k]; });   // days: wedding days covered
      if(live.review && live.review.quote) c.review = live.review;
      if(live.credits && live.credits.length) c.credits = live.credits;
      ['published', 'category', 'kicker', 'cover', 'cover_phone', 'top', 'gallery_title'].forEach(k => { if(live[k] !== undefined) c[k] = live[k]; });
      return c;
    }
    // Videos (any number per work). Links load nothing until play (a poster + play button, like lite-youtube),
    // uploaded files load no video data until play (preload="none" + poster). The first one is the large one.
    function videoSrc(url){
      const yt = url.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})/);
      if(yt) return {kind: 'yt', src: `https://www.youtube-nocookie.com/embed/${yt[1]}?rel=0&autoplay=1&playsinline=1`, poster: `https://i.ytimg.com/vi/${yt[1]}/hqdefault.jpg`, vertical: /\/shorts\//.test(url)};
      const ig = url.match(/instagram\.com\/(?:[\w.]+\/)?(?:reel|reels|p|tv)\/([\w-]+)/);
      if(ig) return {kind: 'ig', src: `https://www.instagram.com/reel/${ig[1]}/embed/`, vertical: true};
      const gd = url.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:export=\w+&)?id=)([\w-]{20,})/);
      if(gd) return {kind: 'gd', src: `https://drive.google.com/file/d/${gd[1]}/preview`, poster: `https://drive.google.com/thumbnail?id=${gd[1]}&sz=w1280`};
      const vm = url.match(/vimeo\.com\/(?:video\/)?(\d+)(?:\/([\da-f]{6,}))?/);
      if(vm) return {kind: 'vm', src: `https://player.vimeo.com/video/${vm[1]}?autoplay=1${vm[2] ? '&h=' + vm[2] : ''}`};
      return null;
    }
    // Videos play only as files, in the browser's own player (Alain 2026-12-02): no Instagram / Drive / YouTube / Vimeo
    // player, link or logo anywhere. A link from the dashboard plays only once a copy is hosted with the site
    // (data/video-files.json, made by tools/host_videos.py); until then it is left out, like any empty field.
    let videoMap = null, videoMapP = null;
    const loadVideoMap = () => videoMapP || (videoMapP = fetch(u('/data/video-files.json'), {cache: 'no-cache'}).then(r => r.ok ? r.json() : {}).catch(() => ({})).then(m => (videoMap = m || {})));
    const platformKey = url => { const e = videoSrc(url || ''); if(!e) return ''; const id = (e.src.match(/(?:reel\/|file\/d\/|embed\/|video\/)([\w-]+)/) || [])[1]; return id ? e.kind + ':' + id : ''; };
    const isFileUrl = (v, url) => v.type === 'file' || /\.(mp4|webm|mov|m4v)(\?|$)/i.test(url);
    const caseVideos = c => (Array.isArray(c.videos) ? c.videos : (c.video && c.video.url ? [c.video] : [])).map(v => {
      const url = v && safeUrl(v.url); if(!url) return null;
      if(isFileUrl(v, url)) return Object.assign({}, v, {type: 'file', url, own: !!v.poster_gallery});
      const h = videoMap && videoMap[platformKey(url)];
      if(h && h.url){ const pe = videoSrc(url); const chosen = !!(v.poster && !v.poster_auto && safeUrl(v.poster)); return {type: 'file', url: h.url, sd: h.sd || '', loop: h.loop || '', own: chosen, poster: (chosen && safeUrl(v.poster)) || h.poster || (v.poster && safeUrl(v.poster)) || (pe && pe.poster) || '', w: h.w, h: h.h, title: v.title}; }
      // Linked videos (Drive, YouTube, Vimeo, Instagram), 2026-12-02: shown like an uploaded video (same frame, poster
      // and play button); the platform's player loads only on play, with its own links and buttons covered.
      const e = videoSrc(url); if(!e) return null;
      // (Drive refuses to serve its files to a <video> on another site, 403, so Drive stays an embed, cropped to the picture.)

      return {type: 'embed', kind: e.kind, url: e.src, own: !!(v.poster && !v.poster_auto && safeUrl(v.poster)), poster: (v.poster && safeUrl(v.poster)) || e.poster || '', vertical: !!e.vertical || e.kind === 'ig', title: v.title};
    }).filter(Boolean);
    // Gallery videos (2026-12-02, Alain): a still from the video itself with the play icon; a tap opens the video in the
    // pop-up, like the photos. Uploaded: its own poster (or its first frame). Drive / YouTube: the platform's still of
    // the video. Instagram: the reel's own embed, cropped to the picture (Instagram images can't be shown on other sites).
    function videoHTML(v, i){
      const nm = T(v.title, 80) || (i ? 'Video ' + (i + 1) : 'Highlight video');
      const kind = v.type === 'embed' ? v.kind : 'file', url = v.type === 'embed' ? v.url : safeUrl(v.url);
      const poster = (v.poster && safeUrl(v.poster)) || '';
      const vertical = v.type === 'embed' ? !!v.vertical : !!(v.w && v.h && v.h > v.w * 1.1);
      const ar = v.type === 'embed' ? (vertical ? 0.5625 : 1.7778) : (v.w && v.h ? +(v.w / v.h).toFixed(4) : 1.7778);
      const still = poster ? `<img src="${esc(poster)}"${crtSrcset(poster, '(max-width: 760px) 100vw, 50vw')} alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">`
        : kind === 'file' ? `<video class="vf-still" src="${esc(url)}#t=0.5" preload="metadata" muted playsinline tabindex="-1" aria-hidden="true"></video>`
        : kind === 'ig' ? `<iframe class="vf-frame film-ig vf-still" src="${esc(url)}" loading="lazy" tabindex="-1" aria-hidden="true" scrolling="no" referrerpolicy="no-referrer" title=""></iframe>` : '';
      return `<figure class="vf-item pt-m" data-a="${ar}"><div class="cs-film-frame vf-embed is-${esc(kind)}${vertical ? ' is-vertical' : ''}">${kind === 'ig' && !poster ? still : ''}`
        + `<button type="button" class="vf${kind === 'ig' && !poster ? ' vf-over' : ''}" data-vf="${esc(url)}"${v.sd ? ` data-vf-sd="${esc(v.sd)}"` : ''} data-vf-kind="${esc(kind)}" data-vf-title="${esc(nm)}" data-vf-poster="${esc(poster)}" data-vf-a="${ar}" aria-label="Play ${esc(nm)}">`
        + `${kind === 'ig' && !poster ? '' : still}<span class="vf-play" aria-hidden="true"></span></button></div></figure>`;
    }
    document.addEventListener('contextmenu', ev => { if(ev.target.closest && ev.target.closest('.cs3-gallery video')) ev.preventDefault(); });
    function videosHTML(list, off = 0){
      if(!list.length) return '';
      return `<div class="pt-just pt-vids">${list.map((v, i) => videoHTML(v, i + off)).join('')}</div>`;
    }
    // The top of a work page (Alain 2026-12-23): the highlight video (the first one) or the cover photo, as chosen in
    // the dashboard (c.top; video when there is one). A video the site hosts has a short silent preview that plays by
    // itself (never the whole file); others show a still with a play button. Instagram has no still, so the photo stays.
    function videoCover(v, c, cover){
      const url = v.type === 'embed' ? v.url : safeUrl(v.url);
      // the still: the thumbnail chosen for the video, else the cover photo when it is wide (people, not a random
      // frame), else the video's own frame
      const coverPh = cover && (c.photos || []).find(p => p && (p.url === cover.url || p.sm === cover.url));
      const own = v.poster && safeUrl(v.poster), coverUrl = cover ? safeUrl(cover.url) : '';
      const still = (v.own && own) || (coverPh && coverPh.w > coverPh.h && coverUrl) || own || coverUrl;
      const vertical = v.type === 'embed' ? !!v.vertical : !!(v.w && v.h && v.h > v.w * 1.1);
      const ar = vertical ? .5625 : (v.w && v.h ? +(v.w / v.h).toFixed(4) : 1.7778);
      const nm = T(v.title, 80) || 'Highlight video';
      const quiet = !!v.loop && !matchMedia('(prefers-reduced-motion: reduce)').matches && !(navigator.connection && navigator.connection.saveData);
      const first = (v.own && own) || own || still;   // the preview starts from its own first frame, so nothing jumps
      const media = quiet ? `<video class="cs3-loop" src="${esc(safeUrl(v.loop))}"${first ? ` poster="${esc(first)}"` : ''} autoplay muted loop playsinline preload="metadata" tabindex="-1" aria-hidden="true"></video>`
        : still ? `<img src="${esc(still)}" alt="${esc(c.title)}" fetchpriority="high" referrerpolicy="no-referrer" style="object-position:${esc(still === coverUrl ? T(cover.pos, 20) || '50% 50%' : '50% 50%')}">`
        : `<video src="${esc(url)}#t=0.5" preload="metadata" muted playsinline tabindex="-1" aria-hidden="true"></video>`;
      return `<figure class="cs3-cover is-video${vertical ? ' is-vertical' : ''}">${media}`
        + `<button type="button" class="vf" data-vf="${esc(url)}"${v.sd ? ` data-vf-sd="${esc(v.sd)}"` : ''} data-vf-kind="${esc(v.type === 'embed' ? v.kind : 'file')}" data-vf-title="${esc(nm)}" data-vf-poster="${esc(still)}" data-vf-a="${ar}" aria-label="Play ${esc(nm)}">`
        + `${quiet ? '<span class="cs3-sound">Play with sound</span>' : '<span class="vf-play" aria-hidden="true"></span>'}</button></figure>`;
    }
    // the silent loop rests while the video is open with sound
    document.addEventListener('crt:video-closed', () => { const v = document.querySelector('video.cs3-loop'); if(v){ const p = v.play(); if(p && p.catch) p.catch(() => {}); } });
    // play: swap the poster for the player (only now does YouTube / Vimeo / Drive load anything)
    main.addEventListener('click', ev => {
      const b = ev.target.closest && ev.target.closest('button.vf'); if(!b || !window.crtVideoPop) return;
      ev.preventDefault(); const loop = main.querySelector('video.cs3-loop'); if(loop) loop.pause(); window.crtVideoPop.open(b);
    });
    // Gallery rows: two portraits side by side, a landscape across, or a portrait next to a landscape (same as before).
    // Photo tour (2026-12-02), as on an Airbnb listing's "Show all photos": a row of labelled thumbnails, one per
    // group (wedding days, printed/designs), then each group as a section: its name on the left, its photos on the
    // right. Landscapes run full width; portraits sit in pairs (a portrait waits for the next one, landscapes don't wait).
    // Rows that always fill the width (2026-12-02): a row is 4 units; a landscape (3:2) takes 2, a portrait (3:4) takes 1,
    // so 2 landscapes, 4 portraits or 1 landscape + 2 portraits come out the same width and the same height.
    // A portrait may step in to fill a gap a landscape can't; a short last row stretches to the full width
    // (its column count = its units), and a lone last portrait joins the row before it.
    // Work backbones (2026-12-02): one template, six kinds, chosen only from what the dashboard holds
    // (the work's section and its main service), so a work added in /admin gets the right layout with no code.
    const KINDS = {
      wedding: {steps: ['Their story', 'How we covered it', 'What they received'], facts: ['Couple', 'Where', 'When', 'Coverage'], filmFirst: true, film: 'Their wedding video.', fit: 'cover'},
      event:   {steps: ['The event', 'How we covered it', 'What we delivered'], facts: ['Client', 'Where', 'When', 'Coverage'], filmFirst: true, film: 'The highlight video.', fit: 'cover'},
      brand:   {steps: ['The challenge', 'The idea', 'What we delivered'], facts: ['Client', 'Where', 'Year', 'Services'], filmFirst: false, film: 'In motion.', fit: 'contain', designsFirst: true},
      social:  {steps: ['The challenge', 'The system', 'What we deliver'], facts: ['Client', 'Where', 'Year', 'Services'], filmFirst: true, film: 'Reels.', fit: 'feed', reels: true},
      web:     {steps: ['The challenge', 'What we built', 'What’s on the site'], facts: ['Client', 'Where', 'Year', 'Services'], filmFirst: false, film: 'Walk-through.', fit: 'contain'},
      shoot:   {steps: ['The idea', 'How we shot it', 'What they received'], facts: ['Client', 'Where', 'When', 'Coverage'], filmFirst: false, film: 'In motion.', fit: 'cover'},
      photo:   {steps: ['The challenge', 'What we did', 'What we delivered'], facts: ['Client', 'Where', 'Year', 'Services'], filmFirst: false, film: 'Watch it in motion.', fit: 'cover'}
    };
    function kindOf(c){
      if(c.kind && KINDS[c.kind]) return c.kind;   // chosen in the dashboard (Type of work)
      const s0 = (Array.isArray(c.services) && c.services[0]) || '';
      if(c.category === 'weddings') return 'wedding';
      if(c.category === 'photoshoots') return 'shoot';
      if(s0 === 'branding' || s0 === 'graphic-design') return 'brand';
      if(s0 === 'social') return 'social';
      if(s0 === 'web' || /\bwebsite/i.test(c.kicker || '')) return 'web';
      if(c.category === 'events') return 'event';
      return 'photo';
    }
    // One rule for every medium in a gallery (2026-12-02): justified rows. Each photo, graphic or video keeps its own
    // shape (nothing cropped); items in a row share one height and the row fills the width. A row holds about
    // 3 units of width per unit of height (≈ 2 landscapes or 4 portraits) on wide screens, fewer on phones.
    function tourGrid(photos){
      return `<div class="cs-gallery pt-just">${photos.map(p => { const big = safeUrl(p.url), sm = p.sm && safeUrl(p.sm), cap = T(p.caption, 160), a = p.w && p.h ? +(p.w / p.h).toFixed(4) : 0.8;
        return `<figure class="cs-tile pt-t pt-m" data-a="${a}" tabindex="0" role="button" data-lb="1" aria-label="Open photo${cap ? ': ' + esc(cap) : ''}"><img src="${esc(big)}"${sm ? ` srcset="${esc(sm)} 800w, ${p.md && safeUrl(p.md) ? esc(safeUrl(p.md)) + ' 1400w, ' : ''}${esc(big)} ${+p.w > 1400 ? +p.w : 1600}w" sizes="(max-width: 760px) 50vw, 33vw" data-full="${esc(big)}"` : ''} alt="${esc(cap)}" loading="lazy" decoding="async"${p.w ? ` width="${+p.w}" height="${+p.h}"` : ''}></figure>`; }).join('')}</div>`;
    }
    // social media: designed posts, flyers and posters ("graphics") apart from the photos; a dashboard group of "design" or a file named post/flyer/poster marks one
    const isGraphic = p => p.group === 'design' || p.group !== 'photo' && /(^|[\/_-])(post|flyer|poster|graphic|story|design)[^\/]*$/i.test(String(p.url || '').split('?')[0]);
    function tourGroups(c, photos){
      if(kindOf(c) === 'social'){
        const gr = photos.filter(isGraphic), ph = photos.filter(p => !isGraphic(p));
        if(gr.length && ph.length) return [['tour-photos', 'Photos', ph], ['tour-graphics', 'Graphics', gr]];
        if(gr.length) return [['tour-graphics', 'Graphics', gr]];
      }
      if(c.category === 'weddings' && Array.isArray(c.days) && c.days.length){
        const days = WEDDING_DAYS.filter(([d]) => c.days.includes(d) && photos.some(p => p.day === d));
        const rest = photos.filter(p => !days.some(([d]) => d === p.day));
        const g = days.map(([d, name]) => ['day-' + d, name, photos.filter(p => p.day === d)]).concat(rest.length ? [['day-more', 'More moments', rest]] : []);
        if(g.length > 1) return g;
      }
      const pr = photos.filter(p => photoGroup(p) === 'print'), de = photos.filter(p => photoGroup(p) === 'design');
      if(pr.length && de.length) return KINDS[kindOf(c)].designsFirst ? [['tour-design', 'The designs', de], ['tour-print', 'In use', pr]] : [['tour-print', 'Printed and in place', pr], ['tour-design', 'The designs', de]];
      return [['tour-all', '', photos]];
    }
    function photoTour(c, photos, title, vids){
      let g = photos.length ? tourGroups(c, photos) : [];
      vids = vids || [];
      if(vids.length && g.length === 1 && !g[0][1]) g = [['tour-photos', 'Photos', g[0][2]]];
      if(vids.length) g = [['tour-videos', 'Videos', vids, 'video']].concat(g);
      const noun = (id, k) => (id === 'tour-videos' ? 'video' : id === 'tour-graphics' || id === 'tour-design' ? (kindOf(c) === 'social' ? 'graphic' : 'design') : 'photo') + (k === 1 ? '' : 's');
      const thumb = ([id, , list]) => { if(id !== 'tour-videos'){ const f = list[0]; return safeUrl(f.sm || f.url); }
        const v = list.find(x => x.poster && safeUrl(x.poster)) || list[0], e = videoSrc(safeUrl(v.url)); return (v.poster && safeUrl(v.poster)) || (e && e.poster) || ''; };
      const index = g.length > 1 ? `<nav class="pt-index" aria-label="Photo tour">${g.map(x => { const [id, name] = x, im = thumb(x);
        return `<a href="#${id}"><span class="pt-index-img${id === 'tour-videos' ? ' is-video' : ''}">${im ? `<img src="${esc(im)}"${crtSrcset(im, '160px')} alt="" loading="lazy" decoding="async">` : ''}</span><span class="pt-index-name">${esc(name)}</span></a>`; }).join('')}</nav>` : '';
      const secs = g.map(([id, name, list]) => { const label = name || (g.length === 1 ? title : '');
        const grid = id === 'tour-videos' ? `<div class="pt-just pt-vids">${list.map((v, i) => videoHTML(v, i)).join('')}</div>` : tourGrid(list);
        return `<div class="pt-sec${label ? '' : ' no-label'}" id="${id}">${label ? `<div class="pt-label"><h3>${esc(label)}</h3>${name ? `<span>${list.length} ${noun(id, list.length)}</span>` : ''}</div>` : ''}${grid}</div>`; }).join('');
      return index + secs;
    }

    function galleryHTML(photos){
      const tiles = photos.map(p => ({p, land: p.w && p.h ? p.w > p.h * 1.15 : false}));
      const rows = [], pend = [];
      tiles.forEach(t => {
        if(t.land){ if(pend.length) rows.push([[pend.pop(), 'p2'], [t, 'l4']]); else rows.push([[t, 'l6']]); }
        else { pend.push(t); if(pend.length === 2){ rows.push([[pend[0], 'p3'], [pend[1], 'p3']]); pend.length = 0; } }
      });
      if(pend.length){
        const last = rows[rows.length - 1];
        if(last && last.length === 2 && last.every(x => x[1] === 'p3')) rows[rows.length - 1] = [[last[0][0], 'p2'], [last[1][0], 'p2'], [pend[0], 'p2']];
        else if(last && last.length === 1) rows[rows.length - 1] = [[pend[0], 'p2'], [last[0][0], 'l4']];
        else rows.push([[pend[0], 'p6']]);
      }
      return rows.map(r => r.map(([t, k]) => {
        const big = safeUrl(t.p.url), sm = t.p.sm && safeUrl(t.p.sm), cap = T(t.p.caption, 160);
        return `<figure class="cs-tile cs2-t ${k}" tabindex="0" role="button" data-lb="1" aria-label="Open photo${cap ? ': ' + esc(cap) : ''}"><img src="${esc(big)}"${sm ? ` srcset="${esc(sm)} 800w, ${t.p.md && safeUrl(t.p.md) ? esc(safeUrl(t.p.md)) + ' 1400w, ' : ''}${esc(big)} ${+t.p.w > 1400 ? +t.p.w : 1600}w" sizes="(max-width: 760px) 50vw, 33vw" data-full="${esc(big)}"` : ''} alt="${esc(cap)}" loading="lazy" decoding="async"${t.p.w ? ` width="${+t.p.w}" height="${+t.p.h}"` : ''}>${cap ? `<figcaption>${esc(cap)}</figcaption>` : ''}</figure>`;
      }).join('')).join('');
    }
    // v20 Branding work: photos of the printed pieces in use and the design files sit in two groups.
    // A photo's group comes from the dashboard ("print" or "design"); older photos named site-… are the printed ones.
    function photoGroup(p){ return p.group === 'print' || p.group === 'design' ? p.group : (/\/site-[^\/]*$/.test(p.url || '') ? 'print' : 'design'); }
    // Wedding days (2026-11-25): on a wedding, the days ticked in the dashboard become a menu over the gallery,
    // and each day's photos sit together, in the order of the wedding. Photos without a day follow at the end.
    const WEDDING_DAYS = [['proposal', 'Proposal'], ['gufata-irembo', 'Gufata irembo'], ['bridal-shower', 'Bridal Shower'], ['civil', 'Civil Marriage'], ['pre-wedding', 'Pre-wedding'], ['dote', 'Dote / Introduction'], ['church', 'Church'], ['reception', 'Reception']];
    function weddingDays(c, photos){
      if(c.category !== 'weddings' || !Array.isArray(c.days) || !c.days.length) return '';
      const days = WEDDING_DAYS.filter(([d]) => c.days.includes(d) && photos.some(p => p.day === d)); if(!days.length) return '';
      const rest = photos.filter(p => !days.some(([d]) => d === p.day)), n = k => k + ' photo' + (k === 1 ? '' : 's');
      const groups = days.map(([d, name]) => [d, name, photos.filter(p => p.day === d)]).concat(rest.length ? [['more', 'More moments', rest]] : []);
      if(groups.length < 2) return '';   // one day only: a menu of one item helps nobody
      return `<nav class="cs3-days" aria-label="Days of the wedding"><a href="#day-${groups[0][0]}" class="is-on">All days</a>${days.map(([d, name]) => `<a href="#day-${d}">${esc(name)}</a>`).join('')}</nav>`
        + groups.map(([d, name, list]) => `<div class="cs3-group cs3-day" id="day-${d}"><div class="cs3-group-head"><h3>${esc(name)}</h3><span>${n(list.length)}</span></div><div class="cs-gallery cs2-grid">${galleryHTML(list)}</div></div>`).join('');
    }
    function galleryGroups(photos){
      const pr = photos.filter(p => photoGroup(p) === 'print'), de = photos.filter(p => photoGroup(p) === 'design');
      if(!pr.length || !de.length) return `<div class="cs-gallery cs2-grid">${galleryHTML(photos)}</div>`;
      const n = (k, one, many) => k + ' ' + (k === 1 ? one : many);
      return `<div class="cs3-group"><div class="cs3-group-head"><h3>Printed and in place</h3><span>${n(pr.length, 'photo', 'photos')} from the event</span></div><div class="cs-gallery cs2-grid">${galleryHTML(pr)}</div></div>`
        + `<div class="cs3-group"><div class="cs3-group-head"><h3>The designs</h3><span>${n(de.length, 'design', 'designs')}, as delivered</span></div><div class="cs-gallery cs2-grid">${galleryHTML(de)}</div></div>`;
    }
    function render(c, index){
      lastDraw = [c, index];
      if(!c || !c.title){ main.innerHTML = `<section class="cs3-gone"><div class="cs2-wrap"><h1>This project isn’t here.</h1><p>It may have moved or been taken down.</p><a class="btn" href="${u('/work/')}">See all our work</a></div></section>`; return; }
      if(c.published === false && !preview){ main.innerHTML = `<section class="cs3-gone"><div class="cs2-wrap"><h1>This project isn’t public yet.</h1><a class="btn" href="${u('/work/')}">See all our work</a></div></section>`; return; }
      const cat = CAT[c.category] || CAT.business, f = c.facts || {}, kind = kindOf(c), K = KINDS[kind]; main.dataset.kind = kind;
      const cover = c.cover && safeUrl(c.cover.url) ? c.cover : null;
      // One cover image at the top of every work page (Alain 2026-12-01: no photo grid); "Show all photos" jumps to the gallery.
      const allBtn = (() => { const b = x => String(x || '').split('/').pop().replace(/-\d{3,4}(?=\.)/, ''); return (c.photos || []).some(p => p && safeUrl(p.url) && (!cover || b(p.url) !== b(cover.url))); })() ? `<a class="cs3-all" href="#cs3-gallery" data-track="case_all_photos"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M1.5 1.5h4v4h-4zM6 1.5h4v4H6zM10.5 1.5h4v4h-4zM1.5 6h4v4h-4zM6 6h4v4H6zM10.5 6h4v4h-4zM1.5 10.5h4v4h-4zM6 10.5h4v4H6zM10.5 10.5h4v4h-4z"/></svg>Show all photos</a>` : '';
      // phones get their own upright photo when one was chosen in the dashboard (2026-12-23)
      const phoneUrl = c.cover_phone && safeUrl(c.cover_phone.url), forPhone = img => phoneUrl ? `<picture><source media="(max-width: 734px)" srcset="${esc(phoneUrl)}">${img}</picture>` : img;
      const allVids = caseVideos(c);
      const topVideo = c.top !== 'photo' && allVids[0] && allVids[0].kind !== 'ig' ? allVids[0] : null;
      const coverHTML = topVideo ? videoCover(topVideo, c, cover) : cover ? `<figure class="cs3-cover${cover.contain ? ' is-contain' : ''}">` + forPhone(`<img src="${esc(safeUrl(cover.url))}"${cover.sm && safeUrl(cover.sm) ? ` srcset="${esc(safeUrl(cover.sm))} 800w, ${cover.md && safeUrl(cover.md) ? esc(safeUrl(cover.md)) + ' 1400w, ' : ''}${esc(safeUrl(cover.url))} 2000w" sizes="(max-width: 1240px) 100vw, 1200px"` : ''} alt="${esc(c.title)}" fetchpriority="high" style="object-position:${esc(T(cover.pos, 20) || '50% 50%')}">`) + `${allBtn}</figure>` : '';
      const facts = [[K.facts[0], T(f.client) && T(f.client).toLowerCase() !== T(c.title).toLowerCase() ? f.client : ''], [K.facts[1], f.location], [K.facts[2], kind === 'wedding' || kind === 'event' ? f.date : (String(f.date || '').match(/\b(19|20)\d\d\b/) || [f.date])[0]], [K.facts[3], f.services]].filter(([, v]) => T(v));
      const results = (c.results || []).map(r => T(r, 300)).filter(Boolean).slice(0, 4);
      const base = x => String(x || '').split('/').pop().replace(/-\d{3,4}(?=\.)/, ''), seen = new Set(cover ? [base(cover.url)] : []);
      const allPhotos = (c.photos || []).filter(p => p && safeUrl(p.url));
      const photos = allPhotos.filter(p => { const k = base(p.url); if(seen.has(k)) return false; seen.add(k); return true; });
      // the video at the top is not shown a second time further down
      const vids = topVideo ? allVids.slice(1) : allVids, video = videosHTML(vids, topVideo ? 1 : 0), filmTitle = topVideo ? 'More videos.' : K.film;
      const galTitle = T(c.gallery_title, 120) && !/^the work, up close\.?$/i.test(T(c.gallery_title)) ? T(c.gallery_title, 120) : '';
      const rv = null;   // 2026-12-09 (Alain): client reviews show on the home page only, not on work pages
      const credits = (c.credits || []).filter(x => x && T(x.name) && T(x.role));
      const ph = (title, hint) => preview ? `<div class="ph-box"><span>${esc(title)}</span><small>${esc(hint)}</small></div>` : '';
      const more = (index || []).filter(x => x.slug !== slug && x.published !== false && x.title && ((x.card && safeUrl(x.card)) || (x.cover && safeUrl(x.cover))));
      // More work like this: same main service first, then works sharing services or industries, then the same section
      const sv = Array.isArray(c.services) ? c.services : [], ind = Array.isArray(c.industries) ? c.industries : [];
      const shared = (a, b) => (Array.isArray(a) ? a : []).filter(x => b.includes(x)).length;
      const score = x => (sv[0] && (x.services || [])[0] === sv[0] ? 4 : 0) + 2 * shared(x.services, sv) + shared(x.industries, ind) + (x.category === c.category ? 1 : 0);
      const pick = more.map((x, n) => [score(x), n, x]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).slice(0, 5).map(x => x[2]);
      const mainCat = sv[0] && (workCats.services || []).find(x => x.id === sv[0] && !x.hidden);
      const href = s => s.page ? u('/' + crtUrlSlug(s.slug) + '/') : u('/case/') + '?s=' + encodeURIComponent(s.slug);
      // what a visitor who likes this work would book, and its published starting price
      const OFFER = {weddings: ['Wedding packages', 'From 1,200,000 RWF', 'weddings', ''], events: ['Event coverage', 'From 200,000 RWF', 'events', ''],
        photography: ['Photo and video shoot', '', 'custom', ''], film: ['Photo and video shoot', '', 'custom', ''],
        branding: ['Brand starter kit', 'From 250,000 RWF', 'business', 'brand-kit'], 'graphic-design': ['Brand starter kit', 'From 250,000 RWF', 'business', 'brand-kit'],
        social: ['Social media', 'From 500,000 RWF / month', 'business', 'social-starter'], web: ['Website launch', 'From 600,000 RWF', 'business', 'website']};
      const off = c.category === 'photoshoots' ? ['Book a photoshoot', '', 'custom', ''] : c.category === 'weddings' ? OFFER.weddings : c.category === 'events' && !['branding', 'graphic-design'].includes(sv[0]) ? OFFER.events : OFFER[sv[0]] || OFFER.photography;
      const bookUrl = u('/book/') + '?s=' + off[2] + (off[3] ? '&p=' + off[3] : '');
      const card = `<aside class="cs3-card" aria-label="Book something like this"><p class="cs3-card-k">Want something like this?</p><p class="cs3-card-n">${esc(off[0])}</p>${off[1] ? `<p class="cs3-card-p">${esc(off[1])}</p>` : ''}
        <a class="btn" href="https://wa.me/250796356035?text=${encodeURIComponent('Hi CRT, I saw ' + T(c.title, 80) + ' on your website and would like something similar.')}" target="_blank" rel="noopener" data-track="case_card_whatsapp">Chat on WhatsApp</a>
        <a class="cs3-card-call" href="${u('/call/')}" data-track="case_card_call">or book a 20-minute call <span aria-hidden="true">›</span></a></aside>`;   // one action per decision (2026-12-09): no separate Book button
      const filmHTML = video || preview ? `<section class="cs3-film"><div class="cs2-wrap"><div class="cs2-sec-head"><span class="cs2-label">${K.reels ? vids.length + (vids.length === 1 ? ' reel' : ' reels') : vids.length > 1 ? vids.length + ' videos' : 'Highlight video'}</span><h2>${esc(filmTitle)}</h2></div>${video || `<div class="cs-film-frame">${ph('Videos', 'Add YouTube, Vimeo, Google Drive or Instagram links, or upload files, in /admin')}</div>`}</div></section>` : '';
      main.classList.remove('kind-wedding', 'kind-event', 'kind-brand', 'kind-social', 'kind-web', 'kind-photo'); main.classList.add('kind-' + kind);
      const keepImg = main.querySelector('.cs3-static .cv-pic img');   // the cover written into the page: reused, so it isn't fetched and painted twice
      // ---- Pen design (2026-12-10): hero, story, gallery (justified rows, nothing cropped), video, optional blocks, more work, closing card.
      const PD = {
        gal: {wedding: ['The day,', 'frame by frame.'], event: ['The event,', 'frame by frame.']}[kind] || ['The work,', 'frame by frame.'],
        close: {wedding: 'Want your day photographed like this?', event: 'Want your event covered like this?', brand: 'Want a brand like this?', social: 'Want content like this every month?', web: 'Want a website like this?', shoot: 'Want a photoshoot like this?'}[kind] || 'Want photos like these for your brand?'
      };
      const split2 = t => { t = String(t || '').trim(); let i = t.lastIndexOf(', '); if(i > 0) return [t.slice(0, i + 1), t.slice(i + 2)];
        const m = t.match(/^(.*[.!?])\s+([^.!?]+[.!?]?)$/); if(m) return [m[1], m[2]];
        const w = t.split(/\s+/); if(w.length < 3) return ['', t]; const k = Math.max(2, Math.round(w.length / 3)); return [w.slice(0, -k).join(' '), w.slice(-k).join(' ')]; };
      // Work page sections from the dashboard (2026-12-11): a heading, a line and pictures shown as website screens,
      // tablet, phone or plain photos. A section without pictures is not shown.
      const blocks = (Array.isArray(c.blocks) ? c.blocks : []).map(bk => Object.assign({}, bk, {imgs: (Array.isArray(bk && bk.photos) ? bk.photos : []).map(x => safeUrl(typeof x === 'string' ? x : (x && x.url) || '')).filter(Boolean)})).filter(bk => bk.imgs.length);
      // Website works (2026-12-11): the site page by page. Each page is one long picture per device; visitors pick a page
      // from its menu (main-menu pages as tabs, the others under "More pages"), switch device and scroll inside the frame.
      const pages = (Array.isArray(c.pages) ? c.pages : []).map(p => p && {name: T(p.name, 40), path: T(p.path, 120), group: p.group === 'other' ? 'other' : 'menu', desktop: safeUrl(p.desktop || ''), tablet: safeUrl(p.tablet || ''), phone: safeUrl(p.phone || '')}).filter(p => p && p.name && (p.desktop || p.tablet || p.phone));
      const DEVS = [['desktop', 'Desktop'], ['tablet', 'Tablet'], ['phone', 'Phone']].filter(([d]) => pages.some(p => p[d]));
      const siteHTML = () => !pages.length ? '' : (() => { const menuP = pages.map((p, i) => [p, i]).filter(([p]) => p.group === 'menu'), other = pages.map((p, i) => [p, i]).filter(([p]) => p.group === 'other');
        return `<section class="pd-case-site" id="pd-site"><div class="pd-in">${H2('The site,', 'page by page.', 'Pick a page and scroll it, the way a visitor would.')}
  <div class="pd-site-bar"><nav class="pd-site-pages" aria-label="Pages of the website">${menuP.map(([p, i]) => `<button type="button" data-page="${i}"${i === menuP[0][1] ? ' aria-pressed="true" class="is-on"' : ' aria-pressed="false"'}>${esc(p.name)}</button>`).join('')}${other.length ? `<label class="pd-site-more"><select data-more aria-label="More pages"><option value="">More pages</option>${other.map(([p, i]) => `<option value="${i}">${esc(p.name)}</option>`).join('')}</select></label>` : ''}</nav>
  ${DEVS.length > 1 ? `<div class="pd-site-dev" role="group" aria-label="Device">${DEVS.map(([d, n], k) => `<button type="button" data-dev="${d}" aria-pressed="${k ? 'false' : 'true'}"${k ? '' : ' class="is-on"'}>${n}</button>`).join('')}</div>` : ''}</div>
  <figure class="pd-site-frame is-${DEVS[0][0]}"><span class="pd-bbar" aria-hidden="true"><i></i><i></i><i></i><b class="pd-site-url"></b></span><div class="pd-site-scroll" tabindex="0" aria-label="Page preview, scroll to see the whole page"><img alt="" decoding="async"></div></figure>
</div></section>`; })();
      const blockHTML = (bk, n) => { const lay = ['web', 'tablet', 'mobile', 'photos'].includes(bk.layout) ? bk.layout : 'web';
        const tw = T(bk.title, 80).split(/\s+/), [ha, hb] = T(bk.title) ? (tw.length <= 3 && tw.length > 1 ? [tw.slice(0, -1).join(' '), tw[tw.length - 1]] : split2(T(bk.title, 80))) : [{web: 'On the', tablet: 'On', mobile: 'On', photos: 'More'}[lay], {web: 'web.', tablet: 'tablets.', mobile: 'phones.', photos: 'photos.'}[lay]];
        const im = u => `<img src="${esc(u)}" alt="" loading="lazy" decoding="async">`;
        const body = lay === 'web' ? bk.imgs.map(u => `<figure class="pd-dev pd-browser"><span class="pd-bbar" aria-hidden="true"><i></i><i></i><i></i></span>${im(u)}</figure>`).join('')
          : lay === 'tablet' ? bk.imgs.map(u => `<figure class="pd-dev pd-tablet">${im(u)}</figure>`).join('')
          : lay === 'mobile' ? bk.imgs.map(u => `<figure class="pd-dev pd-mphone">${im(u)}</figure>`).join('')
          : bk.imgs.map(u => `<figure class="pd-dev pd-plain">${im(u)}</figure>`).join('');
        return `<section class="pd-case-blk is-${lay}" id="pd-blk-${n + 1}"><div class="pd-in">${H2(ha, hb, T(bk.caption, 200))}<div class="pd-blk-row">${body}</div></div></section>`; };
      const H2 = (a, b, cap) => `<div class="pd-head"><h2><span class="l1">${esc(a)}</span> <span class="l2">${esc(b)}</span></h2>${cap ? `<p class="cap">${esc(cap)}</p>` : ''}</div>`;
      const CHEVR = '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m6 3.5 4.5 4.5L6 12.5"/></svg>';
      const CALI = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4.5" width="18" height="16.5" rx="2"/><path d="M16 3v3M8 3v3M3 10h18"/></svg>';
      const [hA, hB] = split2(T(c.headline, 160) || T(c.title, 120));
      const groups = photos.length ? tourGroups(c, photos) : [];
      const isDays = c.category === 'weddings' && groups.length > 1 && groups.every(g => /^day-/.test(g[0]));
      // optional blocks (dashboard fields; hidden until filled in)
      const soc = c.social && Array.isArray(c.social.posts) ? c.social.posts.filter(x => x && safeUrl(x.url || x)) : [];
      const idn = c.identity || {}, idCols = (Array.isArray(idn.colours) ? idn.colours : []).filter(x => /^#[0-9a-f]{3,8}$/i.test(String(x).trim())), hasId = !!((idn.logo && safeUrl(idn.logo)) || idCols.length || T(idn.typeface));
      const inp = c.inplace || {}, inpPh = (Array.isArray(inp.photos) ? inp.photos : []).filter(x => x && safeUrl(x.url || x)), inpDel = (Array.isArray(inp.deliverables) ? inp.deliverables : []).map(x => T(x, 120)).filter(Boolean), hasInp = inpPh.length || inpDel.length;
      const tabs = isDays ? groups.map(([id, name]) => [id, name]) : [photos.length ? ['cs3-gallery', 'Photos'] : null, vids.length ? ['cs3-film', 'Video'] : null, soc.length ? ['pd-social', 'Social'] : null, hasId ? ['pd-identity', 'Logo'] : null, hasInp ? ['pd-inplace', 'Branding'] : null].filter(Boolean);
      const story = [T(c.brief) ? [K.steps[0], esc(T(c.brief)), 'is-photo'] : null, T(c.approach) ? [K.steps[1], esc(T(c.approach)), 'is-magenta'] : null,
        results.length ? [K.steps[2], results.map(esc).join(' · '), 'is-grey'] : null].filter(Boolean);
      const firstPh = photos[0] && safeUrl(photos[0].url);
      const galBody = isDays
        ? groups.map(([id, name, list]) => `<div class="pt-sec" id="${id}"><div class="pt-label"><h3>${esc(name)}</h3><span>${list.length} photo${list.length === 1 ? '' : 's'}</span></div>${tourGrid(list)}</div>`).join('')
        : groups.map(([id, name, list]) => `<div class="pt-sec${name ? '' : ' no-label'}" id="${id}">${name && groups.length > 1 ? `<div class="pt-label"><h3>${esc(name)}</h3><span>${list.length}</span></div>` : ''}${tourGrid(list)}</div>`).join('');
      main.innerHTML = crtDefer(`
<section class="pd-case-hero"><div class="pd-case-in">
  <nav class="pd-crumb" aria-label="Breadcrumb"><a href="${u('/work/')}">Work</a><span aria-hidden="true">/</span>${T(c.kicker) ? `<span>${esc(T(c.kicker, 80))}</span><span aria-hidden="true">/</span>` : ''}<b>${esc(T(c.title, 120))}</b></nav>
  <h1>${hA ? `<span class="l1">${esc(hA)}</span>` : ''}<span class="l2">${esc(hB)}</span></h1>
  ${tabs.length > 1 ? `<nav class="pd-switch" aria-label="${isDays ? 'Days of the wedding' : 'On this page'}">${tabs.map(([id, name], i) => `<a href="#${id}"${i ? '' : ' class="is-on"'}>${esc(name)}</a>`).join('')}</nav>` : ''}
  ${T(c.summary) ? `<p class="pd-case-intro">${esc(T(c.summary, 600))}</p>` : ''}
  ${coverHTML || ''}
  ${facts.length ? `<dl class="pd-case-meta">${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(T(v, 200))}</dd></div>`).join('')}</dl>` : ''}
</div></section>
${story.length ? `<section class="pd-case-story"><div class="pd-in">${story.length > 1 || story[0][2] !== 'is-grey' ? H2('The brief,', 'and the result.', 'What they needed and what we delivered.') : (w => H2(w.slice(0, -1).join(' '), w[w.length - 1] + '.', ''))(story[0][0].split(' '))}
  <div class="pd-story-cards pd-n${story.length}">${story.map(([t, d, cls]) => `<article class="pd-story ${cls}">${cls === 'is-photo' && firstPh ? `<img src="${esc(firstPh)}" alt="" loading="lazy" decoding="async">` : ''}${story.length > 1 || cls !== 'is-grey' ? `<h3>${esc(t)}.</h3>` : ''}<p>${d}</p></article>`).join('')}</div>
  </div></section>` : ''}
${siteHTML()}
${photos.length || preview ? `<section class="pd-case-gal cs3-gallery" id="cs3-gallery"><div class="pd-in">${H2(PD.gal[0], PD.gal[1], galTitle)}${photos.length ? galBody : ph('Photos', 'Add photos in the dashboard')}</div></section>` : ''}
${vids.length || preview ? `<section class="pd-case-film" id="cs3-film"><div class="pd-in">${(() => { const [a2, b2] = split2(filmTitle); return H2(a2, b2, ''); })()}${video || ph('Video', 'Add a video link in the dashboard')}</div></section>` : ''}
${soc.length ? `<section class="pd-case-social" id="pd-social"><div class="pd-in">${H2('Cut for the feed,', 'not just the website.', T(c.social.caption, 200))}<div class="pd-social-row">${soc.map(x => { const im = safeUrl(x.url || x); return `<figure class="pd-phone"><span class="pd-ph-top"><i></i><b>${esc(T(c.social.handle, 40))}</b></span><img src="${esc(im)}" alt="" loading="lazy" decoding="async"></figure>`; }).join('')}</div></div></section>` : ''}
${hasId ? `<section class="pd-case-id" id="pd-identity"><div class="pd-in">${H2('The mark,', 'the colours, the type.', '')}<div class="pd-id-row">${idn.logo && safeUrl(idn.logo) ? `<figure class="pd-id-logo"><img src="${esc(safeUrl(idn.logo))}" alt="${esc(T(c.title, 80))} logo" loading="lazy" decoding="async"></figure>` : ''}<div class="pd-id-col">${idCols.length ? `<div class="pd-id-tile"><p>Colour</p><div class="pd-swatches">${idCols.map(h => `<span style="background:${esc(h)}"><b>${esc(h.toUpperCase())}</b></span>`).join('')}</div></div>` : ''}${T(idn.typeface) ? `<div class="pd-id-tile"><p>Typeface</p><div class="pd-type"><span class="aa" style="font-family:'${esc(T(idn.typeface, 40))}',Archivo,sans-serif">Aa</span><span><b>${esc(T(idn.typeface, 40))}</b>${T(idn.weights) ? `<small>${esc(T(idn.weights, 60))}</small>` : ''}</span></div></div>` : ''}</div></div></div></section>` : ''}
${hasInp ? `<section class="pd-case-inplace" id="pd-inplace"><div class="pd-in">${H2('The identity,', 'out in the world.', '')}<div class="pd-inp-row">${inpPh.length ? `<div class="pd-inp-ph">${inpPh.map(x => `<img src="${esc(safeUrl(x.url || x))}" alt="" loading="lazy" decoding="async">`).join('')}</div>` : ''}${inpDel.length ? `<div class="pd-inp-del"><p>Deliverables</p><ul>${inpDel.map(d => `<li>${esc(d)}</li>`).join('')}</ul></div>` : ''}</div></div></section>` : ''}
${blocks.map(blockHTML).join('')}
${credits.length ? `<section class="pd-case-credits" id="pd-credits"><div class="pd-in"><h2 class="pd-credits-h">Credits</h2><dl class="pd-credits">${credits.map(x => `<div><dt>${esc(T(x.role, 80))}</dt><dd>${esc(T(x.name, 80))}</dd></div>`).join('')}</dl></div></section>` : ''}
${pick.length ? `<section class="pd-case-more cs2-more"><div class="pd-in"><h2>More work like this.</h2><ul class="pd-more-row">${pick.map(s => {
  const im = (s.card && safeUrl(s.card)) || (s.cover && safeUrl(s.cover)) || '';
  return `<li><a class="pd-mcard" href="${esc(href(s))}"><span class="pd-mimg">${im ? `<img src="${esc(im)}"${crtSrcset(im, '(max-width: 600px) 60vw, 220px')} alt="" loading="lazy" decoding="async">` : ''}</span><b>${esc(s.title)}</b>${s.kicker ? `<span>${esc(s.kicker)}</span>` : ''}</a></li>`; }).join('')}</ul>
  <a class="pd-quiet pd-center" href="${u('/work/')}">See all our work ${CHEVR}</a></div></section>` : ''}
${(() => { const P = {wedding: ['/weddings/', 'our wedding packages', '/wedding-photography-prices-kigali/', 'the wedding price guide'], event: ['/events/', 'our event packages', '/event-photography-prices-kigali/', 'the event price guide'], brand: ['/branding-graphic-design/', 'our branding service', '/business-photo-video-branding-prices-kigali/', 'the business price guide'], social: ['/social-media-content/', 'our social media plans', '/business-photo-video-branding-prices-kigali/', 'the business price guide'], web: ['/web-digital/', 'our website service', '/business-photo-video-branding-prices-kigali/', 'the business price guide'], photo: ['/commercial-photography-video/', 'our product photo and video service', '/business-photo-video-branding-prices-kigali/', 'the business price guide'], shoot: ['/photoshoots/', 'our photoshoots', '/photoshoots/#faq', 'photoshoot prices']}[kindOf(c)]; return P ? `<section class="pd-case-plan"><div class="pd-in"><p>Planning something similar? See ${'<a href="' + u(P[0]) + '">' + P[1] + '</a>'} or ${'<a href="' + u(P[2]) + '">' + P[3] + '</a>'}.</p></div></section>` : ''; })()}
<section class="pd-close2 pd-case-close"><div class="pd-pcard2">${cover ? forPhone(`<img src="${esc(safeUrl(cover.sm || cover.url))}" alt="" loading="lazy" decoding="async">`) : ''}<h2>${esc(PD.close)}</h2><div class="pd-actions">
  <a class="btn" href="https://wa.me/250796356035?text=${encodeURIComponent('Hi CRT, I saw ' + T(c.title, 80) + ' on your website and would like something similar.')}" target="_blank" rel="noopener" data-track="case_close_whatsapp">Chat on WhatsApp</a>
  <a class="pd-outline-light" href="${u('/call/')}" data-track="case_close_call">${CALI}<span>Book a 20-minute call</span></a></div></div></section>`);
      // website page viewer
      const sview = main.querySelector('.pd-case-site');
      if(sview){ let cur = (pages.findIndex(p => p.group === 'menu') + 1 || 1) - 1, dev = DEVS[0][0];
        const fr = sview.querySelector('.pd-site-frame'), img = sview.querySelector('.pd-site-scroll img'), box = sview.querySelector('.pd-site-scroll'), url = sview.querySelector('.pd-site-url'), more = sview.querySelector('[data-more]');
        const host = T(c.site_url, 120).replace(/^https?:\/\//, '').replace(/\/$/, '');
        const draw = () => { const p = pages[cur], d = p[dev] ? dev : (DEVS.map(x => x[0]).find(x => p[x]) || dev); fr.className = 'pd-site-frame is-' + d; img.src = p[d]; img.alt = p.name + ' page, ' + d + ' view'; url.textContent = (host || '') + (p.path || (host ? '/' : p.name)); box.scrollTop = 0;
          sview.querySelectorAll('[data-page]').forEach(b => { const on = +b.dataset.page === cur; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', String(on)); });
          if(more) more.value = pages[cur].group === 'other' ? String(cur) : '';
          sview.querySelectorAll('[data-dev]').forEach(b => { const on = b.dataset.dev === dev; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', String(on)); b.disabled = !p[b.dataset.dev]; }); };
        sview.addEventListener('click', e => { const b = e.target.closest('[data-page],[data-dev]'); if(!b) return; if(b.dataset.page != null) cur = +b.dataset.page; else dev = b.dataset.dev; draw(); });
        if(more) more.addEventListener('change', () => { if(more.value !== ''){ cur = +more.value; draw(); } });
        draw(); }
      // the pill bar follows the section in view
      const sw = main.querySelector('.pd-switch');
      if(sw && 'IntersectionObserver' in window){ const links = [...sw.querySelectorAll('a')], io2 = new IntersectionObserver(es => es.forEach(e => { if(e.isIntersecting){ links.forEach(l => l.classList.toggle('is-on', l.getAttribute('href') === '#' + e.target.id)); } }), {rootMargin: '-45% 0px -50% 0px'});
        links.forEach(l => { const t = main.querySelector(l.getAttribute('href')); if(t) io2.observe(t); }); }
      if(!main.dataset.case3) document.title = `${T(c.title, 80)}${T(c.headline) ? ': ' + T(c.headline, 120).replace(/\.$/, '') : ''} | CRT Media Agency`;
      if(keepImg){ const ni = main.querySelector('.cs3-cover img'); if(ni && ni.src === keepImg.src){ ['srcset', 'sizes', 'alt', 'style'].forEach(k => { const v = ni.getAttribute(k); if(v == null) keepImg.removeAttribute(k); else keepImg.setAttribute(k, v); }); ni.replaceWith(keepImg); } }
      main.classList.add('is-drawn');
      const loop = main.querySelector('video.cs3-loop'); if(loop){ loop.muted = true; const p = loop.play(); if(p && p.catch) p.catch(() => {}); }
      if(window.crtAccentWord) window.crtAccentWord(main.querySelector('.cs3-hero h1'));
      justifyAll();
      const dsc = main.querySelector('.cs3-desc'); if(dsc){ const inn = dsc.querySelector('.cs3-desc-in'), mb = dsc.querySelector('.cs3-desc-more');
        requestAnimationFrame(() => { if(inn.scrollHeight > inn.clientHeight + 4) mb.hidden = false; });
        mb.addEventListener('click', () => { const open = dsc.classList.toggle('is-open'); mb.textContent = open ? 'Show less' : 'Show more'; }); }
      fitHeadline();
      document.dispatchEvent(new CustomEvent('crt:case-drawn'));
    }
    // Justified rows: group the items of each .pt-just into rows by width; rerun when the width changes
    function justifyAll(){
      main.querySelectorAll('.pt-just').forEach(box => {
        const items = [...box.querySelectorAll('.pt-m')], W = box.clientWidth || main.clientWidth; if(!items.length || !W) return;
        const target = W < 560 ? 1.5 : W < 900 ? 2.2 : 3, rows = []; let row = [], sum = 0;
        const one = main.dataset.kind === 'web' && box.closest('.pd-case-gal');   // website works (Alain 2026-12-10): each landscape screen gets its own full-width row
        items.forEach(it => { const a = +it.dataset.a || 1; if(one && a >= 1){ if(row.length){ rows.push([row, sum]); row = []; sum = 0; } rows.push([[it], target]); return; } row.push(it); sum += a; if(sum >= target * 0.9){ rows.push([row, sum]); row = []; sum = 0; } });
        if(row.length){ if(rows.length && sum < target * 0.45){ const l = rows[rows.length - 1]; l[0].push(...row); l[1] += sum; } else rows.push([row, sum]); }
        const frag = document.createDocumentFragment();
        rows.forEach(([r, s2]) => { const d = document.createElement('div'); d.className = 'pt-jrow';
          if(s2 < target * 0.6) d.style.maxWidth = (s2 / target * 100).toFixed(2) + '%';      // a lone short item keeps the row height, not the full width
          r.forEach(it => { const a = +it.dataset.a || 1; it.style.flex = a + ' ' + a + ' 0'; it.style.setProperty('--pdflex', a + ' ' + a + ' 0'); it.style.aspectRatio = a; d.appendChild(it); }); frag.appendChild(d); });
        box.textContent = ''; box.appendChild(frag); box.dataset.w = W;
      });
    }
    let jT; window.addEventListener('resize', () => { clearTimeout(jT); jT = setTimeout(() => { if([...main.querySelectorAll('.pt-just')].some(b => Math.abs((+b.dataset.w || 0) - b.clientWidth) > 8)) justifyAll(); }, 150); });
    // Work headlines always sit on two lines: start from the site's headline size and step down until they fit.
    function fitHeadline(){
      return;   // 2026-12-02: one headline size on every cover (the template allows three lines)
      const h = main.querySelector('.cs3-hero h1'); if(!h) return;
      h.style.removeProperty('font-size');
      const lh = () => parseFloat(getComputedStyle(h).lineHeight) || parseFloat(getComputedStyle(h).fontSize) * 1.05;
      let fs = parseFloat(getComputedStyle(h).fontSize);
      for(let i = 0; i < 40 && h.getBoundingClientRect().height > lh() * 2 + 2 && fs > 22; i++){ fs -= 1; h.style.setProperty('font-size', fs + 'px', 'important'); }
    }
    let fitT; window.addEventListener('resize', () => { clearTimeout(fitT); fitT = setTimeout(fitHeadline, 120); });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(fitHeadline);
    // index of all works for "More work like this": the built list, plus works added in /admin, minus hidden ones
    function indexFrom(base, live){
      const out = {}; (base || []).forEach(x => { out[x.slug] = Object.assign({}, x); });
      Object.keys(live || {}).forEach(s => {
        const e = live[s]; if(!e) return;
        if(e.deleted){ delete out[s]; return; }
        const n = out[s] || {slug: s, page: false};
        if(e.v === 2 || !out[s]) Object.assign(n, {title: e.title || n.title, kicker: e.kicker || n.kicker, category: e.category || n.category, card: (e.card && e.card.url) || (e.cover && e.cover.url) || n.card, published: e.published !== false,
          services: Array.isArray(e.services) ? e.services : n.services, industries: Array.isArray(e.industries) ? e.industries : n.industries});
        else if(e.published === false) n.published = false;
        if(n.title) out[s] = n;
      });
      return Object.values(out).sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
    }
    function seedIndex(all){ return Object.keys(all || {}).map(s => ({slug: s, page: true, title: all[s].title, kicker: all[s].kicker, category: all[s].category, card: (all[s].card || {}).url, cover: (all[s].cover || {}).url, published: all[s].published !== false, order: all[s].order, services: all[s].services, industries: all[s].industries})); }
    // 2026-12-02 copy round (tools/case_copy.py): newer work-page copy wins over an older dashboard copy
    let copyP = null;
    const loadCopy = () => copyP || (copyP = fetch(u('/data/case-copy.json'), {cache: 'no-cache'}).then(r => r.ok ? r.json() : null).catch(() => null));
    const COPY_KEYS = ['title', 'category', 'kicker', 'headline', 'summary', 'card_line', 'brief', 'approach', 'results', 'gallery_title'];
    function withCopy(c, cp, own){
      const x = cp && cp.cases && cp.cases[slug];
      if(!c || !x || (+((own || {}).copy_rev) || 0) >= (+x.rev || +cp.rev || 0)) return c;
      const o = Object.assign({}, c);
      COPY_KEYS.forEach(k => { if(x[k] !== undefined) o[k] = x[k]; });
      if(x.facts) o.facts = Object.assign({}, c.facts || {}, x.facts);
      return o;
    }
    async function loadSeedAll(){
      if(seedAll) return seedAll;
      try{ seedAll = await (await fetch(u('/data/case-studies.json'), {cache: 'no-cache'})).json(); }catch(e){ seedAll = {}; }
      return seedAll;
    }
    // 1) draw at once from the copy built into the page
    if(embedded && embedded.case) render(embedded.case, embedded.index);
    // 2) then the live copy saved in /admin
    (async () => {
      let live = null;
      if(CFG.SUPABASE_URL && CFG.SUPABASE_ANON_KEY){
        try{
          const r = await fetch(CFG.SUPABASE_URL.replace(/\/$/, '') + '/rest/v1/site_content?select=key,value&key=in.(case_studies,work_categories)', {headers: {...crtSbH(CFG.SUPABASE_ANON_KEY)}});
          const rows = r.ok ? await r.json() : [], by = k => ((rows || []).find(x => x.key === k) || {}).value;
          live = crtFixCases(by('case_studies')) || null; if(by('work_categories')) workCats = by('work_categories');
        }catch(e){}
      }
      const own = live && live[slug];
      if(embedded && embedded.case && !own){ await loadVideoMap(); if(!live && !Object.keys(videoMap).length) return; render(embedded.case, indexFrom(embedded.index, live)); return; }
      const all = embedded ? null : await loadSeedAll();
      const seed = embedded && embedded.case ? embedded.case : (all && all[slug]) || null;
      const idx = indexFrom(embedded ? embedded.index : seedIndex(all), live);
      if(own && own.deleted){ render(null, idx); return; }
      await loadVideoMap();
      render(withCopy(normalise(seed, own), await loadCopy(), own), idx);
    })();
  })();

  // Click tracking. [data-track] buttons go to GA4 / Meta (these load only after the visitor accepts cookies).
  // Contact buttons (WhatsApp, phone, email, Book, Call) and tracked buttons are also counted for the dashboard's
  // Analytics tab: only the button name, the page and the device type. No cookies, nothing that identifies a visitor.
  // One listener on the page, so buttons drawn later (offers, case studies, announcements) are counted too.
  const TCFG = window.CRT_CONFIG || {};
  const countClicks = /(^|\.)crt\.rw$/.test(location.hostname) && TCFG.SUPABASE_URL && TCFG.SUPABASE_ANON_KEY;
  // Where a link leads: whatsapp, phone, email, book or call ('' for anything else).
  function linkKind(el){
    const h = el.getAttribute('href') || '';
    if(/wa\.me\/|whatsapp\.com/i.test(h)) return 'whatsapp';
    if(/^tel:/i.test(h)) return 'phone';
    if(/^mailto:|email-protection/i.test(h)) return 'email';
    const m = el.host === location.host && /^\/(book|call)\/(index\.html)?$/.exec(el.pathname || '');
    return m ? m[1] : '';
  }
  // the dashboard groups clicks by these words, so a tracked name that doesn't say where it leads gets it added
  const KIND_WORD = {whatsapp: /whatsapp|(^|_)wa(_|$)/, phone: /call|phone|tel/, email: /mail/, book: /book/, call: /call/};
  document.addEventListener('click', e => {
    const el = e.target && e.target.closest ? e.target.closest('[data-track], a[href]') : null;
    if(!el) return;
    const eventName = el.dataset.track || '', kind = el.tagName === 'A' ? linkKind(el) : '';
    if(!eventName && !kind) return;
    if(eventName){
      if(typeof window.gtag === 'function') window.gtag('event', eventName);
      if(typeof window.fbq === 'function'){
        if(/book_call/.test(eventName)) fbq('track','Schedule');
        else if(/whatsapp/.test(eventName)) fbq('track','Contact');
      }
    }
    if(!countClicks) return;
    let name = String(eventName || 'link').toLowerCase().replace(/[^a-z0-9_]+/g, '_').slice(0, 30);
    if(kind && !KIND_WORD[kind].test(name)) name += '_' + kind;
    if(name.length < 2) return;
    const w = window.innerWidth || 1200;
    try{
      fetch(TCFG.SUPABASE_URL + '/rest/v1/rpc/track_click', {method: 'POST', keepalive: true,
        headers: {apikey: TCFG.SUPABASE_ANON_KEY, 'Content-Type': 'application/json'},
        body: JSON.stringify({e: name, p: location.pathname.slice(0, 120), d: w < 768 ? 'mobile' : w < 1100 ? 'tablet' : 'desktop'})}).catch(() => {});
    }catch(x){}
  }, true);
})();

// Footer: keep the copyright year current
document.querySelectorAll('[data-year]').forEach(el=>{ el.textContent = new Date().getFullYear(); });

// ---------------------------------------------------------------
// Photo framing: every photo cropped with object-fit:cover gets a
// focal point, so faces and subjects stay in frame at any shape.
// Add an entry here (file name without -800 / .webp) to fine-tune.
// ---------------------------------------------------------------
(function(){
  const FOCUS = {
    'workshop':'25% 35%',
    'wedding-mirindi-ange/cover':'50% 24%', 'wedding-mirindi-ange/06':'50% 26%', 'wedding-sandra-mathias/01':'50% 40%', 'eloge-alice/cover':'50% 38%', 'wedding-sandra-mathias/cover':'50% 34%',
    'zora-lounge/cover':'50% 45%', 'kings-memo/cover':'50% 50%', 'intore-dancers':'50% 40%', 'church-celebration':'50% 48%',
    'church-ceremony':'45% 38%', 'table-styling':'50% 55%', 'floral-centerpiece':'50% 55%',
    'decor-lounge':'50% 62%', 'decor-reception-lounge':'50% 62%', 'zora-lounge-poster':'50% 38%',
    'kings-memo-logo':'50% 50%', 'crt-website':'50% 45%', 'proposal-eloge-alice':'50% 40%',
    'wedding-sandra-mathias':'50% 32%', 'reception-sandra-mathias':'50% 48%',
    'wedding-party-mirindi-ange':'50% 72%',
    'alain-cedrick':'50% 22%', 'thierry-ziggy-nteziryayo':'50% 22%'
  };
  const key = src => { try{ return decodeURIComponent(new URL(src, location.href).pathname.split('/').pop()).replace(/(-800)?\.(webp|jpe?g|png)$/i,''); }catch(e){ return ''; } };
  const caseKey = src => { const m = String(src).match(/cases\/([^/]+)\/([^/.]+?)(-800)?\.webp/); return m ? m[1] + '/' + m[2] : ''; };
  function frame(img){
    if(img.dataset.framed || img.style.objectPosition) return;
    if(getComputedStyle(img).objectFit !== 'cover') return;
    const src = img.currentSrc || img.src, k = key(src), ck = caseKey(src);
    let pos = FOCUS[ck] || FOCUS[k] || (/^cover-/.test(k) ? '50% 50%' : '');
    if(!pos){
      const w = img.naturalWidth, h = img.naturalHeight;
      if(!w || !h) return;                       // try again once it has loaded
      pos = h > w * 1.05 ? '50% 30%' : '50% 42%'; // portraits: keep heads in; landscapes: slightly above centre
    }
    img.style.objectPosition = pos; img.dataset.framed = '1';
  }
  function scan(root){ (root || document).querySelectorAll('img').forEach(img=>{ frame(img); if(!img.dataset.framed && !img.complete) img.addEventListener('load', ()=>frame(img), {once:true}); }); }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ()=>scan()); else scan();
  window.addEventListener('load', ()=>scan());
  new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(n=>{ if(n.nodeType===1){ if(n.tagName==='IMG') frame(n); else scan(n); } }))).observe(document.documentElement, {childList:true, subtree:true});
})();

// ---------------------------------------------------------------
// Portfolio pop-up: click any photo in a case-study gallery to see it
// large, then browse left/right (arrows, keyboard ← →, or swipe).
// ---------------------------------------------------------------
(function(){
  const SEL = '.cs-gallery .cs-tile:not(.ph-tile) img';
  let box, imgEl, countEl, capEl, list = [], idx = 0, lastFocus = null;
  const big = img => {
    const ss = img.getAttribute('srcset') || img.getAttribute('data-dsrcset');
    if(ss){ const best = ss.split(',').map(s=>s.trim().split(/\s+/)).sort((a,b)=>parseInt(b[1])-parseInt(a[1]))[0]; if(best) return new URL(best[0], location.href).href; }
    return img.dataset.full || (img.dataset.dsrc || img.currentSrc || img.src).replace(/-800(\.\w+)$/, '$1');
  };
  function build(){
    box = document.createElement('div');
    box.className = 'lightbox'; box.hidden = true;
    box.setAttribute('role','dialog'); box.setAttribute('aria-modal','true'); box.setAttribute('aria-label','Photo viewer');
    box.innerHTML = '<button class="lb-close" type="button" aria-label="Close">×</button>'+
      '<button class="lb-nav lb-prev" type="button" aria-label="Previous photo">‹</button>'+
      '<figure class="lb-stage"><img alt=""><figcaption class="lb-cap"></figcaption></figure>'+
      '<button class="lb-nav lb-next" type="button" aria-label="Next photo">›</button>'+
      '<div class="lb-count" aria-live="polite"></div>';
    document.body.appendChild(box);
    imgEl = box.querySelector('.lb-stage img'); countEl = box.querySelector('.lb-count'); capEl = box.querySelector('.lb-cap');
    box.querySelector('.lb-close').addEventListener('click', close);
    box.querySelector('.lb-prev').addEventListener('click', e=>{ e.stopPropagation(); go(-1); });
    box.querySelector('.lb-next').addEventListener('click', e=>{ e.stopPropagation(); go(1); });
    box.addEventListener('click', e=>{ if(e.target === box || e.target.classList.contains('lb-stage')) close(); });
    // swipe
    let x0 = null, y0 = null;
    box.addEventListener('touchstart', e=>{ x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, {passive:true});
    box.addEventListener('touchend', e=>{
      if(x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
      if(Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
      else if(dy > 90 && Math.abs(dy) > Math.abs(dx)) close();
    });
    document.addEventListener('keydown', e=>{
      if(box.hidden) return;
      if(e.key === 'Escape') close();
      else if(e.key === 'ArrowRight') go(1);
      else if(e.key === 'ArrowLeft') go(-1);
      else if(e.key === 'Tab'){ // keep focus inside the viewer
        const f = [...box.querySelectorAll('button')]; const i = f.indexOf(document.activeElement);
        e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
      }
    });
  }
  function show(){
    const img = list[idx];
    box.classList.add('is-loading');
    imgEl.onload = ()=>box.classList.remove('is-loading');
    imgEl.src = big(img); imgEl.alt = img.alt || '';
    capEl.textContent = img.alt || ''; capEl.hidden = !img.alt;
    countEl.textContent = (idx + 1) + ' / ' + list.length;
    const multi = list.length > 1;
    box.querySelectorAll('.lb-nav').forEach(b=>b.hidden = !multi);
    [idx + 1, idx - 1].forEach(j=>{ const n = list[(j + list.length) % list.length]; if(n){ const p = new Image(); p.src = big(n); } });
  }
  function go(d){ if(list.length < 2) return; idx = (idx + d + list.length) % list.length; show(); }
  function open(img){
    if(!box) build();
    const gal = img.closest('.cs-gallery');
    list = [...gal.querySelectorAll('.cs-tile:not(.ph-tile) img')];
    idx = Math.max(0, list.indexOf(img));
    lastFocus = document.activeElement;
    box.hidden = false; document.documentElement.classList.add('lb-open');
    requestAnimationFrame(()=>box.classList.add('is-open'));
    show(); box.querySelector('.lb-close').focus();
  }
  function close(){
    box.classList.remove('is-open'); document.documentElement.classList.remove('lb-open');
    setTimeout(()=>{ box.hidden = true; imgEl.removeAttribute('src'); }, 200);
    if(lastFocus && lastFocus.focus) lastFocus.focus();
  }
  // Make gallery photos clickable and keyboard-reachable (also ones added later from the dashboard)
  function prep(root){ (root || document).querySelectorAll('.cs-gallery .cs-tile:not(.ph-tile)').forEach(t=>{ if(t.dataset.lb) return; t.dataset.lb = '1'; t.tabIndex = 0; t.setAttribute('role','button'); t.setAttribute('aria-label','Open photo' + (t.querySelector('img') && t.querySelector('img').alt ? ': ' + t.querySelector('img').alt : '')); }); }
  prep();
  new MutationObserver(()=>prep()).observe(document.body, {childList:true, subtree:true});
  document.addEventListener('click', e=>{ const t = e.target.closest('.cs-gallery .cs-tile:not(.ph-tile)'); if(t && t.querySelector('img')){ e.preventDefault(); open(t.querySelector('img')); } });
  document.addEventListener('keydown', e=>{ if((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('.cs-gallery .cs-tile[data-lb]')){ e.preventDefault(); open(e.target.querySelector('img')); } });
})();

// ---------------------------------------------------------------
// Offers page: filter tabs (All / Business / Events / Weddings).
// Links such as /offers#weddings open with that tab selected.
// ---------------------------------------------------------------
window.crtCMS.after(function(){
  const root = document.querySelector('[data-offer-filter]');
  if(!root) return;
  const tabs = [...root.querySelectorAll('[data-filter]')];
  const items = () => [...root.querySelectorAll('article[data-cat]')];
  const apply = (cat, scroll)=>{
    tabs.forEach(t => t.setAttribute('aria-selected', String(t.dataset.filter === cat)));
    items().forEach(el => { el.hidden = !(cat === 'all' || el.dataset.cat === cat); });
    root.classList.toggle('is-filtered', cat !== 'all');
    if(scroll) root.scrollIntoView({behavior:'smooth', block:'start'});
  };
  tabs.forEach(t => t.addEventListener('click', ()=>{
    apply(t.dataset.filter, false);
    try{ history.replaceState(null, '', t.dataset.filter === 'all' ? '#offers' : '#' + t.dataset.filter); }catch(e){}
  }));
  // keyboard: arrow keys move between tabs
  root.querySelector('[role="tablist"]').addEventListener('keydown', e=>{
    const i = tabs.indexOf(document.activeElement); if(i < 0) return;
    if(e.key === 'ArrowRight' || e.key === 'ArrowLeft'){
      e.preventDefault(); const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length]; n.focus(); n.click();
    }
  });
  const fromHash = ()=>{ const h = location.hash.slice(1); if(['business','events','weddings'].includes(h)) apply(h, true); };
  fromHash(); window.addEventListener('hashchange', fromHash);
});

// Work page filters (2026-12-02): who it was for (the three client groups = each work's Section) and what we made
// (five clear types), plus the industry menu. Types come from each work's own tags, so works added in admin sort themselves:
//  photo & video ← photography / film / video services; social ← social; websites ← web;
//  branding & design ← branding / graphic design / print, unless the work is about an event → event branding & print.
// Counts follow the other filters; a type with no work in the chosen group is left out. Hash: #weddings, #photo-video, #events/event-branding
window.workTypes = function(services, industries, group, kicker){
  const sv = (services || []).map(x => String(x).toLowerCase()), t = [];
  const any = re => sv.some(x => re.test(x));
  if(any(/photo|film|video|drone|reel/)) t.push('photo-video');
  const design = any(/brand|graphic|design|print|logo|poster/);
  const eventy = group === 'events' || (industries || []).includes('corporate-events') || /event/i.test(kicker || '');
  const mainDesign = /brand|graphic|design|print|logo|poster/.test(sv[0] || ''), social = any(/social/);
  if(design && eventy) t.push('event-branding');
  else if(design && (mainDesign || !social)) t.push('branding-design');   // posts made for a social plan count as social media
  if(any(/social/)) t.push('social');
  if(any(/web|site/)) t.push('web');
  if(!t.length) t.push('photo-video');
  return t;
};
(function(){
  const say = document.querySelector('.wk-say.wk2'); if(!say) return;
  const ind = say.querySelector('select[data-dim="s"]');
  const countEl = document.querySelector('[data-wk-count]'), empty = document.querySelector('[data-wk-empty]');
  const topReset = document.querySelector('.wk-meta [data-wk-reset]');
  const TYPES = ['photo-video', 'branding-design', 'event-branding', 'social', 'web'], AUD = ['business', 'events', 'weddings', 'photoshoots'];
  const ALIAS = {photography: 'photo-video', film: 'photo-video', commercial: 'photo-video', branding: 'branding-design', 'graphic-design': 'branding-design', design: 'branding-design', websites: 'web', 'social-media': 'social', 'wk-business': 'business', 'wk-events': 'events', 'wk-weddings': 'weddings', 'wk-photoshoots': 'photoshoots', all: ''};
  let cards = [], st = {a: '', t: '', s: ''};
  const key = c => c.dataset.slug || c.getAttribute('href');
  const uniq = list => new Set(list.map(key)).size;   // a work shown in two groups counts once
  function tag(){
    cards = [...document.querySelectorAll('.wk-all .wk-card')];
    cards.forEach(c => { const g = c.closest('[data-wk-group]'), k = c.querySelector('.wk-kicker');
      c.dataset.g = g ? g.dataset.wkGroup : '';
      c.dataset.t = window.workTypes((c.dataset.d || '').split(' ').filter(Boolean), (c.dataset.s || '').split(' ').filter(Boolean), c.dataset.g, k ? k.textContent : '').join(' '); });
    // event branding & print is made for events: such a work also shows in the Events group
    const evGrid = document.querySelector('[data-wk-group="events"] .wk-grid');
    if(evGrid) cards.filter(c => c.dataset.t.split(' ').includes('event-branding') && c.dataset.g !== 'events').forEach(c => {
      if([...evGrid.querySelectorAll('.wk-card')].some(x => key(x) === key(c))) return;
      const x = c.cloneNode(true); x.dataset.g = 'events'; evGrid.appendChild(x); cards.push(x); });
  }
  const on = (c, f) => (!f.a || c.dataset.g === f.a) && (!f.t || c.dataset.t.split(' ').includes(f.t)) && (!f.s || (c.dataset.s || '').split(' ').includes(f.s));
  const cnt = f => uniq(cards.filter(c => on(c, f)));
  function render(push){
    if(st.t && !cnt({a: st.a, t: st.t, s: ''})) st.t = '';          // a type the chosen group doesn't have
    cards.forEach(c => { c.hidden = !on(c, st); });
    const n = cnt(st);
    say.querySelectorAll('[data-wk-aud]').forEach(b => { const one = oneRow(), v = b.dataset.wkAud, k = cnt({a: v, t: one ? '' : st.t, s: st.s}), sel = v === st.a && !(one && st.t);
      b.classList.toggle('is-on', sel); b.setAttribute('aria-pressed', sel); b.querySelector('span').textContent = k; b.hidden = !!v && k === 0 && !sel; });
    say.querySelectorAll('[data-wk-type]').forEach(b => { const v = b.dataset.wkType, k = cnt({a: oneRow() ? '' : st.a, t: v, s: st.s}), sel = v === st.t;
      b.classList.toggle('is-on', sel); b.setAttribute('aria-pressed', sel); b.querySelector('span').textContent = k; b.hidden = !!v && k === 0 && !sel; });
    if(ind){ [...ind.options].forEach(o => { const k = cnt({a: st.a, t: st.t, s: o.value}); o.textContent = (o.dataset.name || 'All industries') + ' (' + k + ')'; o.disabled = k === 0 && o.value !== st.s; });
      const o = ind.options[ind.selectedIndex]; ind.previousElementSibling.textContent = (o && o.dataset.name) || 'All industries'; ind.parentElement.classList.toggle('is-set', !!st.s);
      const lab = ind.closest('.wk-ind'); if(lab) lab.hidden = !st.s && [...ind.options].filter(o => o.value && !o.disabled).length < 2; }
    document.querySelectorAll('[data-wk-group]').forEach(g => { const k = [...g.querySelectorAll('.wk-card')].filter(c => !c.hidden).length; g.hidden = k === 0; const el = g.querySelector('[data-wk-gcount]'); if(el) el.textContent = k; });
    if(countEl) countEl.textContent = n === 1 ? '1 case study' : n + ' case studies';
    if(topReset) topReset.hidden = !st.a && !st.t && !st.s;
    if(empty) empty.hidden = n > 0;
    if(push){ const h = [st.a, st.t, st.s && 'for-' + st.s].filter(Boolean).join('/'); history.replaceState(null, '', h ? '#' + h : location.pathname); }
  }
  function apply(h){
    st = {a: '', t: '', s: ''};
    decodeURIComponent(h || '').replace(/^#/, '').split('/').forEach(p => { p = ALIAS[p] !== undefined ? ALIAS[p] : p;
      if(p.startsWith('for-')){ const v = p.slice(4); if(v === 'weddings') st.a = 'weddings'; else if(ind && [...ind.options].some(o => o.value === v)) st.s = v; }
      else if(AUD.includes(p)) st.a = p; else if(TYPES.includes(p) && say.querySelector('[data-wk-type]')) st.t = p; });
    if(ind) ind.value = st.s;
    render(false);
  }
  // The tab row (2026-12-11) comes from the dashboard (Case studies → Work page menu, work_categories.tabs): client groups
  // and types of work in one row, one choice at a time. Without a saved menu the built row stays.
  const LBL = {business: 'Businesses', events: 'Events', weddings: 'Weddings', photoshoots: 'Photoshoots', web: 'Websites', 'photo-video': 'Photo & video', 'branding-design': 'Branding & design', social: 'Social media', 'event-branding': 'Event branding & print'};
  function drawTabs(w){
    const row = say.querySelector('.wk-aud'); if(!row || !w || !Array.isArray(w.tabs) || !w.tabs.length) return;
    const html = '<button type="button" class="wk-aud-b" data-wk-aud="" aria-pressed="false">All work <span></span></button>' + w.tabs.filter(t => t && LBL[t.id] && !t.hidden).map(t => `<button type="button" class="wk-aud-b" ${AUD.includes(t.id) ? 'data-wk-aud' : 'data-wk-type'}="${t.id}" aria-pressed="false">${String(t.label || LBL[t.id]).replace(/[<>&"]/g, '')} <span></span></button>`).join('');
    if(row.innerHTML !== html){ row.innerHTML = html; if(cards.length) render(false); }
  }
  const oneRow = () => !!say.querySelector('.wk-aud [data-wk-type]');
  say.addEventListener('click', e => { const b = e.target.closest('[data-wk-aud],[data-wk-type]'); if(!b || !say.contains(b)) return;
    if(b.dataset.wkAud != null){ st.a = b.dataset.wkAud; if(oneRow()) st.t = ''; } else { st.t = b.dataset.wkType; if(oneRow()) st.a = ''; }
    render(true); });
  drawTabs((window.crtContent || {}).work_categories);
  document.addEventListener('crt:content', e => drawTabs((e.detail || {}).work_categories));
  if(ind) ind.addEventListener('change', () => { st.s = ind.value; render(true); });
  document.querySelectorAll('[data-wk-reset]').forEach(b => b.addEventListener('click', () => { st = {a: '', t: '', s: ''}; if(ind) ind.value = ''; render(true); }));
  window.addEventListener('hashchange', () => apply(location.hash));
  tag(); apply(location.hash);
  // works added, moved, hidden or deleted in /admin: tag again and recount
  document.addEventListener('crt:work-list', () => { tag(); render(false); });
})();

// Work page: show works added in /admin → Case studies, drop works hidden or deleted there, and file every work under
// all its service categories and industries (a work can carry several). New categories made in admin become filters.
(function(){
  const all = document.querySelector('.wk-all'); if(!all) return;
  const CFG = window.CRT_CONFIG || {}; if(!CFG.SUPABASE_URL || !CFG.SUPABASE_ANON_KEY) return;
  const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const safe = x => { try{ const z = new URL(x, location.href); return (z.protocol === 'https:' || z.origin === location.origin) ? z.href : ''; }catch(e){ return ''; } };
  const okId = v => /^[a-z0-9-]{1,40}$/.test(v);
  const copyP = fetch(new URL('../data/case-copy.json', location.href).href, {cache: 'no-cache'}).then(r => r.ok ? r.json() : null).catch(() => null);
  fetch(CFG.SUPABASE_URL.replace(/\/$/, '') + '/rest/v1/site_content?select=key,value&key=in.(case_studies,work_categories)', {headers: {...crtSbH(CFG.SUPABASE_ANON_KEY)}})
    .then(r => r.ok ? r.json() : []).then(async rows => {
      const by = k => ((rows || []).find(x => x.key === k) || {}).value;
      const live = crtFixCases(by('case_studies')), cats = by('work_categories');
      if(!live && !cats) return;
      // a newer copy round can move a work to another section (e.g. Photoshoots) before the dashboard is opened
      const cp = await copyP;
      if(live && cp && cp.cases) Object.keys(cp.cases).forEach(sl => { const e = live[sl], x = cp.cases[sl];
        if(!e || !x.category || (+e.copy_rev || 0) >= (+x.rev || +cp.rev || 0) || e.category === x.category) return;
        const old = e.category; e.category = x.category;
        e.sections = (Array.isArray(e.sections) ? e.sections : []).map(k => k === old ? x.category : k); });
      let changed = false;
      if(live){
        const slugOf = a => a.dataset.slug || crtKeySlug((((a.getAttribute('href') || '').match(/(work-[\w-]+)\/(?:index\.html)?(?:$|[?#])|[?&]s=([\w-]+)/) || []).slice(1).find(Boolean) || ''));
        const have = new Set();
        all.querySelectorAll('.wk-card').forEach(a => {
          const sl = slugOf(a), e = live[sl]; have.add(sl);
          if(CRT_OFF_GRID.has(sl)){ a.remove(); changed = true; return; }
          if(!e) return;
          if(e.deleted || e.published === false){ a.remove(); changed = true; return; }
          if(Array.isArray(e.services) && e.services.length){ a.dataset.d = e.services.filter(okId).join(' '); changed = true; }
          if(Array.isArray(e.industries)){ a.dataset.s = e.industries.filter(okId).join(' '); changed = true; }
        });
        Object.keys(live).sort((x, y) => (live[x].order ?? 999) - (live[y].order ?? 999)).forEach(sl => {
          const e = live[sl]; if(!e || e.v !== 2 || e.deleted || e.published === false || have.has(sl) || !e.title || CRT_OFF_GRID.has(sl)) return;
          if(!safe((e.card && e.card.url) || (e.cover && e.cover.url) || ((e.photos || [])[0] || {}).url || '')) return;
          const grid = document.querySelector('#wk-' + (e.category || 'business') + ' .wk-grid') || document.querySelector('.wk-all .wk-grid'); if(!grid) return;
          const im = safe((e.card && e.card.url) || (e.cover && e.cover.url) || ((e.photos || [])[0] || {}).url || '');
          const d = (Array.isArray(e.services) && e.services.length ? e.services : ['photography']).filter(okId).join(' '), s = (Array.isArray(e.industries) ? e.industries : []).filter(okId).join(' ');
          grid.insertAdjacentHTML('beforeend', `<a class="wk-card" href="../case/?s=${encodeURIComponent(sl)}" data-slug="${esc(sl)}" data-d="${esc(d)}" data-s="${esc(s)}">${im ? `<div class="wk-img"><img src="${esc(im)}" alt="${esc((e.kicker || 'Work') + ' for ' + e.title)}" loading="lazy" decoding="async"></div>` : ''}<div class="wk-body"><h3>${esc(e.title)}</h3>${e.kicker ? `<span class="wk-kicker">${esc(e.kicker)}</span>` : ''}</div></a>`);
          changed = true;
        });
        // Work page sections (admin → Where it appears): one card in each chosen section, the main one first
        const grids = {}; document.querySelectorAll('[data-wk-group]').forEach(g => { grids[g.dataset.wkGroup] = g.querySelector('.wk-grid'); });
        Object.keys(live).forEach(sl => {
          const e = live[sl]; if(!e || e.v !== 2 || e.deleted || e.published === false) return;
          const want = [e.category].concat(Array.isArray(e.sections) ? e.sections : []).filter((x, i, l) => grids[x] && l.indexOf(x) === i);
          const mine = [...all.querySelectorAll('.wk-card')].filter(x => slugOf(x) === sl); if(!mine.length || !want.length) return;
          const tpl = mine[0], seen = new Set();
          mine.forEach(x => { const g = x.closest('[data-wk-group]'), k = g && g.dataset.wkGroup; if(want.includes(k) && !seen.has(k)) seen.add(k); else { x.remove(); changed = true; } });
          want.forEach(k => { if(!seen.has(k)){ grids[k].appendChild(tpl.cloneNode(true)); changed = true; } });
        });
        document.querySelectorAll('[data-wk-group]').forEach(g => { const el = g.querySelector('[data-wk-gcount]'); if(el) el.textContent = g.querySelectorAll('.wk-card').length; });
      }
      // the filter lists follow admin: names, new categories, hidden ones out; a category shows only once a work uses it
      const cards = [...all.querySelectorAll('.wk-card')];
      const used = (dim, id) => cards.some(c => (c.dataset[dim] || '').split(' ').includes(id));
      const syncList = (list, dim) => {
        if(!cats || !Array.isArray(cats[list])) return;
        const selEl = document.querySelector(`.wk-say select[data-dim="${dim}"]`); if(!selEl) return;
        const seg = dim === 'd' && document.querySelector('.wk-seg');
        cats[list].forEach(c => {
          if(!c || !okId(c.id || '') || !c.name) return;
          let o = [...selEl.options].find(x => x.value === c.id), btn = seg && seg.querySelector(`[data-wk-chip="${c.id}"]`);
          const show = !c.hidden && used(dim, c.id);
          if(!show){ if(o && o.value !== selEl.value) o.remove(); if(btn && !btn.classList.contains('is-on')) btn.remove(); return; }
          if(!o){ o = new Option(c.name, c.id); selEl.add(o); }
          o.dataset.name = c.name; o.dataset.say = c.say || c.name.toLowerCase();
          if(seg){
            if(!btn){ seg.insertAdjacentHTML('beforeend', `<button type="button" class="wk-chip" data-wk-chip="${esc(c.id)}" aria-pressed="false">${esc(c.name)} <span></span></button>`); btn = seg.lastElementChild; btn.addEventListener('click', () => { selEl.value = c.id; selEl.dispatchEvent(new Event('change')); }); }
            else btn.firstChild.textContent = c.name + ' ';
          }
        });
        changed = true;
      };
      syncList('services', 'd'); syncList('industries', 's');
      if(changed){ document.dispatchEvent(new CustomEvent('crt:work-list')); const h = location.hash; if(h) window.dispatchEvent(new HashChangeEvent('hashchange')); }
    }).catch(() => {});
})();

// Logo presentation: anatomy (take apart / put together), construction toggle, copy colour codes
(function(){
  const anat = document.querySelector('[data-lg-anatomy] .lg-anat-wrap');
  if(anat){
    const btn = anat.querySelector('[data-lg-assemble]');
    const set = whole => { anat.classList.toggle('is-whole', whole); if(btn){ btn.textContent = whole ? 'Take it apart' : 'Put it together'; btn.setAttribute('aria-pressed', whole); } };
    set(true);
    if('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches){
      const io = new IntersectionObserver(es => es.forEach(e => { if(e.isIntersecting){ setTimeout(() => set(false), 350); io.disconnect(); } }), {threshold:.55});
      io.observe(anat);
    } else set(false);
    if(btn) btn.addEventListener('click', () => set(!anat.classList.contains('is-whole')));
  }
  const tg = document.querySelector('[data-lg-construct]'), wrap = document.querySelector('[data-lg-wrap]');
  if(tg && wrap) tg.addEventListener('click', () => { const on = !wrap.classList.contains('is-on'); wrap.classList.toggle('is-on', on); tg.setAttribute('aria-pressed', on); tg.textContent = on ? 'Hide construction' : 'Show construction'; });
  document.querySelectorAll('.lg-sw[data-copy]').forEach(b => b.addEventListener('click', () => {
    const t = b.dataset.copy; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).catch(()=>{}).finally(() => { b.classList.add('is-copied'); setTimeout(() => b.classList.remove('is-copied'), 1600); });
  }));
})();

// Build your project: drag services into a 3-stage pipeline, see an estimate, book the combination.
// Pointer events, so the same drag works with a mouse, a finger or a pen. Tap or Enter adds a service.
;(window.crtPrices ? window.crtPrices.after : (f => f()))(function(){
  const root = document.querySelector('[data-builder]'); if(!root) return;
  const DATA = window.crtPrices ? window.crtPrices.patchData(JSON.parse(document.getElementById('bx-data').textContent)) : JSON.parse(document.getElementById('bx-data').textContent);
  const KEY = 'crt-builder';
  const lists = {1: root.querySelector('[data-lane-list="1"]'), 2: root.querySelector('[data-lane-list="2"]'), 3: root.querySelector('[data-lane-list="3"]')};
  const rwf = n => Number(n).toLocaleString('en-US');
  const escH = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  let pipe = {1:[], 2:[], 3:[]};

  // restore: link (#b=1:id.id|2:id) first, then this browser's last build
  function fromHash(){
    const m = location.hash.match(/^#b=(.+)$/); if(!m) return null;
    const p = {1:[], 2:[], 3:[]};
    decodeURIComponent(m[1]).split('|').forEach(part => { const [l, ids] = part.split(':'); if(p[l] && ids) p[l] = ids.split('.').filter(id => DATA[id]); });
    return p;
  }
  try{ pipe = fromHash() || JSON.parse(localStorage.getItem(KEY) || 'null') || pipe; }catch(e){}
  [1, 2, 3].forEach(l => { pipe[l] = (pipe[l] || []).filter(id => DATA[id]); });

  const all = () => [1, 2, 3].flatMap(l => pipe[l]);
  function save(){
    try{ localStorage.setItem(KEY, JSON.stringify(pipe)); }catch(e){}
    const h = [1, 2, 3].filter(l => pipe[l].length).map(l => l + ':' + pipe[l].join('.')).join('|');
    history.replaceState(null, '', h ? '#b=' + h : location.pathname);
  }
  function render(){
    [1, 2, 3].forEach(l => {
      lists[l].innerHTML = pipe[l].map((id, i) => {
        const s = DATA[id];
        return `<li class="bx-item" data-item="${id}" data-lane="${l}" data-i="${i}"><span class="bx-grip" aria-hidden="true"></span><span class="bx-item-t"><b>${escH(s.n)}</b><small>${s.p ? 'from ' + rwf(s.p) + ' RWF' : 'Priced on request'}</small></span>` +
          `<button type="button" class="bx-x" data-remove="${l}:${i}" aria-label="Remove ${escH(s.n)}">×</button></li>`;
      }).join('');
      lists[l].closest('.bx-lane').classList.toggle('is-empty', !pipe[l].length);
    });
    const ids = all(), known = ids.filter(id => DATA[id].p), unknown = ids.length - known.length, total = known.reduce((s, id) => s + DATA[id].p, 0);
    root.querySelectorAll('.bx-card').forEach(c => c.classList.toggle('is-in', ids.includes(c.dataset.svc)));
    root.querySelector('[data-bx-count]').textContent = ids.length ? ids.length + ' service' + (ids.length > 1 ? 's' : '') + ' in your pipeline' : 'No services yet';
    const tot = !ids.length ? 'Add a service to see an estimate' : known.length ? 'From ' + rwf(total) + ' RWF' + (unknown ? ' + ' + unknown + ' priced on request' : '') : 'Priced on request';
    root.querySelector('[data-bx-total]').textContent = tot;
    const book = root.querySelector('[data-bx-book]'); book.setAttribute('aria-disabled', String(!ids.length));
    root.querySelector('[data-bx-share]').hidden = !ids.length;
    root.querySelector('[data-bx-list]').innerHTML = [1, 2, 3].filter(l => pipe[l].length).map(l => `<li><span>${['', 'Before', 'On the day', 'After'][l]}</span>${pipe[l].map(id => escH(DATA[id].n)).join(', ')}</li>`).join('');
    root.querySelector('[data-bx-total2]').textContent = ids.length ? tot : '';
    // keep the booking form in sync
    const form = root.querySelector('[data-builder-form]');
    if(form){
      const lines = [1, 2, 3].filter(l => pipe[l].length).map(l => ['', 'Before', 'On the day', 'After'][l] + ': ' + pipe[l].map(id => DATA[id].n).join(', '));
      form.querySelector('[name="service"]').value = ids.map(id => DATA[id].n).join(', ').slice(0, 120) || 'Custom project';
      form.querySelector('[name="offer"]').value = ids.length ? 'Custom pipeline · ' + tot : '';
      const det = form.querySelector('[name="details"]');
      det.value = (ids.length ? 'My pipeline:\n' + lines.join('\n') + '\nEstimate: ' + tot + '\n\n' : '') + (det.dataset.own || '');
    }
    save();
  }
  function add(id, lane, index){
    if(!DATA[id]) return;
    [1, 2, 3].forEach(l => { pipe[l] = pipe[l].filter(x => x !== id); });
    lane = lane || DATA[id].s;
    const list = pipe[lane]; list.splice(index == null ? list.length : Math.min(index, list.length), 0, id);
    render();
    const el = root.querySelector(`.bx-item[data-item="${id}"]`); if(el){ el.classList.add('is-new'); setTimeout(() => el.classList.remove('is-new'), 600); }
  }

  // ---- drag (pointer events) ----
  let drag = null;
  function laneAt(x, y){
    const el = document.elementFromPoint(x, y); const lane = el && el.closest('.bx-lane');
    if(!lane) return null;
    const l = Number(lane.dataset.lane), items = [...lists[l].querySelectorAll('.bx-item:not(.is-ghosted)')];
    let index = items.length;
    for(let i = 0; i < items.length; i++){ const r = items[i].getBoundingClientRect(); if(y < r.top + r.height / 2){ index = i; break; } }
    return {l, index, lane};
  }
  root.addEventListener('pointerdown', e => {
    if(e.button !== 0 || e.target.closest('button')) return;
    const src = e.target.closest('.bx-card, .bx-item'); if(!src) return;
    drag = {src, id: src.dataset.svc || src.dataset.item, from: src.dataset.lane ? Number(src.dataset.lane) : null, x0: e.clientX, y0: e.clientY, moved: false};
    src.setPointerCapture(e.pointerId);
  });
  root.addEventListener('pointermove', e => {
    if(!drag) return;
    if(!drag.moved){
      if(Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 6) return;
      drag.moved = true;
      const r = drag.src.getBoundingClientRect();
      drag.ghost = drag.src.cloneNode(true); drag.ghost.className = 'bx-ghost'; drag.ghost.style.width = r.width + 'px';
      drag.dx = e.clientX - r.left; drag.dy = e.clientY - r.top;
      document.body.appendChild(drag.ghost); document.body.classList.add('bx-dragging');
      if(drag.from) drag.src.classList.add('is-ghosted');
      drag.marker = document.createElement('li'); drag.marker.className = 'bx-marker';
    }
    e.preventDefault();
    drag.ghost.style.transform = `translate(${e.clientX - drag.dx}px, ${e.clientY - drag.dy}px) rotate(-1.5deg)`;
    const t = laneAt(e.clientX, e.clientY);
    root.querySelectorAll('.bx-lane.is-over').forEach(x => x !== (t && t.lane) && x.classList.remove('is-over'));
    if(t){ t.lane.classList.add('is-over'); const items = [...lists[t.l].querySelectorAll('.bx-item:not(.is-ghosted)')]; if(items[t.index]) items[t.index].before(drag.marker); else lists[t.l].appendChild(drag.marker); }
    else drag.marker.remove();
  });
  function end(e, cancel){
    if(!drag) return;
    const d = drag; drag = null;
    document.body.classList.remove('bx-dragging');
    root.querySelectorAll('.bx-lane.is-over').forEach(x => x.classList.remove('is-over'));
    if(!d.moved){ if(!cancel && d.src.classList.contains('bx-card')) add(d.id); return; }
    d.ghost.remove(); d.marker.remove(); d.src.classList.remove('is-ghosted');
    if(cancel) return;
    const t = laneAt(e.clientX, e.clientY);
    if(t){
      let index = t.index;
      if(d.from === t.l){ const old = pipe[t.l].indexOf(d.id); if(old > -1 && old < index) index--; }
      add(d.id, t.l, index);
    } else if(d.from){ pipe[d.from] = pipe[d.from].filter(x => x !== d.id); render(); } // dragged out of the pipeline: remove
  }
  root.addEventListener('pointerup', e => end(e, false));
  root.addEventListener('pointercancel', e => end(e, true));
  root.addEventListener('keydown', e => { const c = e.target.closest('.bx-card'); if(c && (e.key === 'Enter' || e.key === ' ')){ e.preventDefault(); add(c.dataset.svc); } });

  // Help me choose, tailored: /build/?for=weddings|events|business starts from the matching template
  const FOR = {weddings:'Wedding', events:'Conference', business:'New brand'}[new URLSearchParams(location.search).get('for')];
  if(FOR) setTimeout(() => { const b = [...root.querySelectorAll('[data-tpl]')].find(x => x.textContent.trim() === FOR); if(b) b.click(); }, 0);
  root.addEventListener('click', e => {
    const rm = e.target.closest('[data-remove]');
    if(rm){ const [l, i] = rm.dataset.remove.split(':').map(Number); pipe[l].splice(i, 1); render(); return; }
    const tpl = e.target.closest('[data-tpl]');
    if(tpl){ pipe = {1:[], 2:[], 3:[]}; tpl.dataset.tpl.split(',').forEach(id => { if(DATA[id]) pipe[DATA[id].s].push(id); }); render(); return; }
    if(e.target.closest('[data-bx-clear]')){ pipe = {1:[], 2:[], 3:[]}; render(); return; }
    if(e.target.closest('[data-bx-share]')){
      const url = location.href;
      (navigator.share ? navigator.share({title: 'My CRT project', url}) : navigator.clipboard.writeText(url)).then(() => { const b = e.target.closest('[data-bx-share]'); const t = b.textContent; b.textContent = navigator.share ? 'Shared' : 'Link copied'; setTimeout(() => b.textContent = t, 1600); }).catch(() => {});
      return;
    }
    const book = e.target.closest('[data-bx-book]');
    if(book){
      e.preventDefault();
      if(!all().length){ root.querySelector('.bx-lib').scrollIntoView({behavior:'smooth', block:'start'}); return; }
      const b = root.querySelector('.bx-book'); b.hidden = false; b.scrollIntoView({behavior:'smooth', block:'start'});
      setTimeout(() => { const n = b.querySelector('[name="name"]'); if(n) n.focus({preventScroll:true}); }, 500);
      return;
    }
    if(e.target.closest('[data-bx-edit]')){ root.querySelector('.bx-board').scrollIntoView({behavior:'smooth', block:'start'}); }
  });
  const det = root.querySelector('[data-builder-form] [name="details"]');
  if(det) det.addEventListener('input', () => { const i = det.value.indexOf('\n\n'); det.dataset.own = det.value.startsWith('My pipeline:') && i > -1 ? det.value.slice(i + 2) : det.value; });
  render();
});

// Home page: each collection shows one row; "See more" opens the rest in place. Rows are measured live,
// so one row is 4 tiles on a laptop and 1 card on a phone.
(function(){
  if(!document.querySelector('.hero-home')) return;
  const SEL = '.svc-grid, .deals-grid, .card-grid.four';   // reviews always show in full // the work bento shows in full; its header links to all work
  // Collections with a full page of their own: "See more" goes there instead of expanding in place.
  const PAGE = {'bento': ['work/', 'See all our work']};
  const state = new WeakMap();
  function apply(grid){
    const items = [...grid.children].filter(el => el.nodeType === 1);
    const page = Object.keys(PAGE).find(c => grid.classList.contains(c));
    const ownCta = grid.nextElementSibling && grid.nextElementSibling.classList.contains('cta-row'); // e.g. "See all offers"
    let st = state.get(grid);
    if(!st){
      st = {open: false};
      const row = document.createElement('div'); row.className = 'more-row';
      if(page){
        row.innerHTML = `<a class="btn secondary more-btn" href="${PAGE[page][0]}">${PAGE[page][1]} <span aria-hidden="true">→</span></a>`;
      } else {
        row.innerHTML = '<button type="button" class="btn secondary more-btn" aria-expanded="false"></button>';
        row.querySelector('button').addEventListener('click', () => { st.open = !st.open; apply(grid); if(!st.open) grid.scrollIntoView({block:'nearest'}); });
      }
      if(!ownCta) grid.after(row);
      st.row = row; st.btn = row.querySelector('button');
      state.set(grid, st);
    }
    items.forEach(el => el.classList.remove('is-more-hidden'));
    grid.classList.toggle('is-one-row', !st.open);
    if(!items.length){ st.row.hidden = true; return; }
    if(page || ownCta){
      // one row only; the link (ours or the section's own) opens the full page
      const top0 = Math.min(...items.map(el => el.offsetTop));
      items.filter(el => el.offsetTop > top0 + 4).forEach(el => el.classList.add('is-more-hidden'));
      st.row.hidden = false;
      return;
    }
    const top = Math.min(...items.map(el => el.offsetTop));
    const extra = items.filter(el => el.offsetTop > top + 4);
    const shown = items.length - extra.length;
    if(!st.open) extra.forEach(el => el.classList.add('is-more-hidden'));
    // when open, count what the collapsed row would hide
    let hidden = extra.length;
    if(st.open){ grid.classList.add('is-one-row'); const t2 = Math.min(...items.map(el => el.offsetTop)); hidden = items.filter(el => el.offsetTop > t2 + 4).length; grid.classList.remove('is-one-row'); }
    st.row.hidden = hidden === 0;
    st.btn.setAttribute('aria-expanded', String(st.open));
    st.btn.textContent = st.open ? 'See less' : 'See more (' + hidden + ')';
  }
  const run = () => document.querySelectorAll(SEL).forEach(apply);
  run();
  let t; window.addEventListener('resize', () => { clearTimeout(t); t = setTimeout(run, 120); });
  if(document.readyState === 'complete') run(); else window.addEventListener('load', run);
})();

// Shop: category tabs, quick view with options, a request list that is sent through the normal enquiry form.
;window.crtCMS.after(() => (window.crtPrices ? window.crtPrices.after : (f => f()))(function(){
  const root = document.querySelector('[data-shop]'); if(!root) return;
  const D = window.__CRT_SHOP = window.crtPrices ? window.crtPrices.patchData(JSON.parse(document.getElementById('shop-data').textContent)) : JSON.parse(document.getElementById('shop-data').textContent);
  const KEY = 'crt-shop-bag';
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const price = p => p ? Number(p).toLocaleString('en-US') + ' RWF' : 'Priced for your order';
  let bag = []; try{ bag = JSON.parse(localStorage.getItem(KEY) || '[]').filter(x => D[x.id]); }catch(e){}
  const qv = root.querySelector('[data-shop-qv]'), drawer = root.querySelector('[data-shop-drawer]'), scrim = root.querySelector('[data-shop-scrim]');
  const units = (id, q) => q + ' ' + (q === 1 ? D[id].u[0] : D[id].u[1]);
  const label = it => D[it.id].n + (Object.keys(it.o).length ? ' (' + Object.values(it.o).join(', ') + ')' : '') + ': ' + units(it.id, it.q);

  function filter(cat){
    root.querySelectorAll('.sp-tab').forEach(b => { const on = b.dataset.shopCat === cat; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); });
    root.querySelectorAll('.sp-tile').forEach(t => { t.hidden = !!cat && t.dataset.cat !== cat; });
    history.replaceState(null, '', cat ? '#' + cat : location.pathname);
  }
  function openQV(id){
    const p = D[id]; if(!p) return;
    const opts = Object.entries(p.o).map(([k, vals]) => `<fieldset class="sp-opt"><legend>${esc(k)}</legend><div>` +
      vals.map((v, i) => `<label><input type="radio" name="o-${esc(k)}" value="${esc(v)}"${i ? '' : ' checked'}><span>${esc(v)}</span></label>`).join('') + '</div></fieldset>').join('');
    qv.innerHTML = `<form method="dialog" class="sp-qv-in" data-qv-form data-id="${id}">
      <div class="sp-qv-stage">${p.m}</div>
      <div class="sp-qv-info"><button type="button" class="sp-x" data-qv-close aria-label="Close">×</button>
        <h2>${esc(p.n)}</h2><p class="sp-qv-price">${price(p.p)}</p><p class="sp-qv-line">${esc(p.l)}</p>${opts}
        <div class="sp-qty"><span>Number of ${esc(p.u[1])}</span><div class="sp-qty-ctl"><button type="button" data-qty="-1" aria-label="One fewer ${esc(p.u[0])}">−</button><output data-qty-val aria-live="polite">1</output><button type="button" data-qty="1" aria-label="One more ${esc(p.u[0])}">+</button><span class="sp-qty-unit" data-qty-unit>${esc(p.u[0])}</span></div></div>
        <button class="btn sp-add" type="submit">Add to request list</button>
        ${p.c === 'weddings' && /album/.test(p.n.toLowerCase()) ? '<p class="sp-qv-note">Booked your wedding with us? Ask us about adding an album when you send your request.</p>' : ''}
        <p class="sp-qv-small">Made to order. We confirm the price and delivery with you first.</p></div></form>`;
    qv.showModal(); qv.scrollTop = 0;
  }
  function save(){ try{ localStorage.setItem(KEY, JSON.stringify(bag));
    localStorage.setItem('crt-print-request', JSON.stringify(bag.map(it => ({name: D[it.id].n, opts: Object.entries(it.o).map(([k, v]) => k + ': ' + v), qty: units(it.id, it.q), q: it.q, price: D[it.id].p || null}))));   // read by /book/?s=print
  }catch(e){} }
  function renderBag(){
    const n = bag.reduce((s, x) => s + x.q, 0);
    root.querySelectorAll('[data-bag-count]').forEach(el => { el.textContent = bag.length; el.hidden = !bag.length; el.setAttribute('aria-label', bag.length + (bag.length === 1 ? ' product' : ' products') + ' in your request list'); });
    root.querySelector('[data-bag-list]').innerHTML = bag.map((it, i) => `<li><div class="sp-bag-thumb">${D[it.id].m}</div><div class="sp-bag-txt"><b>${esc(D[it.id].n)}</b>` +
      `<small>${esc(Object.values(it.o).join(' · '))}</small><small><strong>Quantity: ${esc(units(it.id, it.q))}</strong> · ${price(D[it.id].p)}</small></div>` +
      `<button type="button" class="sp-x sm" data-bag-remove="${i}" aria-label="Remove ${esc(D[it.id].n)}">×</button></li>`).join('');
    root.querySelector('[data-bag-empty]').hidden = !!bag.length;
    root.querySelector('[data-bag-form]').hidden = !bag.length;
    const form = root.querySelector('[data-shop-form]');
    if(form){
      const lines = bag.map(it => '- ' + label(it));
      form.querySelector('[name="service"]').value = ('Shop: ' + bag.map(it => D[it.id].n).join(', ')).slice(0, 120);
      form.querySelector('[name="offer"]').value = bag.length ? bag.length + ' product' + (bag.length > 1 ? 's' : '') + ' from CRT Print' : '';
      const det = form.querySelector('[name="details"]');
      det.value = (bag.length ? 'Request list:\n' + lines.join('\n') + '\n\n' : '') + (det.dataset.own || '');
    }
    save();
    const sticky = root.querySelector('[data-shop-sticky]');
    if(sticky){ sticky.hidden = !bag.length; sticky.querySelector('[data-sticky-n]').textContent = bag.length + (bag.length === 1 ? ' item' : ' items'); }
    document.body.classList.toggle('sp-has-bar', !!bag.length);
    window.dispatchEvent(new CustomEvent('crt:bag', {detail: bag.length}));
  }
  const openBag = () => { drawer.hidden = false; scrim.hidden = false; requestAnimationFrame(() => drawer.classList.add('is-open')); };
  const closeBag = () => { drawer.classList.remove('is-open'); scrim.hidden = true; setTimeout(() => drawer.hidden = true, 250); };

  root.addEventListener('click', e => {
    const t = e.target;
    const tab = t.closest('[data-shop-cat]'); if(tab){ filter(tab.dataset.shopCat); return; }
    const jump = t.closest('[data-shop-jump]'); if(jump){ e.preventDefault(); filter(jump.dataset.shopJump); root.querySelector('.sp-tabs').scrollIntoView({behavior:'smooth'}); return; }
    const op = t.closest('[data-product]'); if(op){ openQV(op.dataset.product); return; }
    if(t.closest('[data-qv-close]')){ qv.close(); return; }
    const q = t.closest('[data-qty]'); if(q){ const o = qv.querySelector('[data-qty-val]'); o.textContent = Math.max(1, Math.min(50, Number(o.textContent) + Number(q.dataset.qty))); const id = qv.querySelector('[data-qv-form]').dataset.id; qv.querySelector('[data-qty-unit]').textContent = Number(o.textContent) === 1 ? D[id].u[0] : D[id].u[1]; return; }
    if(t.closest('[data-shop-bag]')){ openBag(); return; }
    if(t.closest('[data-shop-close]') || t.closest('[data-shop-scrim]')){ closeBag(); return; }
    const rm = t.closest('[data-bag-remove]'); if(rm){ bag.splice(Number(rm.dataset.bagRemove), 1); renderBag(); return; }
  });
  qv.addEventListener('click', e => { if(e.target === qv) qv.close(); });
  root.addEventListener('submit', e => {
    const f = e.target.closest('[data-qv-form]'); if(!f) return;
    e.preventDefault();
    const o = {}; f.querySelectorAll('.sp-opt').forEach(fs => { const c = fs.querySelector('input:checked'); if(c) o[fs.querySelector('legend').textContent] = c.value; });
    const it = {id: f.dataset.id, o, q: Number(f.querySelector('[data-qty-val]').textContent) || 1};
    const same = bag.find(x => x.id === it.id && JSON.stringify(x.o) === JSON.stringify(it.o));
    if(same) same.q += it.q; else bag.push(it);
    qv.close(); renderBag(); openBag();
  });
  const det = root.querySelector('[data-shop-form] [name="details"]');
  if(det) det.addEventListener('input', () => { const i = det.value.indexOf('\n\n'); det.dataset.own = det.value.startsWith('Request list:') && i > -1 ? det.value.slice(i + 2) : det.value; });
  document.addEventListener('keydown', e => { if(e.key === 'Escape' && !drawer.hidden) closeBag(); });
  const h = location.hash.slice(1); if(h && root.querySelector(`[data-shop-cat="${h}"]`)) filter(h);
  else if(/^[a-z-]+$/.test(h) && root.querySelector(`[data-product="${h}"]`)) openQV(h); // e.g. /print/#rollup-banner from the menu
  renderBag();
}));

// Legal pages: highlight the section being read in the "On this page" list.
(function(){
  const links = [...document.querySelectorAll('.legal-toc a[href^="#"]')];
  if(!links.length || !('IntersectionObserver' in window)) return;
  const byId = new Map(links.map(a => [a.getAttribute('href').slice(1), a]));
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if(e.isIntersecting){ links.forEach(a => a.classList.remove('is-current')); const a = byId.get(e.target.id); if(a) a.classList.add('is-current'); } });
  }, {rootMargin: '-30% 0px -60% 0px'});
  byId.forEach((a, id) => { const el = document.getElementById(id); if(el) io.observe(el); });
})();

/* Privacy policy pop-up: footer link opens the policy in a dialog (falls back to the page) */
(function(){
  if(typeof HTMLDialogElement === 'undefined' || /\/privacy(\/|$)/.test(location.pathname)) return;
  let dlg = null, cache = null;
  const build = () => {
    dlg = document.createElement('dialog');
    dlg.className = 'pv-modal';
    dlg.setAttribute('aria-labelledby', 'pv-title');
    dlg.innerHTML = '<div class="pv-head"><div class="pv-head-txt"><span class="pv-kicker">CRT Media Agency</span><h2 id="pv-title"></h2><p class="pv-date"></p></div>' +
      '<div class="pv-actions"><a class="pv-full" href="">Full page ↗</a><button type="button" class="pv-x" aria-label="Close privacy policy">×</button></div></div>' +
      '<div class="pv-body legal-content" tabindex="-1"></div>';
    document.body.appendChild(dlg);
    dlg.querySelector('.pv-x').addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', e => { if(e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', () => document.documentElement.classList.remove('pv-lock'));
    dlg.querySelector('.pv-body').addEventListener('click', e => {
      const a = e.target.closest('a[href^="#pv-"]'); if(!a) return;
      e.preventDefault(); const t = dlg.querySelector(a.getAttribute('href')); if(t) t.scrollIntoView({behavior:'smooth', block:'start'});
    });
  };
  const load = async url => {
    if(cache && cache.url === url) return cache;
    const r = await fetch(url, {credentials:'same-origin'}); if(!r.ok) throw new Error('fetch');
    const doc = new DOMParser().parseFromString(await r.text(), 'text/html');
    const c = doc.querySelector('.legal-content'); if(!c) throw new Error('content');
    const base = new URL(url, location.href);
    c.querySelectorAll('[id]').forEach(x => { x.id = 'pv-' + x.id; });
    c.querySelectorAll('a[href]').forEach(x => {
      const h = x.getAttribute('href');
      if(h.startsWith('#')) x.setAttribute('href', '#pv-' + h.slice(1)); else x.href = new URL(h, base).href;
    });
    c.querySelectorAll('script').forEach(s => s.remove());
    const txt = sel => { const n = doc.querySelector(sel); return n ? n.textContent.trim() : ''; };
    return cache = {url, title: txt('.legal-hero h1') || 'Privacy policy', date: txt('.legal-date'), html: c.innerHTML};
  };
  document.addEventListener('click', async e => {
    const a = e.target.closest('.footer-legal a[href*="privacy"], .site-footer a[href*="privacy"]');
    if(!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    let d; try { d = await load(a.href); } catch(err){ location.href = a.href; return; }
    if(!dlg) build();
    dlg.querySelector('#pv-title').textContent = d.title;
    dlg.querySelector('.pv-date').textContent = d.date;
    dlg.querySelector('.pv-full').href = a.href;
    const body = dlg.querySelector('.pv-body'); body.innerHTML = d.html; body.scrollTop = 0;
    document.documentElement.classList.add('pv-lock');
    dlg.showModal(); body.focus({preventScroll:true});
  });
})();

/* Selected work row: arrow buttons scroll one card at a time; disabled at either end */
document.querySelectorAll('[data-sw]').forEach(row => {
  const sec = row.closest('section'), prev = sec.querySelector('[data-sw-prev]'), next = sec.querySelector('[data-sw-next]');
  const step = () => { const c = row.querySelector('li'); return c ? c.getBoundingClientRect().width + parseFloat(getComputedStyle(row).columnGap || 16) : row.clientWidth; };
  const sync = () => { const max = row.scrollWidth - row.clientWidth - 2; if(prev) prev.disabled = row.scrollLeft <= 2; if(next) next.disabled = row.scrollLeft >= max; };
  prev && prev.addEventListener('click', () => row.scrollBy({left: -step(), behavior: 'smooth'}));
  next && next.addEventListener('click', () => row.scrollBy({left: step(), behavior: 'smooth'}));
  row.addEventListener('scroll', () => requestAnimationFrame(sync), {passive: true});
  window.addEventListener('resize', sync); sync();
});

// ---------------------------------------------------------------
// Reels pop-up (Car Biz and any .reel-row): click a reel to watch it large,
// browse with ‹ › / ← → / swipe, close with ×, Esc or a click outside. Same viewer feel as the photos.
// ---------------------------------------------------------------
(function(){
  const reels = [...document.querySelectorAll('.reel-row .reel')]; if(!reels.length) return;
  const items = reels.map((r, i) => { const f = r.querySelector('iframe'); return f ? {src: f.getAttribute('src'), title: f.title || ('Reel ' + (i + 1))} : null; }).filter(Boolean);
  let box, frame, countEl, idx = 0, lastFocus = null;
  function build(){
    box = document.createElement('div');
    box.className = 'lightbox reel-lb'; box.hidden = true;
    box.setAttribute('role','dialog'); box.setAttribute('aria-modal','true'); box.setAttribute('aria-label','Reel viewer');
    box.innerHTML = '<button class="lb-close" type="button" aria-label="Close">×</button>'+
      '<button class="lb-nav lb-prev" type="button" aria-label="Previous reel">‹</button>'+
      '<figure class="lb-stage"><div class="reel-frame reel-lb-frame"></div></figure>'+
      '<button class="lb-nav lb-next" type="button" aria-label="Next reel">›</button>'+
      '<div class="lb-count" aria-live="polite"></div>';
    document.body.appendChild(box);
    frame = box.querySelector('.reel-lb-frame'); countEl = box.querySelector('.lb-count');
    box.querySelector('.lb-close').addEventListener('click', close);
    box.querySelector('.lb-prev').addEventListener('click', e=>{ e.stopPropagation(); go(-1); });
    box.querySelector('.lb-next').addEventListener('click', e=>{ e.stopPropagation(); go(1); });
    box.addEventListener('click', e=>{ if(e.target === box || e.target.classList.contains('lb-stage')) close(); });
    let x0 = null, y0 = null;
    box.addEventListener('touchstart', e=>{ x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, {passive:true});
    box.addEventListener('touchend', e=>{ if(x0 === null) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
      if(Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1); else if(dy > 90 && Math.abs(dy) > Math.abs(dx)) close(); });
    document.addEventListener('keydown', e=>{
      if(box.hidden) return;
      if(e.key === 'Escape') close(); else if(e.key === 'ArrowRight') go(1); else if(e.key === 'ArrowLeft') go(-1);
      else if(e.key === 'Tab'){ const f = [...box.querySelectorAll('button')]; const i = f.indexOf(document.activeElement); e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); }
    });
  }
  function show(){
    const it = items[idx];
    frame.innerHTML = `<iframe src="${it.src}" title="${it.title.replace(/"/g,'&quot;')}" scrolling="no" frameborder="0" allowtransparency="true" allow="autoplay; encrypted-media; picture-in-picture"></iframe>`;
    countEl.textContent = (idx + 1) + ' / ' + items.length;
    box.querySelectorAll('.lb-nav').forEach(b=>b.hidden = items.length < 2);
  }
  function go(d){ idx = (idx + d + items.length) % items.length; show(); }
  function open(i){
    if(!box) build();
    idx = i; lastFocus = document.activeElement;
    box.hidden = false; document.documentElement.classList.add('lb-open');
    requestAnimationFrame(()=>box.classList.add('is-open'));
    show(); box.querySelector('.lb-close').focus();
  }
  function close(){
    box.classList.remove('is-open'); document.documentElement.classList.remove('lb-open');
    setTimeout(()=>{ box.hidden = true; frame.innerHTML = ''; }, 200);   // stops playback
    if(lastFocus && lastFocus.focus) lastFocus.focus();
  }
  reels.forEach((r, i) => {
    const fr = r.querySelector('.reel-frame'); if(!fr) return;
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'reel-open'; b.setAttribute('aria-label', 'Play ' + (items[i] ? items[i].title : 'reel'));
    b.innerHTML = '<span class="reel-play" aria-hidden="true"></span>';
    b.addEventListener('click', () => open(i));
    fr.appendChild(b);
  });
  const hint = document.querySelector('.reel-head p'); if(hint && /Tap a reel/i.test(hint.textContent)) hint.textContent = 'Tap a reel to watch it full screen.';
})();


// Header Shop link: label for phones, and a count of items in the request list (shown only when > 0).
(function(){
  const links = [...document.querySelectorAll('.nav-shop')]; if(!links.length) return;
  links.forEach(a => {
    if(!a.querySelector('.nav-shop-sub')){ const sub = document.createElement('span'); sub.className = 'nav-shop-sub'; sub.textContent = 'Albums & prints'; a.appendChild(sub); }
    if(!a.querySelector('.nav-shop-count')){ const c = document.createElement('em'); c.className = 'nav-shop-count'; c.hidden = true; c.setAttribute('aria-hidden', 'true'); a.appendChild(c); }
  });
  const read = () => { try{ const b = JSON.parse(localStorage.getItem('crt-shop-bag') || '[]'); return Array.isArray(b) ? b.length : 0; }catch(e){ return 0; } };
  let last = null;
  const paint = n => links.forEach(a => {
    const c = a.querySelector('.nav-shop-count'); c.textContent = n; c.hidden = !n;
    a.setAttribute('aria-label', n ? `Shop, ${n} ${n === 1 ? 'item' : 'items'} in your request list` : 'Shop');
    if(last !== null && n > last){ a.classList.remove('is-bump'); void a.offsetWidth; a.classList.add('is-bump'); }
  });
  const update = n => { n = typeof n === 'number' ? n : read(); paint(n); last = n; };
  window.addEventListener('crt:bag', e => update(e.detail));
  window.addEventListener('storage', e => { if(e.key === 'crt-shop-bag') update(); });
  update();
})();



// v9.1 Section links bar (apple.com product pages): highlight the section on screen.
(function(){
  const bar = document.querySelector('[data-subnav]'); if(!bar || !('IntersectionObserver' in window)) return;
  const links = [...bar.querySelectorAll('.subnav-links a')];
  const secs = links.map(a => document.getElementById(a.hash.slice(1))).filter(Boolean);
  const seen = new Map();
  const io = new IntersectionObserver(es => {
    es.forEach(e => seen.set(e.target.id, e.isIntersecting ? e.intersectionRatio : 0));
    let best = null, top = 0;
    secs.forEach(s => { const r = seen.get(s.id) || 0; if(r > top){ top = r; best = s.id; } });
    links.forEach(a => {
      const on = a.hash.slice(1) === best; a.classList.toggle('is-on', on);
      if(on){ a.setAttribute('aria-current', 'true'); const box = a.parentElement;
        if(a.offsetLeft < box.scrollLeft || a.offsetLeft + a.offsetWidth > box.scrollLeft + box.clientWidth) box.scrollTo({left: a.offsetLeft - 12, behavior: 'smooth'}); }
      else a.removeAttribute('aria-current');
    });
  }, {rootMargin: '-140px 0px -45% 0px', threshold: [0, .1, .25, .5]});
  secs.forEach(s => io.observe(s));
  // The comparison table opens when someone jumps to it
  links.forEach(a => a.addEventListener('click', () => { const t = document.getElementById(a.hash.slice(1)); if(t && t.tagName === 'DETAILS') t.open = true; }));
})();

// v9.1 Contact form in two steps (stripe.com sales form): what you need + how to reach you, then the details.
(function(){
  document.querySelectorAll('form[data-booking-form]').forEach(form => {
    const needs = form.querySelector('.need-set'), grid = form.querySelector('.form-grid');
    const name = form.querySelector('[name="name"]'), contact = form.querySelector('[name="contact"]');
    if(!needs || !grid || !name || !contact) return;
    const sub = form.querySelector('.form-subtitle');
    const steps = document.createElement('p'); steps.className = 'form-steps'; steps.setAttribute('aria-hidden', 'true');
    steps.innerHTML = '<span class="is-on">You</span><span>Your project</span>';
    (sub || needs).insertAdjacentElement(sub ? 'afterend' : 'beforebegin', steps);
    const live = document.createElement('p'); live.className = 'sr-only'; live.setAttribute('aria-live', 'polite'); steps.after(live);
    // Step 1: chips + name + contact + Continue
    const grid1 = document.createElement('div'); grid1.className = 'form-grid'; grid1.dataset.step = '1';
    grid1.append(name.closest('.field'), contact.closest('.field'));
    needs.dataset.step = '1'; needs.after(grid1);
    const act1 = document.createElement('div'); act1.className = 'form-actions'; act1.dataset.step = '1';
    act1.innerHTML = '<button class="btn" type="button" data-track="form_step1_continue">Continue →</button>';
    grid1.after(act1);
    // Step 2: everything else
    const back = document.createElement('button'); back.type = 'button'; back.className = 'form-step-back'; back.dataset.step = '2'; back.textContent = '← Back';
    const rest = [grid, form.querySelector('.form-actions:not([data-step])'), form.querySelector('.form-disclaimer')].filter(Boolean);
    grid.before(back);
    [back, ...rest].forEach(el => { el.dataset.step = '2'; el.hidden = true; });
    const req2 = [...grid.querySelectorAll('[required]')]; req2.forEach(el => el.required = false);
    let step = 1;
    const go = n => {
      step = n;
      form.querySelectorAll('[data-step]').forEach(el => el.hidden = el.dataset.step !== String(n));
      req2.forEach(el => el.required = n === 2);
      steps.children[1].classList.toggle('is-on', n === 2); steps.children[0].classList.toggle('is-on', n === 1);
      live.textContent = n === 2 ? 'Step 2 of 2: your project' : 'Step 1 of 2: about you';
      const f = n === 2 ? grid.querySelector('input,select,textarea') : name;
      if(f) f.focus({preventScroll: true});
      const top = form.getBoundingClientRect().top; if(top < 90) window.scrollBy({top: top - 110, behavior: 'smooth'});
    };
    const next = () => { if(!name.reportValidity() || !contact.reportValidity()) return; go(2); };
    act1.querySelector('button').addEventListener('click', next);
    back.addEventListener('click', () => go(1));
    // After a successful send the form resets: start again at step 1, so name and contact are visible.
    form.addEventListener('reset', () => setTimeout(() => go(1), 0));
    // Enter on step 1 means "Continue", never a half-filled send
    form.addEventListener('submit', e => { if(step === 1){ e.preventDefault(); e.stopImmediatePropagation(); next(); } }, true);
    // Arriving from a package or service link with the chips already ticked: start at step 1 all the same (name + contact first).
  });
})();

// v9.2 "Skip to content" for keyboard and screen-reader users (apple.com, gov.uk)
(function(){
  const main = document.querySelector('main'); if(!main || document.querySelector('.skip-link')) return;
  if(!main.id) main.id = 'main';
  if(!main.hasAttribute('tabindex')) main.setAttribute('tabindex', '-1');
  const a = document.createElement('a'); a.className = 'skip-link'; a.href = '#' + main.id; a.textContent = 'Skip to content';
  document.body.insertBefore(a, document.body.firstChild);
})();


// v9.3 Review form (/review/): sends the client's review to CRT (Leads + the hello@ mailbox). Nothing is published automatically.
(function(){
  const form = document.querySelector('[data-review-form]'); if(!form) return;
  const status = form.querySelector('.form-status'), btn = form.querySelector('button[type="submit"]'), label = btn.textContent;
  const show = (k, h)=>{ status.className = 'form-status is-' + k; status.innerHTML = h; status.hidden = false; };
  form.addEventListener('submit', e=>{
    e.preventDefault();
    const d = new FormData(form); if(d.get('bot-field')) return;
    btn.disabled = true; btn.textContent = 'Sending…'; status.hidden = true;
    // Saved in the dashboard (Content → Reviews, "Sent by clients"); the database also files it into the hello@ mailbox.
    const CFG = window.CRT_CONFIG || {}, cut = (v, n) => (v || '').toString().slice(0, n);
    const saved = (CFG.SUPABASE_URL && CFG.SUPABASE_ANON_KEY) ? fetch(CFG.SUPABASE_URL.replace(/\/$/, '') + '/rest/v1/leads', {method: 'POST', keepalive: true,
      headers: {...crtSbH(CFG.SUPABASE_ANON_KEY), 'Content-Type': 'application/json', 'Prefer': 'return=minimal'},
      body: JSON.stringify({name: cut(d.get('name'), 120) || 'Unknown', contact: 'Client review (no contact given)', service: 'Client review', offer: cut(d.get('publish'), 120),
        details: cut('Project: ' + (d.get('project') || '') + '\nRole: ' + (d.get('role') || '—') + '\nPublish: ' + (d.get('publish') || '') + '\n\n' + (d.get('review') || ''), 2000), page: '/review/', source: 'Review form'})
    }).then(r => r.ok).catch(() => false) : Promise.resolve(false);
    saved
      .then(l => { if(!l) throw new Error('not sent');
        const n = (d.get('name') || '').toString().split(' ')[0].replace(/[<>&]/g, '');
        show('ok', '<strong>Thank you' + (n ? ', ' + n : '') + '!</strong> Your review is with us.'); form.reset();
        if(typeof window.gtag === 'function') window.gtag('event', 'review_submitted'); })
      .catch(() => show('error', 'Sorry, that didn’t send. Please email your review to <a href="mailto:hello@crt.rw">hello@crt.rw</a> or send it on <a href="https://wa.me/250796356035" target="_blank" rel="noopener">WhatsApp</a>.'))
      .finally(() => { btn.disabled = false; btn.textContent = label; });
  });
})();


// ---------------------------------------------------------------
// Book page (/book/), like apple.com's Buy: service → package → extras, a live estimate, then the booking form.
// Deep links: ?s=weddings|events|business|print and &p=<package id>. The form sends to the same inbox as every enquiry.
// ---------------------------------------------------------------
window.crtCMS.after(function(){
  const root = document.querySelector('[data-book]'); if(!root) return;
  const form = root.querySelector('[data-book-form]'), lines = root.querySelector('[data-bk-lines]'), totalEl = root.querySelector('[data-bk-total]');
  const det = form && form.querySelector('[name="details"]');
  const fmt = n => n.toLocaleString('en-US') + ' RWF';
  const q = new URLSearchParams(location.search);
  let gen = '', own = '', complete = false, notes = null;
  const group = s => root.querySelector('.bk-group[data-svc="' + s + '"]');
  // Simpler details (apple.com checkout): the booking is written for us in a hidden field; visitors only add notes if they want.
  if(det && form){
    det.required = false;
    const fld = det.closest('.field');
    if(fld){
      fld.hidden = true;
      fld.insertAdjacentHTML('afterend', '<div class="field full bk-notes"><label for="k-notes">Anything else we should know? <span class="bk-opt-l">Optional</span></label><textarea id="k-notes" rows="3" placeholder="Venue, timings, ideas, or links to examples you like."></textarea></div>');
      notes = form.querySelector('#k-notes');
      notes.addEventListener('input', () => { own = notes.value.trim(); det.value = gen + (own ? '\n\nNotes: ' + own : ''); });
    }
    // nothing is sent before a package (or a print item) is chosen: say so where the choice is made
    const guard = e => {
      if(complete) return;
      e.preventDefault(); e.stopImmediatePropagation();
      const s = svc(), t = s ? (group(s) || root).querySelector('.bk-step') : root.querySelector('.bk-step-s');
      if(t) t.scrollIntoView({behavior: 'smooth', block: 'start'});
      const n = root.querySelector('.bk-need'), nm = s && (root.querySelector('input[name="bk-s"][value="' + s + '"]') || {closest: () => ({textContent: s})}).closest('label').textContent.trim();
      if(n){ n.hidden = false; n.textContent = !s ? 'Choose a service and a package first.' : (s === 'print' ? 'Add a print product first.' : s === 'custom' ? 'Tell us about your project first.' : (svcs().length > 1 ? 'Choose a package for ' + nm + ' first.' : 'Choose a package first.')); }
    };
    form.addEventListener('submit', guard, true);
    // the button itself checks first, so "choose a package" comes before the browser's "fill in this field"
    const go = form.querySelector('button[type="submit"]'); if(go) go.addEventListener('click', guard, true);
    const wa = form.querySelector('[data-send-whatsapp]'); if(wa) wa.addEventListener('click', guard, true);
    const sum = root.querySelector('.bk-total'); if(sum) sum.insertAdjacentHTML('afterend', '<p class="bk-need" role="alert" hidden></p>');
  }
  // Several services can be booked together (this replaced "Help me choose", 2026-11-24): each chosen service shows
  // its own packages and extras, the estimate adds them up, and one booking is sent.
  function svcs(){ return [...root.querySelectorAll('input[name="bk-s"]:checked')].map(i => i.value); }
  function svc(){ const l = svcs(); return l.find(s => !partOf(s).ok) || l[0] || ''; }   // the first service still missing a choice
  const escT = t => String(t).replace(/[&<>]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
  const money = (n, per) => fmt(n) + (per || '');
  // one service: its lines for the summary, its total, and its lines for the booking we receive
  function partOf(s){
    const sIn = root.querySelector('input[name="bk-s"][value="' + s + '"]'), name = sIn ? sIn.closest('label').textContent.trim() : s;
    if(s === 'print') return printPart();
    if(s === 'custom'){   // "Something else": the brief replaces the old Contact form
      const b = root.querySelector('[data-bk-brief]'), t = b ? b.value.trim() : '';
      return {s, name: 'Custom project', ok: t.length >= 10, rows: [['Your project', 'Priced on request']], L: ['Service: Custom project', 'Brief: ' + (t || '—')], total: 0, per: '', onRequest: true, offer: 'Custom project', pk: null};
    }
    const g = group(s), pk = g && g.querySelector('input[name="bk-p-' + s + '"]:checked');
    if(g) g.querySelectorAll('[data-only="days"]').forEach(el => { el.hidden = !(pk && pk.value === 'days'); if(el.hidden) el.querySelector('input').checked = false; });
    const xs = g ? [...g.querySelectorAll('input[name="bk-x-' + s + '"]:checked')] : [];
    const earlyIn = root.querySelector('input[name="bk-early"]:checked'), earlyPct = earlyIn && !earlyIn.closest('[hidden]') ? (+earlyIn.dataset.pct || 30) : 0;   // follows the live offer (redesign/offer_prices.py)
    const early = s === 'weddings' && earlyPct && pk && pk.dataset.price;
    const per = pk ? pk.dataset.per || '' : '', days = pk && pk.value === 'days';
    let total = 0, onRequest = false; const rows = [], L = ['Service: ' + name];
    if(pk){ const pr = pk.dataset.price; rows.push([pk.dataset.name, pr ? money(+pr, per) : (days ? 'Pick your days below' : 'Priced on request')]); if(pr) total += +pr; else if(!days) onRequest = true;
      L.push('Package: ' + pk.dataset.name + ' · ' + (pr ? money(+pr, per) : (days ? 'days chosen below' : 'priced on request'))); }
    else rows.push(['Choose a package', '']);
    if(early){ const off = Math.round(+pk.dataset.price * earlyPct / 100), nm = (earlyIn.closest('label').querySelector('strong') || {}).textContent || 'Offer'; total -= off; rows.push(['Offer, ' + earlyPct + '% off', '−' + fmt(off)]); L.push('Offer: ' + nm + ' · −' + fmt(off)); }
    xs.forEach(x => { const pr = x.dataset.price; rows.push([x.dataset.name, pr === '' ? 'On request' : (+pr ? '+' + fmt(+pr) : 'Free')]); if(pr === '') onRequest = true; else total += +pr; });
    if(xs.length) L.push('Extras:', ...xs.map(x => '- ' + x.dataset.name + ' · ' + (x.dataset.price === '' ? 'on request' : (+x.dataset.price ? '+' + fmt(+x.dataset.price) : 'free'))));
    return {s, name, ok: !!pk, rows, L, total, per, onRequest, offer: pk ? pk.dataset.name + (early ? ' (early booking)' : '') : '', pk};
  }
  function update(){
    const list = svcs();
    root.querySelectorAll('.bk-group').forEach(g => { g.hidden = !list.includes(g.dataset.svc); g.classList.toggle('is-multi', list.length > 1); });
    const sl = root.querySelector('[data-bk-svc-line]');
    if(sl) sl.textContent = list.length === 1 ? (root.querySelector('input[name="bk-s"][value="' + list[0] + '"]').dataset.line || '') : list.length ? list.length + ' services in one booking. Your estimate adds them up.' : 'Pick one or more. Your estimate adds them up.';
    complete = false;
    if(!list.length){ lines.innerHTML = '<li class="bk-empty">Choose a service to start.</li>'; totalEl.textContent = '—'; if(form){ form.querySelector('[name="service"]').value = ''; form.querySelector('[name="offer"]').value = ''; } gen = ''; if(det) det.value = own ? 'Notes: ' + own : ''; return; }
    const parts = list.map(partOf), multi = parts.length > 1;
    complete = parts.every(x => x.ok);
    // totals by period: one-off amounts add up; a monthly plan is shown on its own ("+ 500,000 RWF / month")
    const by = {}; let onRequest = false, any = false;
    parts.forEach(x => { if(x.total){ by[x.per] = (by[x.per] || 0) + x.total; any = true; } if(x.onRequest) onRequest = true; });
    const pers = Object.keys(by).sort((a, b) => (a ? 1 : 0) - (b ? 1 : 0));
    lines.innerHTML = parts.map(x => (multi ? `<li class="bk-lh"><span>${escT(x.name)}</span></li>` : '')
      + x.rows.map(([k, v]) => v ? `<li><span>${escT(k)}</span><b>${escT(v)}</b></li>` : `<li class="bk-empty">${escT(k)}.</li>`).join('')).join('');
    totalEl.textContent = any ? 'From ' + pers.map(k => money(by[k], k)).join(' + ') + (onRequest ? ' + items on request' : '')
      : (complete || parts.some(x => x.s === 'custom') ? (parts.some(x => x.pk && x.pk.value === 'days') ? 'Pick your days' : 'Priced on request') : '—');
    if(form){
      form.querySelector('[name="service"]').value = parts.map(x => x.name).join(' + ');
      form.querySelector('[name="offer"]').value = parts.map(x => x.offer).filter(Boolean).join(' + ');
      // A tidy, line-by-line booking (the dashboard turns this into a table; emails keep the lines)
      gen = ['BOOKING', ...parts.flatMap((x, i) => (i ? [''] : []).concat(x.L)), '', 'Estimate: ' + totalEl.textContent].join('\n');
      if(det) det.value = gen + (own ? '\n\nNotes: ' + own : '');
    }
    salePrices();
    try{ const u = new URL(location.href); u.searchParams.set('s', list.join(',')); const pk1 = !multi && parts[0].pk; if(pk1) u.searchParams.set('p', pk1.value); else u.searchParams.delete('p'); history.replaceState(null, '', u); }catch(e){}
    needDone();
  }
  // the package cards show the offer price while the offer is ticked, like the Weddings page (2026-12-23)
  function salePrices(){
    const e = root.querySelector('input[name="bk-early"]:checked'), pct = e && !e.closest('[hidden]') ? (+e.dataset.pct || 0) : 0;
    root.querySelectorAll('input[name="bk-p-weddings"]').forEach(i => {
      const em = i.closest('label').querySelector('em'), p = +i.dataset.price; if(!em || !p) return;
      const full = 'From ' + fmt(p);
      em.innerHTML = pct ? 'From ' + fmt(p - Math.round(p * pct / 100)) + ' <s>' + fmt(p) + '</s>' : full;
    });
  }
  function needDone(){ const n = root.querySelector('.bk-need'); if(n && complete) n.hidden = true; }
  // Tesla-style: the big photo follows the chosen service; the bottom bar mirrors the estimate
  const VIS = {weddings:['wedding-sandra-mathias/cover','Weddings: all four days, in photos and video.'], events:['old-mutual/08','Events: the room, the speeches, the people.'],
    business:['phizer-wines/08','Business: products, brands and content that sells.'], print:['rwanda-mining-week/site-presswall','Print: made to order, by the team that shot and designed it.'], custom:['oryx-energies/03','Something else: tell us, and we price it.']};
  const vImg = root.querySelector('[data-bk-img]'), vCap = root.querySelector('[data-bk-cap]'), barT = root.querySelector('[data-bk-bar-total]');
  function visual(){
    const v = VIS[svc()]; if(vImg && v){ const src = '../assets/work/cases/' + v[0] + '.webp'; if(!vImg.src.endsWith(src.slice(2))){ vImg.classList.add('is-swap'); setTimeout(() => { vImg.onload = vImg.onerror = () => vImg.classList.remove('is-swap'); vImg.src = src; setTimeout(() => vImg.classList.remove('is-swap'), 1500); }, 160); } if(vCap) vCap.textContent = v[1]; }
    if(barT){ barT.textContent = totalEl.textContent; const bar = barT.closest('.bk-bar'); if(bar) bar.classList.toggle('is-empty', totalEl.textContent === '—'); }
  }
  // the Print request list (built on /print/) as one part of the booking
  function printPart(){
    let list = []; try{ list = JSON.parse(localStorage.getItem('crt-print-request') || '[]'); }catch(e){}
    const ul = root.querySelector('[data-bk-print]'), empty = root.querySelector('[data-bk-print-empty]');
    if(ul) ul.innerHTML = list.map(it => `<li><strong>${escT(it.name)}</strong><span>${escT(it.opts.join(' · '))}</span><em>${escT(it.qty)}</em></li>`).join('');
    if(empty) empty.hidden = !!list.length;
    let total = 0, onRequest = false;
    list.forEach(it => { if(it.price) total += it.price * (it.q || 1); else onRequest = true; });
    const L = ['Service: Print']; if(list.length) L.push('Items:', ...list.map(it => '- ' + it.name + (it.opts.length ? ' (' + it.opts.join(', ') + ')' : '') + ' · ' + it.qty));
    return {s: 'print', name: 'Print', ok: list.length > 0, rows: list.length ? list.map(it => [it.name, it.qty]) : [['Your print request list is empty', '']], L, total, per: '', onRequest: onRequest || (!total && list.length > 0),
      offer: list.length ? list.length + ' print product' + (list.length > 1 ? 's' : '') : '', pk: null};
  }
  root.addEventListener('change', () => { update(); visual(); });
  const brief = root.querySelector('[data-bk-brief]'); if(brief) brief.addEventListener('input', () => update());
  if(det) det.addEventListener('input', () => { own = (det.value.startsWith(gen) ? det.value.slice(gen.length) : det.value).replace(/^\s*Notes:\s*/, '').trim(); });
  // deep link
  const sList = (q.get('s') || '').split(',').filter(Boolean), s0 = sList[0];
  sList.forEach(x => { const r = root.querySelector('input[name="bk-s"][value="' + x + '"]'); if(r) r.checked = true; });
  const r0 = s0 && root.querySelector('input[name="bk-s"][value="' + s0 + '"]:checked');
  if(r0 && sList.length === 1){ const p0 = q.get('p'), pr = p0 && root.querySelector('input[name="bk-p-' + s0 + '"][value="' + p0 + '"]'); if(pr) pr.checked = true; }
  if(q.get('early') === '1'){ const e = root.querySelector('input[name="bk-early"]'); if(e) e.checked = true; }   // from the early-booking offer
  update(); visual();
  if(r0) setTimeout(() => { const g = group(s0); const t = (g && q.get('p')) ? g.querySelector('.bk-step:nth-child(2)') : g; if(t && window.innerWidth < 900) t.scrollIntoView({block:'start'}); }, 0);
});

// v23 Footer (2026-11-24): brand and contact on the left, five link groups on the right.
// On phones each group folds open/closed, like apple.com.
(function(){
  const phone = () => window.matchMedia('(max-width: 734px)').matches;
  document.querySelectorAll('footer.ft .ft-grp').forEach(g => {
    const h = g.querySelector('.ft-h'); if(!h) return;
    const b = document.createElement('span'); b.append(...h.childNodes); h.append(b);
    const mode = () => { if(phone()){ b.setAttribute('role', 'button'); b.tabIndex = 0; b.setAttribute('aria-expanded', String(g.classList.contains('is-open'))); } else ['role', 'tabindex', 'aria-expanded'].forEach(a => b.removeAttribute(a)); };
    mode(); window.matchMedia('(max-width: 734px)').addEventListener('change', mode);
    const toggle = () => { if(!phone()) return; const o = g.classList.toggle('is-open'); b.setAttribute('aria-expanded', String(o)); };
    h.addEventListener('click', toggle);
    h.addEventListener('keydown', e => { if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); toggle(); } });
  });
})();

// v15 Photo protection (apple.com): no "Save image", "Copy image" or "Open image in new tab" on any photo or video,
// no dragging photos out of the page, no photos in a copy, no download button on videos.
// Text stays selectable and copyable (addresses, prices). Applies to every page that loads this script.
(function(){
  const MEDIA = 'img,picture,video,svg image,canvas,.lightbox,.lb-stage,.cs-tile,.sw-img,.wk-img,.hp-img,.path-img,.cs3-cover,.showreel,.lm-slot';
  const hasBg = el => { for(let i = 0; el && i < 4; i++, el = el.parentElement){ if(el.nodeType === 1 && /url\(/.test(getComputedStyle(el).backgroundImage)) return true; } return false; };
  const isMedia = t => t && t.nodeType === 1 && (t.closest(MEDIA) || hasBg(t));
  // right-click, or a long press on Android: no image menu
  document.addEventListener('contextmenu', e => { if(isMedia(e.target)) e.preventDefault(); }, true);
  // drag a photo to the desktop or another tab
  document.addEventListener('dragstart', e => { if(isMedia(e.target)) e.preventDefault(); }, true);
  // copying a selection that includes photos: copy the words only
  document.addEventListener('copy', e => {
    const sel = window.getSelection(); if(!sel || !sel.rangeCount) return;
    const frag = sel.getRangeAt(0).cloneContents();
    if(!frag.querySelector || !frag.querySelector('img,picture,video,svg')) return;
    e.preventDefault(); if(e.clipboardData) e.clipboardData.setData('text/plain', sel.toString());
  }, true);
  // videos: no download button, no picture-in-picture, no remote playback menu
  const lockVideo = v => { v.setAttribute('controlsList', 'nodownload noremoteplayback'); v.disablePictureInPicture = true; v.setAttribute('disablepictureinpicture', ''); v.setAttribute('oncontextmenu', 'return false'); };
  const scan = root => (root || document).querySelectorAll && (root || document).querySelectorAll('video').forEach(lockVideo);
  const lockImg = im => { im.setAttribute('draggable', 'false'); };
  const scanImgs = root => (root || document).querySelectorAll && (root || document).querySelectorAll('img').forEach(lockImg);
  const go = () => { scan(); scanImgs(); };
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => {
    if(n.nodeType !== 1) return;
    if(n.tagName === 'VIDEO') lockVideo(n); else if(n.tagName === 'IMG') lockImg(n); else { scan(n); scanImgs(n); }
  }))).observe(document.documentElement, {childList: true, subtree: true});
})();

// v15.2 Work thumbnails chosen in /admin → Case studies → Thumbnail: used on every card that links to that work
// (home "Selected work", the Work page, "More work like this"). Works without a chosen thumbnail keep their picture.
(function(){
  const CFG = window.CRT_CONFIG || {}; if(!CFG.SUPABASE_URL || !CFG.SUPABASE_ANON_KEY) return;
  const CARDS = 'a.sw-card,a.wk-card,a.cs2-more-card,a.tl-card,a.pd-wcard,a.pd-case2,a.pd-mcard';
  if(!document.querySelector(CARDS) && !document.querySelector('main[data-case3]')) return;
  const safe = x => { try{ const z = new URL(x, location.href); return (z.protocol === 'https:' || z.origin === location.origin) ? z.href : ''; }catch(e){ return ''; } };
  const slugOf = a => { if(a.dataset && a.dataset.slug) return a.dataset.slug; const m = (a.getAttribute('href') || '').match(/(work-[\w-]+)(?:\/|$)|[?&]s=([\w-]+)/); return m ? crtKeySlug(m[1] || m[2]) : ''; };
  let thumbs = null;
  const apply = () => { if(!thumbs) return; document.querySelectorAll(CARDS).forEach(a => {
    const url = thumbs[slugOf(a)]; if(!url) return;
    const im = a.querySelector('img'); if(!im || im.dataset.thumb === url || im.getAttribute('src') === url || (im.getAttribute('srcset') || '').indexOf(url) > -1) return;   // already this picture (maybe as a smaller copy)
    im.removeAttribute('srcset'); im.removeAttribute('sizes'); const z = crtSized(url); if(z){ im.srcset = z.sm + ' 800w, ' + (z.md ? z.md + ' 1400w, ' : '') + url + ' 2000w'; im.sizes = '(max-width: 600px) 50vw, 300px'; } im.src = url; im.dataset.thumb = url; im.style.objectPosition = '50% 50%';
  }); };
  fetch(CFG.SUPABASE_URL.replace(/\/$/, '') + '/rest/v1/site_content?select=value&key=eq.case_studies', {headers: {...crtSbH(CFG.SUPABASE_ANON_KEY)}})
    .then(r => r.ok ? r.json() : []).then(rows => {
      const live = rows && rows[0] && rows[0].value; if(!live) return;
      thumbs = {}; Object.keys(live).forEach(sl => { const e = live[sl]; if(e && e.card_custom && e.card && safe(e.card.url)) thumbs[sl] = safe(e.card.url); });
      apply();
    }).catch(() => {});
  ['crt:case-drawn', 'crt:work-list'].forEach(ev => document.addEventListener(ev, () => setTimeout(apply, 0)));
})();

// v26 Typography (2026-12-09): admin text often has straight apostrophes ("Diane's"); visible text gets the curly one
// (Diane’s). Text nodes only (never attributes, links or form fields), so it is safe for content added later.
(function(){
  const SKIP = /^(SCRIPT|STYLE|TEXTAREA|CODE|PRE|NOSCRIPT|INPUT|SELECT|OPTION)$/;
  const fix = root => {
    if(!root) return;
    if(root.nodeType === 3){ if(root.data.indexOf("'") > -1 && root.parentElement && !SKIP.test(root.parentElement.tagName) && !root.parentElement.closest('[contenteditable]')) { const n = root.data.replace(/(\w)'(\w)/g, '$1\u2019$2'); if(n !== root.data) root.data = n; } return; }
    if(root.nodeType !== 1 || SKIP.test(root.tagName) || root.closest('[contenteditable]')) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); const list = []; let t; while((t = w.nextNode())) if(t.data.indexOf("'") > -1) list.push(t);
    list.forEach(fix);
  };
  let q = [], busy = false;
  const run = () => { busy = false; const l = q; q = []; l.forEach(fix); };
  const go = () => { fix(document.body); new MutationObserver(ms => { ms.forEach(m => m.addedNodes.forEach(n => q.push(n))); if(q.length && !busy){ busy = true; requestAnimationFrame(run); } }).observe(document.body, {childList: true, subtree: true}); };
  if(document.body) go(); else document.addEventListener('DOMContentLoaded', go);
})();

// v28 One way to book (Alain 2026-12-09): every page offers WhatsApp or a 20-minute call; only "Not sure what you
// need?" links lead to the Book page (/book/). Any other Book link, now or added later, is turned into one of the two:
// beside a WhatsApp button it becomes "Book a 20-minute call"; alone (a package card) it becomes "Book on WhatsApp",
// with a message that names the package. Text links keep their words and open WhatsApp. Every WhatsApp button shows
// the WhatsApp icon.
const CRT_WA_ICON = '<svg class="wa-ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2zm0 18.15h-.01a8.23 8.23 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24 2.2 0 4.27.86 5.83 2.42a8.18 8.18 0 0 1 2.41 5.83c0 4.54-3.7 8.24-8.24 8.24zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.12-.17.25-.64.81-.78.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.14.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.23.25-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.1-.22-.16-.47-.28z"/></svg>';
(function(){
  const onBook = /^\/book\//.test(location.pathname);   // the Book page itself keeps its own links
  const KEEP = '.svl-ask, [data-book-ok], [data-booking-link], .header-book, .sp-bag, [data-builder], [data-book], .bk-app';
  const WA = t => 'https://wa.me/250796356035?text=' + encodeURIComponent('Hi CRT Media Agency, ' + t);
  const isBook = a => { try{ const u = new URL(a.getAttribute('href'), location.href); return u.origin === location.origin && /^\/book\/?(index\.html)?$/.test(u.pathname); }catch(e){ return false; } };
  const isWa = a => /(^|\/\/)(wa\.me|api\.whatsapp\.com|web\.whatsapp\.com)\//.test(a.getAttribute('href') || '');
  function about(a){
    const card = a.closest('.package-card, article, li, .op-card, .sv-hero, section');
    const h = card && card.querySelector('h3, h2, h1, .op-card-name');
    const page = (document.querySelector('main h1') || {}).textContent || document.title.split('|')[0];
    const sec = a.closest('section'), sh = sec && sec.querySelector('h2'), clean = x => (x || '').replace(/\s+/g, ' ').trim().replace(/\s\d+$/, '').replace(/[.!?]+$/, '');
    const what = [clean(h && h.textContent), clean(sh && sh !== h && sh.textContent) || clean(page)].filter(Boolean).filter((x, i, l) => l.indexOf(x) === i).join(', ').slice(0, 100);
    return what ? 'I’d like to book: ' + what + '.' : 'I’d like to start a project.';
  }
  function fix(a){
    if(onBook || a.dataset.oneWay || !isBook(a) || a.closest(KEEP)) return;
    a.dataset.oneWay = '1';
    const box = a.parentElement, pair = box && [...box.querySelectorAll(':scope > a')].some(x => x !== a && isWa(x));
    const tr = a.dataset.track || '';
    if(a.classList.contains('btn') && pair){
      a.href = '/call/'; a.textContent = 'Book a 20-minute call'; if(tr) a.dataset.track = tr + '_call';
      a.removeAttribute('target'); a.removeAttribute('data-prefill-offer'); a.removeAttribute('data-prefill-service');
    } else {
      a.href = WA(about(a)); a.target = '_blank'; a.rel = 'noopener'; if(tr) a.dataset.track = tr + '_whatsapp';
      a.removeAttribute('data-prefill-offer'); a.removeAttribute('data-prefill-service');
      if(a.classList.contains('btn')) a.textContent = 'Book on WhatsApp';
    }
  }
  function icon(a){ if(a.querySelector('.wa-ico') || !isWa(a)) return; if(!(a.classList.contains('btn') || a.classList.contains('header-wa'))) return;
    const d = a.querySelector('.hw-dot, .action-dot'); if(d) d.remove(); a.insertAdjacentHTML('afterbegin', CRT_WA_ICON); }
  const run = root => { if(!root || root.nodeType !== 1) return; const l = root.matches('a[href]') ? [root] : [...root.querySelectorAll('a[href]')]; l.forEach(a => { fix(a); icon(a); }); };
  const go = () => { run(document.body); new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(run))).observe(document.body, {childList: true, subtree: true}); };
  if(document.body) go(); else document.addEventListener('DOMContentLoaded', go);
})();

// v27 Reviews rotation (2026-12-09): the review cards keep their design; 2 are in view on desktop, 1 on phones with
// the next one peeking. Swipe, the arrows, dots and a pause button. It moves on by itself every 8 s while on screen,
// pauses on hover, touch or focus, stops for good after the visitor's first interaction, and never moves with reduced
// motion (WCAG 2.2.2). A long review gets "Read more", which opens it in place (cards stay one size).
(function(){
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const escH = x => String(x).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  function fit(list){
    list.querySelectorAll('.rv3-card blockquote').forEach(q => {
      const card = q.closest('.rv3-card'); if(card.classList.contains('is-open')) return;
      let b = card.querySelector('.rv3-more');
      const over = q.scrollHeight - q.clientHeight > 2;
      if(over && !b){ b = document.createElement('button'); b.type = 'button'; b.className = 'rv3-more'; b.textContent = 'Read more';
        b.addEventListener('click', () => { card.classList.add('is-open'); b.remove(); }); q.after(b); }
      else if(!over && b) b.remove();
    });
  }
  document.querySelectorAll('[data-testimonials]').forEach(sec => {
    const list = sec.querySelector('[data-testimonials-list]'); if(!list) return;
    sec.classList.add('rv-car');
    const ctrl = document.createElement('div'); ctrl.className = 'rv-ctrl';
    ctrl.innerHTML = '<div class="rv-dots"></div><button type="button" class="rv-pause" aria-pressed="false"><span class="sr-only">Pause the reviews</span></button>';
    list.after(ctrl);
    const nav = sec.querySelector('[data-rv-nav]');   // the card row's own arrows (top right)
    if(nav) nav.addEventListener('click', e => { const a = e.target.closest('[data-rv-step]'); if(!a) return; stop(); go(page + +a.dataset.rvStep, true); });
    const dots = ctrl.querySelector('.rv-dots'), pauseB = ctrl.querySelector('.rv-pause');
    let auto = !RM, hold = false, seen = false, timer = 0, page = 0;
    const cards = () => [...list.querySelectorAll('.rv3-card')];
    const per = () => matchMedia('(min-width: 900px)').matches ? 2 : 1;
    const pages = () => Math.max(1, Math.ceil(cards().length / per()));
    function go(p, smooth){
      const n = pages(); page = (p + n) % n; const c = cards()[page * per()]; if(!c) return;
      list.scrollTo({left: c.offsetLeft - list.firstElementChild.offsetLeft, behavior: smooth && !RM ? 'smooth' : 'auto'}); paint();
    }
    function paint(){
      const n = pages();
      if(dots.children.length !== n){ dots.innerHTML = Array.from({length: n}, (_, i) => `<button type="button" class="rv-dot" data-rv-dot="${i}" aria-label="Show reviews ${i + 1} of ${n}"></button>`).join(''); }
      [...dots.children].forEach((d, i) => d.setAttribute('aria-current', i === page ? 'true' : 'false'));
      ctrl.hidden = n < 2; if(nav) nav.hidden = n < 2;
      pauseB.hidden = RM; pauseB.setAttribute('aria-pressed', String(!auto)); pauseB.firstChild.textContent = auto ? 'Pause the reviews' : 'Play the reviews'; pauseB.classList.toggle('is-paused', !auto);
    }
    function arm(){ clearTimeout(timer); if(auto && !hold && seen && pages() > 1) timer = setTimeout(() => { if(!document.hidden) go(page + 1, true); arm(); }, 8000); }
    const stop = () => { auto = false; clearTimeout(timer); paint(); };
    ctrl.addEventListener('click', e => {
      const a = e.target.closest('[data-rv-go]'), d = e.target.closest('[data-rv-dot]'), p = e.target.closest('.rv-pause');
      if(p){ auto = !auto; paint(); arm(); return; }   // the button is the visitor's own play/pause switch
      if(a){ stop(); go(page + +a.dataset.rvGo, true); }
      if(d){ stop(); go(+d.dataset.rvDot, true); }
    });
    list.addEventListener('pointerdown', stop); list.addEventListener('wheel', e => { if(Math.abs(e.deltaX) > Math.abs(e.deltaY)) stop(); }, {passive: true});
    list.addEventListener('keydown', stop);
    sec.addEventListener('mouseenter', () => { hold = true; clearTimeout(timer); }); sec.addEventListener('mouseleave', () => { hold = false; arm(); });
    sec.addEventListener('touchstart', () => { hold = true; clearTimeout(timer); }, {passive: true}); sec.addEventListener('touchend', () => { hold = false; arm(); }, {passive: true});
    sec.addEventListener('focusin', () => { hold = true; clearTimeout(timer); }); sec.addEventListener('focusout', () => { hold = false; arm(); });
    let sT; list.addEventListener('scroll', () => { clearTimeout(sT); sT = setTimeout(() => { const cs = cards(), x = list.scrollLeft; let best = 0;
      cs.forEach((c, i) => { if(Math.abs(c.offsetLeft - list.firstElementChild.offsetLeft - x) < Math.abs(cs[best].offsetLeft - list.firstElementChild.offsetLeft - x)) best = i; });
      page = Math.min(pages() - 1, Math.round(best / per())); paint(); }, 80); }, {passive: true});
    if('IntersectionObserver' in window) new IntersectionObserver(es => es.forEach(e => { seen = e.isIntersecting; if(seen) arm(); else clearTimeout(timer); }), {threshold: 0, rootMargin: '-20% 0px -20% 0px'}).observe(list);   // the cards are on screen (works on tall phone sections too)
    else { seen = true; arm(); }
    const prep = () => { fit(list); page = 0; paint(); };
    new MutationObserver(() => requestAnimationFrame(prep)).observe(list, {childList: true});   // reviews redrawn from /admin
    window.addEventListener('resize', () => requestAnimationFrame(() => { fit(list); paint(); go(page, false); }));
    prep(); if(document.fonts && document.fonts.ready) document.fonts.ready.then(() => fit(list));
  });
})();

// v24 Home showcase (2026-11-24): pick what you need, see the price, real work and clients' words together.
(function(){
  const sec = document.querySelector('.hx'); if(!sec) return;
  const tabs = [...sec.querySelectorAll('.hx-tabs [role="tab"]')], panels = [...sec.querySelectorAll('.hx-panel')];
  function show(t, focus){
    tabs.forEach(b => { const on = b === t; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; });
    panels.forEach(p => { const on = p.id === t.getAttribute('aria-controls'); p.hidden = !on; if(on){ p.classList.remove('is-in'); void p.offsetWidth; p.classList.add('is-in'); } });
    if(focus) t.focus();
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => show(t));
    t.addEventListener('keydown', e => { const d = {ArrowRight: 1, ArrowLeft: -1}[e.key]; if(!d) return; e.preventDefault(); show(tabs[(i + d + tabs.length) % tabs.length], true); });
  });
  // A review that links to one of a panel's works is also shown next to that service.
  const list = sec.querySelector('[data-testimonials-list]'); if(!list) return;
  const path = h => { try{ return crtMovedPath(new URL(h, location.href).pathname).replace(/index\.html$/, '').replace(/^.*?(\/work-[^/]+\/)$/, '$1'); }catch(e){ return ''; } };
  function quotes(){
    panels.forEach(p => { const q = p.querySelector('[data-hx-quote]'); if(q){ q.hidden = true; q.innerHTML = ''; } });
    list.querySelectorAll('.rv3-card').forEach(c => {
      const a = c.querySelector('.rv3-link'), bq = c.querySelector('blockquote'), who = c.querySelector('.rv3-who strong'); if(!a || !bq) return;
      const w = path(a.getAttribute('href')), p = panels.find(x => (x.dataset.works || '').split(' ').includes(w)); if(!p) return;
      const q = p.querySelector('[data-hx-quote]'); if(!q || !q.hidden) return;
      const t = bq.textContent.trim(), short = t.length > 170 ? t.slice(0, 165).replace(/\s+\S*$/, '') + '…”' : t;
      q.innerHTML = '<blockquote></blockquote><cite></cite>'; q.firstChild.textContent = short; q.lastChild.textContent = who ? who.textContent : ''; q.hidden = false;
    });
  }
  new MutationObserver(quotes).observe(list, {childList: true}); quotes();
})();

// ---------------------------------------------------------------
// v25 Call booking on crt.rw (2026-11-25, replaced cal.com). /call/: pick a day and a time in Kigali time,
// say how we should call, confirm. Free times come from admin → Settings → Call booking (site_content.call_settings)
// minus booked calls (rpc call_busy). book_call() saves the call and adds a lead. Cancel link: /call/?cancel=<id>.<token>
// ---------------------------------------------------------------
(function(){
  const root = document.querySelector('[data-call]'); if(!root) return;
  const CFG = window.CRT_CONFIG || {}, LIVE = !!(CFG.SUPABASE_URL && CFG.SUPABASE_ANON_KEY), API = LIVE ? CFG.SUPABASE_URL.replace(/\/$/, '') + '/rest/v1' : '';
  const H = {...crtSbH(CFG.SUPABASE_ANON_KEY), 'Content-Type': 'application/json'};
  const DEF = {minutes: 20, notice_min: 120, days_ahead: 21, blocked: [], hours: {1: [['09:00', '17:00']], 2: [['09:00', '17:00']], 3: [['09:00', '17:00']], 4: [['09:00', '17:00']], 5: [['09:00', '17:00']], 6: [['10:00', '13:00']], 7: []}};
  const KGL = 2 * 36e5;   // Kigali is UTC+2 all year
  const $ = s => root.querySelector(s), step = n => root.querySelectorAll('[data-cl-step]').forEach(x => x.hidden = x.dataset.clStep !== n);
  let S = DEF, busy = new Set(), day = '', slot = 0;
  const kParts = ms => { const d = new Date(ms + KGL); return {y: d.getUTCFullYear(), m: d.getUTCMonth(), d: d.getUTCDate(), w: d.getUTCDay(), h: d.getUTCHours(), mi: d.getUTCMinutes()}; };
  const pad = n => String(n).padStart(2, '0');
  const kDay = ms => { const p = kParts(ms); return p.y + '-' + pad(p.m + 1) + '-' + pad(p.d); };
  const kTime = ms => { const p = kParts(ms); return pad(p.h) + ':' + pad(p.mi); };
  const W = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const nice = ms => { const p = kParts(ms); return W[p.w] + ' ' + p.d + ' ' + M[p.m] + ', ' + kTime(ms); };
  const localDiff = new Date().getTimezoneOffset() !== -120;
  const localTime = ms => new Date(ms).toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'});
  function slotsFor(ds){
    const [y, m, d] = ds.split('-').map(Number), dow = ((new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7) + 1;
    if((S.blocked || []).includes(ds)) return [];
    const out = [], min = Date.now() + (Number(S.notice_min) || 0) * 6e4, len = Number(S.minutes) || 20;
    ((S.hours || {})[dow] || []).forEach(([a, b]) => {
      const [ah, am] = a.split(':').map(Number), [bh, bm] = b.split(':').map(Number);
      for(let t = ah * 60 + am; t + len <= bh * 60 + bm; t += len){ const ms = Date.UTC(y, m - 1, d, 0, t) - KGL; if(ms >= min && !busy.has(ms)) out.push(ms); }
    });
    return out;
  }
  function days(){ const out = []; for(let i = 0; i <= (Number(S.days_ahead) || 21); i++) out.push(kDay(Date.now() + i * 864e5)); return [...new Set(out)]; }
  function paintDays(){
    const list = days().map(ds => [ds, slotsFor(ds).length]);
    if(!day || !list.some(([ds, n]) => ds === day && n)) day = (list.find(([, n]) => n) || [''])[0];
    // Pen design (2026-12-10): a month calendar (Mon–Sun) instead of the day strip; same buttons and data, days outside the booking window are faded
    const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const P = ds => ds.split('-').map(Number), U = ds => { const [y, m, d] = P(ds); return Date.UTC(y, m - 1, d); }, F = t => { const x = new Date(t); return x.getUTCFullYear() + '-' + String(x.getUTCMonth() + 1).padStart(2, '0') + '-' + String(x.getUTCDate()).padStart(2, '0'); };
    const have = new Map(list), first = U(list[0][0]), last = U(list[list.length - 1][0]);
    const start = first - ((new Date(first).getUTCDay() + 6) % 7) * 864e5, end = last + (6 - (new Date(last).getUTCDay() + 6) % 7) * 864e5;
    const [fy, fm] = P(list[0][0]), [ly, lm] = P(list[list.length - 1][0]);
    const title = fm === lm && fy === ly ? MONTHS[fm - 1] + ' ' + fy : MONTHS[fm - 1] + (fy === ly ? '' : ' ' + fy) + ' – ' + MONTHS[lm - 1] + ' ' + ly;
    let cells = ''; for(let t = start; t <= end; t += 864e5){ const ds = F(t), d = new Date(t).getUTCDate(), n = have.get(ds);
      cells += have.has(ds) ? `<button type="button" role="option" class="cl-day pd-cday${ds === day ? ' is-on' : ''}${d === 1 ? ' is-first' : ''}" data-day="${ds}" aria-selected="${ds === day}" aria-label="${ds}${n ? ', ' + n + ' free times' : ', closed'}"${n ? '' : ' disabled'}><b>${d}</b>${d === 1 ? `<small>${M[new Date(t).getUTCMonth()]}</small>` : ''}</button>` : `<span class="pd-cday is-out" aria-hidden="true">${d}</span>`; }
    $('[data-cl-days]').innerHTML = `<div class="pd-cal-head"><b>${title}</b></div><div class="pd-cal-wk" aria-hidden="true"><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span></div><div class="pd-cal-grid">${cells}</div>`;
    paintTimes();
  }
  function paintTimes(){
    const ts = day ? slotsFor(day) : [];
    $('[data-cl-times]').innerHTML = ts.map(ms => `<button type="button" role="option" class="cl-time" data-ms="${ms}">${kTime(ms)}${localDiff ? `<small>${localTime(ms)} your time</small>` : ''}</button>`).join('');
    $('[data-cl-none]').hidden = !!ts.length;
  }
  async function load(){
    if(LIVE){
      try{ const r = await fetch(API + '/site_content?select=value&key=eq.call_settings', {headers: H}); const j = r.ok ? await r.json() : []; if(j[0] && j[0].value) S = Object.assign({}, DEF, j[0].value); }catch(e){}
      try{ const r = await fetch(API + '/rpc/call_busy', {method: 'POST', headers: H, body: JSON.stringify({p_from: new Date().toISOString(), p_to: new Date(Date.now() + ((Number(S.days_ahead) || 21) + 2) * 864e5).toISOString()})});
        busy = new Set((r.ok ? await r.json() : []).map(x => Date.parse(x))); }catch(e){}
    }
    const k = root.querySelector('.cl-kicker'); if(k) k.textContent = 'Free · ' + (Number(S.minutes) || 20) + ' minutes · no obligation';
    paintDays();
  }
  root.addEventListener('click', e => {
    const d = e.target.closest('[data-day]'); if(d && !d.disabled){ day = d.dataset.day; paintDays(); return; }
    const t = e.target.closest('[data-ms]');
    if(t){ slot = Number(t.dataset.ms); $('[data-cl-picked]').innerHTML = `<b>${nice(slot)}</b> Kigali time · ${Number(S.minutes) || 20} minutes${localDiff ? ` <small>(${new Date(slot).toLocaleString([], {weekday: 'short', hour: '2-digit', minute: '2-digit'})} your time)</small>` : ''}`; step('details'); $('#cl-name').focus(); return; }
    if(e.target.closest('[data-cl-back]')){ step('time'); return; }
  });
  const ERR = {taken: 'Someone just booked that time. Please choose another one.', too_soon: 'That time is too soon now. Please choose a later one.', too_far: 'That time is too far ahead. Please choose an earlier one.',
    closed: 'We are closed that day. Please choose another day.', not_a_slot: 'That time is no longer offered. Please choose another one.', missing: 'Add your name and a number we can call.'};
  const form = $('form.cl-form');
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const f = new FormData(form); if(f.get('bot-field')) return;
    const name = String(f.get('name') || '').trim(), contact = String(f.get('contact') || '').trim(), email = String(f.get('email') || '').trim(), how = f.get('how') || 'whatsapp', topic = String(f.get('topic') || '').trim();
    const err = $('[data-cl-err]'); err.hidden = true;
    if(!name || contact.replace(/\D/g, '').length < 9){ err.textContent = !name ? 'Add your name.' : 'Add a phone or WhatsApp number with the country code, for example +250 788 123 456.'; err.hidden = false; return; }
    const btn = form.querySelector('.cl-confirm'); btn.disabled = true; btn.textContent = 'Booking…';
    let res = null;
    try{
      if(!LIVE) throw Object.assign(new Error('offline'), {code: 'offline'});
      const r = await fetch(API + '/rpc/book_call', {method: 'POST', headers: H, body: JSON.stringify({p_starts: new Date(slot).toISOString(), p_name: name, p_contact: contact, p_email: email, p_how: how, p_topic: topic})});
      const j = await r.json().catch(() => ({}));
      if(!r.ok){ const code = Object.keys(ERR).find(k => String(j.message || '').includes(k)) || 'error'; throw Object.assign(new Error(code), {code}); }
      res = j;
    }catch(x){
      btn.disabled = false; btn.textContent = 'Confirm the call';
      if(x.code === 'offline'){   // no booking service here (preview): send the request on WhatsApp instead
        const msg = `Hi CRT, I'd like to book a call on ${nice(slot)} Kigali time (${how === 'phone' ? 'phone call' : how === 'video' ? 'video call' : 'WhatsApp call'}). My name is ${name}, number ${contact}.${topic ? ' About: ' + topic : ''}`;
        window.open('https://wa.me/250796356035?text=' + encodeURIComponent(msg), '_blank', 'noopener'); done({how}, name, contact, true); return;
      }
      err.textContent = ERR[x.code] || 'Sorry, that didn’t go through. Please try again, or message us on WhatsApp.'; err.hidden = false;
      if(['taken', 'too_soon', 'not_a_slot', 'closed'].includes(x.code)){ busy.add(slot); setTimeout(() => { step('time'); paintDays(); }, 1600); }
      return;
    }
    if(typeof window.gtag === 'function') window.gtag('event', 'call_booked', {method: how});
    done(res, name, contact, false);
  });
  function done(res, name, contact, offline){
    const len = Number(res.minutes || S.minutes) || 20, start = slot, end = start + len * 6e4;
    $('[data-cl-when]').innerHTML = `<b>${nice(start)}</b> Kigali time · ${len} minutes`;
    const how = res.how || 'whatsapp';
    $('[data-cl-how]').innerHTML = offline ? 'Your request opened in WhatsApp. Send it, and we confirm the time there.'
      : how === 'video' && res.video_link ? `Join with this video link at the time of the call: <a href="${res.video_link}" target="_blank" rel="noopener">${res.video_link.replace('https://', '')}</a>`
      : how === 'phone' ? `We’ll call you on ${contact.replace(/[<>&]/g, '')}.` : `We’ll call you on WhatsApp at ${contact.replace(/[<>&]/g, '')}.`;
    const z = ms => new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const title = 'Call with CRT Media Agency', det = 'Free ' + len + '-minute call with CRT Media Agency.' + (res.video_link ? ' Video link: ' + res.video_link : '') + ' Questions: +250 796 356 035';
    $('[data-cl-gcal]').href = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(title) + '&dates=' + z(start) + '/' + z(end) + '&details=' + encodeURIComponent(det);
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//CRT Media Agency//Call//EN', 'BEGIN:VEVENT', 'UID:crt-call-' + (res.id || start) + '@crt.rw', 'DTSTAMP:' + z(Date.now()), 'DTSTART:' + z(start), 'DTEND:' + z(end), 'SUMMARY:' + title, 'DESCRIPTION:' + det.replace(/,/g, '\\,'), (res.video_link ? 'URL:' + res.video_link : ''), 'END:VEVENT', 'END:VCALENDAR'].filter(Boolean).join('\r\n');
    $('[data-cl-ics]').href = URL.createObjectURL(new Blob([ics], {type: 'text/calendar'}));
    root.querySelector('.cl-cal').hidden = !!offline;
    const cn = $('[data-cl-cancel-note]');
    if(res.id && res.token){ const u = new URL(location.href); u.search = '?cancel=' + res.id + '.' + res.token; cn.innerHTML = `Need to cancel? Keep this link: <a href="${u.href}">${u.host}${u.pathname}?cancel=…</a>`; try{ localStorage.setItem('crt-call', JSON.stringify({id: res.id, token: res.token, at: start})); }catch(e){} }
    else cn.textContent = '';
    step('done'); root.scrollIntoView({block: 'start'});
  }
  // cancel link
  const cm = new URLSearchParams(location.search).get('cancel');
  if(cm && /^\d+\.[a-f0-9]+$/.test(cm)){
    step('cancel');
    const [id, token] = cm.split('.');
    $('[data-cl-cancel-p]').textContent = 'This frees the time for someone else. You can book a new time afterwards.';
    $('[data-cl-cancel-go]').onclick = async () => {
      let ok = false; try{ const r = await fetch(API + '/rpc/cancel_call', {method: 'POST', headers: H, body: JSON.stringify({p_id: Number(id), p_token: token})}); ok = r.ok && (await r.json()) === true; }catch(e){}
      $('[data-cl-cancel-h]').textContent = ok ? 'Your call is cancelled.' : 'That call can’t be cancelled here.';
      $('[data-cl-cancel-p]').innerHTML = ok ? 'Thank you for letting us know. <a href="./">Book a new time ›</a>' : 'It may have passed or been cancelled already. Message us on <a href="https://wa.me/250796356035" target="_blank" rel="noopener">WhatsApp</a> if you need help.';
      $('[data-cl-cancel-go]').hidden = true;
    };
    return;
  }
  load();
})();

// Wedding days menu on a wedding's work page: highlight the day being looked at (2026-11-25)
(function(){
  let io = null;
  function wire(){
    const nav = document.querySelector('.cs3-days'); if(!nav || nav._wired) return; nav._wired = true;
    const links = [...nav.querySelectorAll('a')], groups = [...document.querySelectorAll('.cs3-day')];
    const on = id => links.forEach((a, i) => a.classList.toggle('is-on', id ? a.getAttribute('href') === '#' + id && i > 0 : i === 0));
    nav.addEventListener('click', e => { const a = e.target.closest('a'); if(!a) return; e.preventDefault(); const t = document.querySelector(a.getAttribute('href')); if(t) t.scrollIntoView({behavior: 'smooth', block: 'start'}); });
    if(!('IntersectionObserver' in window)) return;
    if(io) io.disconnect();
    io = new IntersectionObserver(es => { const v = es.filter(x => x.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]; if(v) on(v.target.id === groups[0].id && window.scrollY < groups[0].offsetTop - 200 ? '' : v.target.id); }, {rootMargin: '-35% 0px -55% 0px'});
    groups.forEach(g => io.observe(g));
  }
  new MutationObserver(wire).observe(document.documentElement, {childList: true, subtree: true});
  document.addEventListener('DOMContentLoaded', wire);
})();

// Work pages (2026-12-01): the photo grid at the top opens the full-screen viewer on that photo; "Show all photos" scrolls to the gallery.
document.addEventListener('click', e => {
  const m = e.target.closest && e.target.closest('[data-mosaic]'); if(!m) return;
  const want = m.dataset.mosaic.split('/').pop().replace(/-\d{3,4}(?=\.)/, '');
  const fig = [...document.querySelectorAll('.cs3-gallery .cs-tile[data-lb] img')].find(i => crtDsrc(i).split('/').pop().replace(/-\d{3,4}(?=\.)/, '') === want);
  if(fig) fig.closest('.cs-tile').click(); else { const g = document.getElementById('cs3-gallery'); if(g) g.scrollIntoView({behavior: 'smooth'}); }
});

// v51 Home "Recent work" row: arrows scroll by one card and grey out at the ends (Airbnb rows)
// (2026-12-07) every row on the page: Our services and Recent work
document.querySelectorAll('[data-hw-nav]').forEach(nav => {
  const box = nav.closest('.container') || nav.parentElement.parentElement, row = box && box.querySelector('[data-hw-row]'); if(!row) return;
  const [prev, next] = nav.querySelectorAll('[data-hw-step]');
  const state = () => { prev.disabled = row.scrollLeft < 4; next.disabled = row.scrollLeft + row.clientWidth >= row.scrollWidth - 4; nav.hidden = row.scrollWidth - row.clientWidth < 4; };
  nav.addEventListener('click', e => { const b = e.target.closest('[data-hw-step]'); if(!b) return; const c = row.querySelector('.hw-card'), w = c ? (c.offsetWidth + 24) * 2 : row.clientWidth;
    row.scrollBy({left: +b.dataset.hwStep * w, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'}); });
  row.addEventListener('scroll', () => requestAnimationFrame(state), {passive: true}); window.addEventListener('resize', state); state();
});

// v56 Book, guided (2026-12-02, Alain: "more user friendly"): one step open at a time, like Airbnb's and Apple's
// checkouts. A finished step folds into one line ("Weddings · Standard, 2,000,000 RWF · Change"); Continue opens the next.
// Only the layout changes: the choices, the estimate and what is sent stay with the Book script above.
(function(){
  const root = document.querySelector('main.bk3[data-book]'); if(!root) return;
  const S = [root.querySelector('.bk-step-s'), root.querySelector('.bk3-pk'), root.querySelector('.bk3-you')];
  if(S.some(x => !x)) return;
  let open = 1, reached = 1;
  const fmt = n => Number(n).toLocaleString('en-US') + ' RWF';
  const svcs = () => [...root.querySelectorAll('input[name="bk-s"]:checked')];
  const nameOf = i => (i.closest('label').querySelector('.bk3-tile-n,.bk3-chip-n') || i.closest('label')).textContent.trim();
  const printCount = () => { try{ return (JSON.parse(localStorage.getItem('crt-print-request') || '[]') || []).length; }catch(e){ return 0; } };
  const partOk = s => s === 'print' ? printCount() > 0 : s === 'custom' ? ((root.querySelector('[data-bk-brief]') || {}).value || '').trim().length >= 10 : !!root.querySelector('input[name="bk-p-' + s + '"]:checked');
  const allOk = () => svcs().length > 0 && svcs().every(i => partOk(i.value));
  // the folded lines
  function line1(){ return svcs().map(nameOf).join(', '); }
  function line2(){
    return svcs().map(i => { const s = i.value;
      if(s === 'print') return 'Print · ' + printCount() + ' item' + (printCount() === 1 ? '' : 's');
      if(s === 'custom') return 'Something else · your brief';
      const p = root.querySelector('input[name="bk-p-' + s + '"]:checked'); if(!p) return nameOf(i) + ' · no package yet';
      const x = root.querySelectorAll('input[name="bk-x-' + s + '"]:checked').length;
      return p.dataset.name + (p.dataset.price ? ', ' + fmt(+p.dataset.price) + (p.dataset.per || '') : '') + (x ? ' + ' + x + ' extra' + (x > 1 ? 's' : '') : '');
    }).join(' · ');
  }
  // each step: a folded summary in its heading, and a Continue button at its end
  S.forEach((st, k) => {
    const h = st.querySelector(':scope > h2');
    h.insertAdjacentHTML('beforeend', `<span class="bk3-sum" hidden></span><button type="button" class="bk3-edit" data-bk3-open="${k + 1}" hidden>Change</button>`);
    if(k < 2) st.insertAdjacentHTML('beforeend', `<div class="bk3-next"><button type="button" class="btn" data-bk3-next="${k + 2}">Continue</button><span class="bk3-next-hint"></span></div>`);
  });
  function paint(scroll){
    const ok1 = svcs().length > 0, ok2 = allOk();
    if(open === 2 && !ok1) open = 1;
    if(open === 3 && !ok2) open = ok1 ? 2 : 1;
    reached = Math.max(reached, open);
    const okStep = n => n === 1 ? ok1 : n === 2 ? ok2 : false;
    S.forEach((st, k) => {
      const n = k + 1, isOpen = n === open;
      // steps before the open one are done; a later step stays folded as done if it was reached and is still complete
      const done = !isOpen && (n < open || (n <= reached && okStep(n))), locked = !isOpen && !done;
      st.classList.toggle('is-open', isOpen); st.classList.toggle('is-done', done); st.classList.toggle('is-locked', locked);
      const sum = st.querySelector('.bk3-sum'), ed = st.querySelector('.bk3-edit');
      sum.hidden = !done; ed.hidden = !done;
      if(done) sum.textContent = n === 1 ? line1() : n === 2 ? line2() : '';
    });
    const b1 = S[0].querySelector('[data-bk3-next]'), b2 = S[1].querySelector('[data-bk3-next]');
    b1.disabled = !ok1; S[0].querySelector('.bk3-next-hint').textContent = ok1 ? '' : 'Pick one or more to continue.';
    b2.disabled = !ok2; S[1].querySelector('.bk3-next-hint').textContent = ok2 ? 'Extras are optional.' : 'Choose a package for each service to continue.';
    const bar = root.querySelector('[data-bk-continue]'); if(bar) bar.textContent = open < 3 ? 'Continue' : 'Review';
    if(scroll){ const t = S[open - 1]; const y = t.getBoundingClientRect().top + window.scrollY - 84; window.scrollTo({top: Math.max(0, y), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'}); }
  }
  root.addEventListener('click', e => {
    const nx = e.target.closest('[data-bk3-next]'), ed = e.target.closest('[data-bk3-open]');
    if(nx && !nx.disabled){ let to = +nx.dataset.bk3Next; if(to === 2 && allOk() && reached >= 3) to = 3; open = to; paint(true); const f = open === 3 && root.querySelector('.bk3-you input:not([type=hidden])'); if(f && window.innerWidth > 960) setTimeout(() => f.focus({preventScroll: true}), 350); }
    if(ed){ open = +ed.dataset.bk3Open; paint(true); }
  });
  // phone bar: Continue moves on a step; on the last step it shows the booking card
  const barBtn = root.querySelector('[data-bk-continue]');
  if(barBtn) barBtn.addEventListener('click', e => { if(open < 3){ e.preventDefault(); const b = S[open - 1].querySelector('[data-bk3-next]'); if(b && !b.disabled) b.click(); else paint(true); } });
  // "Request booking" too early: open the step that still needs a choice (runs before the Book script's own check)
  document.addEventListener('click', e => { if(!e.target.closest('.bk3-go')) return; if(!allOk()){ open = svcs().length ? 2 : 1; paint(true); } }, true);
  root.addEventListener('change', () => paint(false));
  const brief = root.querySelector('[data-bk-brief]'); if(brief) brief.addEventListener('input', () => paint(false));
  // arriving from a link: open the first step that still needs something
  const start = () => { open = allOk() ? 3 : svcs().length ? 2 : 1; reached = open; paint(false); root.classList.add('bk3-guided'); };
  if(window.crtCMS && window.crtCMS.after) window.crtCMS.after(() => setTimeout(start, 0)); else start();
})();

// v61 Video pop-up (2026-12-02, Alain: "videos must open in a pop up as other gallery content do"): the photos' viewer,
// for videos. Uploaded videos play in the browser's own player; linked ones in their player, cropped to the picture
// and with their links covered. Previous / next, arrow keys, swipe, Esc; closing stops the video.
window.crtVideoPop = (function(){
  let box, stage, countEl, list = [], idx = 0, last = null, warmed = null;
  function build(){
    box = document.createElement('div'); box.className = 'lightbox vlb'; box.hidden = true;
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Video player');
    box.innerHTML = '<button class="lb-close" type="button" aria-label="Close">×</button><button class="lb-nav lb-prev" type="button" aria-label="Previous video">‹</button>'
      + '<div class="vlb-stage"></div><button class="lb-nav lb-next" type="button" aria-label="Next video">›</button><div class="lb-count" aria-live="polite"></div>';
    document.body.appendChild(box);
    stage = box.querySelector('.vlb-stage'); countEl = box.querySelector('.lb-count');
    box.querySelector('.lb-close').addEventListener('click', close);
    box.querySelector('.lb-prev').addEventListener('click', e => { e.stopPropagation(); go(-1); });
    box.querySelector('.lb-next').addEventListener('click', e => { e.stopPropagation(); go(1); });
    box.addEventListener('click', e => { if(e.target === box || e.target === stage) close(); });
    let x0 = null, y0 = null;
    box.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, {passive: true});
    box.addEventListener('touchend', e => { if(x0 === null) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
      if(Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1); else if(dy > 90 && Math.abs(dy) > Math.abs(dx)) close(); });
    document.addEventListener('keydown', e => { if(!box || box.hidden) return;
      if(e.key === 'Escape') close(); else if(e.key === 'ArrowRight') go(1); else if(e.key === 'ArrowLeft') go(-1); });
  }
  function render(){
    const b = list[idx], kind = b.dataset.vfKind || 'file', src = b.dataset.vf, a = +b.dataset.vfA || 1.7778;
    stage.innerHTML = '';
    const fr = document.createElement('div');
    fr.className = 'vlb-frame cs-film-frame vf-embed is-' + kind + (a < 1 ? ' is-vertical' : '');
    fr.style.setProperty('--a', a);
    if(kind === 'file'){
      const v = document.createElement('video');
      // phones and data-saver visitors get the light copy (tools/host_videos.py makes both)
      const light = b.dataset.vfSd && (matchMedia('(max-width: 760px)').matches || (navigator.connection && navigator.connection.saveData));
      v.src = light ? b.dataset.vfSd : src; v.controls = true; v.autoplay = true; v.playsInline = true; v.disablePictureInPicture = true;
      requestAnimationFrame(() => { const p = v.play(); if(p && p.catch) p.catch(() => {}); });   // one tap = playing
      v.setAttribute('controlslist', 'nodownload noplaybackrate noremoteplayback'); v.setAttribute('disableremoteplayback', '');
      if(b.dataset.vfPoster) v.poster = b.dataset.vfPoster;
      v.addEventListener('loadedmetadata', () => { if(v.videoWidth && v.videoHeight){ fr.style.setProperty('--a', v.videoWidth / v.videoHeight); fr.classList.toggle('is-vertical', v.videoHeight > v.videoWidth); } });
      fr.appendChild(v);
    } else {
      const f = document.createElement('iframe');
      f.src = src; f.title = b.dataset.vfTitle || 'Video'; f.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture'; f.allowFullscreen = true;
      f.className = 'vf-frame' + (kind === 'ig' ? ' film-ig' : kind === 'gd' ? ' film-gd' : ''); f.setAttribute('referrerpolicy', 'no-referrer');
      fr.appendChild(f);
      if(kind === 'yt' || kind === 'vm'){ const sh = document.createElement('span'); sh.className = 'vf-shield is-' + kind; fr.appendChild(sh); }
    }
    stage.appendChild(fr);
    countEl.textContent = (idx + 1) + ' / ' + list.length;
    box.querySelectorAll('.lb-nav').forEach(n => n.hidden = list.length < 2); countEl.hidden = list.length < 2;
  }
  function go(d){ if(list.length < 2) return; idx = (idx + d + list.length) % list.length; warmed = null; render(); }
  const collect = b => { const scope = b.closest('.pt-vids, .pt-sec, .cs3-gallery') || document; list = [...scope.querySelectorAll('button.vf[data-vf]')]; idx = Math.max(0, list.indexOf(b)); };
  // no wait after the tap: a linked video starts loading in the (still hidden) pop-up as soon as the pointer reaches its tile
  function warm(b){
    if(!b || !/^(gd|ig)$/.test(b.dataset.vfKind || '') || warmed === b || (box && !box.hidden)) return;   // never YouTube/Vimeo (they autoplay) or files
    if(!box) build(); collect(b); render(); warmed = b;
  }
  function open(b){
    if(!box) build();
    if(warmed !== b){ collect(b); render(); }
    warmed = null;
    last = document.activeElement;
    box.hidden = false; document.documentElement.classList.add('lb-open');
    requestAnimationFrame(() => box.classList.add('is-open'));
    box.querySelector('.lb-close').focus();
  }
  function close(){
    box.classList.remove('is-open'); document.documentElement.classList.remove('lb-open'); warmed = null;
    document.dispatchEvent(new CustomEvent('crt:video-closed'));
    setTimeout(() => { box.hidden = true; stage.innerHTML = ''; }, 200);
    if(last && last.focus) last.focus();
  }
  ['pointerover', 'touchstart', 'focusin'].forEach(ev => document.addEventListener(ev, e => { const b = e.target.closest && e.target.closest('button.vf[data-vf]'); if(b) warm(b); }, {passive: true, capture: true}));
  return {open, warm};
})();

// v61.1 a gallery video whose file can't be loaded (deleted or never uploaded) leaves the gallery instead of showing an empty tile
document.addEventListener('error', e => {
  const v = e.target; if(!v || v.tagName !== 'VIDEO' || !v.classList.contains('vf-still')) return;
  const fig = v.closest('.vf-item'); if(fig){ const sec = fig.closest('.pt-vids'); fig.remove(); if(sec && !sec.querySelector('.vf-item')) (sec.closest('.pt-sec') || sec).hidden = true; }
}, true);

// v64 Book as a listing (2026-12-02, Alain: "too complex ... everything in one place"): one service at a time, the
// package as a dropdown, and the left side showing what is being booked. The choices underneath are the same inputs
// the Book script reads, so the estimate and what is sent don't change.
(function(){
  const root = document.querySelector('main.bk4[data-book]'); if(!root) return;
  const sel = root.querySelector('[data-bk4-select]'), pkRow = root.querySelector('.bk4-pk'), desc = root.querySelector('[data-bk4-desc]');
  const L = {svc: root.querySelector('[data-bk4-svc]'), pk: root.querySelector('[data-bk4-pk]'), line: root.querySelector('[data-bk4-line]')};
  const svcIn = () => root.querySelector('input[name="bk-s"]:checked');
  const nameOf = i => i ? i.closest('label').textContent.trim() : '';
  const fmt = n => Number(n).toLocaleString('en-US') + ' RWF';
  // one service at a time: a new choice clears the others before the Book script reacts
  root.addEventListener('change', e => {
    if(e.target.name !== 'bk-s' || !e.target.checked) return;
    root.querySelectorAll('input[name="bk-s"]').forEach(i => { if(i !== e.target) i.checked = false; });
  }, true);
  const radios = s => [...root.querySelectorAll('input[name="bk-p-' + s + '"]')];
  function sync(){
    const i = svcIn(), s = i ? i.value : '', rs = s ? radios(s) : [];
    pkRow.hidden = !rs.length;
    if(rs.length){
      const cur = rs.find(r => r.checked);
      const opts = '<option value="">Choose a package</option>' + rs.map(r => { const pr = r.dataset.price; return `<option value="${r.value}">${r.dataset.name} · ${pr ? fmt(+pr) + (r.dataset.per || '') : 'priced on request'}</option>`; }).join('');
      if(sel.dataset.sig !== s + rs.map(r => r.value + r.dataset.price).join()){ sel.innerHTML = opts; sel.dataset.sig = s + rs.map(r => r.value + r.dataset.price).join(); }
      sel.value = cur ? cur.value : '';
      const sm = cur && cur.closest('label').querySelector('small');
      desc.textContent = sm ? sm.textContent : ''; desc.hidden = !desc.textContent;
    }
    // the listing on the left
    const cur = s && rs.find(r => r.checked);
    L.svc.textContent = s ? nameOf(i) : 'What would you like to book?';
    L.pk.textContent = cur ? cur.dataset.name : s === 'custom' ? 'A custom project' : s === 'print' ? 'Your print list' : s ? 'Choose a package' : 'Choose a service and a package';
    const sm2 = cur && cur.closest('label').querySelector('small');
    L.line.textContent = sm2 ? sm2.textContent : s === 'custom' ? 'Tell us what you need, and we reply with a price.' : s === 'print' ? 'The products you picked on the Print page.' : s ? (i.dataset.line || '') : 'Your package and what it includes show here.';
  }
  sel.addEventListener('change', () => {
    const i = svcIn(); if(!i) return;
    const r = radios(i.value).find(x => x.value === sel.value);
    if(r){ r.checked = true; r.dispatchEvent(new Event('change', {bubbles: true})); }
    else { radios(i.value).forEach(x => x.checked = false); root.dispatchEvent(new Event('change', {bubbles: true})); }
  });
  root.addEventListener('change', () => setTimeout(sync, 0));
  new MutationObserver(() => sync()).observe(root.querySelector('.bk4-groups'), {childList: true, subtree: true});
  // a link with two services (older ?s=a,b): keep the first
  const on = [...root.querySelectorAll('input[name="bk-s"]:checked')]; on.slice(1).forEach(i => i.checked = false);
  if(on.length > 1) root.dispatchEvent(new Event('change', {bubbles: true}));
  if(window.crtCMS && window.crtCMS.after) window.crtCMS.after(() => setTimeout(sync, 0)); else sync();
  sync();
})();

// ---- new look (html.look-new, shown with ?look=new): WhatsApp is the main header action, and the home hero gets a
// (WhatsApp sits only in the header). Nothing here runs for the current look.
(function(){
  if(!document.documentElement.classList.contains('look-new')) return;
  const p = location.pathname, MSG = /\/weddings\//.test(p) ? 'I’d like to ask about wedding photos and video.'
    : /\/events\//.test(p) ? 'I’d like coverage for an event.'
    : /\/(business|commercial-photography-video|branding-graphic-design|web-digital|social-media-content)\//.test(p) ? 'I’d like photos, video or branding for my business.'
    : /\/print\//.test(p) ? 'I’d like to ask about printing.'
    : /\/offers\//.test(p) ? 'I’d like to ask about your offers.'
    : 'I’d like to start a project.';
  const wa = 'https://wa.me/250796356035?text=' + encodeURIComponent('Hi CRT Media Agency, ' + MSG);
  const book = document.querySelector('.site-header .header-book');
  if(book && !document.querySelector('.site-header .header-wa')){
    const a = document.createElement('a');
    a.className = 'header-wa'; a.href = wa; a.target = '_blank'; a.rel = 'noopener'; a.dataset.track = 'header_whatsapp';
    a.innerHTML = CRT_WA_ICON + '<span class="hw-long">Chat on WhatsApp</span><span class="hw-short">WhatsApp</span>';
    const g = document.createElement('span'); g.className = 'header-acts';
    book.parentNode.insertBefore(g, book); g.append(a, book);
  }
  // Home (2026-12-09): one action at a time. While the hero (with its own WhatsApp button) is on screen, the header
  // shows only the logo and the menu; its WhatsApp button fades in once the hero has scrolled out of view.
  // Pen redesign (Alain 2026-12-10): on pages whose first screen already has a call-to-action button, the header's
  // WhatsApp button stays hidden until that button has scrolled out of view; on other pages it is always there.
  const root = document.documentElement; let io = null;
  const watch = () => {   // run again once the dashboard content is drawn (offer pages, offers list)
    if(!('IntersectionObserver' in window)) return;
    // the first screen's button; a page opened part-way down (an anchor, a restored scroll) still watches it (2026-12-23)
    const top = window.scrollY;
    const cta = [...document.querySelectorAll('main a.btn, main .pd-op-wa, main .pd-outline-light')].find(a => { const r = a.getBoundingClientRect(); return r.width > 0 && r.top + top < window.innerHeight && r.bottom + top > 0; });
    if(io){ io.disconnect(); io = null; }
    if(!cta){ root.classList.remove('hero-on'); return; }
    root.classList.toggle('hero-on', top === 0);
    io = new IntersectionObserver(es => es.forEach(e => root.classList.toggle('hero-on', e.isIntersecting)), {rootMargin: '-64px 0px 0px 0px'}); io.observe(cta);
  };
  watch(); document.addEventListener('crt:cms', watch);
  // ...and while the page's closing card (with its own WhatsApp button) is on screen, so the two never show together (2026-12-23)
  let io2 = null;
  const watchEnd = () => {
    if(!('IntersectionObserver' in window)) return;
    const end = document.querySelector('main .pd-close2 a[href*="wa.me"], main .pd-pclose a[href*="wa.me"], main .pd-hello a[href*="wa.me"], main .pd-close2 a[href*="whatsapp.com"], main .pd-pclose a[href*="whatsapp.com"]');
    if(io2){ io2.disconnect(); io2 = null; }
    if(!end){ root.classList.remove('end-on'); return; }
    io2 = new IntersectionObserver(es => es.forEach(e => root.classList.toggle('end-on', e.isIntersecting)), {rootMargin: '-64px 0px 0px 0px'}); io2.observe(end);
  };
  watchEnd(); document.addEventListener('crt:cms', watchEnd);
  // ...and while any other WhatsApp button is on screen (package cards, home bands, offer cards): one WhatsApp button
  // in view at a time (owner rule, 2026-12-23 audit)
  let io3 = null; const seen = new Set();
  const watchAll = () => {
    if(!('IntersectionObserver' in window)) return;
    if(io3){ io3.disconnect(); seen.clear(); root.classList.remove('wa-on'); }
    const btns = [...document.querySelectorAll('main a[href*="wa.me"], main a[href*="whatsapp.com"]')].filter(a => a.matches('.btn, .pd-btn, .pd-op-wa, .pd-outline-light, .pd-octa'));
    if(!btns.length) return;
    io3 = new IntersectionObserver(es => { es.forEach(e => { if(e.isIntersecting) seen.add(e.target); else seen.delete(e.target); }); root.classList.toggle('wa-on', seen.size > 0); }, {rootMargin: '-64px 0px 0px 0px'});
    btns.forEach(b => io3.observe(b));
  };
  watchAll(); document.addEventListener('crt:cms', watchAll);
})();
// Sale lines under package prices (redesign/offer_prices.py, 2026-12-23): gone the day after the offer ends, even
// if the daily deploy has not rebuilt the page yet. Kigali date (UTC+2).
(function(){
  const today = new Date(Date.now() + 2 * 3600e3).toISOString().slice(0, 10);
  document.querySelectorAll('[data-pd-sale][data-end]').forEach(el => { if(today > el.dataset.end){ el.hidden = true; el.querySelectorAll('input[type="checkbox"]').forEach(i => { i.checked = false; i.dispatchEvent(new Event('change', {bubbles: true})); }); } });
})();
// Weddings page video (2026-12-23): plays in the same pop-up player as the case studies. Case pages have their own handler.
document.addEventListener('click', ev => {
  const b = ev.target.closest && ev.target.closest('.pd-wvideo button.vf'); if(!b || !window.crtVideoPop) return;
  ev.preventDefault(); window.crtVideoPop.open(b);
});
// Google ratings under "In our clients' words." (2026-12-23): numbers typed in admin -> Content -> Reviews & client
// logos -> Google ratings (site_content.google_reviews) show at once, without a rebuild. The page ships with the last
// built numbers (redesign/google_reviews.py), so nothing moves when they match. Same rules as the build.
(function(){
  const box = document.querySelector('.pd-gbadge[data-gr]'), CFG = window.CRT_CONFIG || {};
  if(!box || !CFG.SUPABASE_URL || !CFG.SUPABASE_ANON_KEY) return;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  fetch(CFG.SUPABASE_URL.replace(/\/$/, '') + '/rest/v1/site_content?select=value&key=eq.google_reviews', {headers: {...crtSbH(CFG.SUPABASE_ANON_KEY)}})
    .then(r => r.ok ? r.json() : []).then(rows => {
      const v = rows && rows[0] && rows[0].value; if(!Array.isArray(v)) return;   // nothing saved yet: keep the built numbers
      const shown = v.filter(x => x && x.name && +x.rating > 0 && +x.count > 0 && /^https:\/\//.test(x.url || ''));
      box.innerHTML = shown.map(x => `<a class="pd-gbadge-i" href="${esc(x.url)}" target="_blank" rel="noopener" data-track="google_reviews"><span class="st" aria-hidden="true">★★★★★</span><b>${(+x.rating).toFixed(1)}</b> on Google`
        + (shown.length > 1 ? `<span class="d"> · </span><span class="who">${esc(x.name)}</span>` : '')
        + `<span class="n"> · ${+x.count >= 5 ? (+x.count) + ' reviews' : 'See on Google'} ›</span></a>`).join('');
    }).catch(() => {});
})();
