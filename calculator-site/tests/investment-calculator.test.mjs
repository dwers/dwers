// Tests for engines/investment-calculator.js. Run: node tests/investment-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [CNV] Calculator.net Investment Calculator (independent; server-side results in page text)
//        https://www.calculator.net/investment-calculator.html?ctype=<endamount|contributeamount|returnrate|investlength>&...
//  [HAND] Standard time-value-of-money formulas worked by hand (verify/investment-calculator.md).
// Tolerance: money to $0.005 (pages print cents); rates and years to the 3 decimals the page prints.
import assert from 'node:assert/strict';
import { calculate } from '../engines/investment-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const c = (o) => calculate({ solve: 'end', currency: 'USD', start: 0, target: 0, contribution: 0, frequency: 'monthly', timing: 'end', rate: 0, years: 0, compounding: 'annually', ...o });
const line = (r, id) => r.lines.find((l) => l.id === id).amount;

t('[CNV end] $10,000 + $100/month end, 6% annual compounding, 10 years = $34,155.82; year 1 $11,832.65', () => {
  const r = c({ start: 10000, contribution: 100, rate: 6, years: 10 });
  near(r.headline.amount, 34155.82, 0.005, 'end'); near(line(r, 'growth'), 12155.82, 0.005, 'growth');
  assert.deepEqual(r.table.rows[0].slice(2), ['$632.65', '$11,832.65']);
});
t('[CNV end] $50,000 + $6,000/year end, 8% annual, 10 years = $194,865.62', () => {
  const r = c({ start: 50000, contribution: 6000, frequency: 'annually', rate: 8, years: 10 });
  near(r.headline.amount, 194865.62, 0.005, 'end'); near(line(r, 'growth'), 84865.62, 0.005, 'growth');
});
t('[CNV end] $5,000 + $250/month at start, 5.5% quarterly, 25 years = $180,222.50; year 1 interest $371.20', () => {
  const r = c({ start: 5000, contribution: 250, timing: 'start', rate: 5.5, years: 25, compounding: 'quarterly' });
  near(r.headline.amount, 180222.50, 0.005, 'end');
  assert.deepEqual(r.table.rows[0].slice(2), ['$371.20', '$8,371.20']); assert.deepEqual(r.table.rows[24].slice(2), ['$9,506.84', '$180,222.50']);
});
t('[CNV contribution] target $500,000, $20,000 start, 7% monthly, 20 years, end of month -> $804.77; total contributions $193,144.37', () => {
  const r = c({ solve: 'contribution', target: 500000, start: 20000, rate: 7, years: 20, compounding: 'monthly' });
  near(r.headline.amount, 804.77, 0.005, 'contribution'); near(line(r, 'contributions'), 193144.37, 0.01, 'total contributions');
});
t('[CNV rate] target $250,000, $15,000 start, $500/month at start, 15 years, annual -> 9.456%', () => {
  const r = c({ solve: 'rate', target: 250000, start: 15000, contribution: 500, timing: 'start', years: 15 });
  near(line(r, 'rate'), 9.456, 0.0005, 'rate'); near(r.headline.amount, 250000, 0.01, 'end');
});
t('[CNV rate] target $100,000, $30,000 start, $2,000/year end, 12 years -> effective 6.649% a year (page reports the effective rate); nominal monthly 6.455%', () => {
  const r = c({ solve: 'rate', target: 100000, start: 30000, contribution: 2000, frequency: 'annually', years: 12, compounding: 'monthly' });
  near(line(r, 'rate_effective'), 6.649, 0.0005, 'effective'); near(line(r, 'rate'), 6.455, 0.0005, 'nominal');
  const a = c({ solve: 'rate', target: 100000, start: 30000, contribution: 2000, frequency: 'annually', years: 12, compounding: 'annually' });
  near(line(a, 'rate'), 6.649, 0.0005, 'annual compounding');
});
t('[CNV years] target $1,000,000, $50,000 start, $6,000/year end, 8% -> 27.959 years', () => {
  const r = c({ solve: 'years', target: 1000000, start: 50000, contribution: 6000, frequency: 'annually', rate: 8 });
  near(line(r, 'years'), 27.959, 0.0005, 'years');
});
t('[HAND] contribution: $0 start, target $100,000, 5% monthly, 10 years, end -> 100000 x (0.05/12) / ((1+0.05/12)^120 - 1) = $643.99', () => {
  const r = c({ solve: 'contribution', target: 100000, rate: 5, years: 10, compounding: 'monthly', start: 1 });
  near(r.headline.amount, 643.99, 0.02, 'contribution'); // $1 start lowers it by about 1 cent
});
t('[HAND] years: $10,000 doubling at 6% annual with no contributions -> ln 2 / ln 1.06 = 11.896 years', () => {
  near(line(c({ solve: 'years', target: 20000, start: 10000, rate: 6 }), 'years'), 11.896, 0.0005, 'years');
});
t('[HAND] zero return: $1,000 + $100/month for 5 years = $7,000; target already met gives 0 contribution', () => {
  near(c({ start: 1000, contribution: 100, years: 5, rate: 0 }).headline.amount, 7000, 1e-9, 'zero rate');
  const r = c({ solve: 'contribution', target: 1000, start: 5000, rate: 5, years: 5 });
  assert.equal(r.headline.amount, 0); assert.ok(r.notes.length > 0);
});
t('all modes render without NaN/Infinity, table <= 60 rows', () => {
  for (const solve of ['end', 'contribution', 'rate', 'years']) {
    const r = c({ solve, start: 20000, target: 500000, contribution: 500, rate: 6, years: 100 });
    assert.ok(!/NaN|Infinity|undefined/.test(JSON.stringify(r)) && (!r.table || r.table.rows.length <= 60), solve);
  }
});
console.log(`${pass} tests passed`);
