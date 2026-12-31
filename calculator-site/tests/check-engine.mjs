// Quick shape check for one engine, safe to run while others work: node tests/check-engine.mjs <id> [<id> ...]
// Does NOT build the site. Checks the contract fields, runs calculate(defaults) and calculate with blank strings.
import { pathToFileURL } from 'node:url';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const CATS = ['pay-and-salary', 'income-tax', 'pensions-and-loans', 'everyday', 'mortgages-and-loans', 'savings-and-investing', 'health-and-fitness', 'math', 'dates-and-time', 'home-and-building', 'conversions', 'science-and-tech', 'business'];
const TYPES = ['money', 'number', 'percent', 'select', 'checkbox', 'date', 'time', 'text'];
let bad = 0;
for (const id of process.argv.slice(2)) {
  const errs = [];
  try {
    const mod = await import(pathToFileURL(join(ROOT, 'engines', id + '.js')).href);
    const { META: m, INPUTS: ins, calculate } = mod;
    if (!m || !ins || typeof calculate !== 'function') throw new Error('missing META, INPUTS or calculate');
    if (m.id !== id) errs.push('META.id does not match file name');
    if (!CATS.includes(m.category)) errs.push('bad category ' + m.category);
    for (const k of ['title', 'short', 'country', 'lang', 'currency', 'year', 'description', 'checked', 'guide']) if (!m[k]) errs.push('META.' + k + ' missing');
    if (!Array.isArray(m.periods)) errs.push('META.periods must be an array');
    if ((m.description || '').length > 160) errs.push('description over 160 chars');
    for (const k of ['sources', 'assumptions', 'method', 'faq']) if (!Array.isArray(m[k]) || !m[k].length) errs.push('META.' + k + ' empty');
    if ((m.faq || []).length > 5) errs.push('more than 5 faq');
    const words = (m.guide || '').split(/\s+/).length; if (words < 120 || words > 450) errs.push('guide is ' + words + ' words');
    const mains = ins.filter(i => i.main); if (mains.length !== 1) errs.push('need exactly one main input, got ' + mains.length);
    const ids = new Set();
    for (const i of ins) {
      if (ids.has(i.id)) errs.push('duplicate input ' + i.id); ids.add(i.id);
      if (!TYPES.includes(i.type)) errs.push('bad type ' + i.type + ' on ' + i.id);
      if (!i.label) errs.push('no label on ' + i.id);
      if (i.type === 'select' && !(i.options || []).some(o => o.value === i.default)) errs.push('default of ' + i.id + ' not in options');
    }
    const dv = Object.fromEntries(ins.map(i => [i.id, i.default]));
    const r = calculate(dv);
    const shape = (r, tag) => {
      if (!r || !r.headline || typeof r.headline.label !== 'string') return errs.push(tag + ': no headline');
      const d = r.headline.display;
      if (!(d && typeof d.text === 'string') && !Number.isFinite(d ? d.amount : r.headline.amount)) errs.push(tag + ': headline has no finite amount or display.text');
      if (!Array.isArray(r.lines)) errs.push(tag + ': lines not an array');
      for (const l of r.lines || []) { if (!l.id || !l.label) errs.push(tag + ': line without id/label'); if (typeof l.text !== 'string' && !Number.isFinite(l.amount)) errs.push(tag + ': line ' + l.id + ' amount not finite'); }
      if (typeof r.summary !== 'string') errs.push(tag + ': summary missing');
      if (r.table && (r.table.rows || []).length > 60) errs.push(tag + ': table over 60 rows');
      const s = JSON.stringify(r); if (/NaN|Infinity|undefined/.test(s)) errs.push(tag + ': NaN/Infinity/undefined in output');
    };
    shape(r, 'defaults');
    // Blank strings (what the page sends for empty boxes) must not throw.
    const blank = Object.fromEntries(ins.map(i => [i.id, ['select', 'checkbox'].includes(i.type) ? i.default : (i.type === 'date' || i.type === 'time' || i.type === 'text') ? '' : 0]));
    try { calculate(blank); } catch (e) { errs.push('blank inputs throw: ' + e.message); }
  } catch (e) { errs.push(e.message); }
  if (errs.length) { bad++; console.log('FAIL', id, '\n  - ' + errs.join('\n  - ')); } else console.log('ok  ', id);
}
process.exit(bad ? 1 : 0);
