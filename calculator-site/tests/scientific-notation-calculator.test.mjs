// Tests for engines/scientific-notation-calculator.js. Run: node tests/scientific-notation-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [CN]  Calculator.net Scientific Notation Calculator https://www.calculator.net/scientific-notation-calculator.html :
//        5 -> 5 × 10⁰; 700 -> 7 × 10²; 1,000,000 -> 1 × 10⁶; 0.0004212 -> 4.212 × 10⁻⁴ (4.212E-4); -5,000,000,000 -> -5 × 10⁹ (-5E9);
//        engineering 1.234 × 10⁸ -> 123.4 × 10⁶; 1.432×10² + 800×10⁻¹ − 0.001×10⁵ = 1.232×10² (exact, no sig-fig rounding);
//        1.432×10² × 800×10⁻¹ × 0.001×10⁵ = 1.1456×10⁶.
//  [WP]  Wikipedia Engineering notation https://en.wikipedia.org/wiki/Engineering_notation : 531×10³ instead of 5.31×10⁵;
//        12.5×10⁻⁹ = 1.25×10⁻⁸.
//  [LT]  LibreTexts (Tro) 2.04 Significant Figures in Calculations
//        https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Map:_Introductory_Chemistry_(Tro)/02:_Measurement_and_Problem_Solving/2.04:_Significant_Figures_in_Calculations :
//        23.096 × 90.300 = 2085.5688 -> 2.0856 × 10³; 125 × 9.000 = 1125 -> 1.13 × 10³; 13.77 + 908.226 = 921.996 -> 922.00;
//        1,027 + 611 + 363.06 = 2001.06 -> 2.001 × 10³.
//  [PY]  python3 decimal (Context(prec=p, rounding=ROUND_HALF_UP).plus, quantize), command in each comment.
// Exact string comparison.
import assert from 'node:assert/strict';
import { calculate } from '../engines/scientific-notation-calculator.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const R = (o) => calculate({ mode: 'convert', a: '', b: '', sig: 0, ...o });
const L = (r, id) => r.lines.find((l) => l.id === id).text;

