// Tests for engines/mean-median-mode-calculator.js. Run: node tests/mean-median-mode-calculator.test.mjs
// Sources: [NIST] e-Handbook 1.3.5.1 https://itl.nist.gov/div898/handbook/eda/section3/eda351.htm (definitions: median of even N
// is the average of positions N/2 and N/2+1; the mode need not be unique). Expected numbers come from [PY] python3's statistics
// module (mean, median, multimode, geometric_mean, harmonic_mean); the one-line command is in each comment.
// Tolerance: 1e-9 relative.
import assert from 'node:assert/strict';
import { calculate } from '../engines/mean-median-mode-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const rel = (a, b, msg) => near(a, b, Math.max(1e-12, Math.abs(b) * 1e-9), msg);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => r.lines.find((l) => l.id === id) || { amount: NaN, text: '' };
const L = (r, id) => line(r, id).amount;
// Each PY comment runs as: python3 -c "import statistics as s;d=<list>;print(s.mean(d),s.median(d),s.multimode(d),max(d)-min(d),sum(d),s.geometric_mean(d),s.harmonic_mean(d))"

// PY: d=[2,3,3,5,7,10] -> mean 5, median 4.0, multimode [3], range 8, sum 30, gm 4.297574607203269, hm 3.727810650887574
t('PY 2,3,3,5,7,10: mean 5, median 4, mode 3, range 8, GM 4.29757, HM 3.72781', () => {
  const r = calculate({ data: '2, 3, 3, 5, 7, 10' });
  rel(r.headline.amount, 5, 'mean'); rel(L(r, 'median'), 4, 'median'); assert.equal(line(r, 'mode').text, '3'); rel(L(r, 'range'), 8, 'range');
  rel(L(r, 'sum'), 30, 'sum'); rel(L(r, 'geo'), 4.297574607203269, 'gm'); rel(L(r, 'harm'), 3.727810650887574, 'hm');
  assert.equal(L(r, 'min'), 2); assert.equal(L(r, 'max'), 10); assert.equal(L(r, 'count'), 6);
});
// PY: d=[1,2,2,3,3,4] -> mean 2.5, median 2.5, multimode [2, 3], gm 2.2894284851066637, hm 2.0571428571428574
t('PY bimodal 1,2,2,3,3,4: modes 2 and 3', () => {
  const r = calculate({ data: '1 2 2 3 3 4' });
  assert.equal(line(r, 'mode').text, '2, 3'); assert.equal(line(r, 'mode').label, 'Modes'); rel(L(r, 'median'), 2.5, 'median');
  rel(L(r, 'geo'), 2.2894284851066637, 'gm'); rel(L(r, 'harm'), 2.0571428571428574, 'hm');
});
// PY: d=[4,8,15,16,23,42] -> mean 18, median 15.5, every value once, range 38, gm 13.965496846231598, hm 10.49952447805806
t('PY all values unique: no mode; mean 18, median 15.5', () => {
  const r = calculate({ data: '42, 4, 23, 8, 16, 15' });
  rel(r.headline.amount, 18, 'mean'); rel(L(r, 'median'), 15.5, 'median'); assert.match(line(r, 'mode').text, /No mode/); rel(L(r, 'range'), 38, 'range');
  rel(L(r, 'geo'), 13.965496846231598, 'gm'); rel(L(r, 'harm'), 10.49952447805806, 'hm');
  assert.deepEqual(r.table.rows.map((x) => x[1]), ['4', '8', '15', '16', '23', '42']);
});
// PY: d=[30,60] -> hm 40.0, gm 42.42640687119284 (FAQ speed example)
t('PY speeds 30 and 60: harmonic mean 40, geometric 42.4264', () => { const r = calculate({ data: '30,60' }); rel(L(r, 'harm'), 40, 'hm'); rel(L(r, 'geo'), 42.42640687119284, 'gm'); });
// PY: d=[1.1,0.9] -> gm 0.99498743710662 (FAQ growth example)
t('PY growth factors 1.1 and 0.9: geometric mean 0.994987', () => rel(L(calculate({ data: '1.1; 0.9' }), 'geo'), 0.99498743710662, 'gm'));
// PY: d=[-5,0,5,10,10] -> mean 4, median 5, multimode [10], range 15 (GM/HM undefined)
t('PY zero and negatives: mean 4, median 5, mode 10, GM/HM not shown with a note', () => {
  const r = calculate({ data: '-5, 0, 5, 10, 10' });
  rel(r.headline.amount, 4, 'mean'); rel(L(r, 'median'), 5, 'median'); assert.equal(line(r, 'mode').text, '10');
  assert.match(line(r, 'geo').text, /> 0/); assert.ok(r.notes.some((x) => /greater than zero/.test(x)));
});
// PY: d=[1e12,2e12,4e12] -> gm 2000000000000.002, hm 1714285714285.7144
t('PY very large values 1e12, 2e12, 4e12: GM 2e12, HM 1.7142857e12', () => {
  const r = calculate({ data: '1e12 2e12 4e12' }); rel(L(r, 'geo'), 2e12, 'gm'); rel(L(r, 'harm'), 1714285714285.7144, 'hm');
});
// PY: python3 -c "import statistics as s;d=list(range(1,100000));print(s.mean(d),s.median(d))" -> 50000 50000
t('PY 99,999 values 1..99999: mean and median 50000, no table', () => {
  const r = calculate({ data: Array.from({ length: 99999 }, (_, i) => i + 1).join('\n') });
  rel(r.headline.amount, 50000, 'mean'); rel(L(r, 'median'), 50000, 'median'); assert.equal(r.table, undefined);
});
t('Blank, bad tokens and a single value never throw', () => {
  assert.equal(calculate({ data: '' }).headline.display.text, '–');
  assert.match(calculate({ data: '1, two, 3' }).summary, /not numbers: two/);
  const r = calculate({ data: '7' }); rel(r.headline.amount, 7, 'mean'); assert.equal(line(r, 'mode').text, '7'); assert.equal(L(r, 'range'), 0);
  assert.ok(!/NaN|undefined/.test(JSON.stringify(calculate({}))));
});

console.log(`${pass} passed`);
