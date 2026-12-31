// Tests for engines/uk-mortgage-calculator.js. Run: node tests/uk-mortgage-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [MOJO] Mojo Mortgages (independent UK broker), "How much will my mortgage cost?" repayment table for a £100,000 mortgage,
//         figures rounded to the nearest pound: https://mojomortgages.com/mortgage-guides/how-much-will-my-mortgage-cost
//  [CN]   Calculator.net Mortgage Calculator (independent; same monthly amortization method; currency symbol aside):
//         https://www.calculator.net/mortgage-calculator.html?chouseprice=300000&cdownpayment=10&cdownpaymentunit=p&cloanterm=25&cinterestrate=4.5&x=Calculate
//  [HAND] interest-only = loan x rate / 12 (MoneyHelper: "pay only the interest each month and repay the loan at the end of the term").
// Tolerance: [MOJO] whole pounds (within £0.50); [CN] cents (within £0.005) and whole pounds in its yearly table (within £0.50).
import assert from 'node:assert/strict';
import { calculate } from '../engines/uk-mortgage-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: 0 }).amount;
const bal = (r, y) => Number(r.table.rows[y - 1][3].replace(/[£,]/g, ''));
const run = (o) => calculate({ depositPct: 0, depositAmt: 0, rate: 4.5, term: 25, type: 'repayment', ...o });

// [MOJO] £100,000 rows: [rate, term, monthly]
const mojo = [[5, 25, 585], [4, 30, 477], [7, 15, 899], [2, 35, 331], [1, 20, 460], [6, 20, 716]];
for (const [rate, term, m] of mojo) {
  t(`Mojo £100,000 at ${rate}% over ${term} years = £${m}`, () => near(run({ price: 100000, rate, term }).headline.amount, m, 0.5, 'monthly'));
}

t('Mojo £100,000 interest-only at 6% = £500 and at 3% = £250 [MOJO][HAND]', () => {
  near(run({ price: 100000, rate: 6, type: 'interest' }).headline.amount, 500, 1e-9, '6%');
  near(run({ price: 100000, rate: 3, type: 'interest' }).headline.amount, 250, 1e-9, '3%');
});

t('Calculator.net: £300,000, 10% deposit, 4.5%, 25 years [CN]', () => {
  const r = run({ price: 300000, depositPct: 10, rate: 4.5, term: 25 });
  near(line(r, 'loan'), 270000, 1e-9, 'loan');
  near(r.headline.amount, 1500.75, 0.005, 'monthly');
  near(line(r, 'total_interest'), 180224.31, 0.005, 'total interest');
  near(bal(r, 1), 264019, 0.5, 'y1'); near(bal(r, 5), 237216, 0.5, 'y5'); near(bal(r, 10), 196178, 0.5, 'y10'); near(bal(r, 25), 0, 0.5, 'y25');
  near(line(r, 'ltv'), 90, 1e-9, 'LTV 90%');
});

t('Interest-only totals: £270,000 at 4.5% for 25 years [HAND]', () => {
  // 270,000 x 0.045 / 12 = 1,012.50 a month; x 300 = 303,750 interest; balance still 270,000 every year.
  const r = run({ price: 300000, depositAmt: 30000, rate: 4.5, term: 25, type: 'interest' });
  near(r.headline.amount, 1012.5, 1e-9, 'monthly');
  near(line(r, 'total_interest'), 303750, 1e-6, 'interest');
  near(bal(r, 25), 270000, 0.5, 'still owed');
});

t('Calculator.net 30-year case reused for a UK £320,000 loan: £1,000,000 price with £680,000 deposit at 6.5% = £2,022.62 [CN]', () => {
  // [CN] ?chouseprice=400000&cdownpayment=20&cdownpaymentunit=p&cloanterm=30&cinterestrate=6.5 -> $2,022.62, interest $408,142.36
  const r = run({ price: 1000000, depositAmt: 680000, rate: 6.5, term: 30 });
  near(r.headline.amount, 2022.62, 0.005, 'monthly'); near(line(r, 'total_interest'), 408142.36, 0.005, 'interest');
});

console.log(`\n${pass} cases passed`);
