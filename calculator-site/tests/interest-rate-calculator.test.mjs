// Tests for engines/interest-rate-calculator.js. Run: node tests/interest-rate-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [CN] Calculator.net Interest Rate Calculator, results in page text (rate shown to 3 decimals):
//       default https://www.calculator.net/interest-rate-calculator.html ($32,000, 3 years, $960/month -> 5.065%) and
//       https://www.calculator.net/interest-rate-calculator.html?cloanamount=<amount>&cloanterm=<years>&cloantermmonth=<months>&cmonthlypay=<payment>&printit=0&x=Calculate
//  [PY] Independent Python bisection of amount = payment x (1 - (1+i)^-n) / i (values in comments).
// Tolerance: [CN] 0.0005 percentage points (their 3-decimal rounding); [PY] 0.000001 points.
import assert from 'node:assert/strict';
import { calculate } from '../engines/interest-rate-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const calc = (o) => calculate({ amount: 32000, termYears: 3, termMonths: 0, payment: 960, currency: 'USD', ...o });
const cn = (name, o, rate, total, interest) => t(name, () => {
  const r = calc(o); near(r.rate * 100, rate, 0.0005, 'rate'); near(line(r, 'total'), total, 0.005, 'total'); near(r.headline.amount, interest, 0.005, 'interest');
});

cn('CN default $32,000 3y $960 -> 5.065%', {}, 5.065, 34560, 2560);
cn('CN $20,000 5y $400 -> 7.420%', { amount: 20000, termYears: 5, payment: 400 }, 7.420, 24000, 4000);
cn('CN $250,000 30y $1,600 -> 6.620%', { amount: 250000, termYears: 30, payment: 1600 }, 6.620, 576000, 326000);
cn('CN $8,000 1y6m $500 -> 15.245%', { amount: 8000, termYears: 1, termMonths: 6, payment: 500 }, 15.245, 9000, 1000);
cn('CN $1,000,000 15y $9,000 -> 7.021%', { amount: 1000000, termYears: 15, payment: 9000 }, 7.021, 1620000, 620000);
t('CN $12,000 2y $480 -> -3.888% (payments less than the loan) with warning', () => {
  const r = calc({ amount: 12000, termYears: 2, payment: 480 }); near(r.rate * 100, -3.888, 0.0005, 'rate'); assert.ok(r.notes[0].includes('negative'));
});
t('PY $30,000 6y $550 -> 9.617105%', () => near(calc({ amount: 30000, termYears: 6, payment: 550 }).rate * 100, 9.617105, 1e-6, 'rate'));
t('PY $400,000 30y $2,400 -> 6.006990%', () => near(calc({ amount: 400000, termYears: 30, payment: 2400 }).rate * 100, 6.00699, 1e-5, 'rate'));
t('HAND $10,000 over 12 months at $833.333... -> 0%', () => near(calc({ amount: 10000, termYears: 1, payment: 10000 / 12 }).rate, 0, 1e-12, 'rate'));
t('HAND one payment of $5,100 a month after borrowing $5,000 -> 2% a month = 24% a year, effective 26.824%', () => {
  const r = calc({ amount: 5000, termYears: 0, termMonths: 1, payment: 5100 }); near(r.rate * 100, 24, 1e-9, 'rate'); near(line(r, 'effective'), 26.824, 0.0005, 'eff'); // 1.02^12 - 1 = 0.268242
});
t('Check note: payment rebuilt from the rate matches to the cent', () => assert.ok(calc({ amount: 250000, termYears: 30, payment: 1600 }).notes.some((n) => n.includes('$1,600.00'))));
// [PY] no payment yet: reference payment at 8% on $32,000 over 36 months = 32,000 x 0.0066667 / (1 - 1.0066667^-36) = 1,002.7637
t('No payment entered: shows payment at 8% ($1,002.76) and a table of rates, no NaN', () => {
  const r = calc({ payment: 0 }); assert.ok(!/NaN/.test(JSON.stringify(r))); near(r.headline.amount, 1002.76, 0.005, 'ref payment'); assert.equal(r.lines.length, 6);
});

console.log(`${pass} passed`);
