// Page support for non-money calculators: date/time/text boxes, required fields, allowZero, text headlines and lines.
import assert from 'node:assert/strict';
import { renderInputs, renderResult, coerce, missing, isBlank, headText, promptHtml } from '../site/render.js';
const INPUTS = [
  { id: 'start', label: 'Start date', type: 'date', default: '2027-01-01', main: true },
  { id: 'end', label: 'End date', type: 'date', default: '2027-02-01', required: true },
  { id: 'asof', label: 'As of', type: 'date', default: '2027-01-01', today: true },
  { id: 'list', label: 'Numbers', type: 'text', default: '1, 2, 3', placeholder: 'e.g. 1, 2, 3' },
  { id: 'temp', label: 'Temperature', type: 'number', default: 20, allowZero: true },
  { id: 'at', label: 'Time', type: 'time', default: '09:00' },
];
const META = { periods: [], currency: 'USD' };
let n = 0; const t = (m, f) => { f(); n++; console.log('PASS', m); };
const html = renderInputs(INPUTS, Object.fromEntries(INPUTS.map(i => [i.id, i.default])));
t('date, time and text boxes render as their own input types, empty', () => {
  assert.match(html, /<input type="date" id="f-start" name="start" value=""/);
  assert.match(html, /<input type="time" id="f-at" name="at" value=""/);
  assert.match(html, /<input type="text" id="f-list" name="list" value="" placeholder="e.g. 1, 2, 3"/);
  assert.match(html, /name="asof" value="2027-01-01"[^>]*data-today="1"/);
  assert.ok(!/class="slider"/.test(html), 'no slider for a date main input');
});
t('blank rules', () => { assert.ok(isBlank(INPUTS[0]) && isBlank(INPUTS[1]) && !isBlank(INPUTS[2]) && isBlank(INPUTS[3]) && !isBlank(INPUTS[4])); });
t('coerce keeps strings and trims', () => { const v = coerce(INPUTS, { start: ' 2027-03-04 ', list: '4,5', temp: '0' }); assert.equal(v.start, '2027-03-04'); assert.equal(v.list, '4,5'); assert.equal(v.temp, 0); });
t('result waits for main and every required input', () => {
  assert.deepEqual(missing(INPUTS, i => ({ start: '', end: '' })[i.id] ?? 'x').map(i => i.id), ['start', 'end']);
  assert.deepEqual(missing(INPUTS, i => ({ start: '2027-01-01', end: '' })[i.id] ?? 'x').map(i => i.id), ['end']);
  assert.deepEqual(missing(INPUTS, i => ({ start: '2027-01-01', end: '2027-01-09' })[i.id] ?? 'x'), []);
  assert.match(promptHtml(INPUTS, 'en', [INPUTS[0], INPUTS[1]]), /Enter your start date and end date/);
});
t('allowZero main counts 0, normal main does not', () => {
  assert.deepEqual(missing([{ id: 'c', type: 'number', main: true, allowZero: true }], () => '0'), []);
  assert.equal(missing([{ id: 'c', type: 'number', main: true }], () => '0').length, 1);
});
t('text headline and text/unit lines are not shown as money', () => {
  const r = { headline: { label: 'Day of the week', amount: 0, display: { text: 'Thursday' } }, gross: null, lines: [{ id: 'a', label: 'Range', amount: 0, kind: 'info', text: '53.5 – 72.1 kg' }, { id: 'b', label: 'Days', amount: 31, kind: 'info', unit: 'days' }], summary: 'S <b>', notes: [] };
  assert.equal(headText(META, r, null), 'Thursday');
  const h = renderResult(META, r, null);
  assert.match(h, /<output class="ans-big" aria-live="polite">Thursday<\/output>/);
  assert.match(h, /53\.5 – 72\.1 kg/); assert.match(h, /31 days/); assert.ok(!/\$/.test(h), 'no dollar sign anywhere');
  assert.match(h, />Details</); assert.match(h, /S &lt;b&gt;/);
});
t('text headline is escaped', () => { const h = renderResult(META, { headline: { label: 'x', amount: 0, display: { text: '<img>' } }, gross: null, lines: [], summary: '' }, null); assert.ok(h.includes('&lt;img&gt;') && !h.includes('<img>')); });
console.log(`${n} non-money page checks passed`);
