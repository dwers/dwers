# Verification: simple-interest-calculator

Checked 2026-12-31. Test file: `tests/simple-interest-calculator.test.mjs` (10 cases, all PASS).

## Sources opened (2026-12-31)
- Calculator.net Simple Interest Calculator https://www.calculator.net/simple-interest-calculator.html : default example with worked steps in page text ($20,000 x 3% x 10 = $6,000; $20,000 + $6,000 = $26,000). Its rate can be per year or per month and its term in years or months; it has no day-count option.

## Cases (expected vs engine)
| Case | Expected | Engine |
| --- | --- | --- |
| CN $20,000, 3%/year, 10 years | interest $6,000; total $26,000 | 6,000; 26,000 |
| $10,000, 5%, 90 days, actual/365 | 10,000 x 0.05 x 90/365 = $123.2877 | 123.2877 |
| $10,000, 5%, 90 days, actual/360 | 10,000 x 0.05 x 90/360 = $125.00 | 125.00 |
| $5,000, 6%, 18 months | 5,000 x 0.06 x 1.5 = $450 | 450 |
| $250,000, 5.25%, 45 days, actual/360 | $1,640.625 | 1,640.625 |
| $1,000, 1.5% a month, 7 months | 1,000 x 0.18 x 7/12 = $105 | 105 |
| $750,000, 4%, 30 years | $900,000 | 900,000 |
| $1,500, 8.99%, 730 days, actual/365 | $269.70 | 269.70 |
| Daily interest $20,000 at 3% / 365 | $1.6438 | 1.6438 |
| Yearly table | 10 rows ending at $26,000.00; 30 months -> 3 rows, last year $300 (half of $600) | same |

Hand values computed in Python with the formula interest = principal x yearly rate x time in years.

## Mismatches and fixes
None.

## Not verified
- Only Calculator.net's default example could be read (its form did not take URL values); the other cases are hand calculations of the standard formula.
- Day counts are entered as a number of days; the calculator does not count days between two dates.
