// Tests for engines/standard-deviation-calculator.js. Run: node tests/standard-deviation-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [MIF] Math is Fun, Standard Deviation Formulas https://www.mathsisfun.com/data/standard-deviation-formulas.html
//        population example (20 values): mean 7, sum of squares 178, variance 8.9, sigma 2.983;
//        sample example 9,2,5,4,12,7: mean 6.5, sum of squares 65.5, variance 13.1, s 3.619.
//  [PY]  python3 statistics module (exact fraction arithmetic); the one-line command is in each comment.
// Tolerance: 1e-9 relative unless the source prints rounded figures (then the printed rounding).
import assert from 'node:assert/strict';
import { calculate } from '../engines/standard-deviation-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const rel = (a, b, msg) => near(a, b, Math.max(1e-12, Math.abs(b) * 1e-9), msg);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const L = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;

t('MIF population example: mean 7, SS 178, variance 8.9, sigma 2.983', () => {
  const r = calculate({ data: '9, 2, 5, 4, 12, 7, 8, 11, 9, 3, 7, 4, 12, 5, 4, 10, 9, 6, 9, 4', kind: 'population' });
  rel(L(r, 'mean'), 7, 'mean'); rel(L(r, 'ss'), 178, 'ss'); rel(L(r, 'var_p'), 8.9, 'var'); near(r.headline.amount, 2.983, 0.0005, 'sigma');
  assert.equal(r.headline.label, 'Population standard deviation');
});
t('MIF sample example: mean 6.5, SS 65.5, s² 13.1, s 3.619', () => {
  const r = calculate({ data: '9, 2, 5, 4, 12, 7', kind: 'sample' });
  rel(L(r, 'mean'), 6.5, 'mean'); rel(L(r, 'ss'), 65.5, 'ss'); rel(L(r, 'var_s'), 13.1, 'var'); near(r.headline.amount, 3.619, 0.0005, 's');
  assert.equal(r.table.rows.length, 6); assert.equal(r.table.rows[1][3], '20.25'); // (2 - 6.5)² = 20.25 in MIF steps
});
// PY: python3 -c "import statistics as s;d=[9,2,5,4,12,7];print(s.pvariance(d),s.pstdev(d),s.stdev(d))" -> 10.916666666666666 3.304037933599835 3.6193922141707717
t('PY same sample as population: σ² 10.91667, σ 3.304038; s 3.619392', () => {
  const r = calculate({ data: '9 2 5 4 12 7', kind: 'population' });
  rel(L(r, 'var_p'), 10.916666666666666, 'var_p'); rel(r.headline.amount, 3.304037933599835, 'sd_p'); rel(L(r, 'sd_s'), 3.6193922141707717, 'sd_s');
});
// PY: python3 -c "import statistics as s;d=[1e9+4,1e9+7,1e9+13,1e9+16];print(s.variance(d),s.stdev(d),s.pstdev(d))" -> 30.0 5.477225575051661 4.743416490252569
t('PY very large values (cancellation test) 1e9+4, +7, +13, +16: s² 30, s 5.4772', () => {
  const r = calculate({ data: '1000000004, 1000000007, 1000000013, 1000000016', kind: 'sample' });
  rel(L(r, 'var_s'), 30, 'var'); rel(r.headline.amount, 5.477225575051661, 's'); rel(L(r, 'sd_p'), 4.743416490252569, 'sigma');
});
// PY: python3 -c "import statistics as s;d=[-3.5,0,2.25,-1.1,8.4];print(s.mean(d),s.stdev(d),s.pstdev(d),s.variance(d))" -> 1.21 4.521117118589165 4.043810084561341 20.4405
t('PY negatives and decimals on separate lines', () => {
  const r = calculate({ data: '-3.5\n0\n2.25\n-1.1\n8.4', kind: 'sample' });
  rel(L(r, 'mean'), 1.21, 'mean'); rel(r.headline.amount, 4.521117118589165, 's'); rel(L(r, 'sd_p'), 4.043810084561341, 'sigma'); rel(L(r, 'var_s'), 20.4405, 'var');
});
// PY: python3 -c "import statistics as s;print(s.stdev([0.1]*10))" -> 0.0
t('PY ten equal decimals 0.1: standard deviation exactly 0', () => { const r = calculate({ data: Array(10).fill('0.1').join(','), kind: 'sample' }); near(r.headline.amount, 0, 1e-15, 's'); });
// PY: python3 -c "import statistics as s;d=list(range(1,11));print(s.stdev(d)/len(d)**0.5)" -> 0.9574271077563381
t('PY standard error of the mean for 1..10 = 0.957427', () => rel(L(calculate({ data: '1,2,3,4,5,6,7,8,9,10' }), 'se'), 0.9574271077563381, 'se'));
// PY: python3 -c "import statistics as s;d=list(range(1,1001));print(s.stdev(d),s.pstdev(d))" -> 288.8194360957494 288.6749902572095
t('PY 1,000 values 1..1000: s 288.81944, σ 288.67499; table capped at 60 rows with a note', () => {
  const r = calculate({ data: Array.from({ length: 1000 }, (_, i) => i + 1).join(' '), kind: 'sample' });
  rel(r.headline.amount, 288.8194360957494, 's'); rel(L(r, 'sd_p'), 288.6749902572095, 'sigma');
  assert.equal(r.table.rows.length, 60); assert.ok(r.notes.some((x) => /first 60/.test(x)));
});
t('Single value: sample SD undefined (dash), population 0, no throw', () => {
  const r = calculate({ data: '42', kind: 'sample' });
  assert.equal(r.headline.display.text, '–'); near(L(r, 'sd_p'), 0, 0, 'sigma'); assert.ok(!/NaN/.test(JSON.stringify(r)));
});
t('Blank and bad input give a friendly message, never throw', () => {
  const a = calculate({ data: '', kind: 'sample' }); assert.equal(a.headline.display.text, '–'); assert.match(a.summary, /at least one number/);
  const b = calculate({ data: '3, x, 5', kind: 'sample' }); assert.equal(b.headline.display.text, '–'); assert.match(b.summary, /not numbers: x/);
  const c = calculate({}); assert.equal(c.headline.display.text, '–');
});

console.log(`${pass} passed`);
