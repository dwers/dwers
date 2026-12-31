// Tests for engines/quadratic-formula-calculator.js. Run: node tests/quadratic-formula-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [CS]  CalculatorSoup Quadratic Formula Calculator https://calculatorsoup.com/calculators/algebra/quadratic-formula-calculator.php
//        Ex 1: x² - 8x + 5 = 0 -> D = 44, √44 = 2√11, x = 4 ± √11 ≈ 7.31662, 0.683375.
//        Ex 2: 5x² + 20x + 32 = 0 -> D = -240, x = -2 ± (2√15/5)i ≈ -2 ± 1.54919i.
//        Ex 3: x² - 4x - 5 = 0 -> D = 36, x = 5 and -1, axis x = 2, vertex (2, -9).
//  [NCL] Newcastle University, The quadratic formula
//        https://www.mas.ncl.ac.uk/ask/numeracy-maths-statistics/core-mathematics/pure-maths/algebra/the-quadratic-formula.html
//        x² + 4x - 1 = 0 -> D = 20, x = -2 ± √5;  3x² - 6x + 3 = 0 -> D = 0, x = 1;  x² - 2x + 3 = 0 -> D = -8 (no real roots).
//  [PY]  python3 cmath / decimal, command in each comment.
// Tolerance: 1e-9 on decimal roots (exact strings compared exactly).
import assert from 'node:assert/strict';
import { calculate } from '../engines/quadratic-formula-calculator.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const txt = (r, id) => (r.lines.find((l) => l.id === id) || {}).text;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b}`);
const calc = (a, b, c, places = 6) => calculate({ a, b, c, places });

