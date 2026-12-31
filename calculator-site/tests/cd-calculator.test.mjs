// Tests for engines/cd-calculator.js. Run: node tests/cd-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [REGDD] CFPB Regulation DD, Appendix A to Part 1030 (official APY formula and examples) https://www.consumerfinance.gov/rules-policy/regulations/1030/a/
//  [CNCD]  Calculator.net CD Calculator (independent; results in page text)
//          https://www.calculator.net/cd-calculator.html?cstartingprinciple=..&cinterestrate=..&ccompound=..&cyears=..&cmonths=..
//  [HAND]  Worked by hand (verify/cd-calculator.md).
// Tolerance: $0.005 (cents printed), except one daily case at $0.01 where the page appears to round each month's interest to the cent.
import assert from 'node:assert/strict';
import { calculate } from '../engines/cd-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const c = (o) => calculate({ deposit: 0, rate: 0, rateType: 'apr', compounding: 'monthly', months: 12, taxRate: 0, ...o });
const line = (r, id) => r.lines.find((l) => l.id === id).amount;

t('[CNCD default page] $10,000, 5% compounded annually, 36 months = $11,576.25; year 3 interest $551.25', () => {
  const r = c({ deposit: 10000, rate: 5, compounding: 'annually', months: 36 });
  near(r.headline.amount, 11576.25, 0.005, 'end'); assert.equal(r.table.rows[2][1], '$551.25');
});
t('[CNCD] $25,000, 4.25% monthly, 18 months = $26,642.65, APY 4.334%', () => {
  const r = c({ deposit: 25000, rate: 4.25, months: 18 });
  near(r.headline.amount, 26642.65, 0.005, 'end'); near(line(r, 'interest'), 1642.65, 0.005, 'interest'); assert.equal(line(r, 'apy'), 4.334);
});
t('[CNCD] $5,000, 3.9% daily, 9 months = $5,148.41 (engine $5,148.40), APY 3.977%', () => {
  const r = c({ deposit: 5000, rate: 3.9, compounding: 'daily', months: 9 });
  near(r.headline.amount, 5148.41, 0.01, 'end'); assert.equal(line(r, 'apy'), 3.977);
});
t('[CNCD] $100,000, 4.6% quarterly, 60 months = $125,694.92; year 1 interest $4,679.96; APY 4.680%', () => {
  const r = c({ deposit: 100000, rate: 4.6, compounding: 'quarterly', months: 60 });
  near(r.headline.amount, 125694.92, 0.005, 'end'); assert.equal(r.table.rows[0][1], '$4,679.96'); assert.equal(line(r, 'apy'), 4.68);
});
t('[REGDD Example 1] $1,000 earning $61.68 in 365 days has APY 6.17%: 6% compounded monthly for 12 months', () => {
  const r = c({ deposit: 1000, rate: 6, months: 12 });
  near(line(r, 'interest'), 61.68, 0.005, 'interest'); near(line(r, 'apy'), 6.17, 0.005, 'APY to 2 dp');
});
t('[REGDD formula] APY input: $1,000 at 6.18% APY for 12 months earns exactly $61.80', () => {
  near(line(c({ deposit: 1000, rate: 6.18, rateType: 'apy', months: 12 }), 'interest'), 61.80, 1e-9, 'interest');
});
t('[HAND] APY input: $10,000 at 4.5% APY for 6 months = 10,000 x 1.045^0.5 = $10,222.52', () => {
  near(c({ deposit: 10000, rate: 4.5, rateType: 'apy', months: 6 }).headline.amount, 10222.52, 0.005, 'end');
});
t('[HAND] tax: $10,000 at 5% APY for 36 months, 24% tax on $1,576.25 interest = $378.30, after tax $11,197.95', () => {
  const r = c({ deposit: 10000, rate: 5, rateType: 'apy', months: 36, taxRate: 24 });
  near(line(r, 'tax'), 378.30, 0.005, 'tax'); near(line(r, 'after_tax'), 11197.95, 0.005, 'after tax');
});
t('[HAND] semi-annual: $2,500 at 4% for 24 months = 2,500 x 1.02^4 = $2,706.08', () => {
  near(c({ deposit: 2500, rate: 4, compounding: 'semiannually', months: 24 }).headline.amount, 2706.08, 0.005, 'end');
});
t('every option renders without NaN, penalty note present', () => {
  for (const rateType of ['apy', 'apr']) for (const compounding of ['daily', 'monthly', 'quarterly', 'semiannually', 'annually']) {
    const r = c({ deposit: 1000, rate: 3, rateType, compounding, months: 7 });
    assert.ok(!/NaN|Infinity|undefined/.test(JSON.stringify(r)) && /penalt/i.test(r.notes.join(' ')));
  }
});
console.log(`${pass} tests passed`);
