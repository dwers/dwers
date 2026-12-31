// Tests for engines/present-value-future-value-calculator.js. Run: node tests/present-value-future-value-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [CNFV] Calculator.net Future Value Calculator (independent; results in page text) https://www.calculator.net/future-value-calculator.html
//         default page, and ?cyearsv=20&cstartingprinciplev=5000&cinterestratev=4&ccontributeamountv=200 (payments at end)
//  [CNPV] Calculator.net Present Value Calculator default page (lump sum and periodic deposit sections) https://www.calculator.net/present-value-calculator.html
//  [HAND] Standard TVM formulas worked by hand (verify/present-value-future-value-calculator.md); annuity-due factors checked as
//         ordinary-annuity factor x (1 + r).
// Tolerance: $0.005 (cents printed).
import assert from 'node:assert/strict';
import { calculate } from '../engines/present-value-future-value-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const c = (o) => calculate({ solve: 'fv', currency: 'USD', amount: 0, payment: 0, rate: 0, periods: 0, timing: 'end', ...o });
const line = (r, id) => r.lines.find((l) => l.id === id).amount;

t('[CNFV default] $1,000 + $100/period at end, 6%, 10 periods: FV $3,108.93, PV $1,736.01, interest $1,108.93', () => {
  const r = c({ amount: 1000, payment: 100, rate: 6, periods: 10 });
  near(r.headline.amount, 3108.93, 0.005, 'FV'); near(line(r, 'pv_equiv'), 1736.01, 0.005, 'PV'); near(line(r, 'interest'), 1108.93, 0.005, 'interest');
  assert.deepEqual(r.table.rows[0].slice(2), ['$60.00', '$1,160.00']); assert.deepEqual(r.table.rows[9].slice(2), ['$170.32', '$3,108.93']);
});
t('[CNFV] $5,000 + $200/period at end, 4%, 20 periods: FV $16,911.23, PV $7,718.07', () => {
  const r = c({ amount: 5000, payment: 200, rate: 4, periods: 20 });
  near(r.headline.amount, 16911.23, 0.005, 'FV'); near(line(r, 'pv_equiv'), 7718.07, 0.005, 'PV');
  assert.deepEqual(r.table.rows[19].slice(2), ['$642.74', '$16,911.23']);
});
t('[CNPV default] PV of $1,000 in 10 periods at 6% = $558.39', () => {
  near(c({ solve: 'pv', amount: 1000, rate: 6, periods: 10 }).headline.amount, 558.39, 0.005, 'PV');
});
t('[CNPV default] PV of $100 a period for 10 periods at 6%, end = $736.01; schedule runs down to $0', () => {
  const r = c({ solve: 'pv', payment: 100, rate: 6, periods: 10, amount: 0 });
  near(r.headline.amount, 736.01, 0.005, 'PV'); assert.equal(r.table.rows[9][3], '$0.00');
});
t('[HAND] FV annuity due: $1,000 a year, 5%, 10 years = 1,000 x 12.577893 x 1.05 = $13,206.79', () => {
  near(c({ payment: 1000, rate: 5, periods: 10, timing: 'start', amount: 0 }).headline.amount, 13206.79, 0.005, 'FV due');
});
t('[HAND] PV annuity due: $1,000 a year, 5%, 10 years = 1,000 x 7.721735 x 1.05 = $8,107.82', () => {
  near(c({ solve: 'pv', payment: 1000, rate: 5, periods: 10, timing: 'start', amount: 0 }).headline.amount, 8107.82, 0.005, 'PV due');
});
t('[HAND] ordinary annuity FV: $1,000 a year, 5%, 10 years = $12,577.89', () => {
  near(c({ payment: 1000, rate: 5, periods: 10, amount: 0 }).headline.amount, 12577.89, 0.005, 'FV');
});
t('[HAND] combined PV: $10,000 in 5 periods plus $500 a period at 3% = 8,626.09 + 2,289.85 = $10,915.94', () => {
  const r = c({ solve: 'pv', amount: 10000, payment: 500, rate: 3, periods: 5 });
  near(line(r, 'pv_lump'), 8626.09, 0.005, 'lump'); near(line(r, 'pv_payments'), 2289.85, 0.005, 'ann'); near(r.headline.amount, 10915.94, 0.005, 'total');
  assert.equal(r.table.rows[4][3], '$10,000.00'); // investing the PV and taking the payments leaves the lump sum
});
t('[HAND] zero rate: FV of $100 + $10 x 12 = $220; PV of $220 at 0% = $220', () => {
  near(c({ amount: 100, payment: 10, periods: 12 }).headline.amount, 220, 1e-9, 'fv0');
  near(c({ solve: 'pv', amount: 220, periods: 12 }).headline.amount, 220, 1e-9, 'pv0');
});
t('long schedules are cut to <= 60 rows, no NaN', () => {
  const r = c({ amount: 100, payment: 10, rate: 0.5, periods: 360 });
  assert.ok(r.table.rows.length <= 60 && !/NaN|Infinity|undefined/.test(JSON.stringify(r)));
});
console.log(`${pass} tests passed`);
