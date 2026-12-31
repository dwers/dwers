import assert from 'node:assert/strict';
import { calculate, META, INPUTS, medicareLevy, helpRepayment, lito } from '../engines/australia-income-tax-calculator.js';
// Tolerances:
//  - hand calculations from ATO rate tables and ATO worked examples: 1 cent
//  - independent calculators that print whole dollars: $1
//  - ATO Schedule 1 weekly Medicare levy adjustments x 52: $1 (weekly family threshold is rounded to cents)
let n = 0;
const near = (a, b, tol, msg) => { assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b}`); console.log('PASS', msg); n++; };
const base = Object.fromEntries(INPUTS.map(i => [i.id, i.default]));
const L = (r, id) => (r.lines.find(l => l.id === id) || { amount: 0 }).amount;
const run = (o) => calculate({ ...base, ...o });

assert.equal(META.id, 'australia-income-tax-calculator');
assert.deepEqual(META.periods, []);

// 1. $80,000 resident 2026-27. wagecalculator.com.au: tax $14,520, Medicare $1,600; austax.tools: total $16,120.
// https://www.wagecalculator.com.au/salary/80000  https://austax.tools/non-resident-tax-calculator-australia/
let r = run({ taxableIncome: 80000 });
near(L(r, 'income_tax'), 14520, 1, '2026-27 $80k tax 14,520');
near(r.headline.amount, 16120, 1, '2026-27 $80k tax + Medicare 16,120');
near(r.marginalRate, 0.32, 1e-6, '$80k marginal rate 32% (30% + 2% Medicare)');

// 2. $80,000 resident 2025-26. wagecalculator.com.au 2025-26 page: tax $14,788, Medicare $1,600, total $16,388.
// https://www.wagecalculator.com.au/tax-rates/2025-26
r = run({ taxableIncome: 80000, year: '2025-26' });
near(L(r, 'income_tax'), 14788, 1, '2025-26 $80k tax 14,788');
near(r.headline.amount, 16388, 1, '2025-26 $80k total 16,388');

// 3. ATO Medicare levy example (Angie, 2025-26 thresholds): taxable income $29,000 -> levy $98.90.
// Tax from the ATO 2025-26 resident table: 16% x 10,800 = 1,728 less LITO 700 = $1,028.
// https://www.ato.gov.au/individuals-and-families/medicare-and-private-health-insurance/medicare-levy/medicare-levy-reduction/medicare-levy-reduction-for-low-income-earners
r = run({ taxableIncome: 29000, year: '2025-26' });
near(L(r, 'medicare'), 98.90, 0.01, 'ATO Angie Medicare 98.90');
near(L(r, 'income_tax'), 1028, 0.01, '2025-26 $29k tax 1,028');

// 4. $30,000 resident 2026-27. jobsearch.com.au: net tax $1,070, Medicare $198.90.
// https://www.jobsearch.com.au/tax-calculator/30000
r = run({ taxableIncome: 30000 });
near(L(r, 'income_tax'), 1070, 1, '$30k tax 1,070');
near(L(r, 'medicare'), 198.90, 0.01, '$30k Medicare 198.90');

// 5. $20,000 and $45,000 resident 2026-27. jobsearch.com.au: $20k gross tax $270 fully offset -> $0, Medicare $0;
// $45k tax $3,695 after $325 LITO, Medicare $900.
r = run({ taxableIncome: 20000 });
near(r.headline.amount, 0, 1, '$20k total tax 0');
r = run({ taxableIncome: 45000 });
near(L(r, 'income_tax'), 3695, 1, '$45k tax 3,695');
near(L(r, 'medicare'), 900, 1, '$45k Medicare 900');

// 6. $120,000, no hospital cover, HELP. wagecalculator.com.au 2026-27: tax $26,520, Medicare + surcharge $3,600, HELP $7,571.
// https://www.wagecalculator.com.au/salary/120000
r = run({ taxableIncome: 120000, help: true, hospitalCover: false });
near(L(r, 'income_tax'), 26520, 1, '$120k tax 26,520');
near(L(r, 'medicare') + L(r, 'mls'), 3600, 1, '$120k Medicare + MLS 3,600');
near(L(r, 'help'), 7571, 1, '$120k HELP 7,571');
// With private hospital cover no surcharge (ATO MLS page): total 26,520 + 2,400.
r = run({ taxableIncome: 120000, hospitalCover: true });
near(r.headline.amount, 28920, 0.01, '$120k with cover: no surcharge');

// 7. $200,000, no cover, HELP. wagecalculator.com.au 2026-27: tax $55,870, Medicare + surcharge $7,000, HELP $20,000.
// https://www.wagecalculator.com.au/salary/200000
r = run({ taxableIncome: 200000, help: true, hospitalCover: false });
near(L(r, 'income_tax'), 55870, 1, '$200k tax 55,870');
near(L(r, 'medicare') + L(r, 'mls'), 7000, 1, '$200k Medicare + MLS 7,000');
near(L(r, 'help'), 20000, 1, '$200k HELP 20,000');
near(r.marginalRate, 0.47, 1e-6, '$200k marginal 47%');

// 8. Foreign resident $80,000: austax.tools 2026-27 tax $24,000, no Medicare (ATO foreign table 30c per $1).
r = run({ taxableIncome: 80000, residency: 'foreign' });
near(r.headline.amount, 24000, 1, 'foreign $80k 24,000');
// Foreign resident $250,000, ATO table: 60,850 + 45% x 60,000 = $87,850.
r = run({ taxableIncome: 250000, residency: 'foreign' });
near(r.headline.amount, 87850, 0.01, 'foreign $250k 87,850');

// 9. Working holiday maker $50,000 (2025-26): wagecalculator.com.au tax $8,250, no Medicare. Same for 2026-27 (Schedule 15).
r = run({ taxableIncome: 50000, residency: 'whm', year: '2025-26' });
near(r.headline.amount, 8250, 1, 'WHM 2025-26 $50k 8,250');
r = run({ taxableIncome: 50000, residency: 'whm' });
near(r.headline.amount, 8250, 1, 'WHM 2026-27 $50k 8,250');

// 10. Family Medicare levy reduction: ATO Schedule 1 (from 1 July 2026) worked examples.
// Wendy: weekly x = 1,319.99, 4 children, WFT 1,242.12 -> weekly reduction 18.6128. Annual: x*52, reduction x 52.
// Kareem: weekly x = 1,013.99, 1 child, WFT 991.85 -> weekly reduction 18.0658.
// https://www.ato.gov.au/tax-rates-and-codes/payg-withholding-schedule-1-statement-of-formulas-for-calculating-amounts-to-be-withheld/about-this-schedule
const wTi = 1319.99 * 52;
near(medicareLevy({ ti: wTi, year: '2026-27', family: true, children: 4 }), 0.02 * wTi - 18.6128 * 52, 1, 'Schedule 1 Wendy family reduction');
const kTi = 1013.99 * 52;
near(medicareLevy({ ti: kTi, year: '2026-27', family: true, children: 1 }), 0.02 * kTi - 18.0658 * 52, 1, 'Schedule 1 Kareem family reduction');
// Family income at or below the family threshold (ATO family page: $47,238 + $4,338 per child) -> no levy.
near(medicareLevy({ ti: 40000, year: '2026-27', family: true, spouseTi: 7000 }), 0, 0.001, 'family income 47,000 below 47,238: no levy');

// 11. Medicare levy surcharge, family: ATO MLS page 2026-27 family tier 1 $210,001-$246,000, +$1,500 per child after the first.
// Hand calculation: you $150,000 + spouse $90,000 = $240,000, 2 children -> tier 1 limit 247,500 -> 1% x 150,000 = $1,500.
// https://www.ato.gov.au/individuals-and-families/medicare-and-private-health-insurance/medicare-levy-surcharge/medicare-levy-surcharge-income-thresholds-and-rates
r = run({ taxableIncome: 150000, family: 'family', spouseIncome: 90000, children: 2, hospitalCover: false });
near(L(r, 'mls'), 1500, 0.01, 'family MLS tier 1: 1,500');
// Single $130,000 2026-27 tier 2 (1.25%) = $1,625; 2025-26 same income tier 2 too (118,001-158,000) = $1,625;
// single $110,000: 2026-27 tier 1 (1%) $1,100, 2025-26 tier 1 (101,001-118,000) $1,100; $103,000: 2026-27 nil, 2025-26 1% = $1,030.
near(L(run({ taxableIncome: 130000 }), 'mls'), 1625, 0.01, 'single MLS tier 2 2026-27');
near(L(run({ taxableIncome: 103000 }), 'mls'), 0, 0.001, 'single $103k no MLS 2026-27');
near(L(run({ taxableIncome: 103000, year: '2025-26' }), 'mls'), 1030, 0.01, 'single $103k MLS 1% in 2025-26');
// MLS test includes reportable fringe benefits and super: $100,000 + $10,000 reportable super -> 1% of taxable income.
near(L(run({ taxableIncome: 100000, otherIncome: 10000 }), 'mls'), 1000, 0.01, 'MLS test counts reportable super');

// 12. HELP repayment table (ATO 2026-27 and 2025-26).
near(helpRepayment(69528, '2026-27'), 0, 0.001, 'HELP nil at 69,528');
near(helpRepayment(150000, '2026-27'), 9028 + 0.17 * (150000 - 129717), 0.01, 'HELP 2026-27 $150k = 12,476.11');
near(helpRepayment(150000, '2025-26'), 8700 + 0.17 * 25000, 0.01, 'HELP 2025-26 $150k = 12,950');
near(helpRepayment(190000, '2026-27'), 19000, 0.01, 'HELP 2026-27 $190k 10% = 19,000');

// 13. LITO (ATO LITO page): $700 to $37,500; $40,000 -> 700 - 5% x 2,500 = $575; $60,000 -> 325 - 1.5% x 15,000 = $100; nil at $66,667+.
near(lito(37500), 700, 0.001, 'LITO 700');
near(lito(40000), 575, 0.001, 'LITO 575 at $40k');
near(lito(60000), 100, 0.001, 'LITO 100 at $60k');
near(lito(70000), 0, 0.001, 'LITO nil at $70k');

console.log(`${n} checks passed`);
