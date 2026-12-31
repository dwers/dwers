// Tests for engines/log-calculator.js. Run: node tests/log-calculator.test.mjs
// Sources: [LUM] Lumen College Algebra, change-of-base formula
// https://courses.lumenlearning.com/ivytech-collegealgebra/chapter/use-the-change-of-base-formula-for-logarithms/ :
// log_5 36 ≈ 2.2266 and log_2 10 ≈ 3.3219 (4 decimal places). [MW] MathWorld Logarithm https://mathworld.wolfram.com/Logarithm.html
// (log_b x is the y with b^y = x; base positive and not 1). [PY] python3 math module; the one-line command is in each comment.
// Tolerance: 1e-10 relative (5e-5 for the 4-decimal Lumen values).
import assert from 'node:assert/strict';
import { calculate } from '../engines/log-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const rel = (a, b, msg) => near(a, b, Math.max(1e-14, Math.abs(b) * 1e-10), msg);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => r.lines.find((l) => l.id === id) || { text: '' };
const calc = (o) => calculate({ mode: 'log', base: '10', b: '', x: '', y: '', ...o });

// LUM log_5 36 ≈ 2.2266 ; PY: python3 -c "import math;print(math.log(36,5))" -> 2.226565505118757
t('LUM/PY log₅ 36 ≈ 2.2266', () => { const r = calc({ base: 'custom', b: '5', x: '36' }); near(r.headline.amount, 2.2266, 5e-5, 'lumen'); rel(r.headline.amount, 2.226565505118757, 'py'); });
// LUM log_2 10 ≈ 3.3219 ; PY: python3 -c "import math;print(math.log2(10))" -> 3.321928094887362
t('LUM/PY log₂ 10 ≈ 3.3219', () => { const r = calc({ base: '2', x: '10' }); near(r.headline.amount, 3.3219, 5e-5, 'lumen'); rel(r.headline.amount, 3.3219280948873626, 'py'); });
// PY: python3 -c "import math;print(math.log10(1000), math.log(1000), math.log2(1000))" -> 3.0 6.907755278982137 9.965784284662087
t('PY log₁₀ 1000 = 3 exactly; ln and log₂ lines', () => {
  const r = calc({ x: '1000' }); assert.equal(r.headline.display.text, '3');
  rel(Number(line(r, 'ln').text), 6.907755278982137, 'ln'); rel(Number(line(r, 'log2').text), 9.965784284662087, 'log2');
});
// PY: python3 -c "import math;print(math.log(10))" -> 2.302585092994046
t('PY ln 10 ≈ 2.302585093', () => rel(calc({ base: 'e', x: '10' }).headline.amount, 2.302585092994046, 'ln10'));
// PY: python3 -c "print(8**(2/3))" -> 3.9999999999999996, i.e. log_8 4 = 2/3
t('PY log₈ 4 = 2/3 exactly', () => assert.equal(calc({ base: 'custom', b: '8', x: '4' }).headline.display.text, '2/3'));
// PY: python3 -c "import math;print(math.log(8,0.5))" -> -3.0 (base below 1)
t('PY log₀.₅ 8 = -3', () => assert.equal(calc({ base: 'custom', b: '0.5', x: '8' }).headline.display.text, '-3'));
// PY: python3 -c "import math;print(math.log10(10**400), math.log(10**400))" -> 400.0 921.0340371976182 (very large x)
t('PY very large: log₁₀(1e400) = 400, ln = 921.034037198', () => { const r = calc({ x: '1e400' }); assert.equal(r.headline.display.text, '400'); rel(Number(line(r, 'ln').text), 921.0340371976182, 'ln'); });
// PY: python3 -c "import math;print(math.log(math.e))" -> 1.0
t('PY ln e = 1', () => assert.equal(calc({ base: 'e', x: 'e' }).headline.display.text, '1'));
// PY: python3 -c "print(2**10)" -> 1024 (antilog mode)
t('PY antilog 2^10 = 1024', () => assert.equal(calc({ mode: 'x', base: '2', y: '10' }).headline.display.text, '1024'));
// PY: python3 -c "print(10**-3)" -> 0.001
t('PY antilog 10^-3 = 0.001', () => assert.equal(calc({ mode: 'x', y: '-3' }).headline.display.text, '0.001'));
// PY: python3 -c "import math;print(math.e**2.5)" -> 12.182493960703473
t('PY e^2.5 ≈ 12.1824939607', () => rel(calc({ mode: 'x', base: 'e', y: '2.5' }).headline.amount, 12.182493960703473, 'e^2.5'));
// PY: python3 -c "print(81**(1/4))" -> 3.0 (find the base)
t('PY base from b^4 = 81 -> 3', () => assert.equal(calc({ mode: 'b', x: '81', y: '4' }).headline.display.text, '3'));
// PY: python3 -c "print(10**(1/3))" -> 2.154434690031884
t('PY base from b^3 = 10 ≈ 2.15443469003', () => rel(calc({ mode: 'b', x: '10', y: '3' }).headline.amount, 2.154434690031884, 'cbrt10'));
// PY: python3 -c "from fractions import Fraction as F;print(F(2,3)**-3)" -> 27/8, so b^-3 = 27/8 gives b = 2/3
t('PY base from b^-3 = 27/8 -> 2/3', () => assert.equal(calc({ mode: 'b', x: '27/8', y: '-3' }).headline.display.text, '2/3'));
t('MW domain: x ≤ 0, base 1, base ≤ 0, y = 0 and blanks give messages', () => {
  assert.match(calc({ x: '-5' }).summary, /greater than 0/);
  assert.match(calc({ x: '0' }).summary, /greater than 0/);
  assert.match(calc({ base: 'custom', b: '1', x: '5' }).summary, /cannot be 1/);
  assert.match(calc({ base: 'custom', b: '-2', x: '5' }).summary, /greater than 0/);
  assert.match(calc({ base: 'custom', b: '', x: '5' }).summary, /Enter the base/);
  assert.match(calc({ mode: 'b', x: '5', y: '0' }).summary, /cannot be 0/);
  assert.equal(calc({}).headline.display.text, '–');
  assert.match(calc({ x: 'ten' }).summary, /not a number/);
});

console.log(`${pass} passed`);
