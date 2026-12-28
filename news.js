// The news page's filter pills: show the updates with one flair.
(() => {
  const pills = [...document.querySelectorAll('.filters .pill')], items = [...document.querySelectorAll('article[data-flairs]')];
  const say = document.getElementById('news-count');
  const pick = (f) => {
    let n = 0;
    for (const a of items) { a.hidden = !!f && !a.dataset.flairs.split(' ').includes(f); n += !a.hidden; }
    for (const p of pills) p.setAttribute('aria-pressed', String(p.dataset.flair === f));
    say.textContent = `${n} ${n === 1 ? 'update' : 'updates'} shown`;
  };
  for (const p of pills) p.addEventListener('click', () => pick(p.getAttribute('aria-pressed') === 'true' ? '' : p.dataset.flair));
  // a link to one update shows it, whatever the filter
  addEventListener('hashchange', () => { const a = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (a?.hidden) { pick(''); a.scrollIntoView(); } });
})();
