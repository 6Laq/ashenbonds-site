// The roster (home/parts.py fighters() makes its cards): filters, a search, the full view of one fighter (#kagari in the
// address) and the drawer that compares two or three.
(() => {
  const root = document.getElementById('roster');
  if (!root) return;
  const $ = (s, r = root) => r.querySelector(s), $$ = (s, r = root) => [...r.querySelectorAll(s)];
  const cards = $$('.fcard'), byId = new Map(cards.map((c) => [c.id, c]));
  const want = { element: '', style: '', group: '', text: '' };
  const count = $('#fcount'), none = $('#fnone'), search = $('#fsearch'), group = $('#fgroup');
  const plain = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  const words = new Map(cards.map((c) => [c, plain(`${c.dataset.kanji} ${group.querySelector(`[value="${c.dataset.group}"]`).textContent} ${c.textContent}`)]));

  function filter() {
    let n = 0;
    const ask = plain(want.text).split(/\s+/).filter(Boolean);
    for (const c of cards) {
      const ok = ['element', 'style', 'group'].every((k) => !want[k] || c.dataset[k] === want[k]) && ask.every((t) => words.get(c).includes(t));
      c.hidden = !ok;
      n += ok;
    }
    count.textContent = n === cards.length ? `${n} fighters` : `${n} of ${cards.length} fighters`;
    none.hidden = n > 0;
    for (const p of $$('.fbar .pill')) { const k = 'element' in p.dataset ? 'element' : 'style'; p.setAttribute('aria-pressed', String(p.dataset[k] === want[k])); }
  }
  $('.fbar').addEventListener('submit', (e) => e.preventDefault());
  $('.fbar').addEventListener('click', (e) => {
    const p = e.target.closest('.pill');
    if (!p) return;
    const k = 'element' in p.dataset ? 'element' : 'style';
    want[k] = want[k] === p.dataset[k] ? '' : p.dataset[k];
    filter();
  });
  group.addEventListener('change', () => { want.group = group.value; filter(); });
  search.addEventListener('input', () => { want.text = search.value; filter(); });
  $('#fclear').addEventListener('click', () => { Object.assign(want, { element: '', style: '', group: '', text: '' }); search.value = group.value = ''; filter(); search.focus(); });

  // ---- one fighter, large
  const view = $('#fview');
  let now = null;
  function fill(c) {
    now = c;
    const im = $('.paper img', c).cloneNode();
    im.loading = 'eager';
    view.style.setProperty('--c', c.style.getPropertyValue('--c'));
    $('.paper', view).replaceChildren(im);
    $('.ftitle', view).textContent = $('.ftitle', c)?.textContent ?? '';
    $('#fv-name').innerHTML = `<span></span> <span class="kanji" lang="ja" aria-hidden="true"></span>`;
    $('#fv-name').children[0].textContent = c.dataset.name;
    $('#fv-name').children[1].textContent = c.dataset.kanji;
    $('.chips', view).replaceChildren(...$('.chips', c).cloneNode(true).childNodes);
    $('.fv-more', view).replaceChildren(...$('.fx', c).cloneNode(true).childNodes);
    marks();
    view.scrollTop = 0;
  }
  const bare = () => location.pathname + location.search;
  function open(id, push) {
    const c = byId.get(id);
    if (!c) return;
    fill(c);
    if (push) history.pushState({ view: true }, '', `#${id}`);
    if (!view.open) view.showModal();
    $('#fv-name').focus({ preventScroll: true });
  }
  // shut: back to the address without the fighter (over the step that opened it, if this page made one)
  function shut() {
    if (history.state?.view) history.back(); else { history.replaceState(null, '', bare()); sync(); }
  }
  function sync() {
    const id = decodeURIComponent(location.hash.slice(1));
    if (byId.has(id)) { if (now?.id !== id || !view.open) open(id, false); } else if (view.open) view.close();
  }
  function step(d) {
    const list = cards.filter((c) => !c.hidden || c === now);
    const c = list[(list.indexOf(now) + d + list.length) % list.length];
    fill(c);
    history.replaceState(history.state, '', `#${c.id}`);
  }
  view.addEventListener('cancel', (e) => { e.preventDefault(); shut(); });
  view.addEventListener('close', () => { const c = now; now = null; c?.querySelector('.fopen').focus({ preventScroll: !c.hidden && inSight(c) }); });
  const inSight = (e) => { const r = e.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };
  view.addEventListener('click', (e) => {
    if (e.target === view || e.target.closest('.x')) shut();
    else if (e.target.closest('[data-step]')) step(Number(e.target.closest('[data-step]').dataset.step));
    else if (e.target.closest('.cmp')) toggle(now.id);
  });
  view.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') step(-1); else if (e.key === 'ArrowRight') step(1); });
  addEventListener('popstate', sync);

  // ---- two or three side by side
  const MOST = 3;
  const drawer = $('#drawer'), table = $('#d-table'), openB = $('#d-open'), picksEl = $('.d-picks'), countEl = $('#d-count');
  let picks = [];
  function marks() {
    for (const b of $$('.cmp')) {
      const id = b.closest('.fcard')?.id ?? now?.id, on = picks.includes(id);
      b.setAttribute('aria-pressed', String(on));
      b.firstElementChild.textContent = on ? 'Chosen' : 'Compare';
      b.disabled = !on && picks.length >= MOST;
    }
  }
  function toggle(id) {
    picks = picks.includes(id) ? picks.filter((p) => p !== id) : picks.length < MOST ? [...picks, id] : picks;
    draw();
  }
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
  const face = (c) => { const im = $('.paper img', c).cloneNode(); im.loading = 'eager'; im.alt = ''; const p = el('span', 'paper'); p.append(im); return p; };
  function draw() {
    marks();
    drawer.hidden = !picks.length;
    document.body.classList.toggle('has-drawer', picks.length > 0);
    countEl.textContent = `${picks.length} of ${MOST} chosen`;
    picksEl.replaceChildren(...Array.from({ length: MOST }, (_, i) => {
      const c = byId.get(picks[i]);
      if (!c) return el('span', 'd-pick empty', 'Add a fighter');
      const s = el('span', 'd-pick'), x = el('button', 'd-x', '\u00d7'), t = el('span', 'd-name');
      x.type = 'button';
      x.dataset.drop = c.id;
      x.setAttribute('aria-label', `Remove ${c.dataset.name}`);
      t.append(el('b', '', c.dataset.name), el('small', '', `${c.dataset.el}, ${c.dataset.style}`));
      s.append(face(c), t, x);
      return s;
    }));
    openB.disabled = picks.length < 2;
    if (picks.length < 2) expand(false); else if (!table.hidden) rows();
  }
  function rows() {
    const cs = picks.map((p) => byId.get(p)), t = el('table'), cap = el('caption', 'sr', 'The chosen fighters side by side'), head = el('thead'), hr = el('tr');
    for (const c of cs) { const th = el('th'); th.scope = 'col'; th.append(face(c), el('b', '', c.dataset.name)); hr.append(th); }
    head.append(hr);
    t.append(cap, head);
    const row = (label, make) => {
      const b = el('tbody'), a = el('tr', 'd-label'), th = el('th', '', label), r = el('tr');
      th.colSpan = cs.length;
      th.scope = 'rowgroup';
      a.append(th);
      for (const c of cs) { const td = el('td'); td.append(...[make(c)].flat()); r.append(td); }
      b.append(a, r);
      t.append(b);
    };
    row('Element', (c) => { const s = el('span', 'chip el', c.dataset.el); s.style.setProperty('--c', c.style.getPropertyValue('--c')); return s; });
    row('Fighting style', (c) => [el('b', '', c.dataset.style), el('small', '', c.dataset.line)]);
    row('Punches and kicks', (c) => { const p = Number(c.dataset.punches), b = el('span', 'bar'); b.style.setProperty('--p', `${p}%`); return [b, el('small', '', `${p}% punches, ${100 - p}% kicks`)]; });
    row('Stance', (c) => c.dataset.stance);
    row('Jutsu', (c) => [el('span', 'd-j', c.dataset.j1), el('span', 'd-j', c.dataset.j2)]);
    row('Ultimate', (c) => c.dataset.ult);
    table.replaceChildren(t);
  }
  function expand(on) {
    if (on) rows();
    table.hidden = !on;
    openB.textContent = on ? 'Close' : 'Compare';
    openB.setAttribute('aria-expanded', String(on));
  }
  openB.addEventListener('click', () => expand(table.hidden));
  $('#d-clear').addEventListener('click', () => { const c = byId.get(picks[0]); picks = []; draw(); c?.querySelector('.cmp').focus({ preventScroll: true }); });
  picksEl.addEventListener('click', (e) => { const x = e.target.closest('[data-drop]'); if (x) { toggle(x.dataset.drop); (picks.length ? $('.d-x', picksEl) : byId.get(x.dataset.drop).querySelector('.cmp')).focus({ preventScroll: true }); } });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !view.open && !table.hidden) { expand(false); openB.focus(); } });

  $('.fgrid').addEventListener('click', (e) => {
    const c = e.target.closest('.fcard');
    if (!c) return;
    if (e.target.closest('.cmp')) toggle(c.id); else if (e.target.closest('.fopen')) open(c.id, true);
  });
  sync();
})();
