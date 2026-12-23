/* CRT admin: Analytics (2026-12-08).
   One page for the numbers that matter: how many people visit crt.rw, where they come from, which pages they read,
   how many contact you (enquiries, WhatsApp, calls, Book), and how much of that becomes work.
   Sources:  website traffic → Cloudflare Web Analytics, read on the server by public.site_traffic()
             contact clicks  → public.site_events (anonymous button clicks sent by site.js)
             enquiries/work  → public.leads and public.calls (already in the dashboard)
   Setup: redesign/admin-setup/analytics-setup.sql once, then Connect (main admin) with a read-only Cloudflare token. */
(function(){
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  // crt.rw on Cloudflare (not secret: they identify the account and the site, they don't give access)
  const CF_ACCOUNT = 'baac92341f22fb0a9b203345bfab4093', CF_SITE = 'c1b022860ae6459196d5fa4e21db0c1c';
  const TOKEN_URL = 'https://dash.cloudflare.com/profile/api-tokens?permissionGroupKeys=' + encodeURIComponent('[{"key":"account_analytics","type":"read"}]') + '&name=' + encodeURIComponent('CRT dashboard analytics') + '&accountId=' + CF_ACCOUNT;
  const CF_URL = 'https://dash.cloudflare.com/' + CF_ACCOUNT + '/web-analytics/overview?siteTag~in=' + CF_SITE;
  let A = null, esc = s => String(s == null ? '' : s), built = false, days = 30, busy = false;
  let status = null, traffic = null, events = null, calls = null, setupMissing = false;
  const cache = {};

  // ---------- helpers ----------
  const n = v => (Number(v) || 0).toLocaleString('en-US');
  const rwf = v => n(v) + ' RWF';
  const pct = (a, b) => b ? (Math.round(a / b * 1000) / 10) + '%' : '—';
  const DAY = 864e5;
  const since = d => new Date(Date.now() - d * DAY);
  const inRange = (iso, from, to) => { const t = new Date(iso).getTime(); return t >= from.getTime() && t < to.getTime(); };
  const missing = e => e && (/PGRST20[25]|42P01|42883/.test(e.code || '') || /does not exist|Could not find/i.test(e.message || ''));
  const region = (() => { try{ const d = new Intl.DisplayNames(['en'], {type: 'region'}); return c => { try{ return c && c.length === 2 ? d.of(c) : c; }catch(e){ return c; } }; }catch(e){ return c => c; } })();
  const dur = ms => { if(ms == null || !isFinite(ms)) return '—'; const m = Math.round(ms / 6e4); if(m < 60) return m + ' min'; const h = m / 60; if(h < 48) return (Math.round(h * 10) / 10) + ' h'; return Math.round(h / 24) + ' days'; };
  const median = a => { if(!a.length) return null; const s = a.slice().sort((x, y) => x - y), i = Math.floor(s.length / 2); return s.length % 2 ? s[i] : (s[i - 1] + s[i]) / 2; };
  const NAMES = {'/': 'Home', '/business/': 'For businesses', '/events/': 'Event coverage', '/weddings/': 'Weddings', '/work/': 'Our work', '/offers/': 'Offers', '/print/': 'Print', '/book/': 'Book', '/call/': 'Book a call', '/about/': 'About', '/guides/': 'Price guides', '/privacy/': 'Privacy', '/terms/': 'Terms'};
  const cleanPath = p => { p = String(p || '/').split(/[?#]/)[0].replace(/index\.html$/, ''); if(!p.endsWith('/') && !/\.[a-z0-9]+$/i.test(p)) p += '/'; return p || '/'; };
  const words = x => x.replace(/-/g, ' ').replace(/\b[a-z]/g, c => c.toUpperCase());
  const pageName = p => NAMES[p] || (p.startsWith('/work-') ? 'Work: ' + words(p.slice(6, -1)) : p.startsWith('/offer-') ? 'Offer: ' + words(p.slice(7, -1)) : p);
  function source(host){
    const h = String(host || '').toLowerCase().replace(/^www\./, '').trim();
    if(!h || h === 'direct') return 'Direct, apps and bookmarks';
    if(/(^|\.)crt\.rw$|^localhost|^127\.|^0\.0\.0\.0/.test(h)) return null;   // your own site and test previews
    if(/google/.test(h)) return 'Google'; if(/instagram/.test(h)) return 'Instagram'; if(/facebook|^fb\.|^m\.me$/.test(h)) return 'Facebook';
    if(/linkedin|lnkd\.in/.test(h)) return 'LinkedIn'; if(/^t\.co$|twitter|^x\.com$/.test(h)) return 'X (Twitter)'; if(/whatsapp|wa\.me/.test(h)) return 'WhatsApp';
    if(/bing\./.test(h)) return 'Bing'; if(/tiktok/.test(h)) return 'TikTok'; if(/chatgpt|openai|perplexity|claude\.ai|gemini/.test(h)) return 'AI assistants';
    return h;
  }
  function leadSource(s){
    const raw = String(s || '').split(' · via ')[0].trim().toLowerCase();
    if(!raw || raw === 'direct' || raw === 'unknown') return 'Direct or not known';
    if(/facebook \/ instagram ad|fbclid/.test(raw)) return 'Facebook / Instagram ads'; if(/google ad/.test(raw)) return 'Google ads';
    if(raw.includes(' / ')) return 'Campaign: ' + raw;
    return source(raw) || 'Direct or not known';
  }
  const KIND = [['whatsapp', 'WhatsApp', /whatsapp|(^|_)wa(_|$)/], ['call', 'Call', /call|phone|tel/], ['email', 'Email', /mail/], ['book', 'Book', /book/]];
  const kindOf = name => { for(const [k, , re] of KIND) if(re.test(name)) return k; return 'other'; };
  const label = name => { const s = String(name || '').replace(/^link_/, '').replace(/_/g, ' '); return s.charAt(0).toUpperCase() + s.slice(1); };
  function bars(rows, opt = {}){
    rows = rows.filter(r => r[1] > 0); if(!rows.length) return `<p class="muted small">${esc(opt.empty || 'Nothing yet for this period.')}</p>`;
    const max = Math.max(...rows.map(r => r[1]));
    return '<ul class="an-bars">' + rows.slice(0, opt.limit || 8).map(([k, v, sub]) => `<li><span class="an-l" title="${esc(k)}">${esc(k)}</span><span class="an-v">${n(v)}${sub ? `<small>${esc(sub)}</small>` : ''}</span><i style="--w:${Math.max(2, Math.round(v / max * 100))}%"></i></li>`).join('') + '</ul>';
  }
  const group = (list, key, val = () => 1) => { const m = new Map(); list.forEach(x => { const k = key(x); if(k == null) return; m.set(k, (m.get(k) || 0) + val(x)); }); return [...m.entries()].sort((a, b) => b[1] - a[1]); };

  // ---------- data ----------
  async function loadStatus(){
    if(!A.LIVE){ status = {connected: false, demo: true}; return; }
    const {data, error} = await A.sb.rpc('analytics_status');
    if(error){ if(missing(error)){ setupMissing = true; status = {connected: false}; return; } throw error; }
    setupMissing = false; status = data || {connected: false};
  }
  async function loadTraffic(){
    traffic = null; if(!A.LIVE || !status || !status.connected) return;
    if(cache['t' + days] && Date.now() - cache['t' + days].at < 5 * 6e4){ traffic = cache['t' + days].v; return; }
    const {data, error} = await A.sb.rpc('site_traffic', {days});
    if(error){ traffic = {error: 'db', detail: error.message}; return; }
    traffic = data; if(data && !data.error && !(data.cf && data.cf.errors)) cache['t' + days] = {at: Date.now(), v: data};
  }
  async function loadEvents(){
    events = null; if(!A.LIVE) return;
    const {data, error} = await A.sb.from('site_events').select('name,path,device,at').gte('at', since(days * 2).toISOString()).order('at', {ascending: false}).limit(20000);
    if(error){ events = missing(error) ? 'missing' : null; if(missing(error)) setupMissing = true; return; }
    events = data || [];
  }
  async function loadCalls(){
    calls = null; if(!A.LIVE) return;
    const {data, error} = await A.sb.from('calls').select('status,starts_at,created_at').gte('created_at', since(days * 2).toISOString()).limit(2000);
    calls = error ? null : (data || []);
  }
  async function refresh(force){
    if(busy) return; busy = true;
    if(force) Object.keys(cache).forEach(k => delete cache[k]);
    $('#an-body').classList.add('is-loading');
    try{ await loadStatus(); await Promise.all([loadTraffic(), loadEvents(), loadCalls()]); }
    catch(e){ A.fail(e); }
    busy = false; $('#an-body').classList.remove('is-loading'); paint();
  }

  // ---------- numbers ----------
  function cf(){ const t = traffic && !traffic.error && traffic.cf && traffic.cf.data && traffic.cf.data.viewer && traffic.cf.data.viewer.accounts && traffic.cf.data.viewer.accounts[0]; return t || null; }
  function enquiries(from, to){ return (A.leads() || []).filter(l => !/^\/review\//.test(l.page || '') && inRange(l.created_at, from, to)); }

  function paint(){
    const to = new Date(), from = since(days), pfrom = since(days * 2);
    $$('[data-an-days]').forEach(b => b.classList.toggle('is-active', +b.dataset.anDays === days));
    const T = cf(), L = enquiries(from, to), Lp = enquiries(pfrom, from);
    const visits = T && T.total && T.total[0] ? T.total[0].sum.visits : null, views = T && T.total && T.total[0] ? T.total[0].count : null;
    const ev = Array.isArray(events) ? events.filter(e => inRange(e.at, from, to)) : null;
    const evp = Array.isArray(events) ? events.filter(e => inRange(e.at, pfrom, from)) : null;
    const contact = list => list.filter(e => kindOf(e.name) !== 'other').length;
    const won = L.filter(l => l.status === 'booked'), lost = L.filter(l => l.status === 'lost');
    const replies = L.filter(l => l.replied_at).map(l => new Date(l.replied_at) - new Date(l.created_at)).filter(x => x >= 0);
    const delta = (a, b) => b ? ((a - b) >= 0 ? '+' : '−') + Math.abs(Math.round((a - b) / b * 100)) + '% vs previous ' + days + ' days' : (a ? 'New this period' : 'No change');

    $('#an-kpis').innerHTML = [
      ['Visits', visits == null ? '—' : n(visits), visits == null ? (!A.LIVE ? 'Live dashboard only' : status && status.connected ? 'Loading or unavailable' : 'Connect Cloudflare below') : n(views) + ' page views'],
      ['Enquiries', n(L.length), delta(L.length, Lp.length)],
      ['Enquiry rate', visits ? pct(L.length, visits) : '—', 'Enquiries ÷ visits'],
      ['Contact clicks', ev ? n(contact(ev)) : '—', ev ? delta(contact(ev), contact(evp)) : 'Starts after setup'],
      ['Work won', n(won.length), won.length ? rwf(won.reduce((s, l) => s + (Number(l.value_rwf) || 0), 0)) : (won.length + lost.length ? pct(won.length, won.length + lost.length) + ' win rate' : 'From this period’s enquiries')],
      ['Reply time', dur(median(replies)), replies.length ? 'Median, ' + replies.length + ' replied' : 'No replies logged yet']
    ].map(([k, v, s]) => `<div class="kpi"><span>${k}</span><strong>${v}</strong><small>${esc(s)}</small></div>`).join('');

    // traffic
    const conn = $('#an-connect');
    conn.hidden = !status || !!status.demo || !!(status.connected && !setupMissing); if(!conn.hidden) conn.innerHTML = connectCard();
    const tErr = traffic && (traffic.error || (traffic.cf && traffic.cf.errors));
    $('#an-traffic-note').innerHTML = !status || !status.connected ? '' : tErr ? `<p class="notice small">Cloudflare didn’t answer: ${esc(traffic.error === 'cloudflare' ? 'status ' + traffic.status + '. ' + String(traffic.detail || '').slice(0, 160) : traffic.cf && traffic.cf.errors ? traffic.cf.errors[0].message : traffic.detail || traffic.error)}. ${status.owner ? 'Check the token in Connect below.' : 'Ask the main admin to check the Cloudflare token.'}</p>` : '';
    $('#an-chart').innerHTML = T ? chart(T.days || [], from, to) : placeholder();
    const pages = new Map(); (T && T.pages || []).forEach(r => { const p = cleanPath(r.dimensions.k); if(/^\/(admin|preview)\//.test(p)) return; pages.set(p, (pages.get(p) || 0) + r.count); });   // skip the team's own dashboard
    $('#an-pages').innerHTML = T ? bars([...pages.entries()].sort((a, b) => b[1] - a[1]).map(([p, v]) => [pageName(p), v, '']), {limit: 10}) : placeholder();
    const refs = group((T && T.refs || []).map(r => [source(r.dimensions.k), r.sum.visits]).filter(r => r[0]), r => r[0], r => r[1]);
    $('#an-refs').innerHTML = T ? bars(refs, {limit: 8}) : placeholder();
    $('#an-where').innerHTML = T ? `<h3>Countries</h3>${bars((T.countries || []).map(r => [region(r.dimensions.k), r.sum.visits]), {limit: 6})}<h3>Devices</h3>${bars((T.devices || []).map(r => [label(r.dimensions.k), r.sum.visits]), {limit: 3})}` : placeholder();
    $('#an-speed').innerHTML = T ? speed(T.vitals && T.vitals[0]) : placeholder();

    // contact clicks
    if(ev === null) $('#an-clicks').innerHTML = A.LIVE ? (events === 'missing' ? '<p class="muted small">Starts counting once <code>analytics-setup.sql</code> has been run (see below).</p>' : '<p class="muted small">Couldn’t load the clicks.</p>') : '<p class="muted small">Shows in the live dashboard.</p>';
    else {
      const byKind = KIND.map(([k, l]) => [l, ev.filter(e => kindOf(e.name) === k).length]);
      const byPage = group(ev.filter(e => kindOf(e.name) !== 'other'), e => pageName(cleanPath(e.path)));
      const byBtn = group(ev, e => label(e.name));
      $('#an-clicks').innerHTML = `<div class="an-split"><div><h3>By button</h3>${bars(byKind, {empty: 'No contact clicks yet.'})}</div><div><h3>From which page</h3>${bars(byPage, {limit: 6, empty: 'No contact clicks yet.'})}</div></div><details class="an-more"><summary>Every button</summary>${bars(byBtn, {limit: 30})}</details>`;
    }

    // enquiries and work
    $('#an-services').innerHTML = bars(group(L, l => (l.service || 'Not given').replace(/\s+/g, ' ').trim()), {limit: 8, empty: 'No enquiries in this period.'});
    $('#an-sources').innerHTML = bars(group(L, l => leadSource(l.source)), {limit: 8, empty: 'No enquiries in this period.'})
      + `<h3>Sent from</h3>` + bars(group(L, l => l.page ? pageName(cleanPath(l.page)) : 'Added in the dashboard'), {limit: 6, empty: 'No enquiries in this period.'});
    const all = A.leads() || [], open = s => all.filter(l => l.status === s);
    const today = new Date().toISOString().slice(0, 10);
    const overdue = all.filter(l => l.follow_up && l.follow_up < today && !['booked', 'lost'].includes(l.status));
    const val = list => list.reduce((s, l) => s + (Number(l.value_rwf) || 0), 0);
    const C = Array.isArray(calls) ? calls.filter(c => inRange(c.created_at, from, to)) : null;
    $('#an-pipe').innerHTML = `<ul class="an-pipe">${[['new', 'New, not answered'], ['replied', 'Replied'], ['quoted', 'Quoted']].map(([s, l]) => `<li class="st-${s}"><b>${n(open(s).length)}</b><span>${l}</span>${val(open(s)) ? `<small>${rwf(val(open(s)))}</small>` : ''}</li>`).join('')}</ul>
      <p class="small ${overdue.length ? 'an-warn' : 'muted'}">${overdue.length ? `${overdue.length} follow-up${overdue.length > 1 ? 's are' : ' is'} overdue. <button type="button" class="link" data-an="leads">Open Leads</button>` : 'No overdue follow-ups.'}</p>
      <h3>This period</h3><ul class="an-facts"><li><b>${n(won.length)}</b> won</li><li><b>${n(lost.length)}</b> lost</li><li><b>${won.length + lost.length ? pct(won.length, won.length + lost.length) : '—'}</b> win rate</li>${C ? `<li><b>${n(C.length)}</b> call${C.length === 1 ? '' : 's'} booked</li><li><b>${n(C.filter(c => c.status === 'done').length)}</b> done</li>` : ''}</ul>`;
    $('#an-range').textContent = from.toLocaleDateString('en-GB', {day: 'numeric', month: 'short'}) + ' – ' + to.toLocaleDateString('en-GB', {day: 'numeric', month: 'short', year: 'numeric'});
  }
  const placeholder = () => `<p class="muted small">${!A.LIVE ? 'Shows in the live dashboard.' : status && status.connected ? (traffic ? 'No data.' : 'Loading…') : 'Connect Cloudflare to see this.'}</p>`;
  function chart(rows, from, to){
    const m = new Map(rows.map(r => [r.dimensions.date, r])), out = [];
    for(let t = new Date(from.toISOString().slice(0, 10) + 'T00:00:00Z'); t <= to; t = new Date(t.getTime() + DAY)){ const k = t.toISOString().slice(0, 10), r = m.get(k); out.push([k, r ? r.sum.visits : 0, r ? r.count : 0]); }
    const max = Math.max(1, ...out.map(o => o[1])), total = out.reduce((s, o) => s + o[1], 0);
    const lab = k => new Date(k + 'T12:00:00Z').toLocaleDateString('en-GB', {day: 'numeric', month: 'short'});
    return `<div class="an-cols" role="img" aria-label="Visits per day: ${n(total)} visits over ${out.length} days, busiest day ${n(max)}">
      <span class="an-max">${n(max)}</span>${out.map(([k, v, c]) => `<b style="--h:${v ? Math.max(2, Math.round(v / max * 100)) : 0}%" title="${lab(k)}: ${n(v)} visits, ${n(c)} page views"></b>`).join('')}</div>
      <div class="an-cols-x"><span>${lab(out[0][0])}</span><span>${lab(out[Math.floor(out.length / 2)][0])}</span><span>${lab(out[out.length - 1][0])}</span></div>`;
  }
  function speed(v){
    if(!v || !v.quantiles || !v.count) return '<p class="muted small">Not enough visits measured yet.</p>';
    const q = v.quantiles, rate = (x, good, poor) => x == null ? '' : x <= good ? 'good' : x <= poor ? 'mid' : 'poor', word = {good: 'Good', mid: 'Needs work', poor: 'Poor'};
    const lcp = q.largestContentfulPaintP75 != null ? q.largestContentfulPaintP75 / 1e6 : null, inp = q.interactionToNextPaintP75 != null ? q.interactionToNextPaintP75 / 1e3 : null, cls = q.cumulativeLayoutShiftP75;
    const row = (name, what, val, r) => `<li class="an-vital ${r}"><span><b>${name}</b><small>${what}</small></span><strong>${val}</strong><em>${word[r] || ''}</em></li>`;
    return `<ul class="an-vitals">${row('Main image shows', 'Largest Contentful Paint', lcp == null ? '—' : lcp.toFixed(1) + ' s', rate(lcp, 2.5, 4))}${row('Responds to taps', 'Interaction to Next Paint', inp == null ? '—' : Math.round(inp) + ' ms', rate(inp, 200, 500))}${row('Layout stays still', 'Cumulative Layout Shift', cls == null ? '—' : (+cls).toFixed(2), rate(cls, .1, .25))}</ul><p class="muted small">What 3 in 4 real visitors experienced, from ${n(v.count)} page loads.</p>`;
  }
  function connectCard(){
    const own = status && status.owner != null ? status.owner : !!(A.me && A.me.role === 'owner'), s1 = setupMissing;
    return `<h2>Connect the numbers</h2>
      <ol class="an-steps">
        <li class="${s1 ? '' : 'is-done'}"><b>Turn on Analytics in Supabase</b>${s1 ? `<p class="small muted">Once only. Supabase → SQL Editor → New query → paste the file → Run.</p><div class="row-start"><button type="button" class="btn secondary small" data-an="copy-sql">Copy the setup file</button><a class="link small" href="analytics-setup.sql" target="_blank" rel="noopener">View it</a></div>` : '<p class="small muted">Done.</p>'}</li>
        <li class="${status && status.connected ? 'is-done' : ''}"><b>Connect Cloudflare</b>${!own ? '<p class="small muted">The main admin connects this.</p>' : `<p class="small muted"><a href="${TOKEN_URL}" target="_blank" rel="noopener">Create a read-only token ↗</a> (Account → Account Analytics → Read, for your account), then paste it here. It’s kept locked on the server; nobody can read it back.</p>
          <form id="an-conn" class="an-conn" autocomplete="off"><div class="field"><label for="an-token">Cloudflare API token</label><input id="an-token" type="password" autocomplete="off" spellcheck="false" placeholder="${status && status.connected ? 'Saved. Paste a new one to replace it' : 'Paste the token'}"${s1 ? ' disabled' : ''}></div>
          <details><summary class="small">Account and site</summary><div class="field"><label for="an-acct">Account ID</label><input id="an-acct" value="${esc(status && status.account || CF_ACCOUNT)}" spellcheck="false"></div><div class="field"><label for="an-site">Site tag (crt.rw)</label><input id="an-site" value="${esc(status && status.site || CF_SITE)}" spellcheck="false"></div></details>
          <div class="row-start"><button class="btn small" type="submit"${s1 ? ' disabled' : ''}>Save and load</button>${status && status.connected ? '<button type="button" class="link small" data-an="disconnect">Disconnect</button>' : ''}</div></form>`}</li>
      </ol>`;
  }

  // ---------- page ----------
  function build(){
    const box = $('#tab-analytics'); if(!box) return;
    box.innerHTML = `<div class="page-head"><div><h1>Analytics</h1><p class="muted">Who visits crt.rw, where they come from, and how many become enquiries and work. <span id="an-range" class="an-range"></span></p></div>
        <div class="head-actions"><div class="seg" role="group" aria-label="Period">${[7, 30, 90].map(d => `<button class="seg-btn" type="button" data-an-days="${d}">${d} days</button>`).join('')}</div>
        <button type="button" class="btn secondary small" data-an="refresh">Refresh</button></div></div>
      <div id="an-body">
      <div class="kpis an-kpis" id="an-kpis"></div>
      <div class="panel an-connect" id="an-connect" hidden></div>
      <div class="an-grid">
        <div class="panel an-wide"><div class="an-h"><h2>Visits per day</h2><a class="link small" href="${CF_URL}" target="_blank" rel="noopener">Open Cloudflare ↗</a></div><div id="an-traffic-note"></div><div id="an-chart"></div><p class="muted small">Counted by Cloudflare for every visitor, no cookies. Includes your team’s own visits.</p></div>
        <div class="panel"><h2>Most read pages</h2><div id="an-pages"></div></div>
        <div class="panel"><h2>Where visitors come from</h2><div id="an-refs"></div></div>
        <div class="panel an-wide"><h2>Contact clicks <span class="muted small">WhatsApp, Call, Email and Book buttons</span></h2><div id="an-clicks"></div></div>
        <div class="panel"><h2>What people ask for</h2><div id="an-services"></div></div>
        <div class="panel"><h2>How enquirers found you</h2><div id="an-sources"></div></div>
        <div class="panel"><h2>Pipeline</h2><div id="an-pipe"></div></div>
        <div class="panel"><h2>Countries and devices</h2><div id="an-where"></div></div>
        <div class="panel an-wide"><h2>Page speed for real visitors</h2><div id="an-speed"></div></div>
      </div></div>`;
    box.addEventListener('click', onClick);
    box.addEventListener('submit', onSubmit);
  }
  async function onClick(e){
    const d = e.target.closest('[data-an-days]'); if(d){ days = +d.dataset.anDays; try{ localStorage.setItem('crt-an-days', days); }catch(x){} paint(); refresh(); return; }
    const b = e.target.closest('[data-an]'); if(!b) return;
    const a = b.dataset.an;
    if(a === 'refresh') return refresh(true);
    if(a === 'leads'){ const t = document.querySelector('.tab[data-tab="leads"]'); if(t) t.click(); return; }
    if(a === 'copy-sql'){
      try{ const sql = await (await fetch('analytics-setup.sql', {cache: 'no-store'})).text(); await navigator.clipboard.writeText(sql); A.toast('Copied. Paste it in Supabase → SQL Editor and click Run, then come back and Refresh.'); }
      catch(x){ window.open('analytics-setup.sql', '_blank', 'noopener'); }
      return;
    }
    if(a === 'disconnect'){
      if(!confirm('Disconnect Cloudflare? The traffic numbers stop showing until you connect again.')) return;
      const {data, error} = await A.sb.rpc('remove_analytics_keys'); if(error){ A.fail(error); return; }
      status = data; traffic = null; Object.keys(cache).forEach(k => delete cache[k]); paint(); A.toast('Cloudflare disconnected');
    }
  }
  async function onSubmit(e){
    if(e.target.id !== 'an-conn') return; e.preventDefault();
    const token = $('#an-token').value.trim(), account = $('#an-acct').value.trim(), site = $('#an-site').value.trim();
    if(!token && !(status && status.connected)){ A.toast('Paste the Cloudflare token first'); $('#an-token').focus(); return; }
    const {data, error} = await A.sb.rpc('save_analytics_keys', {token, account, site});
    if(error){ const m = {bad_token: 'That doesn’t look like a Cloudflare API token.', bad_account: 'The account ID should be 32 letters and numbers.', bad_site: 'The site tag should be 32 letters and numbers.', owner_only: 'Only the main admin can connect Cloudflare.'}[(error.message || '').trim()]; if(m) A.toast(m); else A.fail(error); return; }
    status = data; $('#an-token').value = ''; A.toast('Cloudflare connected. Loading the numbers…'); refresh(true);
  }
  function open(){
    if(!A) return;
    if(!built){ built = true; try{ days = [7, 30, 90].includes(+localStorage.getItem('crt-an-days')) ? +localStorage.getItem('crt-an-days') : 30; }catch(x){} build(); }
    paint(); refresh();
  }
  document.addEventListener('crt:tab', e => { if(e.detail === 'analytics') open(); });
  const ready = () => { A = window.CRT_ADMIN; esc = A.esc; if(!A.isAdmin()) $$('[data-tab="analytics"]').forEach(el => el.hidden = true); };
  if(window.CRT_ADMIN) ready(); else document.addEventListener('crt:ready', ready);
})();
