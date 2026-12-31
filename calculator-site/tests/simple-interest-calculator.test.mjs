// Tests for engines/simple-interest-calculator.js. Run: node tests/simple-interest-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [CN]   Calculator.net Simple Interest Calculator default example https://www.calculator.net/simple-interest-calculator.html :
//         $20,000 x 3% x 10 years = $6,000 interest, end balance $26,000 (worked steps shown in page text).
//  [HAND] interest = principal x rate x time (time = years, months/12, days/365 or days/360), worked in Python; values in comments.
// Tolerance: $0.005 (exact formula, no rounding steps).
import assert from 'node:assert/strict';
import { calculate } from '../engines/simple-interest-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const calc = (o) => calculate({ principal: 20000, rate: 3, rateUnit: 'year', time: 10, timeUnit: 'years', basis: '365', currency: 'USD', ...o });
const c = (name, o, interest, total) => t(name, () => { const r = calc(o); near(r.headline.amount, interest, 0.005, 'interest'); near(line(r, 'total'), total, 0.005, 'total'); });

c('CN default $20,000 3% 10 years -> $6,000, total $26,000', {}, 6000, 26000);
c('HAND $10,000 5% 90 days actual/365 -> $123.29', { principal: 10000, rate: 5, time: 90, timeUnit: 'days' }, 123.2877, 10123.2877);
c('HAND $10,000 5% 90 days actual/360 -> $125.00', { principal: 10000, rate: 5, time: 90, timeUnit: 'days', basis: '360' }, 125, 10125);
c('HAND $5,000 6% 18 months -> $450', { principal: 5000, rate: 6, time: 18, timeUnit: 'months' }, 450, 5450);
c('HAND $250,000 5.25% 45 days actual/360 -> $1,640.63', { principal: 250000, rate: 5.25, time: 45, timeUnit: 'days', basis: '360' }, 1640.625, 251640.625);
c('HAND $1,000 at 1.5% a month for 7 months -> $105', { principal: 1000, rate: 1.5, rateUnit: 'month', time: 7, timeUnit: 'months' }, 105, 1105);
c('HAND very high $750,000 4% 30 years -> $900,000', { principal: 750000, rate: 4, time: 30 }, 900000, 1650000);
c('HAND $1,500 8.99% 730 days actual/365 -> $269.70', { principal: 1500, rate: 8.99, time: 730, timeUnit: 'days' }, 269.7, 1769.7);
t('HAND daily interest $20,000 3% / 365 = $1.6438', () => near(line(calc({}), 'daily'), 1.6438, 0.0001, 'daily'));
t('Yearly table: 10 rows, last balance $26,000.00; fractional final year', () => {
  const r = calc({}); assert.equal(r.table.rows.length, 10); assert.equal(r.table.rows[9][3], '$26,000.00');
  const r2 = calc({ time: 30, timeUnit: 'months' }); assert.equal(r2.table.rows.length, 3); assert.equal(r2.table.rows[2][1], '$300.00'); // half of 600
});

console.log(`${pass} passed`);