t('CS ex 1: x² - 8x + 5 = 0 -> 4 ± √11, D = 44', () => {
  const r = calc(1, -8, 5);
  assert.equal(r.headline.display.text, 'x = 4 ± √11');
  assert.equal(txt(r, 'discriminant'), '44');
  near(Number(txt(r, 'root1')), 7.31662, 0.000005, 'root1'); near(Number(txt(r, 'root2')), 0.683375, 0.0000005, 'root2');
  assert.ok(r.table.rows.some((row) => row[1] === '√44 = 2√11'));
});
t('CS ex 2: 5x² + 20x + 32 = 0 -> -2 ± (2√15/5)i, D = -240', () => {
  const r = calc(5, 20, 32);
  assert.equal(r.headline.display.text, 'x = -2 ± (2√15/5)i');
  assert.equal(txt(r, 'discriminant'), '-240');
  assert.equal(txt(r, 'root1'), '-2 + 1.549193i'); // CS shows -2 + 1.54919 i (5 sig. figures)
  assert.equal(txt(r, 'type'), 'two complex roots');
});
t('CS ex 3: x² - 4x - 5 = 0 -> 5 and -1, vertex (2, -9), axis x = 2', () => {
  const r = calc(1, -4, -5);
  assert.equal(r.headline.display.text, 'x = 5 or x = -1');
  assert.equal(txt(r, 'vertex'), '(2, -9)'); assert.equal(txt(r, 'axis'), 'x = 2');
  assert.equal(r.headline.amount, 5);
});
t('NCL x² + 4x - 1 = 0 -> -2 ± √5, D = 20', () => { const r = calc(1, 4, -1); assert.equal(r.headline.display.text, 'x = -2 ± √5'); assert.equal(txt(r, 'discriminant'), '20'); });
t('NCL 3x² - 6x + 3 = 0 -> D = 0, x = 1 (repeated)', () => { const r = calc(3, -6, 3); assert.equal(r.headline.display.text, 'x = 1'); assert.equal(txt(r, 'type'), 'one repeated real root'); assert.equal(txt(r, 'discriminant'), '0'); });
t('NCL x² - 2x + 3 = 0 -> D = -8, complex; PY 1 ± 1.4142135623730951j', () => {
  // python3 -c "import cmath;print((2+cmath.sqrt(4-12))/2)"  -> (1+1.4142135623730951j)
  const r = calc(1, -2, 3);
  assert.equal(txt(r, 'discriminant'), '-8'); assert.equal(r.headline.display.text, 'x = 1 ± i√2'); assert.equal(txt(r, 'root1'), '1 + 1.414214i');
});
t('PY 2x² + 4x - 1 = 0 -> -1 ± √6/2 = 0.2247448714, -2.2247448714', () => {
  // python3 -c "import cmath;print((-4+cmath.sqrt(16+8))/4,(-4-cmath.sqrt(16+8))/4)"
  const r = calc(2, 4, -1, 10);
  assert.equal(r.headline.display.text, 'x = -1 ± √6/2');
  near(Number(txt(r, 'root1')), 0.22474487139158894, 1e-9, 'root1'); near(Number(txt(r, 'root2')), -2.224744871391589, 1e-9, 'root2');
});
t('PY decimals 0.5x² + x - 1 = 0 -> -1 ± √3 = 0.7320508076, -2.7320508076 (scaled to 5x² + 10x - 10)', () => {
  // python3 -c "import cmath;print((-1+cmath.sqrt(1+2))/1,(-1-cmath.sqrt(1+2))/1)"
  const r = calc(0.5, 1, -1, 10);
  assert.equal(r.headline.display.text, 'x = -1 ± √3');
  near(Number(txt(r, 'root1')), 0.7320508075688772, 1e-9, 'root1'); assert.ok(r.notes[0].includes('multiplied by 10'));
});
t('PY x² + 2x + 10 = 0 -> -1 ± 3i; negative a: -2x² + 3x + 5 = 0 -> -1, 5/2, opens downward', () => {
  // python3 -c "import cmath;f=lambda a,b,c:((-b+cmath.sqrt(b*b-4*a*c))/(2*a),(-b-cmath.sqrt(b*b-4*a*c))/(2*a));print(f(1,2,10),f(-2,3,5))"
  assert.equal(calc(1, 2, 10).headline.display.text, 'x = -1 ± 3i');
  const r = calc(-2, 3, 5); assert.equal(txt(r, 'exact'), '-1 or 5/2'); assert.match(txt(r, 'opens'), /downward/);
  assert.equal(txt(r, 'vertex'), '(0.75, 6.125)'); // python3 -c "print(-3/(2*-2), 5-9/(4*-2))" -> 0.75 6.125
});
t('PY large b: x² - 10^8 x + 1 = 0 small root 1.0000000000000001e-8 (stable formula, naive gives 7.45e-9)', () => {
  // python3 -c "from decimal import Decimal as D,getcontext;getcontext().prec=40;print((D(10**8)-(D(10**16)-4).sqrt())/2)"
  const r = calc(1, -1e8, 1, 12);
  near(Number(txt(r, 'root2')), 1.0000000000000001e-8, 1e-20, 'small root'); near(Number(txt(r, 'root1')), 1e8, 1e-6, 'big root');
});
t('a = 0 is solved as linear: 2x + 3 = 0 -> x = -3/2 (python3 Fraction(-3,2))', () => {
  const r = calc(0, 2, 3); assert.equal(r.headline.display.text, 'x = -3/2 ≈ -1.5'); assert.ok(r.notes[0].includes('not a quadratic'));
  assert.equal(calc(0, 0, 0).headline.display.text, 'Every x is a solution'); assert.equal(calc(0, 0, 4).headline.display.text, 'No solution');
});
t('Blank and invalid inputs give a message, never throw; x² + 1 = 0 -> ± i', () => {
  const r = calculate({ a: '', b: '', c: '', places: '' }); assert.equal(r.headline.display.text, '–'); assert.match(r.summary, /Enter/);
  assert.equal(calculate({ a: 'abc', b: 1, c: 1 }).headline.display.text, '–');
  assert.equal(calc(1, 0, 1).headline.display.text, 'x = ± i');
});

console.log(`${pass} passed`);
