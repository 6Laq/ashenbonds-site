// The country map (home/parts.py country() makes its markup): click a province to zoom in, a place for its briefing.
// It goes the way the game's own board goes (src/countrymap.ts). The address says where you are (#heart, #raid), so the
// browser's Back works; the briefings are the same articles as in the list under the map.
(() => {
  const root = document.getElementById('country');
  if (!root) return;
  const W = 1344, MS = 1250;
  const $ = (s, r = root) => r.querySelector(s), $$ = (s, r = root) => [...r.querySelectorAll(s)];
  const view = $('.cm-view'), land = $('.cm-land'), far = $('.cm-pins.far'), smoke = $('.cm-smoke'), haze = $('.cm-haze');
  const line = $('.cm-line'), back = $('.cm-back'), panel = $('.cm-panel'), brief = $('.brief'), say = document.getElementById('cm-say');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const provs = {}, provOf = {};
  for (const near of $$('.cm-near')) {
    const id = near.dataset.prov;
    provs[id] = { near, pins: $(`.cm-pins.near[data-prov="${id}"]`), cam: near.dataset.cam.split(',').map(Number), plate: $(`.cm-plate[data-go="${id}"]`) };
    for (const b of $$('.cm-pin', provs[id].pins)) provOf[b.dataset.go] = id;
  }
  const name = (id) => $(`.cm-pins [data-go="${id}"] b`).textContent;
  let prov = null, place = null, turn = 0, running = [];

  // the paintings of the provinces: after the country's own, or at once if you ask for one
  const paint = (id) => { const im = $('.cm-pic', provs[id].near); if (!im.src) im.src = im.dataset.src; return im.decode().catch(() => {}); };
  const later = () => Object.keys(provs).forEach(paint);
  if (document.readyState === 'complete') later(); else addEventListener('load', later);

  // the smoke of the zoom: a ring of the painted clouds, in from the edges and out again
  const puffs = Array.from({ length: 18 }, (_, i) => {
    const im = new Image();
    im.src = `../img/country/cloud${(i % 6) + 1}.webp`;
    im.alt = '';
    im.style.width = `${32 + (i * 7) % 16}%`;
    smoke.append(im);
    return { im, a: i * 2.39996, out: (i % 2) * 0.42 + ((i * 5) % 7) / 50 };
  });

  function zoom(id, into) {
    const { near, cam } = provs[id];
    const z = land.offsetWidth / W, s = near.offsetWidth / (cam[2] * z);
    const cx = land.offsetLeft, cy = land.offsetTop, px = near.offsetLeft, py = near.offsetTop;
    const o = { duration: MS, easing: 'cubic-bezier(.45,0,.4,1)', direction: into ? 'normal' : 'reverse', fill: 'both' };
    const w = view.clientWidth / 2, h = view.clientHeight / 2;
    const ring = (p, r) => `translate(-50%,-50%) translate(${Math.cos(p.a) * (r + p.out) * w}px,${Math.sin(p.a) * (r + p.out) * h}px)`;
    running = [
      land.animate({ transform: ['none', `translate(${px - cx - cam[0] * z * s}px,${py - cy - cam[1] * z * s}px) scale(${s})`] }, o),
      near.animate({ transform: [`translate(${cx + cam[0] * z - px}px,${cy + cam[1] * z - py}px) scale(${1 / s})`, 'none'] }, o),
      near.animate({ opacity: [0, 0, 1, 1], offset: [0, 0.4, 0.62, 1] }, { ...o, easing: 'linear' }),
      haze.animate({ opacity: [0, 0.95, 0] }, { ...o, easing: 'linear' }),
      ...puffs.map((p) => p.im.animate([{ transform: ring(p, 1.7), opacity: 0 }, { opacity: 1, offset: 0.25 }, { transform: ring(p, 0.55), opacity: 1, offset: 0.5 }, { opacity: 1, offset: 0.75 }, { transform: ring(p, 1.7), opacity: 0 }], { duration: MS, easing: 'ease-in-out' })),
    ];
    return Promise.all(running.map((a) => a.finished)).catch(() => {});
  }

  // names that would run off the edge of the map are pushed back in
  function fit() {
    const v = view.getBoundingClientRect();
    for (const b of $$('.cm-plate, .cm-pin > b')) {
      b.style.setProperty('--dx', '0px');
      const r = b.getBoundingClientRect();
      const dx = Math.max(0, v.left + 6 - r.left) - Math.max(0, r.right - v.right + 6);
      if (dx) b.style.setProperty('--dx', `${dx}px`);
    }
  }
  new ResizeObserver(fit).observe(view);

  function hot(id) {
    for (const e of $$('[data-go]')) e.classList.toggle('hot', e.dataset.go === id);
    if (id && provs[id]) {
      line.children[0].textContent = name(id);
      line.children[1].textContent = provs[id].plate.dataset.look;
    }
  }

  function show() {
    root.dataset.at = prov ? 'near' : 'far';
    for (const [id, p] of Object.entries(provs)) {
      p.near.classList.toggle('on', id === prov);
      p.pins.classList.toggle('on', id === prov);
    }
    far.classList.toggle('on', !prov);
    for (const e of $$('.cm-pin')) { e.classList.toggle('pick', e.dataset.go === place); e.setAttribute('aria-pressed', String(e.dataset.go === place)); }
  }

  function tell() {
    for (const e of $$('[data-panel]')) e.hidden = !!place || e.dataset.panel !== (prov || '');
    brief.hidden = !place;
    if (!place) { say.textContent = prov ? `${name(prov)}: ${provs[prov].plate.querySelector('small').textContent}` : 'The country'; return; }
    const from = document.querySelector(`.place[data-id="${place}"]`);
    brief.replaceChildren();
    if (from) {
      const a = from.cloneNode(true);
      for (const im of a.querySelectorAll('img')) im.loading = 'eager';
      brief.append(...a.childNodes);
    } else {
      brief.innerHTML = `<div class="b-cloud"><img src="../img/country/cloud3.webp" alt=""></div><div class="b-body"><p class="b-prov">${name(prov)}</p><h4 tabindex="-1">Unknown</h4><p>No scout has come back from here yet.</p></div>`;
    }
    const nav = document.createElement('p');
    nav.className = 'b-nav';
    nav.innerHTML = `<button type="button" class="btn" data-back>Back to ${name(prov)}</button>`;
    brief.append(nav);
    say.textContent = `Briefing: ${name(place)}`;
  }

  async function go(toProv, toPlace, { jump = false, byKey = false } = {}) {
    const me = ++turn, was = prov;
    for (const a of running) a.cancel();
    running = [];
    root.classList.remove('moving');
    const held = root.contains(document.activeElement) ? document.activeElement : null;
    const inPanel = held && panel.contains(held);
    if (toProv !== prov && toProv && prov) { prov = null; place = null; show(); }
    const from = prov;
    prov = toProv;
    place = toPlace;
    tell();
    back.textContent = 'Back to the country';
    if (prov) hot(null); else hot(was || 'heart');
    if (from !== prov && !jump && !still.matches) {
      root.classList.add('moving');
      const id = prov || from;
      provs[id].near.classList.add('on');
      if (prov) await Promise.race([paint(id), new Promise((r) => setTimeout(r, 400))]);
      if (me !== turn) return;
      await zoom(id, !!prov);
      if (me !== turn) return;
      show();
      for (const a of running) a.cancel();
      running = [];
      root.classList.remove('moving');
    } else {
      if (prov) paint(prov);
      show();
    }
    // the button you pressed may be gone: go on from the nearest thing to it
    if (held && !byKey && (!held.isConnected || held.closest('[hidden]') || getComputedStyle(held).visibility === 'hidden')) {
      const next = place ? (inPanel ? $('.brief h4') : $('.cm-pin.pick')) : prov ? $(`.cm-pin[data-go="${was === prov && lastPlace ? lastPlace : ''}"]`) || $('.cm-pin', provs[prov].pins) : provs[was]?.plate;
      next?.focus({ preventScroll: true });
    }
    lastPlace = place;
    // on a phone the briefing is under the map: bring both into view
    if (place && matchMedia('(max-width: 1000px)').matches) {
      const top = panel.getBoundingClientRect().top;
      if (top > innerHeight * 0.6 || view.getBoundingClientRect().top < -40) view.scrollIntoView({ block: 'start', behavior: still.matches ? 'auto' : 'smooth' });
    }
  }
  let lastPlace = null;

  const read = () => {
    const id = decodeURIComponent(location.hash.slice(1));
    return provs[id] ? [id, null] : Object.hasOwn(provOf, id) ? [provOf[id], id] : [null, null];
  };
  function nav(id) {
    if (id === (place || prov || '')) return;
    const to = id ? `#${id}` : location.pathname + location.search;
    if (place && provOf[id]) history.replaceState(null, '', to); else history.pushState(null, '', to);
    go(...read());
  }
  const up = () => nav(place ? prov : '');

  root.addEventListener('click', (e) => {
    if (root.classList.contains('moving')) return;
    const b = e.target.closest('[data-go], [data-back]');
    if (!b) return;
    if (b === back) nav(''); else if ('back' in b.dataset) up(); else nav(b.dataset.go);
  });
  const over = (e) => {
    const b = e.target.closest?.('[data-go]');
    if (!root.classList.contains('moving') && b && (prov ? provOf[b.dataset.go] : provs[b.dataset.go])) hot(b.dataset.go);
    else if (prov && !root.classList.contains('moving')) hot(null);
  };
  root.addEventListener('pointerover', over);
  root.addEventListener('focusin', over);

  document.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'Escape' && prov) { e.preventDefault(); up(); return; }
    // the arrows: on to the nearest one that way, as on the game's board
    const dir = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
    const cur = document.activeElement;
    if (!dir || !cur?.matches?.('.cm-pin, .cm-plate') || root.classList.contains('moving')) return;
    e.preventDefault();
    let best = null, least = Infinity;
    for (const b of $$('.cm-pin, .cm-plate', cur.parentElement)) {
      const x = b.dataset.x - cur.dataset.x, y = b.dataset.y - cur.dataset.y;
      const along = x * dir[0] + y * dir[1], across = Math.abs(x * dir[1]) + Math.abs(y * dir[0]);
      if (along < 12 || across > along * 1.5 || along + across * 1.4 >= least) continue;
      least = along + across * 1.4;
      best = b;
    }
    best?.focus({ preventScroll: true });
  });

  addEventListener('popstate', () => { const [a, b] = read(); if (a !== prov || b !== place) go(a, b); });
  show();
  hot('heart');
  if (location.hash) { const [a, b] = read(); if (a) { go(a, b, { jump: true }); view.scrollIntoView({ block: 'center' }); } }
})();
