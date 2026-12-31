// Tests for engines/slope-calculator.js. Run: node tests/slope-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [CN] Calculator.net Slope Calculator https://www.calculator.net/slope-calculator.html : points (3,4) and (6,8):
//       m = 4/3, d = 5, θ = tan⁻¹(4/3) = 53.13°.
//  [MW] MathWorld Slope https://mathworld.wolfram.com/Slope.html : m = Δy/Δx = tan θ; y = mx + b.
//  [PY] python3 fractions/math; one-line command in each comment.
import assert from 'node:assert/strict';
import { calculate } from '../engines/slope-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const T = (r, id) => (r.lines.find((l) => l.id === id) || { text: '' }).text;
const two = (x1, y1, x2, y2) => calculate({ mode: 'two', x1, y1, x2, y2, kind: 'slope', m: '', d: '' });
const one = (x1, y1, m, d, kind = 'slope') => calculate({ mode: 'point', x1, y1, x2: '', y2: '', kind, m, d });

// CN: m 4/3, d 5, θ 53.13°; PY: python3 -c "import math;print(math.degrees(math.atan(4/3)))" -> 53.13010235415598
t('CN (3,4),(6,8): m = 4/3, d = 5, θ = 53.13°, y = 4/3x', () => {
  const r = two('3', '4', '6', '8'); assert.equal(r.headline.display.text, '4/3'); assert.equal(T(r, 'dist'), '5');
  assert.equal(T(r, 'angle'), '53.13010235°'); assert.equal(T(r, 'eq'), 'y = 4/3x'); assert.equal(T(r, 'mid'), '(4.5, 6)'); assert.equal(T(r, 'std'), '4x − 3y = 0');
});
// PY: python3 -c "import math;from fractions import Fraction as F;print(F(3,2), math.degrees(math.atan(1.5)), math.hypot(2,3), 2-F(3,2))" -> 3/2 56.309932474020215 3.605551275463989 1/2
t('PY (1,2),(3,5): m = 1.5, θ 56.30993247°, d = √13, y = 1.5x + 0.5', () => {
  const r = two('1', '2', '3', '5'); near(r.headline.amount, 1.5, 1e-15, 'm'); assert.equal(T(r, 'angle'), '56.30993247°');
  assert.equal(T(r, 'dist'), '√13 ≈ 3.605551275'); assert.equal(T(r, 'eq'), 'y = 1.5x + 0.5'); assert.equal(T(r, 'std'), '3x − 2y = -1');
});
// PY: python3 -c "import math;print(-12/6, 5-(-2)*(-2), 6*math.sqrt(5))" -> -2.0 1 13.416407864998739
t('PY (−2,5),(4,−7): m = −2, b = 1, d = 6√5, x-intercept 0.5', () => {
  const r = two('-2', '5', '4', '-7'); assert.equal(r.headline.amount, -2); assert.equal(T(r, 'eq'), 'y = -2x + 1');
  assert.equal(T(r, 'dist'), '6√5 ≈ 13.41640786'); assert.equal(T(r, 'xint'), '0.5'); assert.equal(T(r, 'grade'), '-200%');
});
// PY: python3 -c "from fractions import Fraction as F;m=(F(3,4)-F(1,3))/(2-F(1,2));b=F(1,3)-m/2;print(m,b,-b/m)" -> 5/18 7/36 -7/10
t('PY fractions (1/2, 1/3),(2, 3/4): m = 5/18, b = 7/36, x-intercept −0.7', () => {
  const r = two('1/2', '1/3', '2', '3/4'); assert.equal(r.headline.display.text, '5/18'); assert.equal(T(r, 'b'), '7/36 ≈ 0.1944444444'); assert.equal(T(r, 'xint'), '-0.7');
});
t('MW horizontal line (0.5, 1.25),(2.5, 1.25): m = 0, y = 1.25, angle 0°', () => { const r = two('0.5', '1.25', '2.5', '1.25'); assert.equal(r.headline.amount, 0); assert.equal(T(r, 'eq'), 'y = 1.25'); assert.equal(T(r, 'angle'), '0°'); });
t('MW vertical line (2, 1),(2, 9): slope undefined, x = 2, distance 8', () => { const r = two('2', '1', '2', '9'); assert.equal(r.headline.display.text, 'Undefined (vertical)'); assert.equal(T(r, 'eq'), 'x = 2'); assert.equal(T(r, 'dist'), '8'); });
// PY: python3 -c "import math;print(2*10**12-10**12, (3*10**12-10**12)/(2*10**12-10**12), math.hypot(10**12,2*10**12))" -> 1000000000000 2.0 2236067977499.7896
t('PY very large coordinates (1e12, 1e12),(2e12, 3e12): m = 2, d ≈ 2.2360679775e12', () => { const r = two('1e12', '1e12', '2e12', '3e12'); assert.equal(r.headline.amount, 2); near(Number(T(r, 'dist')), 2236067977499.7896, 0.01, 'dist'); });
// PY: (1,1) + 5 along m = 4/3: dx = 5/sqrt(1+16/9) = 3, dy = 4 -> (4,5) and (-2,-3)
t('PY point mode (1,1), m = 4/3, d = 5 -> (4, 5) or (−2, −3)', () => { const r = one('1', '1', '4/3', '5'); assert.equal(T(r, 'p2a'), '(4, 5)'); assert.equal(T(r, 'p2b'), '(-2, -3)'); });
// PY: python3 -c "import math;print(10*math.cos(math.radians(30)), 10*math.sin(math.radians(30)))" -> 8.660254037844387 4.999999999999999
t('PY angle mode (0,0), 30°, d = 10 -> (8.660254038, 5)', () => { const r = one('0', '0', '30', '10', 'angle'); assert.equal(T(r, 'p2a'), '(8.660254038, 5)'); assert.equal(T(r, 'p2b'), '(-8.660254038, -5)'); });
// PY: python3 -c "import math;print(1/math.sqrt(5), 2/math.sqrt(5))" -> 0.4472135954999579 0.8944271909999159
t('PY point mode (0,0), m = 2, d = 1 -> (0.4472135955, 0.894427191)', () => assert.equal(T(one('0', '0', '2', '1'), 'p2a'), '(0.4472135955, 0.894427191)'));
t('Vertical in point mode, and bad / blank / zero input give messages', () => {
  assert.equal(T(one('2', '3', 'vertical', '4'), 'p2a'), '(2, 7)'); assert.equal(T(one('2', '3', '90', '4', 'angle'), 'p2b'), '(2, -1)');
  assert.match(two('1', '1', '1', '1').summary, /same/); assert.match(two('1', '', '2', '3').summary, /missing/);
  assert.match(two('a', '1', '2', '3').summary, /not a number/); assert.match(one('0', '0', '2', '0').summary, /greater than 0/);
  assert.match(one('0', '0', '', '5').summary, /Enter/);
  assert.equal(two('0', '0', '0', '0').headline.display.text, '–');
});

console.log(`${pass} passed`);
