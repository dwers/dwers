// Tests for engines/percentage-calculator.js. Run: node tests/percentage-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [CN]  Calculator.net Percentage Calculator https://www.calculator.net/percent-calculator.html?ctype=3 worked examples:
//        P x 30 = 1.5 -> P = 5%; percentage difference of 10 and 6 = 50%; 500 increased by 10% = 550; decreased by 10% = 450.
//  [CS]  CalculatorSoup Percent Difference Calculator https://www.calculatorsoup.com/calculators/algebra/percent-difference-calculator.php :
//        5 and 7 -> 33.33% (2 / 6 x 100), same when swapped.
//  [PY]  python3 fractions / decimal, command in each comment.
// Exact string comparison of the displayed result (results that do not end are shown to 10 decimal places).
import assert from 'node:assert/strict';
import { calculate } from '../engines/percentage-calculator.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const c = (name, mode, x, y, want, re) => t(name, () => {
  const r = calculate({ mode, x, y });
  assert.equal(r.headline.display.text, want);
  if (re) assert.match(r.summary, re);
});

// python3 -c "from fractions import Fraction as F; print(F(15,100)*80)"  -> 12
c('PY 15% of 80 = 12', 'of', 15, 80, '12');
c('CN 1.5 is what percent of 30 -> 5%', 'what', 1.5, 30, '5%');
// python3 -c "from fractions import Fraction as F; print((F(100)-80)/80*100)"  -> 25
c('PY change 80 -> 100 = 25% increase', 'change', 80, 100, '25%', /25% increase/);
// python3 -c "from decimal import Decimal as D; print(round((D(40)-D(120))/D(120)*100,10))"  -> -66.6666666667
c('PY change 120 -> 40 = -66.6666666667% (decrease)', 'change', 120, 40, '-66.6666666667%', /decrease/);
// python3 -c "from fractions import Fraction as F; print((F(-25)-(-50))/50*100)"  -> 50 (measured against |X|)
c('PY change -50 -> -25 = 50% increase (negative start uses |X|)', 'change', -50, -25, '50%', /increase/);
c('CN increase 500 by 10% = 550', 'increase', 10, 500, '550');
c('CN decrease 500 by 10% = 450', 'decrease', 10, 500, '450');
c('CN percentage difference 10 and 6 = 50%', 'diff', 10, 6, '50%');
// python3 -c "from decimal import Decimal as D; print(round(D(2)/D(6)*100,10))"  -> 33.3333333333 (CS shows 33.33%)
c('CS percentage difference 5 and 7 = 33.33%', 'diff', 5, 7, '33.3333333333%');
c('CS percentage difference is symmetric (7 and 5)', 'diff', 7, 5, '33.3333333333%');
// python3 -c "from fractions import Fraction as F; print(F(1,1000)*F(3,10))"  -> 3/10000 = 0.0003 (no float error)
c('PY 0.1% of 0.3 = 0.0003 exactly', 'of', 0.1, 0.3, '0.0003');
// python3 -c "from fractions import Fraction as F; print(F(250,100)*F(10**300))"  -> 25 followed by 299 zeros
c('PY very large: 250% of 1e300 = 2.5 × 10³⁰⁰', 'of', 250, 1e300, '2.5 × 10³⁰⁰');
// python3 -c "from fractions import Fraction as F; print(F(5,100)*F(1,10**12))"  -> 1/20000000000000 = 5e-14, too small for 10 places
c('PY very small: 5% of 1e-12 = 5 × 10⁻¹⁴', 'of', 5, 1e-12, '5 × 10⁻¹⁴');
// python3 -c "from fractions import Fraction as F; print(F(1,3)*100)"  -> 100/3 = 33.(3)
t('PY 1 is what percent of 3 -> 33.3333333333%, repeating 33.(3)%', () => {
  const r = calculate({ mode: 'what', x: 1, y: 3 });
  assert.equal(r.headline.display.text, '33.3333333333%');
  assert.equal(r.lines.find((l) => l.id === 'repeating').text, '33.(3)%');
});
c('Zero: 0% of 0 = 0', 'of', 0, 0, '0');
// python3 -c "from fractions import Fraction as F; print(F(20,100)*1234567)"  -> 1234567/5 = 246913.4
c('Thousands are grouped: 20% of 1234567 = 246,913.4', 'of', 20, 1234567, '246,913.4');
t('Change from 0 and what-percent-of-0 give messages', () => {
  assert.equal(calculate({ mode: 'change', x: 0, y: 5 }).headline.display.text, '–');
  assert.match(calculate({ mode: 'what', x: 5, y: 0 }).summary, /cannot be 0/);
  assert.match(calculate({ mode: 'diff', x: 5, y: -5 }).summary, /undefined/);
});
t('Blank inputs give a message, no throw', () => { const r = calculate({ mode: 'of', x: '', y: '' }); assert.equal(r.headline.display.text, '–'); });

console.log(`${pass} passed`);
