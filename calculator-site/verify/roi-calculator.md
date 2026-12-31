# Verification: roi-calculator

Checked 2026-12-31. Test file: `tests/roi-calculator.test.mjs` (10 cases, all PASS).

## Sources opened (2026-12-31)
- Calculator.net ROI Calculator https://www.calculator.net/roi-calculator.html (independent). Only its sample results could be read (the input names for a query could not be found): "Use length" sample 4.000 years: gain $1,000.00, ROI 100.00%, annualized 18.92%; "Use dates" sample 4.003 years: annualized 18.91%. 4.003 years = 1,461 days / 365, which shows that page converts days to years with 365 days; the engine does the same.
- Calculator.net Investment Calculator, Return Rate tab: $10,000 to $15,000 in 3 years with no contributions -> "annual return rate of 14.471%", which is the annualized ROI (CAGR).

## Cases (expected vs engine)
| Case | Expected | Engine |
| --- | --- | --- |
| $1,000 -> $2,000, 4 yrs | gain $1,000, 100%, 18.92% (CNROI) | 100%, 18.9207% |
| $1,000 -> $2,000, 1,461 days | 4.003 yrs, 18.91% (CNROI) | 4.003, 18.9055% |
| $10,000 -> $15,000, 3 yrs | 50%, 14.471% (CNV + hand) | 50%, 14.4714% |
| $10,000 -> $8,000, 2 yrs | -20%, -10.56% (hand) | -20%, -10.5573% |
| $1,000 -> $1,100, 6 months | 21.00% (hand) | 21.0000% |
| $1,000 -> $1,050, 200 days | 1.05^(365/200) - 1 = 9.31% (hand) | 9.3105% |
| Doubling in 2 / 20 yrs | 41.42% / 3.53% (hand) | same |
| 50% in 10 yrs | 4.14% (hand) | 4.1380% |
| Total loss | -100% / -100% | same |

## Not verified
- Date inputs: the site's input types have no date field, so the engine takes years, months and days instead of two dates; a date-based version was not built.
