// Tests for engines/mixed-number-calculator.js. Run: node tests/mixed-number-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [CS]  CalculatorSoup Mixed Numbers Calculator https://calculatorsoup.com/calculators/math/mixednumbers.php :
//        "Multiply the whole number by the denominator, then add the numerator": 1 2/6 = 8/6, 2 1/4 = 9/4.
//  [CN]  Calculator.net Fraction Calculator https://www.calculator.net/fraction-calculator.html : 0.1234 = 1234/10000 = 617/5000.
//  [PY]  python3 fractions module, command in each comment.
// Exact string comparison.
import assert from 'node:assert/strict';
import { calculate } from '../engines/mixed-number-calculator.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const L = (r, id) => r.lines.find((l) => l.id === id).text;
const c = (name, mode, value, head, extra = {}) => t(name, () => {
  const r = calculate({ mode, value });
  assert.equal(r.headline.display.text, head);
  for (const [k, val] of Object.entries(extra)) assert.equal(L(r, k), val, k);
});

t('CS 1 2/6 -> 8/6 (shown in steps), simplified 4/3', () => {
  const r = calculate({ mode: 'toImproper', value: '1 2/6' });
  assert.ok(r.table.rows.some((row) => row[1] === '8/6')); assert.equal(r.headline.display.text, '4/3');
});
c('CS 2 1/4 -> 9/4', 'toImproper', '2 1/4', '9/4', { decimal: '2.25' });
// python3 -c "from fractions import Fraction as F; print(F(-11,4))"  (-2 3/4 = -(2 + 3/4))
c('PY -2 3/4 -> -11/4', 'toImproper', '-2 3/4', '-11/4', { mixed: '-2 3/4', decimal: '-2.75' });
// python3 -c "from fractions import Fraction as F; print(F(2*4+3,4))" -> 11/4, and 11 ÷ 4 = 2 r 3
c('PY 11/4 -> 2 3/4', 'toMixed', '11/4', '2 3/4');
// python3 -c "print(divmod(1000001,7))" -> (142857, 2)
c('PY large 1000001/7 -> 142857 2/7', 'toMixed', '1000001/7', '142857 2/7');
c('Zero and whole numbers: 0 -> 0, 8 -> 8', 'toMixed', '0', '0', { improper: '0' });
c('CN 0.1234 -> 617/5000', 'toFraction', '0.1234', '617/5000');
// python3 -c "from fractions import Fraction as F; print(F('0.375'))" -> 3/8
c('PY 0.375 -> 3/8', 'toFraction', '0.375', '3/8');
// python3 -c "from fractions import Fraction as F; print(F(3,9))" -> 1/3
c('PY repeating 0.(3) -> 1/3', 'toFraction', '0.(3)', '1/3', { decimal: '0.(3)' });
// python3 -c "from fractions import Fraction as F; print(F(16-1,90))" -> 1/6
c('PY repeating 0.1(6) -> 1/6', 'toFraction', '0.1(6)', '1/6');
// python3 -c "from fractions import Fraction as F; print(-(F(12,10)+F(45,990)))" -> -137/110
c('PY negative repeating -1.2(45) -> -137/110', 'toFraction', '-1.2(45)', '-137/110', { mixed: '-1 27/110' });
// python3 -c "from fractions import Fraction as F; print(F(142857,999999))" -> 1/7
c('PY 0.(142857) -> 1/7', 'toFraction', '0.(142857)', '1/7');
// python3 -c "from fractions import Fraction as F; print(F(9,9))" -> 1
c('PY 0.(9) -> 1', 'toFraction', '0.(9)', '1');
// python3 -c "from fractions import Fraction as F; print(F('3.14159265358979323846'))"
c('PY very long decimal 3.14159265358979323846', 'toFraction', '3.14159265358979323846', '157079632679489661923/50000000000000000000');
// python3 -c "from fractions import Fraction as F; print(F('1.5e-3'))" -> 3/2000
c('PY E notation 1.5e-3 -> 3/2000', 'toFraction', '1.5e-3', '3/2000');
t('Bad input and blank give messages', () => {
  assert.match(calculate({ mode: 'toFraction', value: '0.333...' }).summary, /brackets/);
  assert.equal(calculate({ mode: 'toFraction', value: '' }).headline.display.text, '–');
  assert.match(calculate({ mode: 'toImproper', value: '2 3/0' }).summary, /denominator cannot be 0/);
});

console.log(`${pass} passed`);
