// Tests for engines/long-division-calculator.js. Run: node tests/long-division-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [CS] CalculatorSoup Long Division https://calculatorsoup.com/calculators/math/longdivision.php :
//       487 ÷ 32: 48 ÷ 32 = 1, 48 - 32 = 16, bring down 7 -> 167, 167 ÷ 32 = 5, 5 × 32 = 160, 167 - 160 = 7 -> 15 R 7.
//  [IC] Inch Calculator Long Division https://inchcalculator.com/long-division-calculator/ :
//       75 ÷ 4: 7 - 4 = 3, bring down 5 -> 35, 8 × 4 = 32, 35 - 32 = 3 -> 18 R 3; 3 ÷ 4 = 0.75 -> 18.75.
//  [PY] python3 divmod / decimal (prec 1100, ROUND_HALF_UP) / fractions, command in each comment.
import assert from 'node:assert/strict';
import { calculate } from '../engines/long-division-calculator.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const txt = (r, id) => (r.lines.find((l) => l.id === id) || {}).text;
const run = (dividend, divisor, places = 10) => calculate({ dividend, divisor, places });

t('CS 487 ÷ 32 = 15 R 7 with the textbook steps', () => {
  const r = run('487', '32', 0);
  assert.equal(r.headline.display.text, '15 R 7'); assert.equal(txt(r, 'quotient'), '15'); assert.equal(txt(r, 'remainder'), '7');
  assert.deepEqual(r.table.rows.map((x) => x.slice(2)), [['48 ÷ 32 = 1', '1 × 32 = 32', '48 - 32 = 16'], ['167 ÷ 32 = 5', '5 × 32 = 160', '167 - 160 = 7']]);
  assert.equal(txt(r, 'mixed'), '15 7/32');
});
t('PY 487 ÷ 32 decimal = 15.21875 (python3 -c "print(487/32)")', () => assert.equal(txt(run('487', '32', 10), 'exact'), '15.21875'));
t('IC 75 ÷ 4 = 18 R 3 = 18.75; steps 7 ÷ 4 and 35 ÷ 4', () => {
  const r = run('75', '4', 2);
  assert.equal(r.headline.display.text, '18 R 3'); assert.equal(txt(r, 'decimal'), '18.75');
  assert.equal(r.table.rows[0][4], '7 - 4 = 3'); assert.equal(r.table.rows[1][2], '35 ÷ 4 = 8'); assert.equal(r.table.rows[1][4], '35 - 32 = 3');
});
t('PY 1 ÷ 7 = 0.(142857); 22 ÷ 7 to 20 places = 3.14285714285714285714', () => {
  // python3 -c "from decimal import *;getcontext().prec=50;print(Decimal(22)/7)" -> 3.1428571428571428571428571428571428571428571428571
  assert.equal(txt(run('1', '7', 12), 'exact'), '0.(142857)');
  assert.equal(txt(run('22', '7', 20), 'decimal'), '3.14285714285714285714');
});
t('PY rounding: 2 ÷ 3 to 5 places = 0.66667 rounded, 0.66666 by long division digits; 1 ÷ 6 = 0.1(6)', () => {
  // python3 -c "from decimal import *;print((Decimal(2)/3).quantize(Decimal('1e-5'),rounding=ROUND_HALF_UP))"
  const r = run('2', '3', 5); assert.equal(txt(r, 'decimal'), '0.66667'); assert.equal(txt(r, 'truncated'), '0.66666');
  assert.equal(txt(run('1', '6', 5), 'exact'), '0.1(6)');
});
t('PY 1 ÷ 998001 to 10 places = 0.0000010020, repeat block of 2997 digits (too long to show)', () => {
  // python3 -c "from decimal import *;getcontext().prec=50;print((Decimal(1)/998001).quantize(Decimal('1e-10'),rounding=ROUND_HALF_UP))"
  const r = run('1', '998001', 10); assert.equal(txt(r, 'decimal'), '0.0000010020'); assert.ok(r.notes.some((n) => n.includes('2,997 digits')));
});
t('PY decimals: 12.5 ÷ 0.25 = 50; 3.75 ÷ 1.5 = 2 R 0.75 (python3 Fraction(375,100)-2*Fraction(15,10) -> 3/4)', () => {
  const r = run('12.5', '0.25', 4); assert.equal(r.headline.display.text, '50'); assert.match(r.notes[0], /1250 ÷ 25/);
  const r2 = run('3.75', '1.5', 3); assert.equal(r2.headline.display.text, '2 R 0.75'); assert.equal(txt(r2, 'exact'), '2.5');
});
t('PY negatives (truncated division): -7 ÷ 2 = -3 R -1 = -3.5; 7 ÷ -2 = -3 R 1', () => {
  // python3 -c "import math;print(math.trunc(-7/2), -7-math.trunc(-7/2)*2, math.trunc(7/-2), 7-math.trunc(7/-2)*-2)" -> -3 -1 -3 1
  const r = run('-7', '2', 3); assert.equal(r.headline.display.text, '-3 R -1'); assert.equal(txt(r, 'decimal'), '-3.5');
  assert.equal(run('7', '-2', 3).headline.display.text, '-3 R 1');
});
t('PY very large: 500 nines ÷ 123456789 remainder 92964555', () => {
  // python3 -c "print(divmod(int('9'*500),123456789)[1], str(divmod(int('9'*500),123456789)[0])[:30])"
  const r = run('9'.repeat(500), '123456789', 2);
  assert.equal(txt(r, 'remainder'), '92,964,555'); assert.ok(txt(r, 'quotient').startsWith('810000007371000067076100610392'));
  assert.equal(r.table.rows.length, 60); assert.ok(r.notes.some((n) => n.includes('first 60')));
});
t('Zero: 0 ÷ 5 = 0; divide by 0 gives a message', () => {
  assert.equal(run('0', '5', 2).headline.display.text, '0');
  assert.equal(run('5', '0', 2).headline.display.text, '–'); assert.match(run('5', '0').summary, /cannot divide by 0/);
});
t('Blank, junk and bad places give a message or a sensible default, never throw', () => {
  assert.equal(run('', '3').headline.display.text, '–'); assert.equal(run('12', '').headline.display.text, '–'); assert.equal(run('1/2', '3').headline.display.text, '–');
  assert.equal(txt(calculate({ dividend: '1', divisor: '4', places: '' }), 'decimal'), '0.25');
  assert.equal(txt(calculate({ dividend: '1', divisor: '3', places: 99999 }), 'decimal').length, 1002); // capped at 1000 places
});

console.log(`${pass} passed`);
