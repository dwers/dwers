// Tests for engines/amortization-calculator.js. Run: node tests/amortization-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [CN] Calculator.net Amortization Calculator, results read from page text:
//       https://www.calculator.net/amortization-calculator.html?cloanamount=200000&cloanterm=15&cloantermmonth=0&cinterestrate=5.5&printit=0&x=Calculate
//       and the page default https://www.calculator.net/amortization-calculator.html (same calculator, payment formula).
//  [PY] Extra-payment cases: Calculator.net did not take extra-payment values from the URL and its results need the form (JavaScript),
//       so expected values come from a separate month-by-month Python calculation (/tmp/amort.py, described in verify note),
//       written independently of the JS engine, which reproduces the [CN] schedule above to the cent.
// Tolerance: payment to $0.005, yearly rows and totals to $0.02 (Calculator.net rounds each row).
import assert from 'node:assert/strict';
import { calculate } from '../engines/amortization-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const money = (s) => Number(String(s).replace(/[^0-9.-]/g, ''));
const calc = (o) => calculate({ amount: 200000, rate: 6, termYears: 30, termMonths: 0, extraMonthly: 0, extraYearly: 0, startMonth: '0', startYear: 2027, currency: 'USD', ...o });

t('CN $200,000 15y 5.5%: payment, total interest, yearly rows 1, 2, 5, 10, 15', () => {
  const r = calc({ amount: 200000, rate: 5.5, termYears: 15 });
  near(r.headline.amount, 1634.17, 0.005, 'payment');
  near(line(r, 'interest'), 94150.04, 0.02, 'interest');
  near(line(r, 'total'), 294150.04, 0.02, 'total');
  const want = { 1: [10779.61, 8830.40, 191169.60], 2: [10281.50, 9328.50, 181841.10], 5: [8612.18, 10997.82, 150577.99], 10: [5140.13, 14469.88, 85553.27], 15: [571.93, 19038.07, 0] };
  for (const [y, [i, p, b]] of Object.entries(want)) {
    const row = r.table.rows[y - 1];
    near(money(row[1]), i, 0.02, `y${y} interest`); near(money(row[2]), p, 0.02, `y${y} principal`); near(money(row[3]), b, 0.02, `y${y} balance`);
  }
  assert.equal(line(r, 'months'), 180);
});
// [CN] Calculator.net loan/amortization formula: $100,000, 10y, 6% -> $1,110.21, interest $33,224.60 (https://www.calculator.net/loan-calculator.html default)
t('CN $100,000 10y 6% -> $1,110.21', () => { const r = calc({ amount: 100000, termYears: 10 }); near(r.headline.amount, 1110.21, 0.005, 'pay'); near(line(r, 'interest'), 33224.60, 0.02, 'int'); });

const extra = (name, o, payExp, baseInt, months, int, saved, monthsSaved) => t(name, () => {
  const r = calc(o);
  near(r.headline.amount, payExp, 0.005, 'payment');
  near(line(r, 'interest_without'), baseInt, 0.02, 'interest without extra');
  assert.equal(line(r, 'months'), months, 'months with extra');
  near(line(r, 'interest'), int, 0.02, 'interest with extra');
  near(line(r, 'interest_saved'), saved, 0.02, 'interest saved');
  assert.equal(line(r, 'months_saved'), monthsSaved, 'months saved');
});
// [PY] $200,000 30y 6%: payment 1,199.1011; base interest 231,676.38 over 360
extra('PY $200,000 30y 6% + $100/month', { extraMonthly: 100 }, 1199.10, 231676.38, 295, 182537.97, 49138.41, 65);
extra('PY $200,000 30y 6% + $1,200/year (every 12th payment)', { extraYearly: 1200 }, 1199.10, 231676.38, 297, 184366.79, 47309.59, 63);
extra('PY $200,000 30y 6% + $100/month + $1,200/year', { extraMonthly: 100, extraYearly: 1200 }, 1199.10, 231676.38, 253, 153247.18, 78429.19, 107);
extra('PY $350,000 30y 7% + $250/month', { amount: 350000, rate: 7, extraMonthly: 250 }, 2328.56, 488281.14, 270, 345664.50, 142616.64, 90);
extra('PY $25,000 10y 4.5% + $50/month + $500/year', { amount: 25000, rate: 4.5, termYears: 10, extraMonthly: 50, extraYearly: 500 }, 259.10, 6091.52, 84, 4227.00, 1864.52, 36);
extra('PY $1,000,000 30y 6.5% + $1,000/month + $10,000/year', { amount: 1000000, rate: 6.5, extraMonthly: 1000, extraYearly: 10000 }, 6320.68, 1275444.88, 204, 656639.63, 618805.25, 156);

t('Start date: calendar-year rows and payoff month (Jan 2027 start, 15 years -> last payment December 2041)', () => {
  const r = calc({ amount: 200000, rate: 5.5, termYears: 15, startMonth: '1', startYear: 2027 });
  assert.equal(r.table.rows[0][0], '2027'); assert.equal(r.table.rows.length, 15); assert.ok(r.summary.includes('December 2041'));
  const r2 = calc({ amount: 200000, rate: 5.5, termYears: 15, startMonth: '7', startYear: 2027 }); // July 2027 .. June 2042 -> 16 calendar years
  assert.equal(r2.table.rows.length, 16); assert.ok(r2.summary.includes('June 2042'));
  near(r2.table.rows.reduce((s, x) => s + money(x[1]), 0), 94150.04, 0.1, 'interest adds up across calendar rows');
});
t('Zero rate and zero term do not break', () => {
  near(calc({ amount: 12000, rate: 0, termYears: 1 }).headline.amount, 1000, 1e-9, '0% pay');
  assert.ok(!/NaN/.test(JSON.stringify(calc({ termYears: 0 }))));
});

console.log(`${pass} passed`);