t('CN convert 5, 700, 1000000 -> 5 × 10⁰, 7 × 10², 1 × 10⁶', () => {
  assert.equal(R({ a: '5' }).headline.display.text, '5 × 10⁰'); assert.equal(R({ a: '700' }).headline.display.text, '7 × 10²'); assert.equal(R({ a: '1,000,000' }).headline.display.text, '1 × 10⁶');
});
t('CN 0.0004212 -> 4.212 × 10⁻⁴, 4.212E-4', () => { const r = R({ a: '0.0004212' }); assert.equal(r.headline.display.text, '4.212 × 10⁻⁴'); assert.equal(L(r, 'e'), '4.212E-4'); });
t('CN -5,000,000,000 -> -5 × 10⁹, -5E9', () => { const r = R({ a: '-5,000,000,000' }); assert.equal(r.headline.display.text, '-5 × 10⁹'); assert.equal(L(r, 'e'), '-5E9'); });
t('CN engineering 1.234 × 10⁸ -> 123.4 × 10⁶', () => assert.equal(L(R({ a: '1.234 x 10^8' }), 'eng'), '123.4 × 10⁶'));
t('WP engineering 5.31 × 10⁵ -> 531 × 10³; 12.5e-9 -> scientific 1.25 × 10⁻⁸', () => {
  assert.equal(L(R({ a: '5.31e5' }), 'eng'), '531 × 10³'); assert.equal(R({ a: '12.5e-9' }).headline.display.text, '1.25 × 10⁻⁸'); assert.equal(L(R({ a: '1.25e-8' }), 'eng'), '12.5 × 10⁻⁹');
});
t('E notation back to decimal: 6.02E23 -> 602000000000000000000000; 1.200e3 keeps 4 sig figs', () => {
  assert.equal(L(R({ a: '6.02E23' }), 'plain'), '602000000000000000000000'); assert.equal(R({ a: '1.200e3' }).headline.display.text, '1.200 × 10³');
});
t('Zero converts to 0', () => assert.equal(R({ a: '0' }).headline.display.text, '0'));
// python3 -c "from decimal import *; getcontext().prec=50; print(Context(prec=5,rounding=ROUND_HALF_UP).plus(Decimal('23.096')*Decimal('90.300')))" -> 2085.6
t('LT/PY 23.096 × 90.300 -> 2.0856 × 10³ (exact 2085.5688)', () => { const r = R({ mode: 'mul', a: '23.096', b: '90.300' }); assert.equal(r.headline.display.text, '2.0856 × 10³'); assert.equal(L(r, 'exact'), '2.0855688 × 10³'); });
// python3 -c "from decimal import *; print(Context(prec=3,rounding=ROUND_HALF_UP).plus(Decimal(125)*Decimal('9.000')))" -> 1.13E+3
t('LT/PY 125 × 9.000 -> 1.13 × 10³', () => assert.equal(R({ mode: 'mul', a: '125', b: '9.000' }).headline.display.text, '1.13 × 10³'));
// python3 -c "from decimal import *; print((Decimal('13.77')+Decimal('908.226')).quantize(Decimal('0.01'),ROUND_HALF_UP))" -> 922.00
t('LT/PY 13.77 + 908.226 -> 922.00 (9.2200 × 10²)', () => { const r = R({ mode: 'add', a: '13.77', b: '908.226' }); assert.equal(L(r, 'plain'), '922.00'); assert.equal(r.headline.display.text, '9.2200 × 10²'); });
// python3 -c "from decimal import *; print((Decimal(1638)+Decimal('363.06')).quantize(Decimal(1),ROUND_HALF_UP))" -> 2001
t('LT/PY 1,027 + 611 = 1638, then + 363.06 -> 2.001 × 10³', () => {
  assert.equal(R({ mode: 'add', a: '1027', b: '611' }).headline.display.text, '1.638 × 10³');
  assert.equal(R({ mode: 'add', a: '1638', b: '363.06' }).headline.display.text, '2.001 × 10³');
});
// python3 -c "from decimal import *; print(Decimal('1.432e2')+Decimal('80')-Decimal('0.001e5'), Decimal('1.432e2')*Decimal('80')*Decimal('0.001e5'))" -> 123.2 1.14560E+6
t('CN/PY exact chain 1.432e2 + 80 = 223.2, − 100 = 123.2 = 1.232 × 10²; product 1.1456 × 10⁶ (sig figs set to 5)', () => {
  assert.equal(L(R({ mode: 'add', a: '1.432e2', b: '80.0' }), 'exact'), '2.232 × 10²');
  assert.equal(R({ mode: 'sub', a: '223.2', b: '100.0' }).headline.display.text, '1.232 × 10²');
  assert.equal(R({ mode: 'mul', a: '11456', b: '100', sig: 5 }).headline.display.text, '1.1456 × 10⁶');
});
// python3 -c "from decimal import *; print(Context(prec=3,rounding=ROUND_HALF_UP).plus(Decimal('1.432e2')/Decimal('8.00e1')))" -> 1.79
t('PY 1.432 × 10² ÷ 8.00 × 10¹ -> 1.79 × 10⁰', () => assert.equal(R({ mode: 'div', a: '1.432 × 10^2', b: '8.00e1' }).headline.display.text, '1.79 × 10⁰'));
// python3 -c "from decimal import *; print(Context(prec=3,rounding=ROUND_HALF_UP).plus(Decimal('3.00e8')/Decimal('6.67e-11')))" -> 4.50E+18
t('PY very large/small 3.00e8 ÷ 6.67e-11 -> 4.50 × 10¹⁸', () => assert.equal(R({ mode: 'div', a: '3.00e8', b: '6.67e-11' }).headline.display.text, '4.50 × 10¹⁸'));
// python3 -c "from decimal import *; print(Context(prec=2,rounding=ROUND_HALF_UP).plus(Decimal('6.02e23')*Decimal('1.5')))" -> 9.0E+23
t('PY 6.02e23 × 1.5 -> 9.0 × 10²³ (2 sig figs)', () => assert.equal(R({ mode: 'mul', a: '6.02e23', b: '1.5' }).headline.display.text, '9.0 × 10²³'));
// python3 -c "from decimal import *; print('%.3E' % (Decimal('-4.5e-5')*Decimal('2.0e3')))" -> -9.000E-02, 2 sig figs -> -9.0 × 10⁻²
t('PY negative -4.5e-5 × 2.0e3 -> -9.0 × 10⁻²', () => assert.equal(R({ mode: 'mul', a: '-4.5e-5', b: '2.0e3' }).headline.display.text, '-9.0 × 10⁻²'));
t('Messages: blank, bad text, divide by zero, missing B', () => {
  assert.equal(R({ a: '' }).headline.display.text, '–');
  assert.match(R({ a: 'abc' }).summary, /not a number/);
  assert.match(R({ mode: 'div', a: '1', b: '0' }).summary, /divide by zero/);
  assert.match(R({ mode: 'add', a: '1' }).summary, /Enter number B/);
});

console.log(`${pass} passed`);
