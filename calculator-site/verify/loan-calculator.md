# Verification: loan-calculator

Checked 2026-12-31. Test file: `tests/loan-calculator.test.mjs` (14 cases, all PASS). Engine: `engines/loan-calculator.js`.

## Sources opened (2026-12-31)
- Calculator.net Loan Calculator, default page https://www.calculator.net/loan-calculator.html (amortized, deferred and bond default examples, all results in page text) and query-string runs of the same page, e.g. https://www.calculator.net/loan-calculator.html?cloanamount=25000&cloanterm=5&cloantermmonth=0&cinterestrate=7.5&ccompound=monthly&cpayback=month&printit=0&x=Calculate (results in page text; full URLs are in the test file).
- No official (government) worked example exists for a generic loan payment; the annuity formula is standard.

## Cases (expected vs engine)
| Case | Expected (source) | Engine |
| --- | --- | --- |
| $100,000, 10y, 6%, monthly/monthly | $1,110.21; total $133,224.60; interest $33,224.60 (CN default) | 1,110.2050; 133,224.60; 33,224.60 |
| $25,000, 5y, 7.5% | $500.95; $30,056.92; $5,056.92 (CN) | 500.9487; 30,056.92; 5,056.92 |
| $40,000, 6y, 9%, biweekly pay, monthly compounding | $332.11; $51,809.12; $11,809.12 (CN) | 332.1098; 51,809.12; 11,809.12 |
| $40,000, 6y, 9%, yearly pay, monthly compounding | $9,018.24; $54,109.43; $14,109.43 (CN; an unknown cpayback value made the page use yearly payments) | 9,018.2385; 54,109.43; 14,109.43 |
| $40,000, 6y, 9%, monthly pay, annual compounding | $714.07; $51,412.96; $11,412.96 (CN) | 714.0689; 51,412.96; 11,412.96 |
| $250,000, 30y, 6.5%, weekly pay, daily compounding | $364.54; $568,684.48; $318,684.48 (CN) | 364.5413; 568,684.46; 318,684.46 |
| $250,000, 30y, 6.5%, yearly pay, daily compounding | $19,573.50; $587,204.93; $337,204.93 (CN) | 19,573.4968; 587,204.90; 337,204.90 |
| $8,000, 2y6m, 12%, quarterly pay, continuous compounding | $940.02; $9,400.21; $1,400.21 (CN) | 940.0208; 9,400.21; 1,400.21 |
| Deferred: $100,000, 10y, 6% annual compounding | due $179,084.77; interest $79,084.77 (CN default) | 179,084.77; 79,084.77 |
| Bond: $100,000 due in 10y, 6% annual compounding | received $55,839.48; interest $44,160.52 (CN default) | 55,839.48; 44,160.52 |
| Deferred: $10,000, 3y6m, 5% monthly compounding | 42 x ln(1.0041667) = 0.174636; e^0.174636 x 10,000 = $11,908.13 (hand, Python) | 11,908.13 |
| 0% loan, $12,000 over 2y | $500.00, no interest (hand) | 500.00, 0 |
| Schedule check | 10 yearly rows, ends at $0.00, yearly interest sums to $33,224.60 (CN default) | same |
| Currency | GBP selected gives result.currency GBP and £ in summary | same |

## Mismatches and fixes
- Totals for the two 30-year daily-compounding cases differ by 2-3 cents: Calculator.net adds up its rounded schedule, the engine multiplies the unrounded payment by the number of payments. Within the stated $0.05 tolerance; no change.
- My first hand figure for the deferred $10,000 case ($11,903.39) was a mental-arithmetic slip; recomputed in Python as $11,908.13 and the test fixed. The engine was right.

## Not verified
- Calculator.net's semi-monthly and daily payment options were not run (their URL values were not found); the engine uses the same equivalent-rate formula for every frequency, which the biweekly, weekly, quarterly and yearly cases confirm.
- Deferred and bond results were checked only at Calculator.net's default inputs plus one hand calculation, because the deferred form did not take query-string values.
- When the term does not divide evenly into payments (e.g. 5 years 1 month biweekly) the engine rounds to the nearest whole number of payments; this rounding rule was not compared with another calculator.
