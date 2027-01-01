// Calculator page behaviour: live results, period toggle, compare, save, share, print.
import { renderResult, coerce, money, pickPeriod, divisor, STR, esc, promptHtml, fmtLine, isBlank, headText, missing, NUMERIC, STRING_TYPES, shown } from './render.js?v=3716f33473';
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

const need = () => missing(INPUTS, i => form.elements[i.id]?.value ?? '');
// Fields that depend on another choice (showIf), and a currency symbol that follows a choice (META.currencyBy).
const valOf = k => { const el = form.elements[k]; return el ? (el.type === 'checkbox' ? el.checked : el.value) : ''; };
function syncForm() {
  for (const w of form.querySelectorAll?.('[data-show]') || []) { const [f, list] = w.dataset.show.split(':'); w.hidden = !list.split('|').includes(String(valOf(f))); }
  const cb = META.currencyBy; if (!cb) return;
  const code = cb.map[valOf(cb.field)] || META.currency;
  let sym = code; try { sym = new Intl.NumberFormat(lang === 'de' ? 'de-DE' : 'en-US', { style: 'currency', currency: code, currencyDisplay: 'narrowSymbol' }).formatToParts(0).find(p => p.type === 'currency')?.value || code; } catch { /* keep code */ }
  for (const p of form.querySelectorAll?.('.pre') || []) p.textContent = sym;
}
function render() {
  syncForm();
  const miss = need();
  if (miss.length) { last = null; answer.innerHTML = promptHtml(INPUTS, lang, miss); if (mini) mini.hidden = true; if (cmpOut) cmpOut.innerHTML = ''; return; }
  const v = read();
  const r = safeCalc(v);
  if (!r) return;
  last = { v, r };
  period = pickPeriod(META, r, period);
  answer.innerHTML = renderResult(META, r, period, lang);
  const dv = divisor(period, r);
  const periodic = (META.periods || []).length > 0;
  if (mini) mini.querySelector('b').textContent = headText(META, r, period, lang);
  renderCompare();
}

