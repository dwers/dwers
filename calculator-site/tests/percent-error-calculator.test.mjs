// Tests for engines/percent-error-calculator.js. Run: node tests/percent-error-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [CN]  Calculator.net Percent Error Calculator https://calculator.net/percent-error-calculator.html worked example:
//        observed 56.891, true 62.327 -> difference 5.436, percent error 8.722%.
//  [UM]  UMass Physics 132 lab manual https://openbooks.library.umass.edu/p132-lab-manual/chapter/percent-uncertainty/ :
//        percent error = (measured − true) / true × 100 (signed form).
//  [PY]  python3 decimal: f=lambda m,t: abs(D(m)-D(t))/abs(D(t))*100, command in each comment.
// Exact string comparison of the displayed (rounded) value.
import assert from 'node:assert/strict';
import { calculate } from '../engines/percent-error-calculator.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const L = (r, id) => r.lines.find((l) => l.id === id).text;
const c = (name, measured, truev, dp, pe, signed) => t(name, () => {
  const r = calculate({ measured, truev, dp });
  assert.equal(r.headline.display.text, pe);
  if (signed) assert.equal(L(r, 'signed'), signed);
});

c('CN 56.891 vs 62.327 -> 8.722% (3 places)', 56.891, 62.327, 3, '8.722%', '-8.722%');
t('CN difference 5.436 (error -5.436)', () => assert.equal(L(calculate({ measured: 56.891, truev: 62.327, dp: 3 }), 'abs'), '-5.436'));
// python3 -c "from decimal import Decimal as D; print(round(abs(D('56.891')-D('62.327'))/D('62.327')*100,4))" -> 8.7217
c('PY 56.891 vs 62.327 at 4 places -> 8.7217%', 56.891, 62.327, 4, '8.7217%');
// python3 -c "from decimal import Decimal as D; print(round((D('9.6')-D('9.81'))/D('9.81')*100,4))" -> -2.1407 (UM signed form)
c('PY/UM g = 9.6 vs 9.81 -> 2.1407%, signed -2.1407%', 9.6, 9.81, 4, '2.1407%', '-2.1407%');
// python3 -c "from decimal import Decimal as D; print((D(105)-D(100))/D(100)*100)" -> 5
c('PY 105 vs 100 -> 5%, signed +5%', 105, 100, 2, '5%', '+5%');
// python3 -c "from decimal import Decimal as D; print(abs(D(0)-D(5))/D(5)*100)" -> 100 (zero measurement)
c('PY zero measured: 0 vs 5 -> 100%', 0, 5, 2, '100%', '-100%');
// python3 -c "from decimal import Decimal as D; print(abs(D(-9)-D(-10))/abs(D(-10))*100)" -> 10; signed (+) because -9 is above -10
c('PY negative true value: -9 vs -10 -> 10%, signed +10%', -9, -10, 2, '10%', '+10%');
// python3 -c "from decimal import Decimal as D; print(round(abs(D('1e20')-D('3e20'))/D('3e20')*100,4))" -> 66.6667
c('PY very large 1e20 vs 3e20 -> 66.6667%', 1e20, 3e20, 4, '66.6667%', '-66.6667%');
// python3 -c "from decimal import Decimal as D; print(round(abs(D('3.14')-D('3.14159'))/D('3.14159')*100,4))" -> 0.0506
c('PY pi as 3.14 -> 0.0506%', 3.14, 3.14159, 4, '0.0506%');
c('Exact match -> 0%', 2.5, 2.5, 4, '0%', '0%');
t('True value 0 gives a message', () => { const r = calculate({ measured: 5, truev: 0, dp: 4 }); assert.equal(r.headline.display.text, '–'); assert.match(r.summary, /cannot be 0/); });
t('Blank inputs give a message, no throw', () => { const r = calculate({ measured: '', truev: '', dp: 4 }); assert.equal(r.headline.display.text, '–'); });

console.log(`${pass} passed`);
