// Tests for engines/payment-calculator.js. Run: node tests/payment-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [CN]  Calculator.net Payment Calculator, results read from page text:
//        default https://www.calculator.net/payment-calculator.html : $200,000, 6%, 15 years -> $1,687.71/month, 180 payments $303,788.46, interest $103,788.46.
//        default fixed payment https://www.calculator.net/payment-calculator.html?ctype=fixpay : $200,000, 6%, $2,000/month -> 11 years 6.98 months (138.98 payments).
//        https://www.calculator.net/payment-calculator.html?cloanamount=35000&cloanterm=5&cinterestrate=7.5&ctype=fixterm&printit=0&x=Calculate -> $701.33, total $42,079.69, interest $7,079.69.
//        https://www.calculator.net/payment-calculator.html?cloanamount=35000&cmonthlypay=800&cinterestrate=7.5&ctype=fixpay&printit=0&x=Calculate -> 51.27 payments, 52 months shown in the schedule.
//  [PY]  python3 of the annuity formula A = P*i/(1-(1+i)**-n), i = rate/12, and a month-by-month simulation whose last payment = balance + interest.
// Tolerance: payment $0.005; totals $0.01 (exact formula). Calculator.net prices a fixed-payment loan's last part as fraction x payment,
// so its totals for that mode differ from a true month-by-month payoff by under $0.50; those totals are checked against [PY] instead.
import assert from 'node:assert/strict';
import { calculate } from '../engines/payment-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const calc = (o) => calculate({ amount: 200000, mode: 'term', rate: 6, termYears: 15, monthlyPay: 2000, currency: 'USD', ...o });

t('CN default $200,000 6% 15y -> $1,687.71, total $303,788.46, interest $103,788.46', () => {
  const r = calc({}); near(r.headline.amount, 1687.71, 0.005, 'pay'); near(line(r, 'total'), 303788.46, 0.01, 'total'); near(line(r, 'interest'), 103788.46, 0.01, 'interest');
  assert.equal(r.table.rows.length, 15); assert.equal(r.table.rows[14][4], '$0.00');
});
t('CN $35,000 7.5% 5y -> $701.33, total $42,079.69', () => {
  const r = calc({ amount: 35000, rate: 7.5, termYears: 5 }); near(r.headline.amount, 701.33, 0.005, 'pay'); near(line(r, 'total'), 42079.69, 0.01, 'total'); near(line(r, 'interest'), 7079.69, 0.01, 'interest');
});
t('CN fixed payment $200,000 6% $2,000 -> 139 payments (138.98), 11 years 7 months', () => {
  const r = calc({ mode: 'payment' }); assert.equal(line(r, 'months'), 139); assert.equal(r.headline.display.text, '11 years and 7 months');
  // [PY] simulation: total 277951.56, interest 77951.56 (CN shows 277,951.44 from 138.9757 x 2,000)
  near(line(r, 'total'), 277951.56, 0.01, 'total'); near(line(r, 'total'), 277951.44, 0.5, 'CN total');
});
t('CN fixed payment $35,000 7.5% $800 -> 52 months (51.27 payments); [PY] last $215.27, total $41,015.27', () => {
  const r = calc({ amount: 35000, rate: 7.5, mode: 'payment', monthlyPay: 800 }); assert.equal(line(r, 'months'), 52);
  near(line(r, 'last_payment'), 215.268, 0.005, 'last'); near(line(r, 'total'), 41015.268, 0.01, 'total'); near(line(r, 'total'), 41014.78, 0.5, 'CN total');
});
// python3 -c "P=200000;i=0.005;n=360;A=P*i/(1-(1+i)**-n);print(A,A*n-P)" -> 1199.1010503 231676.378
t('PY $200,000 6% 30y -> $1,199.10, interest $231,676.38, 30 table rows', () => {
  const r = calc({ termYears: 30 }); near(r.headline.amount, 1199.1010503, 0.005, 'pay'); near(line(r, 'interest'), 231676.378, 0.01, 'interest'); assert.equal(r.table.rows.length, 30);
});
// zero rate: python3 -c "print(1000/36)" -> 27.7778
t('PY zero rate $1,000 over 3 years -> $27.78, no interest', () => {
  const r = calc({ amount: 1000, rate: 0, termYears: 3 }); near(r.headline.amount, 27.7778, 0.0001, 'pay'); near(line(r, 'interest'), 0, 1e-9, 'interest');
});
t('PY zero rate fixed payment $10,000 at $300 -> 34 payments, last $100', () => {
  const r = calc({ amount: 10000, rate: 0, mode: 'payment', monthlyPay: 300 }); assert.equal(line(r, 'months'), 34); near(line(r, 'last_payment'), 100, 1e-6, 'last');
});
// python3 -c "P=5e6;i=0.09/12;A=P*i/(1-(1+i)**-360);print(A,A*360-P)" -> 40231.1308 9483207.105
t('PY very large $5,000,000 9% 30y -> $40,231.13 in GBP', () => {
  const r = calc({ amount: 5000000, rate: 9, termYears: 30, currency: 'GBP' }); near(r.headline.amount, 40231.1308, 0.005, 'pay'); near(line(r, 'interest'), 9483207.105, 0.05, 'interest');
  assert.ok(r.summary.includes('£'), 'pound sign');
});
t('Payment below monthly interest -> friendly message, no throw', () => {
  const r = calc({ mode: 'payment', monthlyPay: 900 }); assert.equal(r.headline.display.text, '–'); assert.match(r.summary, /never be repaid/); near(line(r, 'monthly_interest'), 1000, 1e-9, 'interest');
});
// python3 sim: 200000 at 0.5%/month paying 1000.01 takes 2309 months -> over the 1200-month cap
t('Payment just above interest -> capped at 100 years with a note', () => {
  const r = calc({ mode: 'payment', monthlyPay: 1000.01 }); assert.equal(r.headline.display.text, '–'); assert.match(r.summary, /100 years/);
});
t('Blank and zero inputs do not throw', () => {
  for (const o of [{ amount: '' }, { amount: 0 }, { termYears: '' }, { mode: 'payment', monthlyPay: '' }, { rate: '' }]) { const r = calc(o); assert.equal(typeof r.summary, 'string'); }
  assert.match(calc({ amount: '' }).summary, /loan amount/);
});

console.log(`${pass} passed`);
