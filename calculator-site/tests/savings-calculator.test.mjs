// Tests for engines/savings-calculator.js. Run: node tests/savings-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [CNV] Calculator.net Investment Calculator (independent; results in page text), "Contribute Amount" and "Invest Length" tabs:
//        https://www.calculator.net/investment-calculator.html?ctype=contributeamount|investlength&ctargetamountv=..&cstartingprinciplev=..
//        The page gives the time as decimal years; this engine rounds up to whole months, so expected months = ceil(years x 12).
//  [HAND] Worked by hand (verify/savings-calculator.md).
// Tolerance: $0.005 (pages print cents).
import assert from 'node:assert/strict';
import { calculate } from '../engines/savings-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const c = (o) => calculate({ mode: 'monthly', currency: 'USD', goal: 0, current: 0, rate: 0, years: 0, deposit: 0, compounding: 'monthly', timing: 'end', ...o });
const line = (r, id) => r.lines.find((l) => l.id === id).amount;

t('[CNV] goal $10,000, nothing saved, 4% monthly, 2 years -> $400.92 a month; interest $378.02', () => {
  const r = c({ goal: 10000, rate: 4, years: 2 });
  near(r.headline.amount, 400.92, 0.005, 'monthly'); near(line(r, 'interest'), 378.02, 0.01, 'interest');
});
t('[CNV] goal $50,000, $5,000 saved, 3.5% monthly, 5 years -> $672.80 a month', () => {
  near(c({ goal: 50000, current: 5000, rate: 3.5, years: 5 }).headline.amount, 672.80, 0.005, 'monthly');
});
t('[CNV] goal $20,000, $1,000 saved, 5% compounded yearly, 3 years, start of month -> $485.04', () => {
  near(c({ goal: 20000, current: 1000, rate: 5, years: 3, compounding: 'annually', timing: 'start' }).headline.amount, 485.04, 0.005, 'monthly');
});
t('[CNV] $400/month, $2,000 saved, 4.5% monthly, goal $25,000 -> 4.274 years = 51.3 months -> 52 months', () => {
  const r = c({ mode: 'time', goal: 25000, current: 2000, rate: 4.5, deposit: 400 });
  assert.equal(line(r, 'months'), 52); assert.ok(r.headline.amount >= 25000);
});
t('[CNV] $750/month at start, $10,000 saved, 5% daily, goal $100,000 -> 7.743 years = 92.9 months -> 93 months', () => {
  assert.equal(line(c({ mode: 'time', goal: 100000, current: 10000, rate: 5, deposit: 750, compounding: 'daily', timing: 'start' }), 'months'), 93);
});
t('[HAND] no interest: $12,000 in 1 year = $1,000 a month', () => {
  near(c({ goal: 12000, years: 1 }).headline.amount, 1000, 1e-9, 'monthly');
});
t('[HAND] no interest: $10,000 at $300 a month = 33.3 months -> 34 months (2 years and 10 months)', () => {
  const r = c({ mode: 'time', goal: 10000, deposit: 300 });
  assert.equal(line(r, 'months'), 34); assert.match(r.summary, /2 years and 10 months/);
});
t('[HAND] goal reached by interest alone: $9,000 saved at 5% for 3 years passes $10,000 -> $0 a month', () => {
  // 9000 x (1+0.05/12)^36 = 10,453.25
  const r = c({ goal: 10000, current: 9000, rate: 5, years: 3 });
  assert.equal(r.headline.amount, 0); near(line(r, 'end'), 10453.25, 0.005, 'balance');
});
t('[HAND] already saved more than goal: time = 0 months', () => {
  assert.equal(line(c({ mode: 'time', goal: 1000, current: 2000, deposit: 100 }), 'months'), 0);
});
t('unreachable goal (no deposit, no interest) renders cleanly with a note', () => {
  const r = c({ mode: 'time', goal: 25000 });
  assert.ok(r.notes.length && !/NaN|Infinity|undefined/.test(JSON.stringify(r)) && r.table.rows.length <= 60);
});
console.log(`${pass} tests passed`);
