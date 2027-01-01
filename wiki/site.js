// Shared by every wiki page: the navigation bar (each page a category, its sections in a dropdown), the footer,
// the page search and a few helpers the pages' own scripts use.
{
const SITE = [
  { p: 'index.html', t: 'Home', s: [] },
  { p: 'start.html', t: 'Getting started', s: [['basics', 'Basics'], ['first-raid', 'Your first raid'], ['controls', 'Controls'], ['seals', 'Jutsu and tools']] },
  { p: 'clans.html', t: 'Clans and jutsu', s: [['clans', 'The six clans'], ['ranks', 'Clan ranks'], ['trials', 'Clan trials']] },
  { p: 'raids.html', t: 'Raids and enemies', s: [['maps', 'Raid maps'], ['tips', 'Worth knowing'], ['bosses', 'Bosses'], ['enemies', 'Enemies']] },
  { p: 'pvp.html', t: 'PvP', s: [['rules', 'Rules'], ['modes', 'Modes'], ['fight', 'How a fight works'], ['controls', 'Controls'], ['arenas', 'Arenas'], ['fighters', 'Fighters']] },
  { p: '../news/index.html', t: 'News', s: [] },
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
const SOCIAL = '<span class="social"><a href="https://discord.gg/Ks4A8BA3U" aria-label="Ashen Bonds on Discord" title="Ashen Bonds on Discord"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="currentColor"><path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z"/></svg></a><a href="https://x.com/RetrobornDev" aria-label="@RetrobornDev on X" title="@RetrobornDev on X"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="currentColor"><path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z"/></svg></a><a href="https://narcomon.itch.io/" aria-label="RetrobornDev on itch.io" title="RetrobornDev on itch.io"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="currentColor"><path d="M3.13 1.338C2.08 1.96.02 4.328 0 4.95v1.03c0 1.303 1.22 2.45 2.325 2.45 1.33 0 2.436-1.102 2.436-2.41 0 1.308 1.07 2.41 2.4 2.41 1.328 0 2.362-1.102 2.362-2.41 0 1.308 1.137 2.41 2.466 2.41h.024c1.33 0 2.466-1.102 2.466-2.41 0 1.308 1.034 2.41 2.363 2.41 1.33 0 2.4-1.102 2.4-2.41 0 1.308 1.106 2.41 2.435 2.41C22.78 8.43 24 7.282 24 5.98V4.95c-.02-.62-2.082-2.99-3.13-3.612-3.253-.114-5.508-.134-8.87-.133-3.362 0-7.945.053-8.87.133zm6.376 6.477a2.74 2.74 0 0 1-.468.602c-.5.49-1.19.795-1.947.795a2.786 2.786 0 0 1-1.95-.795c-.182-.178-.32-.37-.446-.59-.127.222-.303.412-.486.59a2.788 2.788 0 0 1-1.95.795c-.092 0-.187-.025-.264-.052-.107 1.113-.152 2.176-.168 2.95v.005l-.006 1.167c.02 2.334-.23 7.564 1.03 8.85 1.952.454 5.545.662 9.15.663 3.605 0 7.198-.21 9.15-.664 1.26-1.284 1.01-6.514 1.03-8.848l-.006-1.167v-.004c-.016-.775-.06-1.838-.168-2.95-.077.026-.172.052-.263.052a2.788 2.788 0 0 1-1.95-.795c-.184-.178-.36-.368-.486-.59-.127.22-.265.412-.447.59a2.786 2.786 0 0 1-1.95.794c-.76 0-1.446-.303-1.948-.793a2.74 2.74 0 0 1-.468-.602 2.738 2.738 0 0 1-.463.602 2.787 2.787 0 0 1-1.95.794h-.16a2.787 2.787 0 0 1-1.95-.793 2.738 2.738 0 0 1-.464-.602zm-2.004 2.59v.002c.795.002 1.5 0 2.373.953.687-.072 1.406-.108 2.125-.107.72 0 1.438.035 2.125.107.873-.953 1.578-.95 2.372-.953.376 0 1.876 0 2.92 2.934l1.123 4.028c.832 2.995-.266 3.068-1.636 3.07-2.03-.075-3.156-1.55-3.156-3.025-1.124.184-2.436.276-3.748.277-1.312 0-2.624-.093-3.748-.277 0 1.475-1.125 2.95-3.156 3.026-1.37-.004-2.468-.077-1.636-3.072l1.122-4.027c1.045-2.934 2.545-2.934 2.92-2.934zM12 12.714c-.002.002-2.14 1.964-2.523 2.662l1.4-.056v1.22c0 .056.56.033 1.123.007.562.026 1.124.05 1.124-.008v-1.22l1.4.055C14.138 14.677 12 12.713 12 12.713z"/></svg></a><a href="https://www.youtube.com/watch?v=MYdzhqagtys" aria-label="Ashen Bonds video on YouTube" title="Ashen Bonds video on YouTube"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="currentColor"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg></a></span>';
if (foot) foot.innerHTML = `<div class="wrap foot"><span>Ashen Bonds player wiki. Numbers come from the current build and may change with updates. ${SITE.map((c) => `<a href="${c.p}">${esc(c.t)}</a>`).join(' · ')}</span>${SOCIAL}</div>`;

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
