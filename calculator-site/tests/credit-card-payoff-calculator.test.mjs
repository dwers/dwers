// Tests for engines/credit-card-payoff-calculator.js. Run: node tests/credit-card-payoff-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [CN] Calculator.net Payment Calculator, fixed-payment mode (same month-by-month method: interest = balance x APR/12), page text:
//       https://www.calculator.net/payment-calculator.html?ctype=fixpay&cloanamount=5000&cinterestrate=22&cmonthlypay=200&printit=0&x=Calculate
//       https://www.calculator.net/payment-calculator.html?ctype=fixpay&cloanamount=2500&cinterestrate=24.99&cmonthlypay=100&printit=0&x=Calculate
//       https://www.calculator.net/payment-calculator.html?ctype=fixpay&cloanamount=20000&cinterestrate=29.99&cmonthlypay=600&printit=0&x=Calculate
//       Calculator.net multiplies a fractional payment count by the payment (e.g. 33.75 x $200) and pro-rates the last month's interest, so its
//       total interest is $0.20 to $1.85 lower than charging a full month of interest on the last balance. Tolerance for [CN] totals: $0.50 ($2 for the 73-month case);
//       the month count must match exactly.
//  [PY] Independent Python month-by-month calculation (/tmp/cc.py, see verify note) for exact totals and the minimum-payment runs. Tolerance $0.01.
//  [CFPB] https://www.consumerfinance.gov/ask-cfpb/what-is-the-three-year-payment-information-on-a-credit-card-statement-en-36/ (36-month payment figure).
import assert from 'node:assert/strict';
import { calculate } from '../engines/credit-card-payoff-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const calc = (o) => calculate({ balance: 5000, apr: 22, mode: 'payment', payment: 200, months: 24, minPct: 1, minFloor: 25, currency: 'USD', ...o });

t('CN+PY $5,000 22% $200/month -> 34 months, interest $1,749.88 (CN $1,749.54)', () => {
  const r = calc({}); assert.equal(line(r, 'months'), 34); near(line(r, 'interest'), 1749.88, 0.01, 'PY'); near(line(r, 'interest'), 1749.54, 0.5, 'CN');
});
t('CN+PY $2,500 24.99% $100/month -> 36 months, interest $1,067.58 (CN $1,067.36)', () => {
  const r = calc({ balance: 2500, apr: 24.99, payment: 100 }); assert.equal(line(r, 'months'), 36); near(line(r, 'interest'), 1067.58, 0.01, 'PY'); near(line(r, 'interest'), 1067.36, 0.5, 'CN');
});
t('CN+PY $20,000 29.99% $600/month -> 73 months, interest $23,513.25 (CN $23,511.40 with pro-rated last month)', () => {
  const r = calc({ balance: 20000, apr: 29.99, payment: 600 }); assert.equal(line(r, 'months'), 73); near(line(r, 'interest'), 23513.25, 0.01, 'PY'); near(line(r, 'interest'), 23511.40, 2.0, 'CN');
});
t('PY $5,000 18% $200/month -> 32 months, $1,313.96', () => { const r = calc({ apr: 18 }); assert.equal(line(r, 'months'), 32); near(line(r, 'interest'), 1313.96, 0.01, 'int'); });
// [PY] annuity: 5,000 x (0.22/12) / (1 - (1+0.22/12)^-24) = 259.3908, interest 1,225.38
t('PY pay off $5,000 at 22% in 24 months -> $259.39/month', () => {
  const r = calc({ mode: 'months', months: 24 }); near(r.headline.amount, 259.39, 0.005, 'pay'); assert.equal(line(r, 'months'), 24); near(line(r, 'interest'), 1225.38, 0.02, 'int');
});
t('PY pay off $10,000 at 19.9% in 36 months -> $371.13/month, $3,360.55 interest', () => {
  const r = calc({ balance: 10000, apr: 19.9, mode: 'months', months: 36 }); near(r.headline.amount, 371.13, 0.005, 'pay'); near(line(r, 'interest'), 3360.55, 0.02, 'int');
});
t('PY minimum only (interest + 1%, floor $25) on $5,000 at 22% -> 230 months, $8,099.77', () => {
  const r = calc({ payment: 0 }); assert.equal(line(r, 'months'), 230); near(line(r, 'interest'), 8099.77, 0.01, 'int'); near(r.headline.amount, 141.67, 0.005, 'first minimum 91.67 + 50');
});
t('PY minimum comparison shown next to a fixed payment; interest + 2%, floor $35 on $3,000 at 18% -> 92 months, $1,815.49', () => {
  const r = calc({ balance: 3000, apr: 18, payment: 150, minPct: 2, minFloor: 35 });
  assert.equal(line(r, 'min_months'), 92); near(line(r, 'min_interest'), 1815.49, 0.01, 'min int');
});
t('CFPB 36-month payment: $5,000 at 22% -> $190.95', () => near(line(calc({}), 'pay36'), 190.95, 0.005, 'pay36'));
t('Warning when payment does not cover interest ($5,000 at 22%, $80/month < $91.67 interest)', () => {
  const r = calc({ payment: 80 }); assert.ok(r.notes[0].startsWith('Warning')); assert.ok(!/NaN|Infinity/.test(JSON.stringify(r)));
});
t('Warning when payment is below the typical minimum', () => { const r = calc({ payment: 100 }); assert.ok(r.notes.some((n) => n.includes('below this month'))); });

console.log(`${pass} passed`);
