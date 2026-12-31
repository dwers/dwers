// Tests for engines/exponent-calculator.js. Run: node tests/exponent-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [OS1] OpenStax College Algebra 1.2 https://openstax.org/books/college-algebra/pages/1-2-exponents-and-scientific-notation :
//        product rule 2³ · 2⁴ = 2⁷ = 8 · 16 = 128.
//  [OS3] OpenStax College Algebra 2e 1.3 https://openstax.org/books/college-algebra-2e/pages/1-3-radicals-and-rational-exponents :
//        a^(m/n) = (a^(1/n))^m; 343^(2/3) = 49; "If the index n is even, then a cannot be negative"; (−3)^5 = −243.
//  [PY]  python3 int / fractions / decimal / math, command in each comment.
// Exact string comparison (irrational answers shown to 12 significant figures, as Python's '%.12g').
import assert from 'node:assert/strict';
import { calculate } from '../engines/exponent-calculator.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const R = (o) => calculate({ mode: 'power', a: '', b: '', c: '', ...o });
const H = (o) => R(o).headline.display.text;
const L = (r, id) => r.lines.find((l) => l.id === id).text;

t('OS1 2^7 = 128', () => assert.equal(H({ a: '2', b: '7' }), '128'));
t('OS3 343^(2/3) = 49', () => assert.equal(H({ a: '343', b: '2/3' }), '49'));
t('OS3 (-3)^5 = -243', () => assert.equal(H({ a: '-3', b: '5' }), '-243'));
t('OS3 even root of a negative base is not real: (-8)^(1/2)', () => assert.match(R({ a: '-8', b: '1/2' }).summary, /not a real number/));
// python3 -c "print((-2)**3)" -> -8, so the real cube root of -8 is -2
t('PY (-8)^(1/3) = -2 (odd root of a negative)', () => assert.equal(H({ a: '-8', b: '1/3' }), '-2'));
// python3 -c "from fractions import Fraction as F; print(F(2)**-3)" -> 1/8
t('PY negative exponent 2^-3 = 0.125 = 1/8', () => { const r = R({ a: '2', b: '-3' }); assert.equal(r.headline.display.text, '0.125'); assert.equal(L(r, 'fraction'), '1/8'); });
// python3 -c "from fractions import Fraction as F; print(F(2,3)**2)" -> 4/9
t('PY fraction base (2/3)^2 = 4/9', () => assert.equal(H({ a: '2/3', b: '2' }), '4/9'));
// python3 -c "from fractions import Fraction as F; print(F(3,2)**20)" -> 3486784401/1048576 = 3325.25673007965087890625
t('PY decimal base 1.5^20 exact = 3325.25673007965087890625', () => assert.equal(L(R({ a: '1.5', b: '20' }), 'exactdec'), '3325.25673007965087890625'));
// python3 -c "import math; print('%.12g'%math.sqrt(2), '%.12g'%(3**2.5), '%.12g'%(2**(1/3)))" -> 1.41421356237 15.5884572681 1.25992104989
t('PY irrational 2^0.5, 3^2.5, 2^(1/3) to 12 significant figures', () => {
  assert.equal(H({ a: '2', b: '0.5' }), '1.41421356237'); assert.equal(H({ a: '3', b: '2.5' }), '15.5884572681'); assert.equal(H({ a: '2', b: '1/3' }), '1.25992104989');
});
// python3 -c "print(2**64)" -> 18446744073709551616
t('PY 2^64 = 18,446,744,073,709,551,616 exactly', () => assert.equal(H({ a: '2', b: '64' }), '18,446,744,073,709,551,616'));
// python3 -c "s=str(2**1000); print(len(s), s[:25], s[-15:])" -> 302 1071508607186267320948425 837205668069376
t('PY very large 2^1000: 302 digits, exact digits match BigInt', () => {
  const r = R({ a: '2', b: '1000' }); assert.equal(L(r, 'digits'), '302'); assert.equal(L(r, 'full'), '1071508607186267320948425…837205668069376 (302 digits)');
  assert.equal(r.headline.display.text, '1.07150860719 × 10³⁰¹');
});
// python3 -c "from decimal import *; getcontext().prec=40; print(Decimal(2)**100000)" -> 9.990020930143845079440327643300335909804E+30102
t('PY huge 2^100000 ≈ 9.99002093 × 10³⁰¹⁰² (scientific form, beyond 20,000 digits)', () => assert.equal(H({ a: '2', b: '100000' }), '9.99002093 × 10³⁰¹⁰²'));
// python3 -c "print(10**-20)" -> 1e-20
t('PY 10^-20 = 1 × 10⁻²⁰', () => assert.equal(H({ a: '10', b: '-20' }), '1 × 10⁻²⁰'));
t('Zero: 0^5 = 0, 0^0 = 1 with a note, 0^-1 undefined', () => {
  assert.equal(H({ a: '0', b: '5' }), '0'); const r = R({ a: '0', b: '0' }); assert.equal(r.headline.display.text, '1'); assert.match(r.notes[0], /convention/);
  assert.match(R({ a: '0', b: '-1' }).summary, /undefined/);
});
// python3 -c "print(3**2,(-3)**2,(-2)**3,9**0.5,round(8**(2/3),12))" -> 9 9 -8 3.0 4.0 (so x²=9: ±3; x³=-8: -2; x^(1/2)=3: 9; x^(2/3)=4: ±8, as (-8)^(2/3) = ((-8)^(1/3))² = 4)
t('PY solve base: x²=9 -> ±3; x³=-8 -> -2; x^(1/2)=3 -> 9; x^(2/3)=4 -> ±8; x²=-4 none', () => {
  const S = (b, c) => R({ mode: 'base', b, c }).headline.display.text;
  assert.equal(S('2', '9'), 'x = ±3'); assert.equal(S('3', '-8'), 'x = -2'); assert.equal(S('1/2', '3'), 'x = 9'); assert.equal(S('2/3', '4'), 'x = ±8');
  assert.match(R({ mode: 'base', b: '2', c: '-4' }).summary, /can never be negative/);
});
// python3 -c "import math; print(math.log(32,2)); from fractions import Fraction as F; print(F(4)**3==F(8)**2)" -> 5.0 True (4^(3/2) = 8)
t('PY solve exponent: 2^x=32 -> 5; 4^x=8 -> 1.5; 10^x=0.001 -> -3; (1/2)^x=8 -> -3; (-2)^x=-8 -> 3', () => {
  const S = (a, c) => R({ mode: 'exp', a, c }).headline.display.text;
  assert.equal(S('2', '32'), 'x = 5'); assert.equal(S('4', '8'), 'x = 1.5'); assert.equal(S('10', '0.001'), 'x = -3'); assert.equal(S('1/2', '8'), 'x = -3'); assert.equal(S('-2', '-8'), 'x = 3');
});
// python3 -c "import math; print('%.12g'%math.log2(10))" -> 3.32192809489
t('PY solve exponent 2^x = 10 -> 3.32192809489 (irrational)', () => assert.equal(R({ mode: 'exp', a: '2', c: '10' }).headline.display.text, 'x = 3.32192809489'));
t('Messages: blank, bad text, base 1, negative result with positive base', () => {
  assert.equal(R({ a: '', b: '' }).headline.display.text, '–');
  assert.match(R({ a: 'x', b: '2' }).summary, /not a number/);
  assert.match(R({ mode: 'exp', a: '1', c: '5' }).summary, /No x works/);
  assert.match(R({ mode: 'exp', a: '2', c: '-5' }).summary, /positive/);
});

console.log(`${pass} passed`);
