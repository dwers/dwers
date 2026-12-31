// Tests for engines/sample-size-calculator.js. Run: node tests/sample-size-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [PSU] Penn State STAT 506 Lesson 2 https://online.stat.psu.edu/stat506/Lesson02 : Example 2.4, d = 0.03, 95%:
//        p̂ = 0.22 -> 732.47 -> 733; conservative p = 0.5 -> 1067.11 -> 1068 (they use z = 1.96).
//  [CN]  Calculator.net https://www.calculator.net/sample-size-calculator.html : 95%, 5%, p̂ = 0.5, unlimited -> at least 385.
//  [PY]  python3 with statistics.NormalDist (z) and math; helper used in the comments:
//        python3 -c "from statistics import NormalDist as N;import math
//        def n(E,p,L,P=0): z=N().inv_cdf(1-(1-L)/2);n0=z*z*p*(1-p)/E**2;return n0,(n0*P/(n0+P-1) if P else n0)
//        def m(nn,p,L,P=0): z=N().inv_cdf(1-(1-L)/2);return z*math.sqrt(p*(1-p)/nn)*(math.sqrt((P-nn)/(P-1)) if P else 1)
//        print(n(.05,.5,.95,500))"
// Sample sizes are whole numbers (rounded up) so they must match exactly; unrounded values to 1e-9 relative.
import assert from 'node:assert/strict';
import { calculate } from '../engines/sample-size-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const rel = (a, b, msg) => near(a, b, Math.abs(b) * 1e-9, msg);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const L = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const size = (o) => calculate({ mode: 'size', level: '95', p: 50, pop: 0, ...o });
const moe = (o) => calculate({ mode: 'moe', level: '95', p: 50, pop: 0, ...o });

t('CN 95%, ±5%, 50%, unlimited -> 385 (PY n0 384.1458821)', () => { const r = size({ value: 5 }); assert.equal(r.headline.amount, 385); rel(L(r, 'n0'), 384.14588206941227, 'n0'); });
t('PSU Example 2.4 conservative: ±3%, 95%, 50% -> 1068', () => assert.equal(size({ value: 3 }).headline.amount, 1068));
t('PSU Example 2.4 educated guess: ±3%, 95%, 22% -> 733', () => { const r = size({ value: 3, p: 22 }); assert.equal(r.headline.amount, 733); rel(L(r, 'n0'), 732.4381484790129, 'n0'); });
// PY: n(.01,.5,.95) -> 9603.647051735308
t('PY ±1% at 95% -> 9,604', () => assert.equal(size({ value: 1 }).headline.amount, 9604));
// PY: n(.05,.5,.95,500) -> 217.48721806258715
t('PY finite population 500 -> 218 (corrected 217.487218)', () => { const r = size({ value: 5, pop: 500 }); assert.equal(r.headline.amount, 218); rel(L(r, 'nf'), 217.48721806258715, 'nf'); assert.ok(r.notes.length); });
// PY: n(.02,.1,.99,1000000) -> (1492.8517352297727, 1490.6279393518687); n(.05,.5,.80,100) -> (164.2374415149817, 62.39136825284575)
t('PY 99%, ±2%, 10%, N = 1,000,000 -> 1,491; 80%, ±5%, N = 100 -> 63', () => {
  const a = size({ value: 2, p: 10, level: '99', pop: 1000000 }); assert.equal(a.headline.amount, 1491); rel(L(a, 'n0'), 1492.8517352297727, 'n0');
  const b = size({ value: 5, level: '80', pop: 100 }); assert.equal(b.headline.amount, 63); rel(L(b, 'nf'), 62.39136825284575, 'nf');
});
// PY: n(.001,.5,.999) -> 2706891.542665734
t('PY very high: ±0.1% at 99.9% -> 2,706,892; table has every level', () => {
  const r = size({ value: 0.1, level: '99.9' }); assert.equal(r.headline.amount, 2706892); assert.equal(r.table.rows.length, 7); assert.equal(r.table.rows[3][2], '960,365'); // PY python3 -c "from statistics import NormalDist as N;z=N().inv_cdf(0.975);print(z*z*.25/.001**2)" -> 960364.705173531 -> 960,365
});
// PY: m(1000,.5,.95) -> 0.03098975161522807; m(1068,.5,.95) -> 0.029986961979154562
t('PY margin of error: n 1,000 -> ±3.099%; n 1,068 -> ±2.9987%', () => {
  rel(moe({ value: 1000 }).headline.amount, 3.098975161522807, 'moe1000'); rel(moe({ value: 1068 }).headline.amount, 2.9986961979154562, 'moe1068');
});
// PY: m(400,.3,.90,2000) -> 0.0337178987938099; m(10**9,.5,.99) -> 4.072743731509881e-05
t('PY margin with population: n 400 of 2,000, 30%, 90% -> ±3.3718%; n 1e9 at 99% -> ±0.0040727%', () => {
  const r = moe({ value: 400, p: 30, level: '90', pop: 2000 }); rel(r.headline.amount, 3.37178987938099, 'moe'); assert.ok(L(r, 'fpc') > 0);
  rel(moe({ value: 1e9, level: '99' }).headline.amount, 0.004072743731509881, 'huge');
});
t('Whole population sampled: margin 0 with a note', () => { const r = moe({ value: 500, pop: 500 }); assert.equal(r.headline.amount, 0); assert.ok(r.notes.length); });
t('Bad and blank inputs give friendly messages, never throw', () => {
  assert.equal(size({ value: '' }).headline.display.text, '–');
  assert.match(size({ value: 5, p: 0 }).summary, /between 0% and 100%/);
  assert.match(moe({ value: 600, pop: 500 }).summary, /larger than the population/);
  assert.match(moe({ value: 10.5 }).summary, /whole number/);
  assert.match(size({ value: 100 }).summary, /less than 100%/);
  assert.ok(!/NaN|undefined/.test(JSON.stringify(calculate({}))));
});

console.log(`${pass} passed`);
