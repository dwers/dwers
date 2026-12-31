// Tests for engines/root-calculator.js. Run: node tests/root-calculator.test.mjs
// Sources: [MW] Wolfram MathWorld nth Root https://mathworld.wolfram.com/nthRoot.html (r is an nth root of z when r^n = z;
// for odd n and real z the unique real root may be chosen). [WP] Wikipedia Nth root https://en.wikipedia.org/wiki/Nth_root
// ("For odd values of n, every negative number x has a real negative nth root").
// [PY] python3 standard library; the one-line command is in each comment.
// Tolerance: 1e-10 relative for rounded answers; exact text for perfect powers.
import assert from 'node:assert/strict';
import { calculate } from '../engines/root-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const rel = (a, b, msg) => near(a, b, Math.max(1e-14, Math.abs(b) * 1e-10), msg);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => r.lines.find((l) => l.id === id) || { text: '' };
const calc = (x, n) => calculate({ x, n });

// PY: python3 -c "print(64**0.5)" -> 8.0
t('PY √64 = 8 exactly, other root -8', () => { const r = calc('64', 2); assert.equal(r.headline.display.text, '8'); assert.equal(line(r, 'other').text, '-8'); });
// PY: python3 -c "import math;print(math.sqrt(72))" -> 8.48528137423857 ; 72 = 6^2 x 2
t('PY √72 ≈ 8.48528137424, simplified 6√2', () => { const r = calc('72', 2); rel(r.headline.amount, 8.48528137423857, 'sqrt72'); assert.equal(line(r, 'simplified').text, '6√2'); });
// WP odd root of negative is real and negative; PY: python3 -c "print((-3)**3)" -> -27
t('WP/PY ∛(−27) = −3 exactly', () => { const r = calc('-27', 3); assert.equal(r.headline.display.text, '-3'); assert.equal(r.headline.amount, -3); });
// PY: python3 -c "print(3125**(1/5), 5**5)" -> 5.000000000000001 3125
t('PY fifth root of 3125 = 5', () => { const r = calc('3125', 5); assert.equal(r.headline.display.text, '5'); });
// PY: python3 -c "print(0.0016**0.25, 0.2**4)" -> 0.2
t('PY fourth root of 0.0016 = 0.2 (decimal input, exact)', () => { const r = calc('0.0016', 4); assert.equal(r.headline.display.text, '0.2'); });
// PY: python3 -c "from fractions import Fraction as F;print(F(3,4)**3)" -> 27/64
t('PY ∛(27/64) = 3/4 = 0.75', () => { const r = calc('27/64', 3); assert.equal(r.headline.display.text, '0.75'); assert.equal(line(r, 'fraction').text, '3/4'); });
// PY: python3 -c "print(10**(1/7))" -> 1.3894954943731377
t('PY seventh root of 10 ≈ 1.38949549437', () => rel(calc('10', 7).headline.amount, 1.3894954943731377, '7th root 10'));
// PY: python3 -c "import math;print(math.cbrt(54), 3*math.cbrt(2))" -> 3.77976314968462 ; 54 = 3^3 x 2
t('PY ∛54 ≈ 3.77976314968, simplified 3∛2', () => { const r = calc('54', 3); rel(r.headline.amount, 3.77976314968462, 'cbrt54'); assert.equal(line(r, 'simplified').text, '3∛2'); });
// PY: python3 -c "print(-(100**(1/3)))" -> -4.641588833612778 (odd root of a negative, irrational)
t('PY ∛(−100) ≈ −4.64158883361, no simpler radical (100 = 2^2 x 5^2)', () => { const r = calc('-100', 3); rel(r.headline.amount, -4.641588833612778, 'cbrt-100'); assert.equal(line(r, 'simplified').text, ''); });
// PY: python3 -c "import math;n=123456789012345678901234567890;print(math.isqrt(n), math.isqrt(n*10**4))" -> 351364182882014 35136418288201442 (so the root is 351364182882014.42...)
t('PY √123456789012345678901234567890 ≈ 351364182882014 (15 figures for big roots)', () => assert.equal(calc('123456789012345678901234567890', 2).headline.display.text, '351364182882014'));
// PY: python3 -c "print((-4)**0.5)" -> 2j (principal complex root)
t('PY √(−4) not real; principal complex root 2i', () => { const r = calc('-4', 2); assert.equal(r.headline.display.text, 'Not a real number'); assert.equal(line(r, 'complex').text, '2i'); });
// PY: python3 -c "print((-16)**(1/4))" -> (1.4142135623730951+1.414213562373095j)
t('PY fourth root of −16: principal 1.41421356237 + 1.41421356237i', () => { assert.equal(line(calc('-16', 4), 'complex').text, '1.41421356237 + 1.41421356237i'); });
// PY: python3 -c "import math;print(math.isqrt(10**40))" -> 100000000000000000000 (very large exact)
t('PY very large: √(10^40) = 100000000000000000000 exactly', () => { const r = calc('1e40', 2); assert.equal(r.headline.display.text, '100000000000000000000'); });
// PY: python3 -c "print(2**(1/10000))" -> 1.0000693171203765 (largest n)
t('PY 10,000th root of 2 ≈ 1.00006931712', () => rel(calc('2', 10000).headline.amount, 1.0000693171203765, 'n=10000'));
// PY: python3 -c "print(len(str(7**900)))" -> 761 ; the 900th root of 7^900 is 7 (huge exact)
t('PY 900th root of 7^900 (761 digits) = 7 exactly', () => { const big = (7n ** 900n).toString(); assert.equal(calc(big, 900).headline.display.text, '7'); });
t('Zero, blank and bad input give messages, never throw', () => {
  assert.equal(calc('0', 3).headline.display.text, '0');
  assert.equal(calc('', 2).headline.display.text, '–');
  assert.match(calc('abc', 2).summary, /not a number/);
  assert.match(calc('8', 0).summary, /whole number/);
  assert.match(calc('8', 2.5).summary, /whole number/);
  assert.equal(calc('9', '').headline.display.text, '3'); // blank n treated as square root
});

console.log(`${pass} passed`);