// Compare ("what if")
const cmpIn = document.getElementById('cmpval');
const cmpOut = document.getElementById('cmpout');
function renderCompare() {
  if (!cmpIn || !main || !last || !NUMERIC.has(main.type)) return;
  const b = Number(cmpIn.value);
  if (cmpIn.value.trim() === '' || !Number.isFinite(b) || (!main.allowZero && b <= 0)) { cmpOut.innerHTML = ''; return; }
  const rb = safeCalc({ ...last.v, [main.id]: b });
  if (!rb) return;
  const periodic = (META.periods || []).length > 0;
  const dA = divisor(period, last.r), dB = divisor(period, rb);
  if (typeof last.r.headline.display?.text === 'string' || typeof rb.headline.display?.text === 'string') {
    cmpOut.innerHTML = `<table><thead><tr><th></th><th scope="col">${esc(String(last.v[main.id]))}</th><th scope="col">${esc(String(b))}</th></tr></thead><tbody><tr><th scope="row">${esc(last.r.headline.label)}</th><td>${esc(headText(META, last.r, period, lang))}</td><td>${esc(headText(META, rb, period, lang))}</td></tr></tbody></table>`;
    return;
  }
  const pct2 = !!last.r.headline.display;
  const a = pct2 ? last.r.headline.display.amount : periodic ? last.r.headline.amount / dA : last.r.headline.amount;
  const bb = pct2 ? (rb.headline.display?.amount ?? 0) : periodic ? rb.headline.amount / dB : rb.headline.amount;
  const c = cur(last.r), cents = periodic ? null : true;
  const fm = x => pct2 ? `${nf.format(x)}${last.r.headline.display.unit === '%' ? '%' : ' ' + (last.r.headline.display.unit || '')}` : money(x, c, lang, cents);
  const per = period ? ` <small>${esc(S.per[period])}</small>` : '';
  const fmtIn = x => main.type === 'money' ? money(x, c, lang, false) : String(x);
  cmpOut.innerHTML = `<table><thead><tr><th></th><th scope="col">${esc(fmtIn(last.v[main.id]))}</th><th scope="col">${esc(fmtIn(b))}</th></tr></thead>
<tbody><tr><th scope="row">${esc(last.r.headline.label)}${per}</th><td>${fm(a)}</td><td>${fm(bb)}</td></tr>
<tr><th scope="row">${esc(S.difference)}</th><td></td><td><b>${(bb - a >= 0 ? '+' : '−') + fm(Math.abs(bb - a))}</b></td></tr></tbody></table>`;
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

// Calculation list (device only, shared by every calculator page) + PDF receipt
const KEY = 'dwers:list';
const loadList = () => { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; } };
const storeList = a => { try { localStorage.setItem(KEY, JSON.stringify(a.slice(0, 40))); } catch {} };
const list = document.getElementById('calclist');
const listCount = document.getElementById('listcount');
const listActions = document.getElementById('listactions');
const addMsg = document.getElementById('addmsg');
const nf = new Intl.NumberFormat(lang === 'de' ? 'de-DE' : 'en-US', { maximumFractionDigits: 2 });
function snapshot() {
  if (!last) return null;
  const { v, r } = last; const c = cur(r);
  const periodic = (META.periods || []).length > 0;
  const dv = divisor(period, r);
  const inputs = [];
  for (const i of INPUTS) {
    if (!shown(i, valOf)) continue;
    const el = form.elements[i.id]; if (!el) continue;
    let val;
    if (i.type === 'select') val = i.options.find(o => String(o.value) === String(v[i.id]))?.label ?? String(v[i.id]);
    else if (i.type === 'checkbox') { if (!v[i.id]) continue; val = S.pdfL.yes; }
    else if (STRING_TYPES.has(i.type)) { if (String(el.value).trim() === '') continue; val = i.type === 'date' ? fmtD(String(el.value).trim()) : String(el.value).trim().slice(0, 120); }
    else { if (String(el.value).trim() === '' && !Number(v[i.id])) continue; val = i.type === 'money' ? money(v[i.id], c, lang, null) : i.type === 'percent' ? `${nf.format(v[i.id])}%` : nf.format(v[i.id]); }
    if (i.advanced && NUMERIC.has(i.type) && !Number(v[i.id])) continue;
    inputs.push([i.label, val]);
  }
  const plain = s => String(s).replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
  const lines = r.lines.filter(l => typeof l.text === 'string' || !(l.kind === 'info' && !l.amount)).map(l => [l.label, plain(fmtLine(l, c, lang, dv, periodic)), l.kind === 'info']);
  const headAmt = periodic ? r.headline.amount / dv : r.headline.amount;
  const head = [`${r.headline.label}${period ? ' ' + S.per[period] : ''}`, headText(META, r, period, lang)];
  const table = r.table && r.table.rows?.length && r.table.rows.length <= 60 ? { title: r.table.title || '', columns: r.table.columns, rows: r.table.rows } : null;
  return { title: META.title.replace(/\s*\|.*$/, ''), short: META.short, year: META.year, inputs, lines, table, headline: head, summary: r.summary, url: `${location.pathname}?${qs(v)}`, at: Date.now() };
}
function renderList() {
  if (!list) return;
  const all = loadList();
  if (listCount) listCount.textContent = all.length ? `(${all.length})` : '';
  if (listActions) listActions.hidden = !all.length;
  list.innerHTML = all.length ? `<ol class="clist">${all.map((s, k) => `<li><a href="${esc(s.url)}"><b>${esc(s.short)}</b> <span class="muted">${esc(s.inputs[0] ? s.inputs[0][1] : '')}</span></a><span class="cval">${esc(s.headline[0])}: <b>${esc(s.headline[1])}</b></span><button type="button" class="link" data-del="${k}" aria-label="${esc(S.remove)}: ${esc(s.short)}">${esc(S.remove)}</button></li>`).join('')}</ol>` : `<p class="muted">${esc(S.listNone)}</p>`;
}
list?.addEventListener('click', e => { const b = e.target.closest('[data-del]'); if (!b) return; const a = loadList(); a.splice(+b.dataset.del, 1); storeList(a); renderList(); });
document.getElementById('clearlist')?.addEventListener('click', () => { storeList([]); renderList(); });
document.getElementById('add')?.addEventListener('click', ev => {
  const snap = snapshot();
  if (!snap) { if (addMsg) addMsg.textContent = S.needResult; return; }
  const a = loadList(); a.push(snap); storeList(a); renderList();
  flash(ev.currentTarget, S.added); if (addMsg) addMsg.textContent = '';
});
document.getElementById('clear')?.addEventListener('click', () => {
  for (const i of INPUTS) { const el = form.elements[i.id]; if (!el) continue; if (i.type === 'select') el.value = String(i.default); else if (i.type === 'checkbox') el.checked = !!i.default; else el.value = i.today ? today() : isBlank(i) ? '' : i.default; const sl = form.querySelector(`.slider[data-for="${i.id}"]`); if (sl) sl.value = sl.min || 0; }
  history.replaceState(null, '', location.pathname); render();
});

