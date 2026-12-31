// Tests for engines/house-affordability-calculator.js. Run: node tests/house-affordability-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [CHASE] Chase, What is the 28/36 rule?: $6,000 gross monthly income -> about $1,680 housing (28%) and $2,160 all debts (36%);
//          with $480 of debts the 36% ceiling leaves $1,680: https://chase.com/personal/mortgage/education/buying-a-home/28-36-rule
//  [CN]    Calculator.net Mortgage Calculator (independent) monthly P&I used to build cases with a known answer, e.g.
//          400k, 20% down, 30y, 6.5% -> $2,022.62; 750k, $150k down, 15y, 5.875% -> $5,022.71; 350k, 10% down, 30y, 7% -> $2,095.70
//          https://www.calculator.net/mortgage-calculator.html?chouseprice=400000&cdownpayment=20&cdownpaymentunit=p&cloanterm=30&cinterestrate=6.5&x=Calculate
//  [CNA]   Calculator.net House Affordability page (rules: conventional 28/36, FHA 31/43): https://www.calculator.net/house-affordability-calculator.html
//  [FNMA]  Fannie Mae Selling Guide B3-6-02 (36% maximum total DTI, manual underwriting): https://selling-guide.fanniemae.com/sel/b3-6-02/debt-income-ratios
// Method of the [CN]-based cases: pick a home whose full monthly cost is known from [CN] (+ tax and insurance by hand), set income so the
// rule's limit equals that cost, and expect that exact price back. Tolerance $1 (P&I from [CN] is rounded to cents; $0.005 / payment factor).
import assert from 'node:assert/strict';
import { calculate } from '../engines/house-affordability-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: 0 }).amount;
const run = (o) => calculate({ debts: 0, down: 0, rate: 6.5, term: '30', rule: '28/36', taxPct: 0, insurance: 0, hoa: 0, pmiRate: 0.5, ...o });

t('Chase 28/36 example: $72,000 a year -> $1,680 housing budget; with $480 debts still $1,680 [CHASE]', () => {
  const r2 = run({ income: 72000, debts: 480, down: 80000, taxPct: 1.2, insurance: 1500 });
  near(line(r2, 'monthly_housing'), 1680, 1e-6, 'housing = 28% of $6,000 (36% x 6,000 - 480 = 1,680 too)');
  near(line(r2, 'back_ratio'), 36, 1e-9, 'back-end 36%');
});

t('28/36, front-end binds: $400,000 home, $80,000 down, 6.5% 30y, 1.2% tax, $1,500 insurance [CN]', () => {
  // cost = 2,022.62 [CN] + 400 + 125 = 2,547.62 -> income = 2,547.62 x 12 / 0.28 = 109,183.71
  const income = (2022.62 + 400 + 125) * 12 / 0.28;
  const r = run({ income, down: 80000, taxPct: 1.2, insurance: 1500 });
  near(r.headline.amount, 400000, 1, 'price'); near(line(r, 'principal_interest'), 2022.62, 0.006, 'P&I');
});

t('28/36, back-end binds: $750,000 home, $150,000 down, 15y 5.875%, 1% tax, $2,400 insurance, $100 HOA [CN]', () => {
  // cost = 5,022.71 [CN] + 625 + 200 + 100 = 5,947.71. Income 300,000: front limit 7,000 (not binding); back 9,000 - debts = 5,947.71
  const r = run({ income: 300000, debts: 9000 - 5947.71, down: 150000, rate: 5.875, term: '15', taxPct: 1, insurance: 2400, hoa: 100 });
  near(r.headline.amount, 750000, 1, 'price'); assert.match(r.notes[0], /debts set the limit/);
});

t('PMI included under 20% down: $350,000 home, $35,000 down, 7%, 0.5% PMI, 1.2% tax [CN][HAND]', () => {
  // cost = 2,095.70 [CN] + PMI 0.5% x 315,000 / 12 = 131.25 + tax 350 = 2,576.95 -> income = 2,576.95 x 12 / 0.28
  const r = run({ income: 2576.95 * 12 / 0.28, down: 35000, rate: 7, taxPct: 1.2, pmiRate: 0.5 });
  near(r.headline.amount, 350000, 1, 'price'); near(line(r, 'pmi'), 131.25, 0.01, 'PMI');
});

t('FHA 31/43 gives a higher price for the same buyer [CNA]: front-end 31% of income', () => {
  const income = (2022.62 + 400 + 125) * 12 / 0.31; // 31% front-end now equals the $400,000 home's cost
  const r = run({ income, down: 80000, taxPct: 1.2, insurance: 1500, rule: '31/43' });
  near(r.headline.amount, 400000, 1, 'price');
});

t('Cautious 25/33 rule: same $400,000 home needs income cost x 12 / 0.25', () => {
  const income = (2022.62 + 400 + 125) * 12 / 0.25;
  near(run({ income, down: 80000, taxPct: 1.2, insurance: 1500, rule: '25/33' }).headline.amount, 400000, 1, 'price');
});

t('Fannie Mae 36% total cap respected: debts can make the back-end limit bind [FNMA]', () => {
  const r = run({ income: 120000, debts: 1500, down: 50000, taxPct: 1.1, insurance: 1500 });
  near(line(r, 'back_ratio'), 36, 0.05, 'back-end ratio 36%'); assert.ok(line(r, 'front_ratio') < 28, 'front-end below 28%');
});

t('Debts use up the whole allowance: no mortgage, price = down payment', () => {
  const r = run({ income: 50000, debts: 2000, down: 20000 });
  near(r.headline.amount, 20000, 1e-9, 'price'); assert.ok(r.notes.some((n) => /no room/.test(n)));
});

t('Between the PMI and no-PMI answers the price is exactly 5 x the down payment [HAND]', () => {
  // With a budget just above the no-PMI cost of a 5 x down home, the no-PMI solution needs <20% down and the PMI solution >20%; price = down / 0.2.
  const f = (0.065 / 12) / (1 - Math.pow(1 + 0.065 / 12, -360));
  const down = 60000, P = 300000; const costNoPmi = f * (P - down); const costPmi = costNoPmi + 0.02 / 12 * (P - down);
  const M = (costNoPmi + costPmi) / 2; // halfway: no-PMI answer > 300k (<20% down), PMI answer < 300k (>20% down)
  const r = run({ income: M * 12 / 0.28, down, pmiRate: 2 });
  near(r.headline.amount, 300000, 1e-6, 'price');
});

console.log(`\n${pass} cases passed`);
