// Reviews carousel (2026-11-29). Turns the "In our clients' words" cards that site.js draws from /admin
// into a swipeable row with arrows, a quote mark, an initials avatar, a service tag and a "Leave a review" card.
// Layout inspired by 250brands.com. Loaded after site.js by the deploy workflow (overlay/ folder in the repo).
(function(){
  const sec = document.querySelector('[data-testimonials]');
  const list = sec && sec.querySelector('[data-testimonials-list]');
  if(!list) return;
  sec.classList.add('rvx');

  const ICON = {
    quote: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M13 8c-4.4 1.6-7 5.3-7 10.2V24h7.4v-7.3H9.7c.1-2.9 1.6-5 4.3-6.2L13 8zm13 0c-4.4 1.6-7 5.3-7 10.2V24h7.4v-7.3h-3.7c.1-2.9 1.6-5 4.3-6.2L26 8z"/></svg>',
    prev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
    next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>'
  };

  // Heading row: title on the left, arrows on the right
  const h = sec.querySelector('.hx-words-h');
  const head = document.createElement('div'); head.className = 'rvx-head';
  const titles = document.createElement('div');
  const kicker = document.createElement('span'); kicker.className = 'rvx-kicker'; kicker.textContent = 'Reviews';
  titles.appendChild(kicker); if(h) titles.appendChild(h);
  const nav = document.createElement('div'); nav.className = 'rvx-nav';
  const btn = (dir, label) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'rvx-btn'; b.setAttribute('aria-label', label); b.innerHTML = ICON[dir]; nav.appendChild(b); return b; };
  const prev = btn('prev', 'Previous reviews'), next = btn('next', 'Next reviews');
  head.append(titles, nav);
  sec.insertBefore(head, list);

  list.setAttribute('tabindex', '0');
  list.setAttribute('aria-label', 'Client reviews, scroll sideways for more');
  if(h && !h.id) h.id = 'rvx-title';
  if(h) list.setAttribute('aria-labelledby', h.id);

  const bar = document.createElement('div'); bar.className = 'rvx-bar'; bar.setAttribute('aria-hidden', 'true');
  const fill = document.createElement('i'); bar.appendChild(fill);
  list.after(bar);

  // Which service a review belongs to: its own tag from /admin, else the showcase tab that lists the work it links to
  const panels = [...document.querySelectorAll('.hx-panel[data-works]')];
  const tabName = id => { const t = document.querySelector('[aria-controls="' + id + '"]'); return t ? t.textContent.trim() : ''; };
  const slug = href => { try{ return new URL(href, location.href).pathname.replace(/index\.html$/, '').replace(/^.*?(\/work-[^/]+\/)$/, '$1'); }catch(e){ return ''; } };
  function service(card){
    const own = card.querySelector('.rv3-tag');
    if(own && own.textContent.trim()) return {name: own.textContent.trim(), key: ''};
    const a = card.querySelector('.rv3-link'); if(!a) return null;
    const p = panels.find(x => x.dataset.works.split(' ').includes(slug(a.getAttribute('href'))));
    return p ? {name: tabName(p.id), key: p.dataset.hx || ''} : null;
  }

  const initials = n => n.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
  const tone = n => { let s = 0; for(const ch of n) s = (s * 31 + ch.charCodeAt(0)) >>> 0; return 't' + (s % 4); };

  function enhance(card){
    if(card.dataset.rvx) return; card.dataset.rvx = '1';
    const top = card.querySelector('.rv3-top');
    const svc = service(card);
    const ownTag = card.querySelector('.rv3-tag'); if(ownTag) ownTag.remove();
    if(top){ const m = document.createElement('span'); m.className = 'rvx-mark'; m.innerHTML = ICON.quote; top.prepend(m); }
    const foot = card.querySelector('.rv3-foot'), who = card.querySelector('.rv3-who strong');
    if(foot && who){
      const av = document.createElement('span'); av.className = 'rvx-av ' + tone(who.textContent); av.setAttribute('aria-hidden', 'true'); av.textContent = initials(who.textContent);
      foot.prepend(av);
      const side = document.createElement('div'); side.className = 'rvx-side';
      if(svc && svc.name){ const t = document.createElement('span'); t.className = 'rvx-tag' + (svc.key ? ' k-' + svc.key : ''); t.textContent = svc.name; side.appendChild(t); }
      const link = foot.querySelector('.rv3-link'); if(link) side.appendChild(link);
      if(side.childElementCount) foot.appendChild(side);
    }
  }

  function askCard(){
    let ask = list.querySelector('.rvx-ask');
    const cards = list.querySelectorAll('.rv3-card');
    if(!cards.length){ if(ask) ask.remove(); sec.classList.remove('has-ask'); return; }
    if(!ask){
      const line = sec.querySelector('.rv3-ask-line a');
      ask = document.createElement('li'); ask.className = 'rvx-ask'; ask.dataset.static = ''; ask.dataset.ask = '';
      ask.innerHTML = '<b>Worked with CRT?</b><p>Tell others how it went. It takes two minutes and helps a lot.</p><a>Leave a review <span aria-hidden="true">›</span></a>';
      const a = ask.querySelector('a'); a.href = line ? line.getAttribute('href') : 'review/index.html'; a.dataset.track = 'home_review_card';
      list.appendChild(ask);
    }
    sec.classList.add('has-ask');
  }

  function update(){
    const max = list.scrollWidth - list.clientWidth;
    sec.classList.toggle('no-scroll', max <= 2);
    const w = list.scrollWidth ? list.clientWidth / list.scrollWidth : 1;
    fill.style.width = (w * 100) + '%';
    fill.style.left = (max > 0 ? (list.scrollLeft / max) * (1 - w) * 100 : 0) + '%';
    prev.setAttribute('aria-disabled', String(list.scrollLeft <= 2));
    next.setAttribute('aria-disabled', String(list.scrollLeft >= max - 2));
  }

  let target = null;   // where the last arrow click is heading, so quick repeated clicks each move one card
  function step(dir){
    const first = list.querySelector('.rv3-card, .rvx-ask'); if(!first) return;
    const gap = parseFloat(getComputedStyle(list).columnGap) || 16, s = first.getBoundingClientRect().width + gap;
    const max = list.scrollWidth - list.clientWidth;
    const from = target !== null && Math.abs(list.scrollLeft - target) > 2 ? target : list.scrollLeft;
    target = Math.max(0, Math.min(max, (Math.round(from / s) + dir) * s));
    list.scrollTo({left: target, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
  }
  list.addEventListener('scrollend', () => { target = null; });
  prev.addEventListener('click', () => { if(prev.getAttribute('aria-disabled') !== 'true') step(-1); });
  next.addEventListener('click', () => { if(next.getAttribute('aria-disabled') !== 'true') step(1); });
  list.addEventListener('keydown', e => { const d = {ArrowRight: 1, ArrowLeft: -1}[e.key]; if(d && e.target === list){ e.preventDefault(); step(d); } });
  list.addEventListener('scroll', () => requestAnimationFrame(update), {passive: true});
  window.addEventListener('resize', () => requestAnimationFrame(update));

  let busy = false;
  function refresh(){
    if(busy) return; busy = true;
    list.querySelectorAll('.rv3-card').forEach(enhance);
    askCard();
    busy = false;
    requestAnimationFrame(update);
  }
  new MutationObserver(refresh).observe(list, {childList: true});
  refresh();
})();
