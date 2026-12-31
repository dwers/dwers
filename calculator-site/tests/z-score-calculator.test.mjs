// Tests for engines/z-score-calculator.js. Run: node tests/z-score-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [NIST] e-Handbook 1.3.6.7.1 https://itl.nist.gov/div898/handbook/eda/section3/eda3671.htm : P(Z <= 1.53) = 0.93699,
//         P(Z <= -1.53) = 0.06301, P(-1 < Z < 0.5) = 0.5328; critical values z(0.975) = 1.960, z(0.95) = 1.645, z(0.001) = -3.090.
//  [PY]   python3 math.erfc / statistics.NormalDist (one-line command in each comment).
// Tolerance: printed rounding for NIST (5 decimals = 5e-6, 3 decimals = 5e-4); 1e-12 relative for Python values.
import assert from 'node:assert/strict';
import { calculate } from '../engines/z-score-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const rel = (a, b, msg) => near(a, b, Math.max(1e-300, Math.abs(b) * 1e-12), msg);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const L = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;

t('NIST example 1: P(Z <= 1.53) = 0.93699', () => near(calculate({ mode: 'z', value: 1.53 }).headline.amount, 0.93699, 5e-6, 'cdf'));
t('NIST example 2: P(Z <= -1.53) = 0.06301', () => near(calculate({ mode: 'z', value: -1.53 }).headline.amount, 0.06301, 5e-6, 'cdf'));
t('NIST example 3: P(-1 < Z < 0.5) = 0.5328 (either order)', () => {
  near(calculate({ mode: 'between', value: -1, z2: 0.5 }).headline.amount, 0.5328, 5e-5, 'between');
  near(calculate({ mode: 'between', value: 0.5, z2: -1 }).headline.amount, 0.5328, 5e-5, 'between reversed');
});
t('NIST critical values: 97.5th pct 1.960, 95th 1.645, 0.1th -3.090', () => {
  near(calculate({ mode: 'pct', value: 97.5 }).headline.amount, 1.960, 5e-4, 'z975');
  near(calculate({ mode: 'pct', value: 95 }).headline.amount, 1.645, 5e-4, 'z95');
  near(calculate({ mode: 'pct', value: 0.1 }).headline.amount, -3.090, 5e-4, 'z001');
});
// PY: python3 -c "import math;Q=lambda z:0.5*math.erfc(z/math.sqrt(2));print(Q(-1.5),Q(1.5))" -> 0.9331927987311419 0.06680720126885809
t('PY x = 85, mean 70, SD 10: z = 1.5, P(Z<z) 0.9331928, P(Z>z) 0.0668072', () => {
  const r = calculate({ mode: 'x', value: 85, mean: 70, sd: 10 });
  rel(r.headline.amount, 1.5, 'z'); rel(L(r, 'lower'), 0.9331927987311419, 'lower'); rel(L(r, 'upper'), 0.06680720126885809, 'upper');
});
// PY: python3 -c "import math;Q=lambda z:0.5*math.erfc(z/math.sqrt(2));print(2*Q(2.5),1-2*Q(1.96))" -> 0.012419330651552278 0.9500042097035591
t('PY two-tailed for z = -2.5: 0.01241933; central area for 1.96: 0.9500042', () => {
  rel(L(calculate({ mode: 'z', value: -2.5 }), 'two_tailed'), 0.012419330651552278, 'two');
  rel(L(calculate({ mode: 'z', value: 1.96 }), 'central'), 0.9500042097035591, 'central');
});
// PY: python3 -c "import math;Q=lambda z:0.5*math.erfc(z/math.sqrt(2));print(Q(8),Q(30))" -> 6.220960574271819e-16 4.906713927148764e-198
t('PY extreme tails keep full precision: P(Z > 8) 6.22096e-16, P(Z > 30) 4.90671e-198', () => {
  rel(L(calculate({ mode: 'z', value: 8 }), 'upper'), 6.220960574271819e-16, 'q8');
  rel(L(calculate({ mode: 'x', value: 300, mean: 0, sd: 10 }), 'upper'), 4.906713927148764e-198, 'q30');
});
// PY: python3 -c "import math;Q=lambda z:0.5*math.erfc(z/math.sqrt(2));print(Q(2)-Q(3))" -> 0.021400233916549122
t('PY between 2 and 3: 0.02140023', () => rel(calculate({ mode: 'between', value: 2, z2: 3 }).headline.amount, 0.021400233916549122, 'between'));
// PY: python3 -c "from statistics import NormalDist as N;print(N(100,15).inv_cdf(0.975),N().inv_cdf(0.999999))" -> 129.3994597681008 4.753424308817089
t('PY percentile to x: 97.5th of N(100, 15) = 129.39946; 99.9999th z = 4.7534243', () => {
  rel(L(calculate({ mode: 'pct', value: 97.5, mean: 100, sd: 15 }), 'x'), 129.3994597681008, 'x');
  near(calculate({ mode: 'pct', value: 99.9999 }).headline.amount, 4.753424308817089, 1e-9, 'z'); // 1 - p loses digits in the input itself
});
t('Zero inputs: z = 0 gives 0.5 each side; 50th percentile gives z = 0', () => {
  const r = calculate({ mode: 'z', value: 0 }); rel(L(r, 'lower'), 0.5, 'lower'); rel(L(r, 'upper'), 0.5, 'upper');
  near(calculate({ mode: 'pct', value: 50 }).headline.amount, 0, 1e-15, 'z50');
  rel(calculate({ mode: 'x', value: 70, mean: 70, sd: 10 }).headline.amount, 0, 'z');
});
t('Bad input gives a friendly message, never throws', () => {
  assert.match(calculate({ mode: 'x', value: 5, mean: 0, sd: 0 }).summary, /greater than zero/);
  assert.match(calculate({ mode: 'pct', value: 100 }).summary, /between 0 and 100/);
  assert.equal(calculate({ mode: 'z', value: '' }).headline.display.text, '–');
  assert.ok(!/NaN|undefined/.test(JSON.stringify(calculate({}))));
});

console.log(`${pass} passed`);
