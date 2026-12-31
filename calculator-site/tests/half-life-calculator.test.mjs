// Tests for engines/half-life-calculator.js. Run: node tests/half-life-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [OS] OpenStax College Physics 2e 31.5 https://openstax.org/books/college-physics-2e/pages/31-5-half-life-and-activity :
//       Example 31.4, N/N0 = 0.92 with t½ = 5730 y gives t ≈ 690 y; λ = 0.693/5730 y ≈ 1.21 × 10⁻⁴ per year.
//  [HP] HyperPhysics Radioactive Half-Life https://hyperphysics.gsu.edu/hbase/Nuclear/halfli2.html : neutron half-life about
//       10.3 min, decay constant .067/min, average lifetime 14.8 min (890 s).
//  [CN] Calculator.net Half-Life Calculator https://www.calculator.net/half-life-calculator.html : 25% carbon-14 left -> 11,460 years.
//  [PY] python3 math; one-line command in each comment.
import assert from 'node:assert/strict';
import { calculate } from '../engines/half-life-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const rel = (a, b, msg) => near(a, b, Math.abs(b) * 1e-9, msg);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const T = (r, id) => (r.lines.find((l) => l.id === id) || { text: '' }).text;
const calc = (o) => calculate({ solve: 'N', N0: '', N: '', t: '', tUnit: 'y', T: '', TUnit: 'y', ...o });

// OS: 690 years; PY: python3 -c "import math;print(5730*math.log2(1/0.92))" -> 689.2859592024884
t('OS Shroud of Turin: 92% left, T = 5730 y -> t ≈ 690 years', () => { const r = calc({ solve: 't', N0: 100, N: 92, T: 5730 }); near(r.headline.amount, 690, 1, 'openstax'); rel(r.headline.amount, 689.2859592024884, 'py'); });
// OS λ ≈ 1.21e-4 per year; PY: python3 -c "import math;print(math.log(2)/5730)" -> 0.00012096809433855938
t('OS decay constant for C-14 ≈ 1.21 × 10⁻⁴ per year', () => assert.equal(T(calc({ N0: 100, t: 10, T: 5730 }), 'lambda'), '0.00012096809 per year'));
// CN: 11,460 years; PY: python3 -c "import math;print(5730*math.log2(100/25))" -> 11460.0
t('CN 25% carbon-14 left -> 11,460 years', () => assert.equal(calc({ solve: 't', N0: 100, N: 25, T: 5730 }).headline.amount, 11460));
// HP λ .067/min, τ 14.8 min (890 s); PY: python3 -c "import math;print(math.log(2)/10.3, 10.3/math.log(2))" -> 0.06729584277281021 14.859758921156324
t('HP neutron T = 10.3 min: λ ≈ 0.067/min, τ ≈ 14.86 min', () => {
  const r = calc({ N0: 1, t: 1, tUnit: 'min', T: 10.3, TUnit: 'min' });
  assert.equal(T(r, 'lambda'), '0.067295843 per minute'); assert.equal(T(r, 'tau'), '14.859759 minutes');
});
// PY: python3 -c "print(100*0.5**(10/5730))" -> 99.87910504256693
t('PY amount left: 100 after 10 y with T = 5730 y -> 99.879105', () => rel(calc({ N0: 100, t: 10, T: 5730 }).headline.amount, 99.87910504256693, 'N'));
// PY: python3 -c "print(500*0.5**(30/8.02))" -> 37.40439537892886
t('PY iodine-131: 500 after 30 days, T = 8.02 d -> 37.404395', () => rel(calc({ N0: 500, t: 30, tUnit: 'd', T: 8.02, TUnit: 'd' }).headline.amount, 37.40439537892886, 'N'));
// PY: python3 -c "print(10*2**(24/6))" -> 160.0
t('PY starting amount: 10 left after 24 h, T = 6 h -> 160', () => assert.equal(calc({ solve: 'N0', N: 10, t: 24, tUnit: 'h', T: 6, TUnit: 'h' }).headline.amount, 160));
// PY: python3 -c "import math;print(12/math.log2(80/20), 3/math.log2(100/70))" -> 6.0 5.830074629624196
t('PY half-life: 80 -> 20 in 12 days = 6 days; 100 -> 70 in 3 h = 5.8300746 h', () => {
  assert.equal(calc({ solve: 'T', N0: 80, N: 20, t: 12, tUnit: 'd', TUnit: 'd' }).headline.amount, 6);
  rel(calc({ solve: 'T', N0: 100, N: 70, t: 3, tUnit: 'h', TUnit: 'h' }).headline.amount, 5.830074629624196, 'T');
});
// PY unit switch: python3 -c "import math;print(5730*math.log2(100/99)*365.25)" -> 30345.895672436873 days
t('PY unit switch: 1% of C-14 gone takes 30,345.896 days', () => rel(calc({ solve: 't', N0: 100, N: 99, tUnit: 'd', T: 5730, TUnit: 'y' }).headline.amount, 30345.895672436873, 't days'));
// PY: python3 -c "from decimal import Decimal as D,getcontext;getcontext().prec=30;print(D(100)/D(2)**5000)" -> 7.07981126104817289238561515867E-1504
t('PY very large time: 5000 half-lives leaves 7.0798113 × 10⁻¹⁵⁰⁴ of 100', () => assert.equal(calc({ N0: 100, t: 5000, T: 1 }).headline.display.text, '7.0798113 × 10⁻¹⁵⁰⁴'));
t('Zero time leaves everything; blanks and bad values give messages', () => {
  assert.equal(calc({ N0: 100, t: 0, T: 5 }).headline.amount, 100);
  assert.match(calc({}).summary, /Enter the starting amount N0, the time t, the half-life T/);
  assert.match(calc({ N0: 100, t: 5, T: 0 }).summary, /half-life T must be greater than 0/);
  assert.match(calc({ N0: 0, t: 5, T: 2 }).summary, /greater than 0/);
  assert.match(calc({ solve: 't', N0: 50, N: 80, T: 3 }).summary, /smaller than the starting amount/);
  assert.match(calc({ solve: 'T', N0: 80, N: 40, t: 0 }).summary, /greater than 0/);
  assert.match(calc({ N0: 100, t: -1, T: 3 }).summary, /cannot be negative/);
  assert.match(calc({ solve: 'N0', N: 1, t: 1e6, T: 1 }).summary, /too many half-lives/);
});

console.log(`${pass} passed`);
