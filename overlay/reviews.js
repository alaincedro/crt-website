// Reviews gallery (2026-11-29), Apple-style. Turns the "In our clients' words" cards that site.js draws from /admin
// into a swipeable row: service eyebrow, the quote, the person, a quiet initials badge, and a "Leave a review" card.
// Arrow buttons sit under the row. Loaded after site.js by the deploy workflow (overlay/ folder in the repo).
(function(){
  const sec = document.querySelector('[data-testimonials]');
  const list = sec && sec.querySelector('[data-testimonials-list]');
  if(!list) return;
  sec.classList.add('rvx');

  const ICON = {
    prev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5.5L8 12l6.5 6.5"/></svg>',
    next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 5.5L16 12l-6.5 6.5"/></svg>'
  };

  const h = sec.querySelector('.hx-words-h');
  list.setAttribute('tabindex', '0');
  list.setAttribute('aria-label', 'Client reviews, scroll sideways for more');
  if(h){ if(!h.id) h.id = 'rvx-title'; list.setAttribute('aria-labelledby', h.id); }

  // Arrow buttons under the row
  const nav = document.createElement('div'); nav.className = 'rvx-nav';
  const btn = (dir, label) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'rvx-btn'; b.setAttribute('aria-label', label); b.innerHTML = ICON[dir]; nav.appendChild(b); return b; };
  const prev = btn('prev', 'Previous reviews'), next = btn('next', 'Next reviews');
  list.after(nav);

  // Which service a review belongs to: its own tag from /admin, else the showcase tab that lists the work it links to
  const panels = [...document.querySelectorAll('.hx-panel[data-works]')];
  const tabName = id => { const t = document.querySelector('[aria-controls="' + id + '"]'); return t ? t.textContent.trim() : ''; };
  const slug = href => { try{ return new URL(href, location.href).pathname.replace(/index\.html$/, '').replace(/^.*?(\/work-[^/]+\/)$/, '$1'); }catch(e){ return ''; } };
  function service(card){
    const own = card.querySelector('.rv3-tag');
    if(own && own.textContent.trim()) return own.textContent.trim();
    const a = card.querySelector('.rv3-link'); if(!a) return '';
    const p = panels.find(x => x.dataset.works.split(' ').includes(slug(a.getAttribute('href'))));
    return p ? tabName(p.id) : '';
  }

  const initials = n => n.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();

  function enhance(card){
    if(card.dataset.rvx) return; card.dataset.rvx = '1';
    const top = card.querySelector('.rv3-top');
    const svc = service(card);
    const ownTag = card.querySelector('.rv3-tag'); if(ownTag) ownTag.remove();
    if(top && svc){ const e = document.createElement('span'); e.className = 'rvx-eyebrow'; e.textContent = svc; top.appendChild(e); }
    const foot = card.querySelector('.rv3-foot'), who = card.querySelector('.rv3-who strong');
    if(foot && who){
      foot.querySelectorAll('.rv3-av').forEach(e => e.remove());
      const av = document.createElement('span'); av.className = 'rvx-av'; av.setAttribute('aria-hidden', 'true'); av.textContent = initials(who.textContent);
      foot.prepend(av);
    }
  }

  function askCard(){
    let ask = list.querySelector('.rvx-ask');
    const cards = list.querySelectorAll('.rv3-card');
    if(!cards.length){ if(ask) ask.remove(); sec.classList.remove('has-ask'); return; }
    if(!ask){
      const line = sec.querySelector('.rv3-ask-line a');
      ask = document.createElement('li'); ask.className = 'rvx-ask'; ask.dataset.static = ''; ask.dataset.ask = '';
      ask.innerHTML = '<b>Worked with CRT?</b><p>Tell others how it went. It takes two minutes.</p><a>Leave a review</a>';
      const a = ask.querySelector('a'); a.href = line ? line.getAttribute('href') : 'review/index.html'; a.dataset.track = 'home_review_card';
      list.appendChild(ask);
    }
    sec.classList.add('has-ask');
  }

  // Let the row run to the screen edges while the first card lines up with the heading
  function edges(){
    const r = sec.getBoundingClientRect(), w = document.documentElement.clientWidth;
    sec.style.setProperty('--rvx-l', Math.max(0, Math.round(r.left)) + 'px');
    sec.style.setProperty('--rvx-r', Math.max(0, Math.round(w - r.right)) + 'px');
  }

  function update(){
    const max = list.scrollWidth - list.clientWidth;
    sec.classList.toggle('no-scroll', max <= 2);
    prev.setAttribute('aria-disabled', String(list.scrollLeft <= 2));
    next.setAttribute('aria-disabled', String(list.scrollLeft >= max - 2));
  }

  // One card per press, starting from where the row is heading, so quick repeated presses each move one card
  let target = null;
  function step(dir){
    const first = list.querySelector('.rv3-card, .rvx-ask'); if(!first) return;
    const gap = parseFloat(getComputedStyle(list).columnGap) || 20, s = first.getBoundingClientRect().width + gap;
    const max = list.scrollWidth - list.clientWidth;
    const from = target !== null && Math.abs(list.scrollLeft - target) > 2 ? target : list.scrollLeft;
    target = Math.max(0, Math.min(max, (Math.round(from / s) + dir) * s));
    list.scrollTo({left: target, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
  }
  list.addEventListener('scrollend', () => { target = null; });
  // Respond on press, not on release
  prev.addEventListener('pointerdown', e => { if(e.button === 0 && prev.getAttribute('aria-disabled') !== 'true') step(-1); });
  next.addEventListener('pointerdown', e => { if(e.button === 0 && next.getAttribute('aria-disabled') !== 'true') step(1); });
  // Keyboard (Enter/Space) still works through click; pointer presses were already handled above
  prev.addEventListener('click', e => { if(e.detail === 0 && prev.getAttribute('aria-disabled') !== 'true') step(-1); });
  next.addEventListener('click', e => { if(e.detail === 0 && next.getAttribute('aria-disabled') !== 'true') step(1); });
  list.addEventListener('keydown', e => { const d = {ArrowRight: 1, ArrowLeft: -1}[e.key]; if(d && e.target === list){ e.preventDefault(); step(d); } });
  list.addEventListener('scroll', () => requestAnimationFrame(update), {passive: true});
  window.addEventListener('resize', () => requestAnimationFrame(() => { edges(); update(); }));

  let busy = false;
  function refresh(){
    if(busy) return; busy = true;
    list.querySelectorAll('.rv3-card').forEach(enhance);
    list.querySelectorAll('.rvx-ask').forEach(e => e.remove()); sec.classList.remove('has-ask');   // 2026-12-08: no "leave a review" card
    sec.querySelectorAll('.rv3-ask-line').forEach(e => e.remove());
    const cards = list.querySelectorAll('.rv3-card');   // service labels only when every review has one, so the cards stay consistent
    sec.classList.toggle('rvx-all-tagged', cards.length > 0 && [...cards].every(c => c.querySelector('.rvx-eyebrow')));
    edges();
    busy = false;
    requestAnimationFrame(update);
  }
  new MutationObserver(refresh).observe(list, {childList: true});
  refresh();
})();
