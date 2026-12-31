// Tests for engines/us-bonus-tax-calculator.js. Run: node tests/us-bonus-tax-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [P15]    IRS Pub 15 (2027) https://www.irs.gov/publications/p15 - supplemental wage withholding 22%, 37% above $1 million; SS 6.2%, Medicare 1.45%
//  [P15T27] IRS Pub 15-T (2027) wage bracket tables https://www.irs.gov/pub/irs-prior/p15t--2027.pdf (biweekly rows $2,300-$2,320 and $3,620-$3,650)
//  [P15T26] IRS Pub 15-T (2026) wage bracket tables https://www.irs.gov/pub/irs-prior/p15t--2026.pdf (biweekly row $2,285-$2,305)
//  [AGG]    Aggregate method steps (IRS rule as quoted by OPM) https://www.opm.gov/frequently-asked-questions/pay-and-leave-faq/student-loan-repayment/how-does-an-agency-calculate-the-amount-of-employment-tax-withholding-due-on-supplemental-wages-such-as-the-loan-repayment-under-the-regular-method/
//  [SSA]    2027 wage base $192,300 https://www.ssa.gov/OACT/COLA/cbb.html ; [ADMT] https://www.irs.gov/ADMTfaqs (0.9% withheld over $200,000)
// Tolerance: flat method and FICA $0.01; aggregate method vs wage-bracket tables $1 (each table value is rounded to the dollar).
import assert from 'node:assert/strict';
import { calculate } from '../engines/us-bonus-tax-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b}`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: 0 }).amount;
const bt = (o) => calculate({ method: 'flat', frequency: 'biweekly', filing: 'single', state: 'TX', year: '2027', priorSupplemental: 0, ...o });

t('Flat: $5,000 bonus, $70,000 salary, TX -> fed 1,100, SS 310, Medicare 72.50, keep 3,517.50 [P15]', () => {
  const r = bt({ bonus: 5000, salary: 70000 });
  near(line(r, 'federal_withholding'), 1100, 0.01, 'fed'); near(line(r, 'social_security'), 310, 0.01, 'ss');
  near(line(r, 'medicare'), 72.5, 0.01, 'med'); near(r.headline.amount, 3517.5, 0.01, 'keep');
});
t('Flat: $1,500,000 bonus on $200,000 salary -> 22% x 1M + 37% x 500k = 405,000; no SS (salary over base); Medicare 21,750 + 0.9% 13,500 [P15, ADMT]', () => {
  const r = bt({ bonus: 1500000, salary: 200000 });
  near(line(r, 'federal_withholding'), 405000, 0.01, 'fed'); near(line(r, 'social_security'), 0, 0.01, 'ss');
  near(line(r, 'medicare'), 21750, 0.01, 'med'); near(line(r, 'additional_medicare'), 13500, 0.01, 'addl');
});
t('Flat: prior bonuses $900,000 + $300,000 bonus -> 100k x 22% + 200k x 37% = 96,000 [P15]', () => {
  near(line(bt({ bonus: 300000, salary: 150000, priorSupplemental: 900000 }), 'federal_withholding'), 96000, 0.01, 'fed');
});
t('Social Security stops at the 2027 base: salary $185,000 + $20,000 bonus -> SS on 7,300 = 452.60 [SSA]', () => {
  near(line(bt({ bonus: 20000, salary: 185000 }), 'social_security'), 452.6, 0.01, 'ss');
});
t('Additional Medicare only on the part above $200,000: salary 190,000 + bonus 30,000 -> 0.9% x 20,000 = 180 [ADMT]', () => {
  near(line(bt({ bonus: 30000, salary: 190000 }), 'additional_medicare'), 180, 0.01, 'addl');
});
t('Aggregate 2027 biweekly single: regular $2,310 (table 191) + bonus $1,325 = $3,635 (table 449) -> 258 [P15T27, AGG]', () => {
  near(line(bt({ method: 'aggregate', bonus: 1325, salary: 2310 * 26 }), 'federal_withholding'), 449 - 191, 1, 'agg single');
});
t('Aggregate 2027 biweekly MFJ and HoH: same pay -> 263-104 = 159 and 307-148 = 159 [P15T27, AGG]', () => {
  near(line(bt({ method: 'aggregate', bonus: 1325, salary: 2310 * 26, filing: 'married' }), 'federal_withholding'), 159, 1, 'agg mfj');
  near(line(bt({ method: 'aggregate', bonus: 1325, salary: 2310 * 26, filing: 'hoh' }), 'federal_withholding'), 159, 1, 'agg hoh');
});
t('Aggregate 2026 biweekly single: regular $2,295 + bonus $10 (same table row): percentage method difference 12% x 10 = 1.20 [P15T26, AGG]', () => {
  // row 2,285-2,305: the percentage method on 2,295 vs 2,305 differs by 12% x 10 = 1.20 (2026 single 12% band)
  near(line(bt({ method: 'aggregate', bonus: 10, salary: 2295 * 26, year: '2026' }), 'federal_withholding'), 1.2, 0.001, 'agg');
});
console.log(`${pass} passed`);
