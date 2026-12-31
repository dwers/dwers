// Tests for engines/apr-calculator.js. Run: node tests/apr-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [REGZ-J] 12 CFR 1026 Appendix J, multiple-advance Example (ii) "Student loan" (text on https://www.law.cornell.edu/cfr/text/12/appendix-J_to_part_1026;
//           the CFPB page https://www.consumerfinance.gov/rules-policy/regulations/1026/2026-04-08/j/ shows it as images): 8 advances
//           ($1,800 on 9-5-78, 9-5-79, 9-5-80, 9-5-81; $1,000 on 1-5-79, 1-5-80, 1-5-81, 1-5-82), 50 monthly payments of $240 from 7-1-78,
//           zero point = first payment, advances at 2+4/30, 14+4/30, 26+4/30, 38+4/30, 6+4/30, 18+4/30, 30+4/30, 42+4/30 unit-periods.
//           Published result: APR = .3204 = 32.04%.
//  [CN]     Calculator.net General APR Calculator, results in page text: default https://www.calculator.net/apr-calculator.html
//           ($100,000, 10 years, 6%, upfront fees $2,500 -> 6.563%) and
//           https://www.calculator.net/apr-calculator.html?cloanamount=10000&cloanterm=3&cloantermmonth=0&cinterestrate=9&cloanedfees=0&cupfrontfees=300&printit=0&x=Calculate
//           (page used upfront fees $2,500: $10,000, 3 years, 9% -> payment $318.00, APR 29.905%).
//  [HAND]   Independent Python bisection of the same Appendix J equation for a regular loan (values in comments).
// Tolerance: APR to 0.0005 percentage points (3-decimal display); Appendix J example to 0.005 points (it is published to 2 decimals).
import assert from 'node:assert/strict';
import { calculate, solveUnitRate, regularApr } from '../engines/apr-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const calc = (o) => calculate({ amount: 100000, rate: 6, termYears: 10, termMonths: 0, feesUpfront: 2500, feesFinanced: 0, currency: 'USD', ...o });

t('REGZ-J multiple-advance Example (ii) student loan, multiple advances -> 32.04%', () => {
  const flows = [{ amount: 240, time: 0 }];               // first payment is the zero point: treated as a negative advance
  for (let k = 1; k < 50; k++) flows.push({ amount: 240, time: k });
  for (const tt of [2, 14, 26, 38]) flows.push({ amount: -1800, time: tt + 4 / 30 });
  for (const tt of [6, 18, 30, 42]) flows.push({ amount: -1000, time: tt + 4 / 30 });
  const i = solveUnitRate(flows.map((f) => ({ amount: -f.amount, time: f.time })));
  near(i * 12 * 100, 32.04, 0.005, 'APR');
});
t('CN default: $100,000, 10y, 6%, $2,500 upfront -> 6.563%, payment $1,110.21', () => {
  const r = calc({});
  near(r.apr * 100, 6.563, 0.0005, 'APR'); near(r.headline.amount, 1110.21, 0.005, 'pay');
  near(line(r, 'total'), 133224.60, 0.02, 'total'); near(line(r, 'amount_financed'), 97500, 1e-9, 'AF');
});
t('CN $10,000, 3y, 9%, $2,500 upfront -> 29.905%, payment $318.00', () => {
  const r = calc({ amount: 10000, rate: 9, termYears: 3 });
  near(r.apr * 100, 29.905, 0.0005, 'APR'); near(r.headline.amount, 318.00, 0.005, 'pay'); near(line(r, 'total'), 11447.90, 0.02, 'total');
});
// [HAND] 36 monthly payments of $166.07 on $5,000: i = 1% gives a(36) = 30.1075 and 166.07 x 30.1075 = 5,000.0 -> 12.00% (Python: 11.99935%)
t('HAND $5,000 repaid by 36 x $166.07 -> 12.00%', () => near(regularApr(5000, 166.07, 36) * 100, 11.99935, 0.0005, 'APR'));
// [HAND] fees financed: $20,000 + $500 fee added, 8%, 60 months -> payment 415.6661, AF 20,000, APR 9.05139% (Python), finance charge 4,939.96
t('HAND fee added to loan: $20,000 + $500, 8%, 60m -> 9.051%', () => {
  const r = calc({ amount: 20000, rate: 8, termYears: 5, feesUpfront: 0, feesFinanced: 500 });
  near(r.headline.amount, 415.67, 0.005, 'pay'); near(r.apr * 100, 9.05139, 0.0005, 'APR'); near(line(r, 'finance_charge'), 4939.96, 0.01, 'FC');
});
// [HAND] mortgage with 2 points: $300,000, 6.5%, 360m, $6,000 upfront -> payment 1,896.2041, APR 6.69532% (Python)
t('HAND $300,000 30y 6.5% with $6,000 points -> 6.695%', () => { const r = calc({ amount: 300000, rate: 6.5, termYears: 30, feesUpfront: 6000 }); near(r.apr * 100, 6.69532, 0.0005, 'APR'); near(r.headline.amount, 1896.20, 0.005, 'pay'); });
// [HAND] short loan: $1,000, 10%, 12 months, $50 fee -> 19.80884% (Python)
t('HAND $1,000 12m 10% with $50 fee -> 19.809%', () => near(calc({ amount: 1000, rate: 10, termYears: 1, feesUpfront: 50 }).apr * 100, 19.80884, 0.0005, 'APR'));
// [HAND] no fees: APR equals note rate 7.25%
t('HAND no fees: APR = interest rate (7.25%)', () => near(calc({ amount: 15000, rate: 7.25, termYears: 4, feesUpfront: 0 }).apr * 100, 7.25, 0.0005, 'APR'));
// [HAND] 0% promotional loan with a $1,000 fee: $50,000, 24 months -> 1.94708% (Python)
t('HAND 0% rate with $1,000 fee -> 1.947%', () => near(calc({ amount: 50000, rate: 0, termYears: 2, feesUpfront: 1000 }).apr * 100, 1.94708, 0.0005, 'APR'));
t('Fees as large as the loan: no NaN, warning shown', () => { const r = calc({ amount: 1000, feesUpfront: 1000 }); assert.ok(!/NaN/.test(JSON.stringify(r.lines)) && r.notes.length); });

console.log(`${pass} passed`);
