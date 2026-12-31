// Tests for engines/retirement-calculator.js. Run: node tests/retirement-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [CNV]  Calculator.net Investment Calculator (independent): $50,000 start, $10,000 a year at year end, 6% annual, 32 years -> $1,231,567.11
//  [CNPV] Calculator.net Present Value Calculator default: PV of $100 a period, 10 periods, 6%, end of period = $736.01
//         (an annuity due, as used for start-of-year withdrawals, is that x 1.06 = $780.17).
//  [HAND] Closed-form formulas, worked independently of the engine's year-by-year loop (verify/retirement-calculator.md):
//         FV of growing contributions = C((1+r)^N - (1+g)^N)/(r - g); PV of inflation-linked withdrawals taken at the start of each year
//         = W(1 - q^M)/(1 - q) with q = (1+i)/(1+ra); extra saving = shortfall x r / ((1+r)^N - 1).
//  Calculator.net's own retirement calculator needs JavaScript, so its results could not be read.
// Tolerance: $0.01 on dollar amounts.
import assert from 'node:assert/strict';
import { calculate } from '../engines/retirement-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const D = { currency: 'USD', income: 60000, otherIncome: 20000, savings: 50000, contribution: 10000, currentAge: 35, retireAge: 67, lifeExpectancy: 90, returnBefore: 6, returnAfter: 4, inflation: 2.5, contributionGrowth: 2 };
const c = (o) => calculate({ ...D, ...o });
const line = (r, id) => (r.lines.find((l) => l.id === id) || {}).amount;

t('[HAND] default plan: savings at 67 = 50,000 x 1.06^32 + 10,000 x (1.06^32 - 1.02^32)/0.04 = $1,464,880.86', () => {
  near(c({}).headline.amount, 1464880.86, 0.01, 'projected');
});
t('[HAND] default plan: first withdrawal 40,000 x 1.025^32 = $88,150.28; needed W(1-q^23)/(1-q) = $1,736,049.30', () => {
  const r = c({}); near(line(r, 'first_withdrawal'), 88150.28, 0.01, 'w0'); near(line(r, 'required'), 1736049.30, 0.01, 'required');
});
t('[HAND] default plan: shortfall $271,168.44, extra saving 271,168.44 x 0.06 / (1.06^32 - 1) = $2,983.49 a year', () => {
  const r = c({}); near(line(r, 'shortfall'), 271168.44, 0.01, 'shortfall'); near(line(r, 'extra'), 2983.49, 0.01, 'extra');
});
t('[HAND] default plan: income the savings can support = S / factor / 1.025^32 + 20,000 = $53,752.06 a year in today\'s money', () => {
  near(line(c({}), 'sustainable'), 53752.06, 0.01, 'sustainable');
});
t('[CNV] no growth in saving, no inflation: savings at 67 = $1,231,567.11', () => {
  near(c({ contributionGrowth: 0, inflation: 0 }).headline.amount, 1231567.11, 0.01, 'projected');
});
t('[HAND] same plan: need 40,000 x annuity-due factor (23 years, 4%) = $618,044.61 -> surplus $613,522.50, lasts beyond 90', () => {
  const r = c({ contributionGrowth: 0, inflation: 0 });
  near(line(r, 'required'), 618044.61, 0.01, 'required'); near(line(r, 'surplus'), 613522.50, 0.01, 'surplus');
  assert.match(r.lines.find((l) => l.id === 'lasts').label, /beyond age 90/); assert.equal(line(r, 'extra'), 0);
});
t('[CNPV] annuity due: $100 a year for 10 years at 6%, taken at the start of each year, needs $736.01 x 1.06 = $780.17', () => {
  const r = c({ income: 100, otherIncome: 0, savings: 1, contribution: 0, currentAge: 65, retireAge: 65, lifeExpectancy: 75, returnAfter: 6, inflation: 0 });
  near(line(r, 'required'), 780.17, 0.005, 'required');
});
t('[HAND] run-out age: $1,000,000 at 65, $60,000 a year at start of year, 4%, no inflation -> 26 full withdrawals (1.04^-n >= 0.358974, n <= 26.1) -> runs out at 91', () => {
  const r = c({ income: 60000, otherIncome: 0, savings: 1000000, contribution: 0, currentAge: 65, retireAge: 65, lifeExpectancy: 95, returnAfter: 4, inflation: 0 });
  assert.equal(line(r, 'lasts'), 91); assert.ok(r.notes.some((n) => /91/.test(n)));
});
t('[HAND] zero returns and inflation: $100,000 + $10,000 x 10 years = $200,000; $20,000 a year for 12 years needs $240,000 -> extra $4,000 a year; runs out at 65', () => {
  const r = c({ income: 20000, otherIncome: 0, savings: 100000, contribution: 10000, currentAge: 45, retireAge: 55, lifeExpectancy: 67, returnBefore: 0, returnAfter: 0, inflation: 0, contributionGrowth: 0 });
  near(r.headline.amount, 200000, 1e-6, 'S'); near(line(r, 'required'), 240000, 1e-6, 'req'); near(line(r, 'extra'), 4000, 1e-6, 'extra'); assert.equal(line(r, 'lasts'), 65);
});
t('other income covers the target: nothing needed, notes explain, table <= 60 rows, no NaN', () => {
  const r = c({ income: 20000, otherIncome: 30000, currentAge: 20, lifeExpectancy: 110 });
  assert.equal(line(r, 'required'), 0); assert.ok(r.notes.length && r.table.rows.length <= 60 && !/NaN|Infinity|undefined/.test(JSON.stringify(r)));
});
console.log(`${pass} tests passed`);
