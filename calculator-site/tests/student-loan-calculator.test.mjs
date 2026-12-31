// Tests for engines/student-loan-calculator.js. Run: node tests/student-loan-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [REG]  34 CFR 685.208 https://www.law.cornell.edu/cfr/text/34/685.208 : Standard plan 10 years, at least $50 a month; Tiered Standard
//         plan terms 10/15/20/25 years for under $25,000 / $25,000 / $50,000 / $100,000 or more. Same tiers in the ED RISE fact sheet
//         https://www.ed.gov/media/document/rise-final-rule-fact-sheet-113947.pdf
//  [FSA]  Federal Student Aid Loan Simulator output as published by Bradley University (rev. 11/7/25)
//         https://www.bradley.edu/wp-content/uploads/Sample-Loan-Repayment-Schedule-11-25.pdf : $27,000 at 6.39%, Standard: $305/month, $36,608 total.
//  [MIT]  MIT SFS standard 10-year sample repayments https://sfs.mit.edu/how-to-pay/loan-repayment/sample-repayments (payments to the cent).
//  [PY]   Python annuity / month-by-month figures for tiered terms, the $50 floor and extra payments (values in comments).
// Tolerance: MIT payments $0.005; FSA payment and total rounded to whole dollars ($0.50); others $0.01.
import assert from 'node:assert/strict';
import { calculate, tieredYears } from '../engines/student-loan-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const calc = (o) => calculate({ balance: 30000, rate: 6.5, plan: 'standard', termYears: 10, extra: 0, startMonth: '1', startYear: 2027, ...o });

t('FSA Loan Simulator: $27,000 at 6.39% Standard -> $305/month, $36,608 total', () => {
  const r = calc({ balance: 27000, rate: 6.39 }); near(r.headline.amount, 305, 0.5, 'pay'); near(line(r, 'total'), 36608, 0.5, 'total'); assert.equal(line(r, 'months'), 120);
});
const mit = [[5000, 4.45, 51.70], [10000, 6, 111.02], [20000, 7, 232.22], [25000, 5, 265.16], [30000, 6, 333.06], [15000, 4.45, 155.10], [30000, 7, 348.33]];
for (const [b, rate, pay] of mit) t(`MIT standard 10-year: $${b} at ${rate}% -> $${pay}`, () => near(calc({ balance: b, rate }).headline.amount, pay, 0.005, 'pay'));
t('REG tiered terms by balance: 24,999 -> 10, 25,000 -> 15, 49,999 -> 15, 50,000 -> 20, 99,999 -> 20, 100,000 -> 25', () => {
  assert.deepEqual([24999, 25000, 49999, 50000, 99999, 100000].map(tieredYears), [10, 15, 15, 20, 20, 25]);
});
// [PY] tiered: $40,000 6.5% 180m -> 348.4429, interest 22,719.73; $150,000 7.5% 300m -> 1,108.4868, interest 182,546.03
t('REG+PY Tiered $40,000 at 6.5% -> 15 years, $348.44/month, $22,719.73 interest', () => {
  const r = calc({ balance: 40000, plan: 'tiered' }); assert.equal(line(r, 'term'), 15); near(r.headline.amount, 348.44, 0.005, 'pay'); near(line(r, 'interest'), 22719.73, 0.01, 'int');
});
t('REG+PY Tiered $150,000 at 7.5% -> 25 years, $1,108.49/month, $182,546.03 interest', () => {
  const r = calc({ balance: 150000, rate: 7.5, plan: 'tiered' }); assert.equal(line(r, 'term'), 25); near(r.headline.amount, 1108.49, 0.005, 'pay'); near(line(r, 'interest'), 182546.03, 0.01, 'int');
});
// [REG]+[PY] $3,000 at 5%: formula $31.82 < $50 minimum -> pay $50, paid off in 70 months, interest $459.39
t('REG $50 minimum: $3,000 at 5% -> $50/month, 70 payments', () => {
  const r = calc({ balance: 3000, rate: 5 }); near(r.headline.amount, 50, 1e-9, 'pay'); assert.equal(line(r, 'months'), 70); near(line(r, 'interest'), 459.39, 0.01, 'int');
});
// [PY] $30,000 at 6.5%, 10 years: 340.6439/month, interest 10,877.27; with $100 extra: 86 months, 7,530.29 -> saved 3,346.98 and 34 months
t('PY extra $100/month on $30,000 at 6.5%: 86 payments, saves $3,346.98 and 34 months; payoff date', () => {
  const r = calc({ extra: 100 });
  near(r.headline.amount, 340.64, 0.005, 'pay'); assert.equal(line(r, 'months'), 86); near(line(r, 'interest'), 7530.29, 0.01, 'int');
  near(line(r, 'interest_saved'), 3346.98, 0.01, 'saved'); assert.equal(line(r, 'months_saved'), 34);
  assert.ok(r.summary.includes('February 2034'), r.summary); // payment 1 = Jan 2027, payment 86 = Feb 2034
  assert.ok(calc({}).summary.includes('December 2036')); // 120 payments from Jan 2027
});
t('Custom 20-year private loan $60,000 at 8% -> $501.86 (PY 60,000 x 0.0066667 / (1 - 1.0066667^-240))', () => {
  near(calc({ balance: 60000, rate: 8, plan: 'custom', termYears: 20 }).headline.amount, 501.86, 0.005, 'pay');
});

console.log(`${pass} passed`);
