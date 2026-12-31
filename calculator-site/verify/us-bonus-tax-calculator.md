# Verification: us-bonus-tax-calculator (2027 default, 2026)

Checked 2026-12-31. Test file: `tests/us-bonus-tax-calculator.test.mjs` (8 cases, all PASS).

## Sources opened (2026-12-31)
- IRS Pub 15 (2027) https://www.irs.gov/publications/p15 and https://www.irs.gov/pub/irs-prior/p15--2027.pdf : "The withholding rate on supplemental wages remains 22%" (37% if supplemental wages in the calendar year exceed $1 million); SS 6.2% to $192,300; Medicare 1.45%. Section 7 body text was cut off by the fetch tool, so the aggregate procedure was read from OPM's page quoting the IRS rule.
- OPM https://www.opm.gov/frequently-asked-questions/pay-and-leave-faq/student-loan-repayment/how-does-an-agency-calculate-the-amount-of-employment-tax-withholding-due-on-supplemental-wages-such-as-the-loan-repayment-under-the-regular-method/ : aggregate = withholding on (regular + supplemental) as one payment minus withholding on regular wages.
- IRS Pub 15-T 2027 and 2026 wage bracket tables (see paycheck note), SSA wage base, IRS Additional Medicare Q&A.

## Cases
| Case | Expected (source) | Engine |
| --- | --- | --- |
| $5,000 flat, $70,000 salary | fed 1,100; SS 310; Medicare 72.50; keep 3,517.50 (Pub 15 rates) | same |
| $1.5M bonus, $200,000 salary | fed 405,000; SS 0; Medicare 21,750; Addl 13,500 (Pub 15, ADMT) | same |
| $300,000 bonus after $900,000 prior | 96,000 (Pub 15) | same |
| salary 185,000 + bonus 20,000 | SS on 7,300 = 452.60 (SSA) | same |
| salary 190,000 + bonus 30,000 | Addl Medicare 180 (ADMT) | same |
| Aggregate 2027 biweekly single, regular 2,310 + bonus 1,325 | 449 - 191 = 258 (Pub 15-T 2027 tables) | 258.56 |
| Aggregate 2027 MFJ / HoH, same pay | 263 - 104 = 159; 307 - 148 = 159 (tables) | 159.00 / 159.00 |
| Aggregate 2026 single, regular 2,295 + bonus 10 | 12% x 10 = 1.20 (hand, 2026 Pub 15-T 12% band) | 1.20 |

## Mismatches and fixes
- None in the engine.

## Not verified
- State supplemental rates: us-states.js does not export any today. The engine calls `supplementalRate({ state, year })` from us-states.js if the states helper adds a function with that exact name (returning a rate 0-1 or null); otherwise it shows the extra state income tax for the year as an estimate. Only TX (no tax) was tested.
- Aggregate method assumes a plain W-4 (no Step 2/3/4 entries) and that the bonus is paid with one regular paycheck; the variant where the employer uses the prior payroll period, and the 2019-or-earlier W-4 tables, are not modeled.
- Social Security and Additional Medicare assume the year's regular salary is paid before the bonus (year-level result); the actual paycheck could differ if the bonus is paid early in the year.
