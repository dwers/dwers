// Tests for engines/fraction-calculator.js. Run: node tests/fraction-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [CN]  Calculator.net Fraction Calculator https://www.calculator.net/fraction-calculator.html worked examples:
//        3/4 + 1/6 = 11/12; 3/4 - 1/6 = 7/12; 3/4 x 1/6 = 1/8; 3/4 ÷ 1/6 = 9/2; 0.1234 = 617/5000.
//  [CS]  CalculatorSoup Mixed Numbers Calculator https://calculatorsoup.com/calculators/math/mixednumbers.php worked examples:
//        1 2/6 + 2 1/4 = 3 7/12 (43/12); 1 2/6 - 2 1/4 = -11/12; 1 2/6 x 2 1/4 = 3; 1 2/6 ÷ 2 1/4 = 16/27.
//  [PY]  python3 fractions / decimal modules, command in each comment.
// Exact comparison of strings (no tolerance): fraction arithmetic is exact.
import assert from 'node:assert/strict';
import { calculate } from '../engines/fraction-calculator.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || {}).text;
const c = (name, a, op, b, frac, mixed, dec) => t(name, () => {
  const r = calculate({ a, op, b });
  assert.equal(r.headline.display.text, frac, 'fraction');
  if (mixed) assert.equal(line(r, 'mixed'), mixed, 'mixed');
  if (dec) assert.equal(line(r, 'decimal'), dec, 'decimal');
});

c('CN 3/4 + 1/6 = 11/12', '3/4', 'add', '1/6', '11/12', '11/12', '0.91(6)');
c('CN 3/4 - 1/6 = 7/12', '3/4', 'sub', '1/6', '7/12');
c('CN 3/4 x 1/6 = 1/8 = 0.125', '3/4', 'mul', '1/6', '1/8', '1/8', '0.125');
c('CN 3/4 ÷ 1/6 = 9/2 = 4 1/2', '3/4', 'div', '1/6', '9/2', '4 1/2', '4.5');
c('CN decimal 0.1234 + 0 = 617/5000', '0.1234', 'add', '0', '617/5000', null, '0.1234');
c('CS 1 2/6 + 2 1/4 = 3 7/12', '1 2/6', 'add', '2 1/4', '43/12', '3 7/12');
c('CS 1 2/6 - 2 1/4 = -11/12', '1 2/6', 'sub', '2 1/4', '-11/12');
c('CS 1 2/6 x 2 1/4 = 3', '1 2/6', 'mul', '2 1/4', '3', '3', '3');
c('CS 1 2/6 ÷ 2 1/4 = 16/27', '1 2/6', 'div', '2 1/4', '16/27', '16/27', '0.(592)');
// python3 -c "from fractions import Fraction as F; print(F(-3,2)*5)"  -> -15/2
c('PY -1 1/2 x 5 = -15/2 = -7 1/2', '-1 1/2', 'mul', '5', '-15/2', '-7 1/2', '-7.5');
// python3 -c "from fractions import Fraction as F; print(F(-2,3)/F(-4,9))"  -> 3/2
c('PY -2/3 ÷ -4/9 = 3/2 (signs in numerator and denominator)', '2/-3', 'div', '-4/9', '3/2', '1 1/2');
// python3 -c "from fractions import Fraction as F; print(F(5,8)-F(7,8))"  -> -1/4
c('PY 5/8 - 7/8 = -1/4', '5/8', 'sub', '7/8', '-1/4', '-1/4', '-0.25');
// python3 -c "from fractions import Fraction as F; print(F(1,3)+F(1,3))"  -> 2/3 (0.(3) is 1/3)
c('PY repeating decimal 1/3 + 0.(3) = 2/3', '1/3', 'add', '0.(3)', '2/3', '2/3', '0.(6)');
// python3 -c "from fractions import Fraction as F; print(F(5,2)+F(1,4))"  -> 11/4
c('PY decimal 2.5 + 1/4 = 11/4', '2.5', 'add', '1/4', '11/4', '2 3/4', '2.75');
// python3 -c "from fractions import Fraction as F; print(F(123456789123456789)/2+F(1,3))" -> 370370367370370369/6
c('PY very large 123456789123456789/2 + 1/3', '123456789123456789/2', 'add', '1/3', '370370367370370369/6', '61728394561728394 5/6');
t('PY decimal of 11/12 rounded to 12 places: python3 -c "from decimal import Decimal as D; print(round(D(11)/D(12),12))" -> 0.916666666667', () => {
  assert.equal(line(calculate({ a: '3/4', op: 'add', b: '1/6' }), 'rounded'), '0.916666666667');
});
t('Divide by zero gives a message, no throw', () => { const r = calculate({ a: '3/4', op: 'div', b: '0' }); assert.equal(r.headline.display.text, '–'); assert.match(r.summary, /divide by zero/); });
t('Zero denominator and bad text give messages', () => {
  assert.match(calculate({ a: '3/0', op: 'add', b: '1' }).summary, /denominator cannot be 0/);
  assert.match(calculate({ a: 'abc', op: 'add', b: '1' }).summary, /not a fraction/);
});
t('Blank boxes ask for input', () => { const r = calculate({ a: '', op: 'add', b: '' }); assert.equal(r.headline.display.text, '–'); assert.match(r.summary, /Enter two fractions/); });
t('Steps table shows the common denominator for 3/4 + 1/6', () => {
  const r = calculate({ a: '3/4', op: 'add', b: '1/6' });
  assert.ok(r.table.rows.some((row) => row[1] === '12: 3/4 = 9/12, 1/6 = 2/12'));
});

console.log(`${pass} passed`);
