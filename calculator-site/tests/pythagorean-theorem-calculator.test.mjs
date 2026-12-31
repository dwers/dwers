// Tests for engines/pythagorean-theorem-calculator.js. Run: node tests/pythagorean-theorem-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [MW] MathWorld Pythagorean Theorem https://mathworld.wolfram.com/PythagoreanTheorem.html : a² + b² = c², the 3:4:5 triangle.
//  [PY] python3 math, command in each comment. Exact root forms checked by hand: 50 = 25 × 2, 99 = 9 × 11, 2 is square-free.
// Tolerance 1e-9 relative.
import assert from 'node:assert/strict';
import { calculate, simplifyRoot } from '../engines/pythagorean-theorem-calculator.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const near = (a, b, msg) => assert.ok(Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b)), `${msg}: got ${a}, expected ${b}`);
const calc = (o) => calculate({ find: 'c', a: 0, b: 0, c: 0, unit: 'none', ...o });
const exact = (r) => (r.lines.find((l) => l.id === 'exact') || {}).text;

// [MW] 3:4:5 ; python3 -c "import math;print(math.hypot(3,4))" -> 5.0
t('legs 3, 4 -> hypotenuse 5, no root form', () => { const r = calc({ a: 3, b: 4 }); near(r.headline.amount, 5, 'c'); assert.equal(exact(r), undefined); });
// python3 -c "import math;print(math.sqrt(13**2-5**2))" -> 12.0
t('leg a from b=5, c=13 -> 12', () => near(calc({ find: 'a', b: 5, c: 13 }).headline.amount, 12, 'a'));
// python3 -c "import math;print(math.sqrt(25**2-7**2))" -> 24.0
t('leg b from a=7, c=25 -> 24', () => near(calc({ find: 'b', a: 7, c: 25 }).headline.amount, 24, 'b'));
// python3 -c "import math;print(math.hypot(5,5))" -> 7.0710678118654755 ; √50 = 5√2
t('legs 5, 5 -> 5√2 ≈ 7.0710678118654755', () => { const r = calc({ a: 5, b: 5, unit: 'cm' }); near(r.headline.amount, 7.0710678118654755, 'c'); assert.equal(exact(r), '5√2 cm'); });
// python3 -c "import math;print(math.sqrt(10**2-1))" -> 9.9498743710662 ; √99 = 3√11
t('leg from c=10, b=1 -> 3√11', () => { const r = calc({ find: 'a', b: 1, c: 10 }); near(r.headline.amount, 9.9498743710662, 'a'); assert.equal(exact(r), '3√11'); });
// python3 -c "import math;print(math.hypot(1,1))" -> 1.4142135623730951 ; √2
t('legs 1, 1 -> √2', () => { const r = calc({ a: 1, b: 1 }); near(r.headline.amount, 1.4142135623730951, 'c'); assert.equal(exact(r), '√2'); });
// decimals: python3 -c "import math;print(math.hypot(1.5,2.5))" -> 2.9154759474226504 (no exact form for decimals)
t('decimal legs 1.5, 2.5', () => { const r = calc({ a: 1.5, b: 2.5 }); near(r.headline.amount, 2.9154759474226504, 'c'); assert.equal(exact(r), undefined); });
// very large: python3 -c "import math;print(math.hypot(1e8,1e8))" -> 141421356.23730952 ; 2×10^16 is above the 10^12 exact-form cap
t('very large legs 1e8', () => { const r = calc({ a: 1e8, b: 1e8 }); near(r.headline.amount, 141421356.23730952, 'c'); assert.equal(exact(r), undefined); });
t('simplifyRoot', () => { assert.deepEqual(simplifyRoot(72), { k: 6, m: 2 }); assert.deepEqual(simplifyRoot(1), { k: 1, m: 1 }); assert.equal(simplifyRoot(1e13), null); });
t('friendly errors and blanks', () => {
  assert.match(calc({}).summary, /Enter both legs/);
  assert.match(calc({ a: 3 }).summary, /Enter both legs/);
  assert.match(calc({ find: 'a', b: 5 }).summary, /hypotenuse c/);
  assert.match(calc({ find: 'a', b: 5, c: 5 }).summary, /must be longer/);
  assert.match(calc({ find: 'b', a: 0, c: 0 }).summary, /Enter leg a/);
  calc({ a: 'x', b: null, find: 'zzz' });
});

console.log(`${pass} passed`);
