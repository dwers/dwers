// Tests for engines/loan-calculator.js. Run: node tests/loan-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [CN]  Calculator.net Loan Calculator, results read from page text via query strings, e.g.
//        https://www.calculator.net/loan-calculator.html?cloanamount=25000&cloanterm=5&cloantermmonth=0&cinterestrate=7.5&ccompound=monthly&cpayback=month&printit=0&x=Calculate
//        (exact URL on each case; the page's default example is https://www.calculator.net/loan-calculator.html)
//  [HAND] hand calculation with the standard annuity formula, shown in the comment.
// Tolerance: payments to the cent ($0.005). Totals within $0.05, because Calculator.net adds up a rounded schedule.
import assert from 'node:assert/strict';
import { calculate } from '../engines/loan-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const calc = (o) => calculate({ amount: 100000, rate: 6, termYears: 10, termMonths: 0, loanType: 'amortized', frequency: 'monthly', compounding: 'monthly', currency: 'USD', ...o });
const amort = (name, o, pay, total, interest) => t(name, () => {
  const r = calc(o);
  near(r.headline.amount, pay, 0.005, 'payment');
  near(line(r, 'total'), total, 0.05, 'total of payments');
  near(line(r, 'interest'), interest, 0.05, 'total interest');
});

// [CN] default example https://www.calculator.net/loan-calculator.html : $100,000, 10 years, 6%, monthly/monthly
amort('CN default $100,000 10y 6% monthly', {}, 1110.21, 133224.60, 33224.60);
// [CN] ...?cloanamount=25000&cloanterm=5&cloantermmonth=0&cinterestrate=7.5&ccompound=monthly&cpayback=month
amort('CN $25,000 5y 7.5% monthly', { amount: 25000, rate: 7.5, termYears: 5 }, 500.95, 30056.92, 5056.92);
// [CN] ...?cloanamount=40000&cloanterm=6&cloantermmonth=0&cinterestrate=9&ccompound=monthly&cpayback=biweekly
amort('CN $40,000 6y 9% biweekly payments, monthly compounding', { amount: 40000, rate: 9, termYears: 6, frequency: 'biweekly' }, 332.11, 51809.12, 11809.12);
// [CN] ...?cloanamount=40000&cloanterm=6&cinterestrate=9&ccompound=monthly&cpayback=2weeks (unknown value -> page used yearly payments)
amort('CN $40,000 6y 9% yearly payments, monthly compounding', { amount: 40000, rate: 9, termYears: 6, frequency: 'annually' }, 9018.24, 54109.43, 14109.43);
// [CN] ...?cloanamount=40000&cloanterm=6&cinterestrate=9&ccompound=annually&cpayback=month
amort('CN $40,000 6y 9% monthly payments, annual compounding', { amount: 40000, rate: 9, termYears: 6, compounding: 'annually' }, 714.07, 51412.96, 11412.96);
// [CN] ...?cloanamount=250000&cloanterm=30&cinterestrate=6.5&ccompound=daily&cpayback=weekly
amort('CN $250,000 30y 6.5% weekly payments, daily compounding', { amount: 250000, rate: 6.5, termYears: 30, frequency: 'weekly', compounding: 'daily' }, 364.54, 568684.48, 318684.48);
// [CN] ...?cloanamount=250000&cloanterm=30&cinterestrate=6.5&ccompound=daily&cpayback=week (page used yearly payments)
amort('CN $250,000 30y 6.5% yearly payments, daily compounding', { amount: 250000, rate: 6.5, termYears: 30, frequency: 'annually', compounding: 'daily' }, 19573.50, 587204.93, 337204.93);
// [CN] ...?cloanamount=8000&cloanterm=2&cloantermmonth=6&cinterestrate=12&ccompound=continuously&cpayback=quarter
amort('CN $8,000 2y6m 12% quarterly payments, continuous compounding', { amount: 8000, rate: 12, termYears: 2, termMonths: 6, frequency: 'quarterly', compounding: 'continuously' }, 940.02, 9400.21, 1400.21);

// [CN] default deferred example: $100,000, 10 years, 6% compounded annually -> due $179,084.77, interest $79,084.77
t('CN deferred lump sum $100,000 10y 6% annual compounding', () => {
  const r = calc({ loanType: 'deferred', compounding: 'annually' });
  near(r.headline.amount, 179084.77, 0.005, 'due'); near(line(r, 'interest'), 79084.77, 0.005, 'interest');
  assert.equal(r.table.rows.length, 10);
});
// [CN] default bond example: $100,000 due in 10 years, 6% compounded annually -> received $55,839.48, interest $44,160.52
t('CN bond $100,000 due in 10y at 6% annual compounding', () => {
  const r = calc({ loanType: 'bond', compounding: 'annually' });
  near(r.headline.amount, 55839.48, 0.005, 'received'); near(line(r, 'interest'), 44160.52, 0.005, 'interest');
});
// [HAND] deferred $10,000, 3y 6m, 5% compounded monthly: 42 x ln(1.0041667) = 0.174636, e^0.174636 = 1.190813, x 10,000 = 11,908.13
t('HAND deferred $10,000 3y6m 5% monthly compounding', () => {
  const r = calc({ amount: 10000, rate: 5, termYears: 3, termMonths: 6, loanType: 'deferred', compounding: 'monthly' });
  near(r.headline.amount, 11908.13, 0.01, 'due'); assert.equal(r.table.rows.length, 4);
});
// [HAND] zero rate: $12,000 over 2 years monthly = $500 a month, no interest
t('HAND 0% loan $12,000 2y = $500/month', () => {
  const r = calc({ amount: 12000, rate: 0, termYears: 2 });
  near(r.headline.amount, 500, 1e-9, 'payment'); near(line(r, 'interest'), 0, 1e-9, 'interest');
});
// [CN] schedule check against the default example's own annual table: year 10 ends at $0, 10 rows
t('Schedule: 10 yearly rows, ends at zero, interest adds up', () => {
  const r = calc({});
  assert.equal(r.table.rows.length, 10);
  assert.equal(r.table.rows[9][4], '$0.00');
  const sum = r.table.rows.reduce((s, row) => s + Number(row[2].replace(/[$,]/g, '')), 0);
  near(sum, 33224.60, 0.06, 'sum of yearly interest');
});
t('Currency select changes the result currency', () => {
  const r = calc({ currency: 'GBP' }); assert.equal(r.currency, 'GBP'); assert.ok(r.summary.includes('£'));
});

console.log(`${pass} passed`);
