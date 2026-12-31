# Verification: apy-calculator

Checked 2026-12-31. Test file: `tests/apy-calculator.test.mjs` (13 cases, all PASS).

## Sources opened (2026-12-31)
- eCFR, 12 CFR Part 1030 (Regulation DD) Appendix A https://www.ecfr.gov/current/title-12/chapter-X/part-1030/appendix-Appendix%20A%20to%20Part%201030 : APY = 100[(1 + Interest/Principal)^(365/Days in term) - 1]; 365-day year assumed for accounts with no maturity; principal and interest stay on deposit; examples $61.68 on $1,000 -> 6.17%, $30.37 over 182 days -> 6.18%, tier 1 $53.90 -> 5.39%; 365 or 366-day year allowed in a leap year.
- eCFR, 12 CFR Part 1030 https://www.ecfr.gov/current/title-12/chapter-X/part-1030 : § 1030.3(f)(1) APY rounded to the nearest 0.01% and shown to two decimals; § 1030.3(f)(2) accurate within 0.05%; § 1030.7(a)(1) daily rate at least 1/365 of the interest rate.
- MathWorks effrr https://au.mathworks.com/help/finance/effrr.html : effrr(0.09, 12) = 0.0938; continuous compounding gives e^Rate - 1.

## Cases (expected vs engine)
| Case | Expected | Source | Engine |
| --- | --- | --- | --- |
| 6% monthly, $1,000 | $61.68, APY 6.17% | Reg DD I.A Ex. 1 (rate inferred: 6% monthly gives 61.6778) | 61.6778, 6.17 |
| 6% daily | 6.18% | Reg DD I.A Ex. 2 | 6.18 |
| 5.25% daily, $1,000 | $53.90, 5.39% | Reg DD I.D tier 1 | 53.8986, 5.39 |
| 9% monthly | 9.38% | MathWorks | 9.38 |
| 5% continuous | 5.1271096% | python e^0.05 - 1 | same |
| 5% annual | 5.00% | Reg DD (annual compounding APY = rate) | 5.00 |
| APY 5% quarterly -> rate | 4.9088938% | python | same |
| APY 5.13% continuous / daily -> rate | 5.0027494% / 5.0030922% | python | same |
| APY 6.17% monthly -> rate | 6.0021003% | python | same |
| 1,000% daily | 1,925,283.27% | python | same |
| 0% | 0% | formula | 0 |
| blank, negative, over 1,000%, text | messages | rule | messages |

## Mismatches and fixes
- Line labels said "unrounded" on the value the user typed; now only the worked-out value is marked unrounded.

## Not verified
- Regulation DD's examples give interest amounts, not the rate and compounding behind them; the rates used (6% monthly, 6% daily, 5.25% daily) were inferred because they reproduce the published cents exactly.
- Continuous compounding is outside Regulation DD; it uses the standard e^r - 1 (MathWorks).
- The calculator does not offer the 1/366 leap-year daily rate or CD terms other than one year.
