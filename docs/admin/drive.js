/* Dashboard v3 (2026-12-07), Google Drive style: the behaviour that goes with drive.css.
   · a "New" button with one menu for everything you can create
   · the search bar searches the section you are in
   · the menu button folds the sidebar to icons (remembered on this device)
   · top right: light/dark, settings, the website and your account (with Sign out)
   It only adds controls; every action runs through the buttons the dashboard already has. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const root = document.documentElement;
  const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const ICO = {
    plus: '<path d="M12 5v14M5 12h14"/>',
    burger: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    lead: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5"/>',
    mail: '<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="M4 7l8 6 8-6"/>',
    tag: '<path d="M3.5 12.5V4.5h8l9 9-8 8z"/><circle cx="8" cy="9" r="1.4"/>',
    work: '<rect x="3.5" y="5" width="17" height="14" rx="2"/><path d="M3.5 15l5-4.5 4 3.5 3-2.5 5 4"/><circle cx="15.5" cy="9" r="1.5"/>',
    bill: '<path d="M6 3.5h12v17l-3-2-3 2-3-2-3 2z"/><path d="M9 8.5h6M9 12h6"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
    moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    site: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.6 3.5 5.4 3.5 8.5s-1 5.9-3.5 8.5c-2.5-2.6-3.5-5.4-3.5-8.5s1-5.9 3.5-8.5z"/>',
    out: '<path d="M14 4.5h4.5v15H14M10 8l-4 4 4 4M6 12h9"/>'
  };
  const app = $('#view-app'), bar = $('.appbar'), side = $('.sidebar'), cmd = $('.appbar .cmd');
  if(!app || !bar || !side || !cmd) return;

  // the sidebar logo follows the theme (the colour logo on light, the white one on dark)
  const logo = () => { const img = $('.sidebar .brand img'); if(img) img.src = root.dataset.theme === 'dark' ? '../assets/crt-logo-white.svg' : '../assets/crt-logo.svg'; };
  new MutationObserver(() => { logo(); themeBtn(); }).observe(root, {attributes: true, attributeFilter: ['data-theme']});

  // ---- menus (the New menu and the account menu)
  let menu = null;
  const close = () => { if(menu){ menu.remove(); menu = null; document.querySelectorAll('[aria-expanded="true"]').forEach(b => b.setAttribute('aria-expanded', 'false')); } };
  function open(btn, html, align){
    const was = menu && menu.dataset.for === btn.id; close(); if(was) return;
    menu = document.createElement('div'); menu.className = 'drv-menu'; menu.setAttribute('role', 'menu'); menu.dataset.for = btn.id; menu.innerHTML = html;
    document.body.appendChild(menu); btn.setAttribute('aria-expanded', 'true');
    const r = btn.getBoundingClientRect(), w = menu.offsetWidth, h = menu.offsetHeight;
    let left = align === 'right' ? r.right - w : r.left, top = r.bottom + 6;
    if(top + h > innerHeight - 8) top = Math.max(8, r.top - h - 6);
    menu.style.left = Math.max(8, Math.min(left, innerWidth - w - 8)) + 'px'; menu.style.top = top + 'px';
    const first = menu.querySelector('button,a'); if(first) first.focus();
  }
  document.addEventListener('click', e => { if(menu && !e.target.closest('.drv-menu') && !e.target.closest('[aria-haspopup="menu"]')) close(); });
  document.addEventListener('keydown', e => {
    if(!menu) return;
    if(e.key === 'Escape'){ const b = document.getElementById(menu.dataset.for); close(); if(b) b.focus(); }
    if(e.key === 'ArrowDown' || e.key === 'ArrowUp'){ e.preventDefault(); const items = [...menu.querySelectorAll('button,a')], i = items.indexOf(document.activeElement); const n = items[(i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length]; if(n) n.focus(); }
  });
  window.addEventListener('resize', close);

  // ---- run an existing dashboard button, once it is on screen
  const shown = el => el && !el.closest('[hidden]') && el.offsetParent !== null;
  const tab = name => { const t = $(`.tab[data-tab="${name}"]`); if(t && !t.classList.contains('is-active')) t.click(); };
  function press(sel, tries = 30){ const el = [...document.querySelectorAll(sel)].find(shown); if(el){ el.click(); return; } if(tries > 0) setTimeout(() => press(sel, tries - 1), 100); }
  const NEW = [
    ['lead', 'Lead', ICO.lead, () => { const b = $('[data-action="new-lead"]'); if(b) b.click(); }],
    ['mail', 'Email', ICO.mail, () => { tab('inbox'); press('[data-mail="compose"]'); }],
    ['offer', 'Offer', ICO.tag, () => { tab('content'); press('[data-go="cms:offers"]'); setTimeout(() => press('[data-cm="add"]'), 150); }],
    ['work', 'Case study', ICO.work, () => { tab('cases'); press('[data-action="add-work"]'); }],
    ['bill', 'Invoice', ICO.bill, () => { tab('finance'); press('[data-fin="new-invoice"]'); }, () => { const f = $('.tab[data-tab="finance"]'); return f && !f.hidden && getComputedStyle(f).display !== 'none'; }]];

  // ---- New button, at the top of the sidebar
  const nb = document.createElement('button');
  nb.type = 'button'; nb.className = 'drv-new'; nb.id = 'drv-new'; nb.setAttribute('aria-haspopup', 'menu'); nb.setAttribute('aria-expanded', 'false');
  nb.innerHTML = svg(ICO.plus) + '<span>New</span>'; nb.title = 'Create something new (C)';
  const brand = $('.sidebar .brand'); (brand ? brand.after(nb) : side.prepend(nb));
  nb.addEventListener('click', () => open(nb, NEW.filter(x => !x[4] || x[4]()).map(([k, t, i]) => `<button type="button" role="menuitem" data-new="${k}">${svg(i)}${t}</button>`).join('')));
  document.addEventListener('click', e => { const b = e.target.closest('[data-new]'); if(!b) return; const it = NEW.find(x => x[0] === b.dataset.new); close(); if(it) it[3](); });

  // ---- top bar: menu button, search for this section, then the right-hand icons
  const burger = document.createElement('button');
  burger.type = 'button'; burger.className = 'drv-icon drv-burger'; burger.setAttribute('aria-label', 'Fold the sidebar'); burger.innerHTML = svg(ICO.burger);
  bar.prepend(burger);
  const mini = on => { root.classList.toggle('drv-mini', on); burger.setAttribute('aria-pressed', on ? 'true' : 'false'); try{ localStorage.setItem('crt-admin-mini', on ? '1' : '0'); }catch(e){} };
  burger.addEventListener('click', () => mini(!root.classList.contains('drv-mini')));
  try{ if(localStorage.getItem('crt-admin-mini') === '1') mini(true); }catch(e){}

  const right = document.createElement('div'); right.className = 'drv-right';
  right.innerHTML = `<button type="button" class="drv-icon" id="drv-theme" data-action="toggle-theme"></button>` +
    `<button type="button" class="drv-icon drv-hide-sm" data-tab="settings" aria-label="Settings" title="Settings">${svg(ICO.gear)}</button>` +
    `<a class="drv-icon drv-hide-sm" href="/" target="_blank" rel="noopener" aria-label="Open the website" title="Open the website">${svg(ICO.site)}</a>` +
    `<button type="button" class="drv-me" id="drv-me" aria-haspopup="menu" aria-expanded="false" aria-label="Your account"><span class="avatar"></span></button>`;
  bar.appendChild(right);
  function themeBtn(){ const b = $('#drv-theme'); if(!b) return; const dark = root.dataset.theme === 'dark'; b.innerHTML = svg(dark ? ICO.sun : ICO.moon); b.title = dark ? 'Light mode' : 'Dark mode'; b.setAttribute('aria-label', b.title); }
  const meAv = () => { const a = $('#me-avatar'), m = $('#drv-me .avatar'); if(a && m) m.textContent = a.textContent; };
  new MutationObserver(meAv).observe($('#me-avatar') || document.body, {childList: true, characterData: true, subtree: true});
  $('#drv-me').addEventListener('click', e => {
    const name = ($('#me-name') || {}).textContent || '', role = ($('#me-role') || {}).textContent || '', av = ($('#me-avatar') || {}).textContent || '';
    open(e.currentTarget, `<div class="drv-acct"><span class="avatar">${av.replace(/[<&]/g, '')}</span><b>${name.replace(/[<&]/g, '')}</b><small>${role.replace(/[<&]/g, '')}</small></div><hr>` +
      `<a role="menuitem" href="/" target="_blank" rel="noopener">${svg(ICO.site)}Open the website</a><button type="button" role="menuitem" data-tab="settings">${svg(ICO.gear)}Settings</button><hr>` +
      `<button type="button" role="menuitem" data-action="signout">${svg(ICO.out)}Sign out</button>`, 'right');
  });
  document.addEventListener('click', e => { if(e.target.closest('.drv-menu [data-tab],.drv-menu [data-action]')) setTimeout(close, 0); });

  // ---- one search bar you type into (like Drive). Leads, case studies and mail are searched from here (their own
  // boxes are hidden); in content and money it takes you to that section's own search box.
  const LABEL = {leads: 'Search leads', inbox: 'Search mail', content: 'Search content', cases: 'Search case studies', finance: 'Search money in and out', settings: 'Search leads'};
  const PROXY = {leads: '#search', cases: '#case-search', inbox: '#mail-q'};
  let cur = (document.querySelector('.tab.is-active') || {dataset: {}}).dataset.tab || 'leads';
  const q = document.createElement('form');
  q.className = 'cmd drv-q'; q.setAttribute('role', 'search');
  q.innerHTML = svg('<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>') + '<input type="search" autocomplete="off" spellcheck="false"><kbd>/</kbd>';
  cmd.replaceWith(q);
  const qi = q.querySelector('input');
  const field = () => { const p = $('#tab-' + cur); if(!p || PROXY[cur]) return null; return [...p.querySelectorAll('input[type="search"],input[placeholder^="Search"],input[placeholder^="Find"]')].find(shown) || null; };
  const target = () => PROXY[cur] ? $(PROXY[cur]) : null;
  const label = () => { const has = PROXY[cur] || field() || cur === 'content' || cur === 'finance'; qi.placeholder = has ? LABEL[cur] || 'Search' : 'Search leads'; qi.setAttribute('aria-label', qi.placeholder); const t = target(); qi.value = t ? t.value : ''; };
  q.addEventListener('submit', e => e.preventDefault());
  q.addEventListener('click', () => { if(document.activeElement !== qi) qi.focus(); });
  qi.addEventListener('focus', () => { const f = field(); if(f){ f.focus(); if(f.select) f.select(); } });
  qi.addEventListener('input', () => {
    if(!PROXY[cur] && !field()){
      // Content and Finance draw their own box a moment later: wait for it instead of jumping to Leads mid-typing
      if(cur === 'content' || cur === 'finance'){ const v = qi.value; setTimeout(() => { const f = field(); if(f){ f.value = v; f.dispatchEvent(new Event('input', {bubbles: true})); f.focus(); } }, 300); return; }
      tab('leads'); cur = 'leads'; label();
    }
    const t = target(); if(!t) return;
    t.value = qi.value; t.dispatchEvent(new Event('input', {bubbles: true}));
  });
  qi.addEventListener('keydown', e => { if(e.key === 'Escape' && qi.value){ qi.value = ''; qi.dispatchEvent(new Event('input')); } else if(e.key === 'Escape') qi.blur(); });
  // "/" and the old search shortcuts land here instead of the hidden boxes
  ['#search', '#case-search'].forEach(s => { const el = $(s); if(el) el.addEventListener('focus', () => { if(!shown(el)) qi.focus(); }); });
  document.addEventListener('click', e => { if(e.target.closest('[data-action="lt-clear"]')) setTimeout(label, 0); });
  document.addEventListener('crt:tab', e => { cur = e.detail; close(); setTimeout(label, 60); setTimeout(label, 500); });   // second pass: Content draws its own search box a little later

  // ---- keyboard: C opens New (like Drive), when not typing
  document.addEventListener('keydown', e => {
    if(e.metaKey || e.ctrlKey || e.altKey || (e.key !== 'c' && e.key !== 'C')) return;
    if(e.target.closest && e.target.closest('input,textarea,select,[contenteditable="true"],dialog')) return;
    if(app.hidden || shown($('.drawer.is-open'))) return;
    e.preventDefault(); nb.click();
  });

  logo(); themeBtn(); meAv(); label();
})();
