// Runs public/assets/calc.js against a tiny fake DOM for every built calculator: no errors, inputs re-render, share/save work.
import assert from 'node:assert/strict';
import { readFile, writeFile, readdir, mkdtemp } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';
const ROOT = new URL('..', import.meta.url).pathname;
const PUB = join(ROOT, 'public');
const tmp = await mkdtemp(join(tmpdir(), 'calc-'));
const renderUrl = pathToFileURL(join(PUB, 'assets/render.js')).href;
const { isBlank, mainInput } = await import(renderUrl);
let calcSrc = (await readFile(join(PUB, 'assets/calc.js'), 'utf8')).replace(/'\.\/render\.js\?v=\w+'/, `'${renderUrl}'`);
calcSrc = calcSrc.replace('await import(tag.dataset.engine)', 'await import(globalThis.__ENGINE)');
let n = 0;
const ids = (await readdir(PUB, { withFileTypes: true })).filter(d => d.isDirectory()).map(d => d.name);
const fails = [];
for (const id of ids) {
  let html; try { html = await readFile(join(PUB, id, 'index.html'), 'utf8'); } catch { continue; }
  const m = html.match(/data-engine="\/engines\/([^"?]+)\?v=\w+"/); if (!m || !html.includes('/assets/calc.js')) continue;
  try {
  const eng = await import(pathToFileURL(join(PUB, 'engines', m[1])).href);
  const handlers = {}; const on = (k) => (t, f) => { (handlers[k + ':' + t] ||= []).push(f); };
  const fields = {}; const sliders = {};
  for (const i of eng.INPUTS) {
    fields[i.id] = { name: i.id, value: isBlank(i) ? '' : String(i.default), checked: !!i.default, classList: { contains: () => false } };
    if (i.main) sliders[i.id] = { value: String(i.default), dataset: { for: i.id }, classList: { contains: c => c === 'slider' } };
  }
  const el = () => ({ innerHTML: '', textContent: '', hidden: false, value: '', addEventListener: () => {}, querySelector: () => null, focus() {} });
  const answer = { ...el(), addEventListener: on('answer'), querySelector: () => null };
  const mini = { ...el(), querySelector: () => ({ textContent: '' }) };
  const cmpval = { ...el(), value: '50000', addEventListener: on('cmp') };
  const cmpout = el(); const calclist = { ...el(), addEventListener: on('list') }; const listcount = el(); const listactions = el(); const addmsg = el();
  const btn = k => ({ ...el(), textContent: k, addEventListener: on(k) });
  const byId = { calc: { elements: fields, addEventListener: on('form'), querySelector: s => { const mm = s.match(/data-for="([^"]+)"/); return mm ? sliders[mm[1]] || null : null; } }, answer, mini, cmpval, cmpout, calclist, listcount, listactions, addmsg, share: btn('share'), print: btn('print'), add: btn('add'), clear: btn('clear'), pdf: btn('pdf'), pdf2: btn('pdf2'), clearlist: btn('clearlist') };
  const store = {};
  globalThis.document = { documentElement: { lang: html.match(/<html lang="(\w+)"/)[1] }, querySelector: () => ({ dataset: { engine: '' } }), getElementById: k => byId[k] || null, title: id };
  globalThis.location = { search: '', origin: 'https://dwers.com', pathname: '/' + id };
  globalThis.history = { replaceState: (a, b, u) => { globalThis.__lastUrl = u; } };
  globalThis.localStorage = { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v; } };
  Object.defineProperty(globalThis, 'navigator', { value: { clipboard: { writeText: async u => { globalThis.__copied = u; } } }, configurable: true });
  globalThis.window = {};
  globalThis.__ENGINE = pathToFileURL(join(PUB, 'engines', m[1])).href;
  const f = join(tmp, `${id}.mjs`); await writeFile(f, calcSrc);
  await import(pathToFileURL(f).href);
  const main = eng.INPUTS.find(i => i.main);
  const typed = eng.INPUTS.some(i => !['select', 'checkbox'].includes(i.type));
  if (main) {
    if (!main.today && typed) {
    assert.ok(answer.innerHTML.includes('class="prompt"') && !answer.innerHTML.includes('ans-big'), `${id}: starts empty, no sample result`); n++;
    handlers['add:click'][0]({ currentTarget: byId.add }); assert.equal(store['dwers:list'], undefined, `${id}: nothing to add while empty`); assert.ok(addmsg.textContent.length > 0, `${id}: tells visitor to enter numbers`); n++;
    }
    for (const i of eng.INPUTS.filter(i => !i.main && !i.advanced && fields[i.id] && !fields[i.id].value && i.type !== 'select' && i.type !== 'checkbox')) fields[i.id].value = String(i.default);
    fields[main.id].value = String(main.default);
    if (['select', 'checkbox'].includes(main.type)) { const gm = mainInput(eng.INPUTS); if (gm && gm !== main) fields[gm.id].value = String(gm.default || 5); }
    handlers['form:input'][0]({ target: fields[main.id] });
  }
  assert.ok(answer.innerHTML.includes('ans-big'), `${id}: renders once a value is entered`); n++;
  const before = answer.innerHTML;
  if (main && ['money', 'number', 'percent'].includes(main.type)) {
    fields[main.id].value = String(Number(main.default) * 2 + 1);
    handlers['form:input'][0]({ target: fields[main.id] });
    assert.notEqual(answer.innerHTML, before, `${id}: re-renders on input`); n++;
    if (eng.META.compare !== false) { assert.ok(cmpout.innerHTML.includes('<table>'), `${id}: compare table`); n++; }
  }
  for (const i of eng.INPUTS.filter(i => i.type === 'select')) for (const o of i.options) {
    fields[i.id].value = String(o.value); handlers['form:change'][0]({ target: fields[i.id] });
    assert.ok(answer.innerHTML.includes('ans-big') && !/NaN|undefined/.test(answer.innerHTML), `${id}: ${i.id}=${o.value} renders cleanly`);
  }
  n++;
  const per = answer.innerHTML.match(/data-period="(\w+)"/g) || [];
  for (const p of per) { const v = p.match(/"(\w+)"/)[1]; handlers['answer:click'][0]({ target: { closest: () => ({ dataset: { period: v } }) } }); assert.ok(answer.innerHTML.includes(`data-period="${v}" aria-pressed="true"`), `${id}: period ${v}`); }
  n++;
  await handlers['share:click'][0]({ currentTarget: byId.share });
  assert.ok(globalThis.__copied?.includes(`/${id}?`), `${id}: share link`); n++;
  handlers['add:click'][0]({ currentTarget: byId.add });
  const lst = JSON.parse(store['dwers:list']);
  assert.ok(lst.length === 1 && calclist.innerHTML.includes('<li>') && listactions.hidden === false, `${id}: add to list`); n++;
  assert.ok(lst[0].inputs.length >= 1 && lst[0].headline[1] && !/NaN|undefined/.test(JSON.stringify(lst[0])), `${id}: list item has inputs and result`); n++;
  const { receiptPdf } = await import(pathToFileURL(join(PUB, 'assets/receipt.js')).href);
  const pdf = receiptPdf({ labels: (await import(renderUrl)).STR[html.match(/<html lang="(\w+)"/)[1]].pdfL, title: 'Test', name: 'A', date: '1 Jan 2027', items: lst });
  const txt = Buffer.from(pdf).toString('latin1');
  assert.ok(txt.startsWith('%PDF-1.4') && txt.includes('%%EOF') && txt.includes('/WinAnsiEncoding'), `${id}: receipt PDF builds`); n++;
  handlers['clear:click'][0]({});
  if (!main?.today && typed) { assert.ok(answer.innerHTML.includes('class="prompt"'), `${id}: clear empties the result`); n++; }
  console.log('PASS client', id);
  } catch (e) { fails.push(`${id}: ${String(e.message).split("\n")[0]}`); }
}
if (fails.length) { console.log("FAILED:\n" + fails.join("\n")); process.exit(1); }
console.log(`${n} client checks passed`);
