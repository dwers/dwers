# Verification: annuity-calculator

Checked 2026-12-31. Test file: `tests/annuity-calculator.test.mjs` (12 cases, all PASS).

## Sources opened (2026-12-31)
- SEC Investor.gov, Annuities https://www.investor.gov/introduction-investing/investing-basics/investment-products/insurance-products/annuities : accumulation vs payout phase, tax deferral, 10% extra tax before 59 1/2, fees and surrender charges (used for wording and assumptions, no formula on the page).
- Calculator.net Annuity Calculator https://www.calculator.net/annuity-calculator.html : default example read from page text ($20,000 start, $10,000 a year at the beginning, 6%, 10 years -> $175,533.38; additions $100,000; interest $55,533.38). Its month-1 return ($146.03 on $30,000) confirms it converts 6% a year to an equivalent monthly rate, the same "effective" basis used here.

## Cases (expected vs engine)
| Case | Expected | Source | Engine |
| --- | --- | --- | --- |
| $20,000 + $10,000/yr start, 6%, 10y | 175,533.38 (growth 55,533.38) | CN page | 175,533.38 |
| same, end of year | 167,624.90 | python3 FV formula | 167,624.90 |
| $500/month end, 5% nominal, 30y | 416,129.32 | python3 | 416,129.32 |
| same, start of month | 417,863.19 | python3 | 417,863.19 |
| $5,000 + $300/month end, 7% effective, 20y | 171,609.34 | python3 | 171,609.34 |
| zero rate, $1,000 + $250 quarterly, 5y | 6,000 | arithmetic | 6,000 |
| $1,000/yr rising 3%, start, 5%, 10y | 14,961.36 | python3 growing-annuity-due formula | 14,961.36 |
| $1bn + $10m/yr end, 8%, 40y | 24,315,086,683.90 | python3 | same |
| $100 biweekly end, 4% nominal, 1y | 2,650.62 | python3 | 2,650.62 |
| 500 years at 1% | capped at 100y -> 1,775,958.24, note shown | python3 | same |
| blank / all-zero inputs | friendly message, headline "–" | contract | yes |
| INR currency | ₹ in summary | — | yes |

Python commands are pasted in the test comments.

## Mismatches and fixes
None.

## Not verified
- Only Calculator.net's default example could be read from the page; the other cases are independent python3 computations of the standard annuity formulas.
- Real annuity contracts (fees, caps, guaranteed minimum rates, surrender charges) are not modelled.
