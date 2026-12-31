// Tests for engines/personal-loan-calculator.js. Run: node tests/personal-loan-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [CN-PL]  Calculator.net Personal Loan Calculator, page text. Default https://www.calculator.net/personal-loan-calculator.html
//           ($20,000, 10%, 5 years, no fee -> $424.94, total $25,496.45, interest $5,496.45) and
//           https://www.calculator.net/personal-loan-calculator.html?cloanamount=15000&cinterestrate=12&cloanterm=3&cloantermmonth=0&cfee=5&printit=0&x=Calculate
//           (page took $15,000 and 12% but kept its 5-year default and no fee -> $333.67, interest $5,020.00 shown rounded).
//  [CN-APR] Calculator.net APR Calculator default https://www.calculator.net/apr-calculator.html: $100,000, 10 years, 6%, $2,500 upfront fee -> 6.563%
//           (same as a 2.5% origination fee paid upfront or deducted).
//  [HAND]   Python: annuity payment and bisection APR (Appendix J regular-loan equation), values in comments.
// Tolerance: payment $0.005, totals $0.05 (Calculator.net rounds totals), APR 0.0005 points.
import assert from 'node:assert/strict';
import { calculate } from '../engines/personal-loan-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const calc = (o) => calculate({ amount: 20000, rate: 10, termYears: 5, termMonths: 0, feePct: 0, feeMode: 'deducted', currency: 'USD', ...o });

t('CN-PL default $20,000 10% 5y no fee', () => { const r = calc({}); near(r.headline.amount, 424.94, 0.005, 'pay'); near(line(r, 'total'), 25496.45, 0.05, 'total'); near(line(r, 'interest'), 5496.45, 0.05, 'int'); near(r.apr * 100, 10, 0.0005, 'APR = rate'); });
t('CN-PL $15,000 12% 5y no fee', () => { const r = calc({ amount: 15000, rate: 12 }); near(r.headline.amount, 333.67, 0.005, 'pay'); near(line(r, 'interest'), 5020.00, 0.05, 'int'); });
t('CN-APR $100,000 6% 10y with 2.5% fee deducted -> APR 6.563%', () => { const r = calc({ amount: 100000, rate: 6, termYears: 10, feePct: 2.5 }); near(r.apr * 100, 6.563, 0.0005, 'APR'); near(line(r, 'received'), 97500, 1e-9, 'received'); near(line(r, 'fee'), 2500, 1e-9, 'fee'); });
t('CN-APR same fee paid upfront -> same APR 6.563%, receive full $100,000', () => { const r = calc({ amount: 100000, rate: 6, termYears: 10, feePct: 2.5, feeMode: 'upfront' }); near(r.apr * 100, 6.563, 0.0005, 'APR'); near(line(r, 'received'), 100000, 1e-9, 'received'); });
// [HAND] $10,000, 12%, 36m, 5% deducted: payment 332.1431, interest 1,957.15, APR 15.6052%, total cost 2,457.15
t('HAND $10,000 12% 36m 5% fee deducted', () => { const r = calc({ amount: 10000, rate: 12, termYears: 3, feePct: 5 }); near(r.headline.amount, 332.14, 0.005, 'pay'); near(line(r, 'interest'), 1957.15, 0.01, 'int'); near(r.apr * 100, 15.6052, 0.0005, 'APR'); near(line(r, 'cost'), 2457.15, 0.01, 'cost'); near(line(r, 'received'), 9500, 1e-9, 'received'); });
// [HAND] same, fee added: owe 10,500 -> payment 348.7503, interest 2,055.01, APR 15.42746%
t('HAND $10,000 12% 36m 5% fee added to balance', () => { const r = calc({ amount: 10000, rate: 12, termYears: 3, feePct: 5, feeMode: 'added' }); near(r.headline.amount, 348.75, 0.005, 'pay'); near(line(r, 'interest'), 2055.01, 0.01, 'int'); near(r.apr * 100, 15.42746, 0.0005, 'APR'); near(line(r, 'received'), 10000, 1e-9, 'received'); });
// [HAND] $35,000, 8.5%, 60m, 8% deducted: payment 718.0786, interest 8,084.72, APR 12.11099%
t('HAND $35,000 8.5% 60m 8% fee deducted', () => { const r = calc({ amount: 35000, rate: 8.5, termYears: 5, feePct: 8 }); near(r.headline.amount, 718.08, 0.005, 'pay'); near(line(r, 'interest'), 8084.72, 0.01, 'int'); near(r.apr * 100, 12.11099, 0.0005, 'APR'); });
// [HAND] small, short, expensive: $2,000, 30%, 12m, 10% deducted: payment 194.9743, APR 51.41508%
t('HAND $2,000 30% 12m 10% fee -> APR 51.415%', () => { const r = calc({ amount: 2000, rate: 30, termYears: 1, feePct: 10 }); near(r.headline.amount, 194.97, 0.005, 'pay'); near(r.apr * 100, 51.41508, 0.0005, 'APR'); });
// [HAND] very high: $100,000, 7%, 84m, 2% added: payment 1,539.4534, interest 27,314.08, APR 7.61387%
t('HAND $100,000 7% 7y 2% fee added', () => { const r = calc({ amount: 100000, rate: 7, termYears: 7, feePct: 2, feeMode: 'added' }); near(r.headline.amount, 1539.45, 0.005, 'pay'); near(line(r, 'interest'), 27314.08, 0.01, 'int'); near(r.apr * 100, 7.61387, 0.0005, 'APR'); });
t('Borrow-to-receive note: $10,000 with 5% deducted fee -> borrow $10,526.32', () => { const r = calc({ amount: 10000, feePct: 5 }); assert.ok(r.notes.some((n) => n.includes('$10,526.32'))); });

console.log(`${pass} passed`);
