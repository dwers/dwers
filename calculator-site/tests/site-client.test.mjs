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
const { isBlank } = await import(renderUrl);
let calcSrc = (await readFile(join(PUB, 'assets/calc.js'), 'utf8')).replace(/'\.\/render\.js\?v=\w+'/, `'${renderUrl}'`);
calcSrc = calcSrc.replace('await import(tag.dataset.engine)', 'await import(globalThis.__ENGINE)');
let n = 0;
const ids = (await readdir(PUB, { withFileTypes: true })).filter(d => d.isDirectory()).map(d => d.name);
for (const id of ids) {
  let html; try { html = await readFile(join(PUB, id, 'index.html'), 'utf8'); } catch { continue; }
  const m = html.match(/data-engine="\/engines\/([^"?]+)\?v=\w+"/); if (!m || !html.includes('/assets/calc.js')) continue;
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
  const cmpout = el(); const savedlist = { ...el(), addEventListener: on('list') };
  const btn = k => ({ ...el(), textContent: k, addEventListener: on(k) });
  const byId = { calc: { elements: fields, addEventListener: on('form'), querySelector: s => { const mm = s.match(/data-for="([^"]+)"/); return mm ? sliders[mm[1]] || null : null; } }, answer, mini, cmpval, cmpout, savedlist, share: btn('share'), print: btn('print'), save: btn('save') };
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
  if (main) {
    assert.ok(answer.innerHTML.includes('class="prompt"') && !answer.innerHTML.includes('ans-big'), `${id}: starts empty, no sample result`); n++;
    handlers['save:click'][0]({ currentTarget: byId.save }); assert.equal(store['dwers:saved'], undefined, `${id}: nothing to save while empty`); n++;
    fields[main.id].value = String(main.default); handlers['form:input'][0]({ target: fields[main.id] });
  }
  assert.ok(answer.innerHTML.includes('ans-big'), `${id}: renders once a value is entered`); n++;
  const before = answer.innerHTML;
  if (main) {
    fields[main.id].value = String(Number(main.default) * 2 + 1);
    handlers['form:input'][0]({ target: fields[main.id] });
    assert.notEqual(answer.innerHTML, before, `${id}: re-renders on input`); n++;
    assert.ok(cmpout.innerHTML.includes('<table>'), `${id}: compare table`); n++;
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
  handlers['save:click'][0]({ currentTarget: byId.save });
  assert.ok(JSON.parse(store['dwers:saved']).length === 1 && savedlist.innerHTML.includes('<li>'), `${id}: save`); n++;
  console.log('PASS client', id);
}
console.log(`${n} client checks passed`);
