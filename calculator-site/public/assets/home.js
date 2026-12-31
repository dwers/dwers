// Home page: instant search, country filter, live mini calculator in the 3D card.
import { money, esc } from './render.js?v=ae4ee893a7';
const cards = [...document.querySelectorAll('#all .card')];
const q = document.getElementById('q');
const chips = [...document.querySelectorAll('[data-country]')];
let country = 'ALL';
function filter() {
  const t = (q?.value || '').trim().toLowerCase();
  let shown = 0;
  for (const c of cards) {
    const ok = (!t || c.dataset.search.includes(t)) && (country === 'ALL' || c.dataset.c === country || c.dataset.c === 'ALL');
    c.hidden = !ok; if (ok) shown++;
  }
  const none = document.getElementById('none'); if (none) none.hidden = shown > 0;
  const req = document.getElementById('req-link'); if (req) req.href = '/request-a-calculator' + (t ? '?q=' + encodeURIComponent(t) : '');
  for (const sec of document.querySelectorAll('#all .catsec')) sec.hidden = ![...sec.querySelectorAll('.card')].some(c => !c.hidden);
  return shown;
}
// Demand log: each distinct search term is sent once per page view (words only, with how many calculators matched).
const logged = new Set();
let timer = null;
function logSearch() {
  clearTimeout(timer);
  const t = (q?.value || '').trim().toLowerCase().replace(/\s+/g, ' ');
  if (t.length < 2 || logged.has(t)) return;
  logged.add(t);
  const results = cards.filter(c => !c.hidden).length;
  try { fetch('/api/search', { method: 'POST', keepalive: true, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ q: t, results }) }).catch(() => {}); } catch { /* ignore */ }
}
q?.addEventListener('input', () => { filter(); clearTimeout(timer); timer = setTimeout(logSearch, 1200); });
q?.addEventListener('blur', logSearch);
document.querySelector('form.search')?.addEventListener('submit', e => {
  e.preventDefault(); filter(); logSearch();
  const first = cards.find(c => !c.hidden); if (first && q.value.trim()) location.href = first.href;
  else document.getElementById('all')?.scrollIntoView({ behavior: 'smooth' });
});
chips.forEach(ch => ch.addEventListener('click', () => {
  country = ch.dataset.country; chips.forEach(x => x.setAttribute('aria-pressed', String(x === ch))); filter();
}));

const hero = document.getElementById('hero-calc');
if (hero) {
  const { calculate, INPUTS, META } = await import(hero.dataset.engine);
  const mainId = hero.dataset.main;
  const base = Object.fromEntries(INPUTS.map(i => [i.id, i.default]));
  const slider = hero.querySelector('#hero-s');
  const out = hero.querySelector('.res b');
  const rows = hero.querySelector('.rows');
  const empty = rows.innerHTML;
  const draw = () => {
    if (slider.value.trim() === '' || !(Number(slider.value) > 0)) { out.textContent = '–'; rows.innerHTML = empty; return; }
    const v = { ...base, pension: 0, [mainId]: Number(slider.value) };
    let r; try { r = calculate(v); } catch { return; }
    const cur = r.currency || META.currency;
    const per = (META.periods || []).includes('month') ? 12 : 1;
    out.textContent = money(r.headline.amount / per, cur, 'en', false);
    const deds = r.lines.filter(l => l.kind !== 'info' && !l.unit && l.amount > 0).slice(0, 3);
    const max = Math.max(1, ...deds.map(l => l.amount));
    rows.innerHTML = deds.map(l => `<div class="row"><span>${esc(l.label)}</span><span class="mbar"><i style="width:${(l.amount / max * 100).toFixed(0)}%"></i></span><span>${money(l.amount / per, cur, 'en', false)}</span></div>`).join('');
  };
  slider.addEventListener('input', draw);
}
if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
