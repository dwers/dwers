// Tests for engines/india-income-tax-calculator.js. Run: node tests/india-income-tax-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [ITD] Income Tax Department, FAQs on computation of tax (tax year 2026-27 surcharge examples, old-regime slabs):
//        https://www.incometaxindia.gov.in/documents/d/guest/faqs-on-computation-of-tax
//        Mr Mukesh total income 51,00,000 -> total 14,69,000; Mr Raja 1,02,00,000 -> 34,25,500; Mr Karan 1,07,00,000 -> 36,14,910.
//  [MS]  Masai School, income tax slabs tax year 2026-27 salaried (new regime, Rs 75,000 standard deduction, tax incl. cess):
//        https://www.masaischool.com/resources/income-tax-slabs-tax-year-2026-27-salaried
//  [TG]  TaxGarden, income tax on 13 lakh salary FY 2026-27 (new-regime marginal relief band; old-regime scenarios A, B, C):
//        https://taxgarden.in/blog/income-tax-on-13-lakh-salary-fy-2026-27-new-vs-old-regime
//  [CT]  ClearTax surcharge marginal relief examples: https://cleartax.in/s/marginal-relief-surcharge
//        (Rs 51 lakh new regime -> 12,27,200 incl. cess; Rs 1.01 crore old regime tax on 1 crore 30,93,750 + 1,00,000)
//  [PY]  Separate python3 computation of the official slabs (one-liner actually run, output pasted):
//        python3 -c "s=lambda i,t:sum((min(i,(t[k+1][0] if k+1<len(t) else 1e18))-lo)*r for k,(lo,r) in enumerate(t) if i>lo);
//        new=[(0,0),(4e5,.05),(8e5,.1),(12e5,.15),(16e5,.2),(2e6,.25),(24e5,.3)]; old=[(0,0),(25e4,.05),(5e5,.2),(1e6,.3)];
//        print(round(s(59925000,new)*1.25*1.04), round(min(s(59950000,old)*1.37, s(5e7,old)*1.25+9950000)*1.04),
//        round((s(1e7,old)*1.1+1e5)*1.04), round((s(5e6,new)+1e5)*1.04), round(s(510000,old)*1.04), round(s(1300000,old)*1.04))"
//        -> 22824750 25357878 3321500 1227200 15080 210600
//        Senior (3 lakh nil band) and 80+ (5 lakh nil band) cases: 1,00,000 x 1.04 and 70,000 x 1.04, same slab function.
// Tolerance: Rs 1 (published examples are rounded to the rupee).
import assert from 'node:assert/strict';
import { calculate } from '../engines/india-income-tax-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: 0 }).amount;
const tax = (r) => r.lines.filter((l) => l.kind === 'tax').reduce((s, l) => s + l.amount, 0);
const base = { salary: 0, regime: 'new', age: 'below60', basic: 0, epfCeiling: false, hra: 0, d80c: 0, d80d: 0, d80dParents: 0, otherDed: 0 };
const c = (name, o, expected, tol = 1) => t(name, () => near(tax(calculate({ ...base, ...o })), expected, tol, 'total tax'));

// New regime (default), salary with the Rs 75,000 standard deduction.
c('MS new 10,00,000 -> 0 (rebate)', { salary: 1000000 }, 0);
c('MS/TG new 12,75,000 -> 0 (taxable exactly 12 lakh)', { salary: 1275000 }, 0);
c('TG new 12,80,000 -> 5,200 (marginal relief)', { salary: 1280000 }, 5200);
c('MS/TG new 13,00,000 -> 26,000 (25,000 + cess 1,000)', { salary: 1300000 }, 26000);
c('TG new 13,25,000 -> 52,000', { salary: 1325000 }, 52000);
c('TG new 13,50,000 -> 74,100 (no relief)', { salary: 1350000 }, 74100);
c('MS/TG new 14,00,000 -> 81,900', { salary: 1400000 }, 81900);
c('MS new 15,00,000 -> 97,500', { salary: 1500000 }, 97500);
c('MS new 18,00,000 -> 1,50,800', { salary: 1800000 }, 150800);
c('MS new 20,00,000 -> 1,92,400', { salary: 2000000 }, 192400);
c('MS new 25,00,000 -> 3,19,800', { salary: 2500000 }, 319800);
c('MS new 30,00,000 -> 4,75,800', { salary: 3000000 }, 475800);
c('MS new 40,00,000 -> 7,87,800', { salary: 4000000 }, 787800);
c('CT new total income 51 lakh (salary 51.75 lakh) -> 12,27,200 with surcharge marginal relief', { salary: 5175000 }, 1227200);
c('PY new 6 crore salary -> surcharge stays 25% -> 2,28,24,750', { salary: 60000000 }, 22824750);
t('New regime ignores old deductions', () => near(tax(calculate({ ...base, salary: 1500000, hra: 200000, d80c: 150000 })), 97500, 1, 'tax'));

