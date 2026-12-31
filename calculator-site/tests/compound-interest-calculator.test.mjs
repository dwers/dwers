// Tests for engines/compound-interest-calculator.js. Run: node tests/compound-interest-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [CNI] Calculator.net Interest Calculator (independent; server-side results in page text) https://www.calculator.net/interest-calculator.html
//        queried as ?cstartingprinciple=..&cannualaddition=..&cmonthlyaddition=..&cadditionat1=..&cinterestrate=..&ccompound=..&cyears=..
//  [CNV] Calculator.net Investment Calculator (independent) https://www.calculator.net/investment-calculator.html
//  [HAND] Standard formula P(1+r/m)^(mt), worked by hand (see verify/compound-interest-calculator.md).
// Tolerance: the independent pages print cents, so final balances are compared within $0.005 and table cells as exact strings.
import assert from 'node:assert/strict';
import { calculate } from '../engines/compound-interest-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const c = (o) => calculate({ currency: 'USD', principal: 0, rate: 0, years: 0, months: 0, compounding: 'annually', contribution: 0, frequency: 'monthly', timing: 'end', inflation: 0, ...o });
const line = (r, id) => r.lines.find((l) => l.id === id).amount;

t('[CNI default page] $20,000 + $5,000 a year at start, 5% annual, 5 years = $54,535.20, full yearly schedule', () => {
  const r = c({ principal: 20000, rate: 5, years: 5, compounding: 'annually', contribution: 5000, frequency: 'annually', timing: 'start' });
  near(r.headline.amount, 54535.20, 0.005, 'balance'); near(line(r, 'interest'), 9535.20, 0.005, 'interest');
  assert.deepEqual(r.table.rows.map((x) => x[2]), ['$1,250.00', '$1,562.50', '$1,890.63', '$2,235.16', '$2,596.91']);
});
t('[CNI] $10,000 + $200/month at end, 6% monthly, 10 years = $50,969.84 (years 1, 2, 10 rows)', () => {
  const r = c({ principal: 10000, rate: 6, years: 10, compounding: 'monthly', contribution: 200, frequency: 'monthly' });
  near(r.headline.amount, 50969.84, 0.005, 'balance'); near(line(r, 'interest'), 16969.84, 0.005, 'interest');
  assert.deepEqual(r.table.rows[0].slice(2), ['$683.89', '$13,083.89']); assert.deepEqual(r.table.rows[1].slice(2), ['$874.10', '$16,357.99']);
  assert.deepEqual(r.table.rows[9].slice(2), ['$2,884.86', '$50,969.84']);
});
t('[CNI] $5,000 + $150/month at start, 7% quarterly, 8 years = $28,018.79', () => {
  const r = c({ principal: 5000, rate: 7, years: 8, compounding: 'quarterly', contribution: 150, timing: 'start' });
  near(r.headline.amount, 28018.79, 0.005, 'balance');
  assert.deepEqual(r.table.rows[0].slice(2), ['$428.61', '$7,228.61']); assert.deepEqual(r.table.rows[7].slice(2), ['$1,822.42', '$28,018.79']);
});
t('[CNI] $25,000, 4.5% daily, 15 years = $49,098.78', () => {
  const r = c({ principal: 25000, rate: 4.5, years: 15, compounding: 'daily' });
  near(r.headline.amount, 49098.78, 0.005, 'balance'); assert.deepEqual(r.table.rows[0].slice(2), ['$1,150.62', '$26,150.62']);
});
t('[CNI] $1,000 + $50/month at end, 8% continuous, 20 years = $34,502.06', () => {
  const r = c({ principal: 1000, rate: 8, years: 20, compounding: 'continuously', contribution: 50 });
  near(r.headline.amount, 34502.06, 0.005, 'balance'); near(line(r, 'interest'), 21502.06, 0.005, 'interest');
  assert.deepEqual(r.table.rows[19].slice(2), ['$2,627.35', '$34,502.06']);
});
t('[CNI] $100 + $2,000 a year at end, 3% semi-annual, 30 years = $95,742.74', () => {
  const r = c({ principal: 100, rate: 3, years: 30, compounding: 'semiannually', contribution: 2000, frequency: 'annually' });
  near(r.headline.amount, 95742.74, 0.005, 'balance'); assert.deepEqual(r.table.rows[0].slice(2), ['$3.02', '$2,103.02']);
});
t('[CNV] $10,000 + $100/month at end, 6% compounded annually, 10 years = $34,155.82 (year 1 $11,832.65)', () => {
  const r = c({ principal: 10000, rate: 6, years: 10, compounding: 'annually', contribution: 100, frequency: 'monthly' });
  near(r.headline.amount, 34155.82, 0.005, 'balance'); assert.deepEqual(r.table.rows[0].slice(2), ['$632.65', '$11,832.65']);
});
t('[HAND] $10,000 at 5% monthly for 10 years = 10,000 x (1+0.05/12)^120 = $16,470.09; 2% inflation gives $13,511.21; APY 5.1162%', () => {
  const r = c({ principal: 10000, rate: 5, years: 10, compounding: 'monthly', inflation: 2 });
  near(r.headline.amount, 16470.09, 0.005, 'balance'); near(line(r, 'real'), 13511.21, 0.005, 'real'); near(line(r, 'apy'), 5.1162, 0.00005, 'apy');
});
t('[HAND] APY for 5%: annual 5%, monthly 5.1162%, daily 5.1267%, continuous 5.1271% (e^0.05 - 1)', () => {
  near(line(c({ principal: 1, rate: 5, years: 1, compounding: 'annually' }), 'apy'), 5, 1e-9, 'annual');
  near(line(c({ principal: 1, rate: 5, years: 1, compounding: 'daily' }), 'apy'), 5.1267, 0.00005, 'daily');
  near(line(c({ principal: 1, rate: 5, years: 1, compounding: 'continuously' }), 'apy'), 5.1271, 0.00005, 'continuous');
});
t('[HAND] 11 months, $1,000 at 5% monthly + $100 at end of each quarter: 1000x1.0041667^11 + 100x(1.0041667^8 + 1.0041667^5 + 1.0041667^2) = $1,353.12', () => {
  const r = c({ principal: 1000, rate: 5, years: 0, months: 11, compounding: 'monthly', contribution: 100, frequency: 'quarterly' });
  near(r.headline.amount, 1353.12, 0.005, 'balance'); near(line(r, 'contributions'), 300, 1e-9, 'deposits');
});
t('long horizon: 100 years gives <= 60 table rows, no NaN', () => {
  const r = c({ principal: 1000, rate: 4, years: 100, contribution: 10 });
  assert.ok(r.table.rows.length <= 60 && !/NaN|Infinity/.test(JSON.stringify(r)));
});
console.log(`${pass} tests passed`);
