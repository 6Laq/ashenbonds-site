// Shared by every wiki page: the navigation bar (each page a category, its sections in a dropdown), the footer,
// the page search and a few helpers the pages' own scripts use.
{
const SITE = [
  { p: 'index.html', t: 'Home', s: [] },
  { p: 'start.html', t: 'Getting started', s: [['basics', 'Basics'], ['first-raid', 'Your first raid'], ['controls', 'Controls'], ['seals', 'Jutsu and tools']] },
  { p: 'clans.html', t: 'Clans and jutsu', s: [['clans', 'The six clans'], ['ranks', 'Clan ranks'], ['trials', 'Clan trials']] },
  { p: 'raids.html', t: 'Raids and enemies', s: [['maps', 'Raid maps'], ['tips', 'Worth knowing'], ['bosses', 'Bosses'], ['enemies', 'Enemies']] },
  { p: 'pvp.html', t: 'PvP', s: [['rules', 'Rules'], ['modes', 'Modes'], ['fight', 'How a fight works'], ['controls', 'Controls'], ['arenas', 'Arenas'], ['fighters', 'Fighters']] },
  { p: '../presskit/index.html', t: 'Press kit', s: [] },
];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const here = document.body.dataset.page;

const bar = document.getElementById('bar');
bar.innerHTML = `<div class="wrap"><a class="brand" href="index.html">Ashen Bonds <span>wiki</span></a>
<button class="toggle" type="button" aria-expanded="false" aria-controls="menu">Menu</button>
<ul class="menu" id="menu">${SITE.map((c) => `<li><a href="${c.p}"${c.p === here ? ' aria-current="page"' : ''}${c.s.length ? ' class="has"' : ''}>${esc(c.t)}</a>${c.s.length ? `<ul class="sub">${c.s.map(([id, t]) => `<li><a href="${c.p}#${id}">${esc(t)}</a></li>`).join('')}</ul>` : ''}</li>`).join('')}</ul></div>`;
const tog = bar.querySelector('.toggle');
tog.addEventListener('click', () => { const o = bar.classList.toggle('open'); tog.setAttribute('aria-expanded', String(o)); });
bar.querySelectorAll('.sub a').forEach((a) => a.addEventListener('click', () => { bar.classList.remove('open'); tog.setAttribute('aria-expanded', 'false'); }));

const foot = document.getElementById('foot');
if (foot) foot.innerHTML = `<div class="wrap">Ashen Bonds player wiki. Numbers come from the current build and may change with updates. ${SITE.map((c) => `<a href="${c.p}">${esc(c.t)}</a>`).join(' · ')}</div>`;

// labels for stacked table cells on phones
const label = () => { for (const c of document.querySelectorAll('.stack td:not([data-l])')) { let i = 0, p = c; while ((p = p.previousElementSibling)) i += p.colSpan; c.dataset.l = c.closest('table').rows[0].cells[i]?.textContent || ''; } };

// the page search: hides what doesn't match (anything marked .s), and sections left empty
const q = document.getElementById('q'), none = document.getElementById('none');
if (q) q.addEventListener('input', () => {
  const t = q.value.trim().toLowerCase(); let hits = 0;
  for (const el of document.querySelectorAll('.s')) { const ok = !t || el.textContent.toLowerCase().includes(t); el.classList.toggle('hide', !ok); if (ok) hits++; }
  for (const sec of document.querySelectorAll('main section')) sec.classList.toggle('hide', !!t && !sec.querySelector('.s:not(.hide)'));
  if (none) none.style.display = t && !hits ? 'block' : 'none';
});

window.W = {
  esc,
  K: (a) => a.filter(Boolean).map((k) => `<kbd>${esc(k)}</kbd>`).join(' ') || '<span class="muted">—</span>',
  put: (id, html) => { document.getElementById(id).innerHTML = html; label(); },
  hp: (list, boss) => list.map(([n, h, w]) => `<div class="hp s${boss ? ' boss' : ''}"><span><b>${esc(n)}</b>${w ? ` <span class="muted">· ${esc(w)}</span>` : ''}</span><i style="width:${Math.max(1.5, h / 100)}%"></i><b>${h.toLocaleString('en')}</b></div>`).join(''),
  cards: (list) => list.map(([t, p]) => `<div class="card s"><h4>${esc(t)}</h4><p>${esc(p)}</p></div>`).join(''),
};
label();
}