// PDF dialog
const D = S.dlg;
let dlg = null, pdfUrl = null, pdfFile = null, pdfText = '';
function today() { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
function fmtD(iso) { try { return new Date(iso + 'T12:00:00').toLocaleDateString(lang === 'de' ? 'de-DE' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); } catch { return iso; } }
function buildDialog() {
  dlg = document.createElement('dialog'); dlg.className = 'dlg'; dlg.setAttribute('aria-labelledby', 'dlg-h');
  dlg.innerHTML = `<div class="dlg-in"><h2 id="dlg-h">${esc(D.title)}</h2>
<form id="dlgform" class="fb" method="dialog">
<p class="muted" id="dlgcount"></p>
<label for="d-title">${esc(D.docTitle)}</label><input id="d-title" name="title" value="${esc(D.docTitleDef)}" maxlength="80">
<label for="d-name">${esc(D.name)}</label><input id="d-name" name="name" autocomplete="name" maxlength="60">
<label for="d-for">${esc(D.forName)}</label><input id="d-for" name="forName" maxlength="60">
<label for="d-date">${esc(D.date)}</label><input id="d-date" name="date" type="date">
<label for="d-ref">${esc(D.ref)}</label><input id="d-ref" name="ref" maxlength="40">
<label for="d-note">${esc(D.note)}</label><textarea id="d-note" name="note" rows="3" maxlength="400"></textarea>
<div class="actions"><button type="submit" class="btn red" value="make">${esc(D.make)}</button><button type="button" class="btn ghost small" data-close>${esc(D.cancel)}</button></div>
</form>
<div id="dlgdone" hidden><p class="prompt-t">${esc(D.ready)}</p>
<div class="tabs" role="tablist"><button type="button" role="tab" id="tab-dl" aria-selected="true" aria-controls="pane-dl">${esc(D.tDownload)}</button><button type="button" role="tab" id="tab-sh" aria-selected="false" aria-controls="pane-sh">${esc(D.tShare)}</button></div>
<div id="pane-dl" role="tabpanel" aria-labelledby="tab-dl"><p class="muted" id="dlname"></p><div class="actions"><a class="btn red" id="dl-a" download>${esc(D.download)}</a><a class="btn ghost small" id="open-a" target="_blank" rel="noopener">${esc(D.open)}</a></div></div>
<div id="pane-sh" role="tabpanel" aria-labelledby="tab-sh" hidden><div id="sharefile"><p class="muted">${esc(D.shareHint)}</p><div class="actions"><button type="button" class="btn red" id="sh-file">${esc(D.sharePdf)}</button></div></div>
<p class="note" id="nofile" hidden>${esc(D.noFileShare)}</p>
<div class="actions"><a class="btn wa" id="sh-wa" target="_blank" rel="noopener">${esc(D.whatsapp)}</a><a class="btn ghost small" id="sh-mail">${esc(D.email)}</a><button type="button" class="btn ghost small" id="sh-copy">${esc(D.copy)}</button></div></div>
<div class="actions"><button type="button" class="btn ghost small" data-close>${esc(D.close)}</button></div></div></div>`;
  document.body.appendChild(dlg);
  dlg.addEventListener('click', e => { if (e.target.closest('[data-close]') || e.target === dlg) dlg.close(); });
  dlg.querySelector('#dlgform').addEventListener('submit', makePdf);
  const tabs = [['tab-dl', 'pane-dl'], ['tab-sh', 'pane-sh']];
  tabs.forEach(([t, pn]) => dlg.querySelector('#' + t).addEventListener('click', () => tabs.forEach(([t2, p2]) => { const on = t2 === t; dlg.querySelector('#' + t2).setAttribute('aria-selected', String(on)); dlg.querySelector('#' + p2).hidden = !on; })));
  dlg.querySelector('#sh-file').addEventListener('click', async () => { try { await navigator.share({ files: [pdfFile], title: pdfFile.name, text: pdfText }); } catch {} });
  dlg.querySelector('#sh-copy').addEventListener('click', async ev => { try { await navigator.clipboard.writeText(pdfText); flash(ev.currentTarget, D.copied); } catch { prompt(D.copy, pdfText); } });
}
function items() { const a = loadList(); if (a.length) return a; const s = snapshot(); return s ? [s] : []; }
function openPdf() {
  const it = items();
  if (!it.length) { if (addMsg) addMsg.textContent = D.empty; return; }
  if (!dlg) buildDialog();
  dlg.querySelector('#dlgform').hidden = false; dlg.querySelector('#dlgdone').hidden = true;
  dlg.querySelector('#dlgcount').textContent = D.items(it.length);
  const dd = dlg.querySelector('#d-date'); if (!dd.value) dd.value = today();
  try { const n = localStorage.getItem('dwers:pdfname'); if (n && !dlg.querySelector('#d-name').value) dlg.querySelector('#d-name').value = n; } catch {}
  if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
  dlg.querySelector('#d-name').focus();
}
async function makePdf(e) {
  e.preventDefault();
  const f = new FormData(e.target); const g = k => String(f.get(k) || '').trim();
  const it = items();
  const { receiptPdf } = await import(new URL('./receipt.js?v=79ff81e896', import.meta.url).href);
  const title = g('title') || D.docTitleDef;
  const bytes = receiptPdf({ labels: S.pdfL, title, name: g('name'), forName: g('forName'), date: g('date') ? fmtD(g('date')) : '', ref: g('ref'), note: g('note'), items: it });
  try { if (g('name')) localStorage.setItem('dwers:pdfname', g('name')); } catch {}
  const safe = title.replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '').slice(0, 40) || 'dwers';
  const name = `${safe}-${g('date') || today()}.pdf`;
  if (pdfUrl) URL.revokeObjectURL(pdfUrl);
  const blob = new Blob([bytes], { type: 'application/pdf' });
  pdfUrl = URL.createObjectURL(blob);
  try { pdfFile = new File([blob], name, { type: 'application/pdf' }); } catch { pdfFile = null; }
  pdfText = `${title}${g('name') ? ' · ' + g('name') : ''}\n` + it.map(x => `${x.short}: ${x.headline[0]} ${x.headline[1]}`).join('\n') + `\n${location.origin}`;
  const dl = dlg.querySelector('#dl-a'); dl.href = pdfUrl; dl.download = name;
  dlg.querySelector('#open-a').href = pdfUrl;
  dlg.querySelector('#dlname').textContent = name;
  const canFile = !!(pdfFile && navigator.canShare && navigator.canShare({ files: [pdfFile] }));
  dlg.querySelector('#sharefile').hidden = !canFile; dlg.querySelector('#nofile').hidden = canFile;
  dlg.querySelector('#sh-wa').href = `https://wa.me/?text=${encodeURIComponent(pdfText)}`;
  dlg.querySelector('#sh-mail').href = `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(pdfText)}`;
  e.target.hidden = true; dlg.querySelector('#dlgdone').hidden = false;
  dlg.querySelector('#tab-dl').click(); dl.focus();
}
document.getElementById('pdf')?.addEventListener('click', openPdf);
document.getElementById('pdf2')?.addEventListener('click', openPdf);

// Sticky mini answer when the answer card scrolls away
if (mini && 'IntersectionObserver' in window) {
  new IntersectionObserver(([en]) => { mini.hidden = en.isIntersecting || !last; }, { threshold: 0 }).observe(answer);
}

// "As of today" dates start as today's date on this device.
for (const i of INPUTS) if (i.today && form.elements[i.id] && !form.elements[i.id].value) form.elements[i.id].value = today();
// Restore from the address
const params = new URLSearchParams(location.search);
if ([...params.keys()].length) {
  const raw = {}; for (const [k, x] of params) raw[k] = x;
  const v = coerce(INPUTS, raw); write(v);
  for (const i of INPUTS) if (isBlank(i) && !params.has(i.id) && form.elements[i.id]) form.elements[i.id].value = '';
  if (params.get('period')) period = params.get('period');
}
render();
renderList();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
