// Tests for engines/debt-to-income-ratio-calculator.js. Run: node tests/debt-to-income-ratio-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [CFPB]  https://www.consumerfinance.gov/ask-cfpb/what-is-a-debt-to-income-ratio-why-is-the-43-debt-to-income-ratio-important-en-1791/
//          Worked example: $1,500 mortgage + $100 auto loan + $400 other debts = $2,000; gross monthly income $6,000 -> DTI 33%.
//  [CFPB2] https://files.consumerfinance.gov/f/documents/cfpb_your-money-your-goals_debt_income_calc_tool_2018-11_ADA.pdf
//          Guidelines: homeowners all debts 36% or less (some lenders 43% or higher); mortgage DTI 28-35%; renters non-rent debts 15-20%.
//  [FNMA]  https://selling-guide.fanniemae.com/sel/b3-6-02/debt-income-ratios : 36% manual, up to 45% with credit score/reserves, 50% with DU.
//  [HAND]  ratio = payments / gross monthly income, by hand (values in comments).
// Tolerance: ratios to 0.0001 (0.01 percentage point); money to $0.005.
import assert from 'node:assert/strict';
import { calculate } from '../engines/debt-to-income-ratio-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const calc = (o) => calculate({ income: 6000, incomePeriod: 'month', housingType: 'own', housing: 0, car: 0, student: 0, cards: 0, other: 0, ...o });

t('CFPB example: $1,500 + $100 + $400 on $6,000 -> 33%', () => {
  const r = calc({ housing: 1500, car: 100, other: 400 });
  near(r.backEnd, 2000 / 6000, 1e-12, 'back-end'); assert.equal(Math.round(r.backEnd * 100), 33); near(r.headline.amount, 2000, 0.005, 'total');
  near(r.frontEnd, 0.25, 1e-12, 'front-end 1500/6000');
});
t('HAND yearly income $90,000 -> $7,500/month; housing $2,100 (28%), total $2,700 (36%)', () => {
  const r = calc({ income: 90000, incomePeriod: 'year', housing: 2100, car: 350, student: 250 });
  near(r.frontEnd, 0.28, 1e-12, 'front'); near(r.backEnd, 0.36, 1e-12, 'back');
  assert.ok(r.notes[0].startsWith('Within the 36%'), 'exactly 36% counts as within [CFPB2][FNMA]');
});
t('HAND $5,000/month, $1,900 housing + $400 car + $300 cards -> front 38%, back 52%, above 50% max [FNMA]', () => {
  const r = calc({ income: 5000, housing: 1900, car: 400, cards: 300 });
  near(r.frontEnd, 0.38, 1e-12, 'front'); near(r.backEnd, 0.52, 1e-12, 'back'); assert.ok(r.notes[0].startsWith('Above 50%'));
  assert.ok(r.notes.some((n) => n.includes('$800.00')), 'cut 2,600 - 1,800 = 800 to reach 36%');
});
t('HAND 40% band: $8,000/month, $2,400 housing + $800 other -> 40%, "some lenders ... 43%" [CFPB2]', () => {
  const r = calc({ income: 8000, housing: 2400, other: 800 }); near(r.backEnd, 0.40, 1e-12, 'back'); assert.ok(r.notes[0].includes('43%'));
});
t('HAND 44% band -> mentions Fannie Mae 45% with credit and reserves [FNMA]', () => {
  const r = calc({ income: 10000, housing: 3000, student: 1400 }); near(r.backEnd, 0.44, 1e-12, 'back'); assert.ok(r.notes[0].includes('45%'));
});
t('HAND 48% band -> mentions 50% Desktop Underwriter maximum [FNMA]', () => {
  const r = calc({ income: 10000, housing: 3000, car: 1800 }); near(r.backEnd, 0.48, 1e-12, 'back'); assert.ok(r.notes[0].includes('50%'));
});
t('HAND renter: $4,000/month, rent $1,400, card $200 + student $400 -> non-rent 15% [CFPB2 renter guideline]', () => {
  const r = calc({ income: 4000, housingType: 'rent', housing: 1400, cards: 200, student: 400 });
  near(r.backEnd, 0.5, 1e-12, 'back'); assert.ok(r.notes.some((n) => n.includes('15.0%') && n.includes('15% to 20%')));
});
t('HAND very high income $40,000/month, $9,000 housing + $3,000 other -> 22.5% / 30%', () => {
  const r = calc({ income: 40000, housing: 9000, other: 3000 }); near(r.frontEnd, 0.225, 1e-12, 'front'); near(r.backEnd, 0.30, 1e-12, 'back');
  near(r.lines.find((l) => l.id === 'left').amount, 28000, 0.005, 'left');
});
t('Zero income: no NaN, prompt note', () => { const r = calc({ income: 0, housing: 1000 }); assert.ok(!/NaN|Infinity/.test(JSON.stringify(r))); assert.ok(r.notes[0].includes('Enter')); });

console.log(`${pass} passed`);
