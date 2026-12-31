// Calculator page behaviour: live results, period toggle, compare, save, share, print.
import { renderResult, coerce, money, pickPeriod, divisor, STR, esc, promptHtml } from './render.js?v=e19fd5731a';
const tag = document.querySelector('script[data-engine]');
const lang = document.documentElement.lang === 'de' ? 'de' : 'en';
const S = STR[lang];
const { META, INPUTS, calculate } = await import(tag.dataset.engine);
const form = document.getElementById('calc');
const answer = document.getElementById('answer');
const mini = document.getElementById('mini');
const main = INPUTS.find(i => i.main) || INPUTS.find(i => i.type === 'money');
let period = null;
let last = null;

const read = () => {
  const raw = {};
  for (const i of INPUTS) {
    const el = form.elements[i.id]; if (!el) continue;
    raw[i.id] = i.type === 'checkbox' ? el.checked : el.value;
  }
  return coerce(INPUTS, raw);
};
const write = v => {
  for (const i of INPUTS) {
    const el = form.elements[i.id]; if (!el) continue;
    if (i.type === 'checkbox') el.checked = !!v[i.id]; else el.value = v[i.id];
    const sl = form.querySelector(`.slider[data-for="${i.id}"]`); if (sl) sl.value = v[i.id];
  }
};
const safeCalc = v => { try { return calculate(v); } catch (e) { console.error(e); return null; } };
const cur = r => (r && r.currency) || META.currency;

const hasMain = () => { if (!main) return true; const el = form.elements[main.id]; return !!el && el.value.trim() !== '' && Number(el.value) > 0; };
function render() {
  if (!hasMain()) { last = null; answer.innerHTML = promptHtml(INPUTS, lang); if (mini) mini.hidden = true; if (cmpOut) cmpOut.innerHTML = ''; return; }
  const v = read();
  const r = safeCalc(v);
  if (!r) return;
  last = { v, r };
  period = pickPeriod(META, r, period);
  answer.innerHTML = renderResult(META, r, period, lang);
  const dv = divisor(period, r);
  const periodic = (META.periods || []).length > 0;
  if (mini) mini.querySelector('b').textContent = money(periodic ? r.headline.amount / dv : r.headline.amount, cur(r), lang, periodic ? null : true);
  renderCompare();
}

// Compare ("what if")
const cmpIn = document.getElementById('cmpval');
const cmpOut = document.getElementById('cmpout');
function renderCompare() {
  if (!cmpIn || !main || !last) return;
  const b = Number(cmpIn.value);
  if (cmpIn.value.trim() === '' || !Number.isFinite(b) || b <= 0) { cmpOut.innerHTML = ''; return; }
  const rb = safeCalc({ ...last.v, [main.id]: b });
  if (!rb) return;
  const periodic = (META.periods || []).length > 0;
  const dA = divisor(period, last.r), dB = divisor(period, rb);
  const a = periodic ? last.r.headline.amount / dA : last.r.headline.amount;
  const bb = periodic ? rb.headline.amount / dB : rb.headline.amount;
  const c = cur(last.r), cents = periodic ? null : true;
  const per = period ? ` <small>${esc(S.per[period])}</small>` : '';
  const fmtIn = x => main.type === 'money' ? money(x, c, lang, false) : String(x);
  cmpOut.innerHTML = `<table><thead><tr><th></th><th scope="col">${esc(fmtIn(last.v[main.id]))}</th><th scope="col">${esc(fmtIn(b))}</th></tr></thead>
<tbody><tr><th scope="row">${esc(last.r.headline.label)}${per}</th><td>${money(a, c, lang, cents)}</td><td>${money(bb, c, lang, cents)}</td></tr>
<tr><th scope="row">${esc(S.difference)}</th><td></td><td><b>${(bb - a >= 0 ? '+' : '−') + money(Math.abs(bb - a), c, lang, cents)}</b></td></tr></tbody></table>`;
}
cmpIn?.addEventListener('input', renderCompare);

