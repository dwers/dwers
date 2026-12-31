import assert from 'node:assert/strict';
import { calculate, META, INPUTS } from '../engines/australia-pay-calculator.js';
// Tolerances:
//  - hand calculations from ATO rate tables: 1 cent
//  - independent calculators that print whole dollars: $1
//  - comparisons with ATO weekly withholding formulas (Schedule 1 / Schedule 8) x 52: $60 a year
//    (each weekly amount is rounded to whole dollars and uses earnings rounded down plus 99 cents).
let n = 0;
const near = (a, b, tol, msg) => { assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b}`); console.log('PASS', msg); n++; };
const base = Object.fromEntries(INPUTS.map(i => [i.id, i.default]));
const L = (r, id) => (r.lines.find(l => l.id === id) || { amount: 0 }).amount;
const run = (o) => calculate({ ...base, ...o });

assert.equal(META.id, 'australia-pay-calculator');
assert.deepEqual(META.periods, ['year', 'month', 'fortnight', 'week']);

// 1. $20,000 resident. jobsearch.com.au 2026-27: gross tax $270, LITO -$700, net tax $0, Medicare $0, take-home $20,000.
// https://www.jobsearch.com.au/tax-calculator/20000
let r = run({ salary: 20000 });
near(L(r, 'income_tax'), 0, 1, '$20k income tax 0');
near(L(r, 'medicare'), 0, 1, '$20k Medicare 0');
near(r.headline.amount, 20000, 1, '$20k take-home 20,000');

// 2. $30,000 resident. jobsearch.com.au 2026-27: net tax $1,070, Medicare $198.90 (reduced), take-home $28,731.10.
// https://www.jobsearch.com.au/tax-calculator/30000
r = run({ salary: 30000 });
near(L(r, 'income_tax'), 1070, 1, '$30k income tax 1,070');
near(L(r, 'medicare'), 198.90, 0.01, '$30k reduced Medicare 198.90');
near(r.headline.amount, 28731.10, 1, '$30k take-home 28,731.10');

// 3. $45,000 resident. jobsearch.com.au 2026-27: gross tax $4,020, LITO $325, net tax $3,695, Medicare $900, take-home $40,405.
// https://www.jobsearch.com.au/tax-calculator/45000
r = run({ salary: 45000 });
near(L(r, 'income_tax'), 3695, 1, '$45k income tax 3,695');
near(L(r, 'lito'), 325, 1, '$45k LITO 325');
near(r.headline.amount, 40405, 1, '$45k take-home 40,405');

// 4. $80,000 resident. wagecalculator.com.au + jobsearch.com.au 2026-27: tax $14,520, Medicare $1,600, take-home $63,880,
// super $9,600; with HELP repayment about $1,571, take-home $62,309.
// https://www.wagecalculator.com.au/salary/80000  https://www.jobsearch.com.au/tax-calculator/80000
r = run({ salary: 80000 });
near(L(r, 'income_tax'), 14520, 1, '$80k income tax 14,520');
near(L(r, 'medicare'), 1600, 1, '$80k Medicare 1,600');
near(L(r, 'employer_super'), 9600, 1, '$80k super guarantee 9,600');
near(r.headline.amount, 63880, 1, '$80k take-home 63,880');
r = run({ salary: 80000, help: true });
near(L(r, 'help'), 1571, 1, '$80k HELP 1,571');
near(r.headline.amount, 62309, 1, '$80k take-home with HELP 62,309');

// 5. $120,000, no private hospital cover, HELP. wagecalculator.com.au 2026-27: tax $26,520, Medicare + surcharge $3,600,
// HELP $7,571, take-home with HELP $82,309, super $14,400.  https://www.wagecalculator.com.au/salary/120000
r = run({ salary: 120000, help: true, hospitalCover: false });
near(L(r, 'income_tax'), 26520, 1, '$120k income tax 26,520');
near(L(r, 'medicare') + L(r, 'mls'), 3600, 1, '$120k Medicare + MLS 3,600');
near(L(r, 'help'), 7571, 1, '$120k HELP 7,571');
near(r.headline.amount, 82309, 1, '$120k take-home with HELP 82,309');

// 6. $200,000, no cover, HELP. wagecalculator.com.au 2026-27: tax $55,870, Medicare + surcharge $7,000, HELP $20,000 (10%),
// take-home with HELP $117,130.  https://www.wagecalculator.com.au/salary/200000
r = run({ salary: 200000, help: true, hospitalCover: false });
near(L(r, 'income_tax'), 55870, 1, '$200k income tax 55,870');
near(L(r, 'medicare') + L(r, 'mls'), 7000, 1, '$200k Medicare + MLS 7,000');
near(L(r, 'help'), 20000, 1, '$200k HELP 20,000');
near(r.headline.amount, 117130, 1, '$200k take-home with HELP 117,130');

// 7. Foreign resident $80,000. austax.tools 2026-27: tax $24,000, Medicare $0, take-home $56,000.
// https://austax.tools/non-resident-tax-calculator-australia/  (ATO foreign resident table: 30c per $1 up to $135,000)
r = run({ salary: 80000, residency: 'foreign' });
near(L(r, 'income_tax'), 24000, 1, 'foreign $80k tax 24,000');
near(L(r, 'medicare'), 0, 0.01, 'foreign $80k no Medicare');
near(r.headline.amount, 56000, 1, 'foreign $80k take-home 56,000');

// 8. Working holiday maker $50,000. wagecalculator.com.au (2025-26 page): tax $8,250, no Medicare, take-home $41,750.
// ATO Schedule 15 (from 1 July 2026) keeps the same WHM scale (15% to $45,000, then 30%), so 2026-27 is identical.
// https://www.wagecalculator.com.au/tax-rates/2025-26  https://www.ato.gov.au/tax-rates-and-codes/schedule-15-tax-table-for-working-holiday-makers
r = run({ salary: 50000, residency: 'whm' });
near(L(r, 'income_tax'), 8250, 1, 'WHM $50k tax 8,250');
near(r.headline.amount, 41750, 1, 'WHM $50k take-home 41,750');

// 9. ATO Medicare levy reduction example (Angie): taxable income $29,000, single -> levy reduced to $98.90.
// https://www.ato.gov.au/individuals-and-families/medicare-and-private-health-insurance/medicare-levy/medicare-levy-reduction/medicare-levy-reduction-for-low-income-earners
r = run({ salary: 29000 });
near(L(r, 'medicare'), 98.90, 0.01, 'ATO Angie Medicare levy 98.90');

// 10. ATO Schedule 1 (from 1 July 2026), Example 1 (Jabe): weekly $1,333.45, scale 2 -> $245.00 withheld before the levy
// adjustment. Annual tax + Medicare on $1,333.45 x 52 should be within withholding rounding of 245 x 52 = $12,740.
// https://www.ato.gov.au/tax-rates-and-codes/payg-withholding-schedule-1-statement-of-formulas-for-calculating-amounts-to-be-withheld/about-this-schedule
r = run({ salary: 1333.45 * 52, hospitalCover: true });
near(L(r, 'income_tax') + L(r, 'medicare'), 245 * 52, 60, 'Schedule 1 Jabe weekly $245 x 52');

// 11. ATO Schedule 8 study loan component (from 1 July 2026), Example 1: weekly $2,608.36 -> $193 a week.
// Example 2: fortnightly $4,409.75 -> $260 a fortnight.  (Schedule 8 printed with the STSL withholding schedule.)
r = run({ salary: 2608.36 * 52, help: true, hospitalCover: true });
near(L(r, 'help'), 193 * 52, 60, 'Schedule 8 Ex1 weekly $193 x 52');
r = run({ salary: 4409.75 * 26, help: true, hospitalCover: true });
near(L(r, 'help'), 260 * 26, 60, 'Schedule 8 Ex2 fortnightly $260 x 26');

// 12. Package including super. ATO super guarantee 12% for 2026-27 and maximum contribution base $270,830.
// Hand calculation: $112,000 package / 1.12 = $100,000 base, super $12,000; tax per ATO resident table
// 4,020 + 30% x 55,000 = $20,520, Medicare $2,000.  https://www.ato.gov.au/tax-rates-and-codes/key-superannuation-rates-and-thresholds/super-guarantee
r = run({ salary: 112000, includesSuper: true });
near(r.gross, 100000, 0.01, 'package $112k -> base $100k');
near(L(r, 'employer_super'), 12000, 0.01, 'package $112k super $12,000');
near(L(r, 'income_tax'), 20520, 0.01, 'package $112k tax $20,520');
// Above the base: $400,000 package -> super capped at 12% x 270,830 = $32,499.60, base $367,500.40.
r = run({ salary: 400000, includesSuper: true });
near(L(r, 'employer_super'), 32499.60, 0.01, 'super capped at max contribution base');
near(r.gross, 367500.40, 0.01, 'package $400k base 367,500.40');

// 13. Salary sacrifice $10,000 on $100,000 with HELP. Hand calculation from ATO tables: taxable income $90,000,
// tax 4,020 + 30% x 45,000 = $17,520; Medicare 2% = $1,800; HELP repayment income includes reportable super
// = $100,000 -> 15% x (100,000 - 69,528) = $4,570.80; super guarantee 12% of $100,000 = $12,000.
// https://www.ato.gov.au/tax-rates-and-codes/study-and-training-support-loans-rates-and-repayment-thresholds
r = run({ salary: 100000, salarySacrifice: 10000, help: true });
near(L(r, 'taxable_income'), 90000, 0.01, 'sacrifice: taxable income 90,000');
near(L(r, 'income_tax'), 17520, 0.01, 'sacrifice: tax 17,520');
near(L(r, 'help'), 4570.80, 0.01, 'sacrifice: HELP on repayment income 4,570.80');
near(L(r, 'employer_super'), 12000, 0.01, 'sacrifice: SG on pre-sacrifice salary 12,000');
near(r.headline.amount, 100000 - 10000 - 17520 - 1800 - 4570.80, 0.01, 'sacrifice: take-home');

// 14. Tax-free threshold not claimed (second job), $30,000. Hand calculation with ATO resident rates as if the
// $18,200 threshold is used elsewhere: 15% x 26,800 + 30% x 3,200 = $4,980; Medicare 2% = $600; no LITO.
r = run({ salary: 30000, taxFreeThreshold: false });
near(L(r, 'income_tax'), 4980, 0.01, 'no tax-free threshold: tax 4,980');
near(L(r, 'medicare'), 600, 0.01, 'no tax-free threshold: Medicare 600');

// 15. $1,000 standard deduction (ATO, first applies 2026-27). $80,000: taxable income $79,000,
// tax 4,020 + 30% x 34,000 = $14,220; Medicare $1,580.
// https://www.ato.gov.au/individuals-and-families/income-deductions-offsets-and-records/deductions-you-can-claim/work-related-deductions/standard-deduction-for-work-related-expenses
r = run({ salary: 80000, standardDeduction: true });
near(L(r, 'taxable_income'), 79000, 0.01, 'standard deduction: taxable 79,000');
near(L(r, 'income_tax') + L(r, 'medicare'), 14220 + 1580, 0.01, 'standard deduction: tax + Medicare 15,800');

// 16. Full Medicare exemption.
r = run({ salary: 80000, medicareExemption: 'full' });
near(L(r, 'medicare'), 0, 0.001, 'full Medicare exemption');

console.log(`${n} checks passed`);