// Old regime.
c('TG old A 13,00,000, no deductions -> 1,95,000', { salary: 1300000, regime: 'old' }, 195000);
c('TG old B 13,00,000, 80C 1.5L + 80D 25k -> 1,40,400', { salary: 1300000, regime: 'old', d80c: 150000, d80d: 25000 }, 140400);
c('TG old C 13,00,000, 80C 1.5L, 80D 25k+25k, HRA 1.2L, NPS 50k + prof. tax 2.5k as other -> 91,520', { salary: 1300000, regime: 'old', d80c: 150000, d80d: 25000, d80dParents: 25000, hra: 120000, otherDed: 52500 }, 91520);
c('ITD Mukesh total income 51 lakh (salary 51.5 lakh) old -> 14,69,000', { salary: 5150000, regime: 'old' }, 1469000);
c('ITD Raja total income 1.02 crore old -> 34,25,500 (marginal relief)', { salary: 10250000, regime: 'old' }, 3425500);
c('ITD Karan total income 1.07 crore old -> 36,14,910 (no relief)', { salary: 10750000, regime: 'old' }, 3614910);
c('CT/PY old total income 1.01 crore -> (30,93,750 + 1,00,000) x 1.04 = 33,21,500', { salary: 10150000, regime: 'old' }, 3321500);
c('PY old 6 crore salary -> 37% surcharge with relief at 5 crore -> 2,53,57,878', { salary: 60000000, regime: 'old' }, 25357878);
c('PY old below 60, salary 5,50,000 -> taxable 5 lakh, rebate -> 0', { salary: 550000, regime: 'old' }, 0);
c('PY old below 60, salary 5,60,000 -> 14,500 x 1.04 = 15,080', { salary: 560000, regime: 'old' }, 15080);
c('PY old 60-79, salary 10,00,000 -> 1,00,000 x 1.04 = 1,04,000', { salary: 1000000, regime: 'old', age: '60to79' }, 104000);
c('PY old 80+, salary 9,00,000 -> 70,000 x 1.04 = 72,800', { salary: 900000, regime: 'old', age: '80plus' }, 72800);
c('PY old 80D self capped at 25,000 below 60 (enter 40,000 = same as 25,000)', { salary: 1300000, regime: 'old', d80c: 150000, d80d: 40000 }, 140400);

// EPF and take-home.
t('PY new 15 lakh, basic 6 lakh: EPF 72,000, take-home 13,30,500', () => {
  const r = calculate({ ...base, salary: 1500000, basic: 600000 });
  near(line(r, 'epf'), 72000, 0.01, 'epf'); near(r.headline.amount, 1330500, 1, 'take-home');
});
t('PY EPF wage ceiling: 12% x 15,000 x 12 = 21,600', () => near(line(calculate({ ...base, salary: 1500000, basic: 600000, epfCeiling: true }), 'epf'), 21600, 0.01, 'epf'));
t('PY old 15 lakh, EPF 72,000 + 80C 1,00,000 capped at 1.5L -> tax 2,10,600, take-home 12,17,400', () => {
  const r = calculate({ ...base, salary: 1500000, regime: 'old', basic: 600000, d80c: 100000 });
  near(tax(r), 210600, 1, 'tax'); near(r.headline.amount, 1217400, 1, 'take-home'); near(line(r, 'ded_123'), 150000, 0.01, '123');
});
t('Zero salary -> 0 tax; blank -> friendly message', () => {
  assert.equal(tax(calculate({ ...base, salary: 0 })), 0);
  const r = calculate({ ...base, salary: '' }); assert.equal(r.headline.display.text, '–'); assert.match(r.summary, /Enter/);
});

console.log(`${pass} passed`);