// Inputs and sliders
form.addEventListener('input', e => {
  const t = e.target;
  if (t.classList.contains('slider')) { const f = form.elements[t.dataset.for]; if (f) f.value = t.value; }
  else { const sl = form.querySelector(`.slider[data-for="${t.name}"]`); if (sl && t.value !== '') sl.value = t.value; }
  render();
});
form.addEventListener('change', render);
form.addEventListener('submit', e => e.preventDefault());
answer.addEventListener('click', e => {
  const b = e.target.closest('[data-period]'); if (!b) return;
  period = b.dataset.period; render();
  answer.querySelector(`[data-period="${period}"]`)?.focus();
});

// Share
const qs = v => { const p = new URLSearchParams(); for (const i of INPUTS) p.set(i.id, i.type === 'checkbox' ? (v[i.id] ? '1' : '0') : v[i.id]); if (period) p.set('period', period); return p.toString(); };
document.getElementById('share')?.addEventListener('click', async ev => {
  const url = `${location.origin}${location.pathname}?${qs(read())}`;
  history.replaceState(null, '', url);
  try { if (navigator.share) { await navigator.share({ title: document.title, url }); return; } } catch { return; }
  try { await navigator.clipboard.writeText(url); flash(ev.currentTarget, S.copied); } catch { prompt(S.share, url); }
});
document.getElementById('print')?.addEventListener('click', () => window.print());
const flash = (btn, text) => { const o = btn.textContent; btn.textContent = text; setTimeout(() => { btn.textContent = o; }, 1800); };

// Save (device only)
const KEY = 'dwers:saved';
const loadSaved = () => { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; } };
const storeSaved = a => { try { localStorage.setItem(KEY, JSON.stringify(a.slice(0, 50))); } catch {} };
const list = document.getElementById('savedlist');
function renderSaved() {
  if (!list) return;
  const all = loadSaved();
  list.innerHTML = all.length ? `<ul>${all.map((s, k) => `<li><a href="${esc(s.url)}">${esc(s.title)}: <b>${esc(s.text)}</b></a> <small>${esc(new Date(s.at).toLocaleDateString(lang === 'de' ? 'de-DE' : undefined))}</small> <button type="button" class="link" data-del="${k}">${esc(S.remove)}</button></li>`).join('')}</ul>` : `<p class="muted">${esc(S.savedNone)}</p>`;
}
list?.addEventListener('click', e => { const b = e.target.closest('[data-del]'); if (!b) return; const a = loadSaved(); a.splice(+b.dataset.del, 1); storeSaved(a); renderSaved(); });
document.getElementById('save')?.addEventListener('click', ev => {
  if (!last) return;
  const periodic = (META.periods || []).length > 0;
  const dv = divisor(period, last.r);
  const head = money(periodic ? last.r.headline.amount / dv : last.r.headline.amount, cur(last.r), lang, periodic ? null : true) + (period ? ' ' + S.per[period] : '');
  const mainTxt = main ? (main.type === 'money' ? money(last.v[main.id], cur(last.r), lang, false) : last.v[main.id]) : '';
  const a = loadSaved();
  a.unshift({ title: `${META.short}${mainTxt ? ` (${mainTxt})` : ''}`, text: `${last.r.headline.label} ${head}`, url: `${location.pathname}?${qs(last.v)}`, at: Date.now() });
  storeSaved(a); renderSaved(); flash(ev.currentTarget, S.saved);
});

// Sticky mini answer when the answer card scrolls away
if (mini && 'IntersectionObserver' in window) {
  new IntersectionObserver(([en]) => { mini.hidden = en.isIntersecting || !last; }, { threshold: 0 }).observe(answer);
}

// Restore from the address
const params = new URLSearchParams(location.search);
if ([...params.keys()].length) {
  const raw = {}; for (const [k, x] of params) raw[k] = x;
  write(coerce(INPUTS, raw));
  if (params.get('period')) period = params.get('period');
}
render();
renderSaved();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
