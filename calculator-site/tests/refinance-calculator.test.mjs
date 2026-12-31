// Tests for engines/refinance-calculator.js. Run: node tests/refinance-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [CN]  Calculator.net Mortgage Calculator (independent) for each loan's payment and total interest, e.g.
//        https://www.calculator.net/mortgage-calculator.html?chouseprice=300000&cdownpayment=0&cdownpaymentunit=p&cloanterm=27&cinterestrate=7.25&x=Calculate
//        (27y 7.25% $300,000: $2,112.58, interest $384,476.57; 30y 6.25% $300,000: $1,847.15, $364,974.58;
//         22y 6.875% $250,000: $1,839.36, $235,592.16; 15y 5.75% $250,000: $2,076.03, $123,684.54)
//  [CHASE] break-even = total closing costs / monthly savings ($5,000 / $200 = 25 months):
//        https://www.chase.com/personal/mortgage/education/financing-a-home/break-even-point-refinance
//  [NW]  NerdWallet: $2,300 old - $2,100 new = $200 savings; $5,000 / $200 = 25 months:
//        https://www.nerdwallet.com/mortgages/learn/if-you-refinance-a-mortgage-when-will-you-break-even
// Tolerance: Calculator.net cents (within $0.005; differences of two such figures within $0.01).
import assert from 'node:assert/strict';
import { calculate } from '../engines/refinance-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: 0 }).amount;
const run = (o) => calculate({ balance: 300000, currentRate: 7.25, remainingYears: 27, newRate: 6.25, newTerm: '30', costs: 5000, points: 0, cashOut: 0, rollCosts: false, ...o });

t('Payments: $300,000, 7.25% with 27 years left -> 6.25% 30 years [CN]', () => {
  const r = run({});
  near(line(r, 'current_payment'), 2112.58, 0.005, 'current'); near(line(r, 'new_payment'), 1847.15, 0.005, 'new');
  near(line(r, 'monthly_savings'), 2112.58 - 1847.15, 0.01, 'savings 265.43');
});
t('Break-even: $5,000 / $265.43 = 18.8 -> 19 months [CHASE][CN]', () => assert.equal(line(run({}), 'break_even'), Math.ceil(5000 / (2112.58 - 1847.15))));
t('Lifetime interest: $384,476.57 left vs $364,974.58 new -> $19,501.99 saved [CN]', () => {
  const r = run({});
  near(line(r, 'interest_current'), 384476.57, 0.005, 'current'); near(line(r, 'interest_new'), 364974.58, 0.005, 'new');
  near(line(r, 'interest_difference'), 384476.57 - 364974.58, 0.01, 'difference'); assert.match(r.lines.find((l) => l.id === 'interest_difference').label, /saved/);
});
t('Shorter new term: $250,000 at 6.875% with 22 years left -> 5.75% 15 years, $4,000 costs [CN]', () => {
  const r = run({ balance: 250000, currentRate: 6.875, remainingYears: 22, newRate: 5.75, newTerm: '15', costs: 4000 });
  near(line(r, 'current_payment'), 1839.36, 0.005, 'current'); near(line(r, 'new_payment'), 2076.03, 0.005, 'new');
  assert.match(r.lines.find((l) => l.id === 'monthly_savings').label, /increase/); near(line(r, 'monthly_savings'), 2076.03 - 1839.36, 0.01, 'increase');
  assert.equal(r.lines.find((l) => l.id === 'break_even').unit, 'never (no monthly saving)');
  near(line(r, 'interest_difference'), 235592.16 - 123684.54, 0.01, 'interest saved');
});
t('NerdWallet / Chase example shape: $200 a month saving and $5,000 costs -> 25 months [NW][CHASE]', () => {
  // Choose a balance whose two payments differ by exactly $200: payment is linear in the balance, so scale the [CN] 300k figures.
  const perDollar = (2112.58 - 1847.15) / 300000; const B = 200 / perDollar;
  const r = run({ balance: B });
  near(line(r, 'monthly_savings'), 200, 0.01, 'savings'); assert.equal(line(r, 'break_even'), 25);
});
t('Points add to costs: 1 point on $300,000 = $3,000 + $5,000 = $8,000 -> 31 months [CN][CHASE]', () => {
  const r = run({ points: 1 });
  near(line(r, 'closing_costs'), 8000, 1e-9, 'costs'); assert.equal(line(r, 'break_even'), Math.ceil(8000 / (2112.58 - 1847.15)));
});
t('Rolled-in costs: new loan $305,000 -> payment = $1,847.15 x 305/300 [CN, scaled]', () => {
  const r = run({ rollCosts: true });
  near(line(r, 'new_loan'), 305000, 1e-6, 'loan'); near(line(r, 'new_payment'), 1847.15 * 305000 / 300000, 0.006, 'payment');
});
t('Cash out $30,000: new loan $330,000; payment = $1,847.15 x 1.1 [CN, scaled]', () => {
  const r = run({ cashOut: 30000 });
  near(line(r, 'new_loan'), 330000, 1e-9, 'loan'); near(line(r, 'new_payment'), 1847.15 * 1.1, 0.006, 'payment');
  near(line(r, 'monthly_savings'), 2112.58 - 1847.15 * 1.1, 0.01, 'savings');
});
t('Same 30-year restart costing more interest: 6.5% with 15 years left -> 6% for 30 years', () => {
  // Only the sign is checked here: 30 more years of interest outweigh the lower rate.
  const r = run({ balance: 200000, currentRate: 6.5, remainingYears: 15, newRate: 6, newTerm: '30' });
  assert.match(r.lines.find((l) => l.id === 'interest_difference').label, /Extra/);
  assert.ok(r.notes[0].includes('more interest in total'));
});

console.log(`\n${pass} cases passed`);
