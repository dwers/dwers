# Verification: pay-raise-calculator

Checked 2026-12-31. Test file: `tests/pay-raise-calculator.test.mjs` (11 cases, all PASS). Engine was started by an earlier helper and kept unchanged after review; tests and this note are new.

## Sources opened (2026-12-31)
- ADP, How to calculate a percentage raise https://www.adp.com/resources/articles-and-insights/articles/c/calculate-percentage-raise.aspx : $65,000 x 0.04 = $2,600; new salary $67,600.
- Inch Calculator, Pay raise calculator https://www.inchcalculator.com/pay-raise-calculator/ : $20/h + 3% = $20.60; $30/h + 3% = $30.90; 40 h x 52 weeks: $41,600 -> $42,848, raise $1,248 = 3%; $40,000 + 5% = $42,000; 2,080 hours a year.
- US OPM, Computing hourly rates using the 2,087-hour divisor https://www.opm.gov/policy-data-oversight/pay-leave/pay-administration/fact-sheets/computing-hourly-rates-of-pay-using-the-2087-hour-divisor/ : 2,080 = 52 workweeks of 40 hours; federal hourly rate = annual / 2,087.

## Cases (expected vs engine)
| Case | Expected | Engine | From |
| --- | --- | --- | --- |
| $65,000 + 4% | $67,600, raise $2,600 | same | ADP |
| $20/h + 3% | $20.60; $41,600 -> $42,848; raise $1,248; weekly $824 | same | Inch Calculator |
| $30/h + 3% | $30.90 | same | Inch Calculator |
| $40,000 + 5% | $42,000 | same | Inch Calculator |
| $41,600 -> $42,848 | 3% | same | Inch Calculator |
| +$3,000 on $50,000; +$1.50 on $20/h | $53,000 (6%); $21.50 (7.5%), $44,720/yr | same | python3 |
| $50,000 + 3% per hour/month/week | $24.7596, $4,291.67, $990.38 | same | python3 |
| $25/h + 3.5%, 37.5 h x 48 wk | $46,575/yr | same | python3 |
| $55,000 at 2,087 hours | $26.3536/h | same | OPM + python3 |
| cut to $48,000; 0% raise; $1bn + 2.5% | -4% with note; $50,000; $1,025,000,000 | same | python3 |
| blank, zero, missing raise or new pay, cut over 100%, bad hours | friendly messages; 40 x 52 fallback | same | rule |

## Mismatches and fixes
None.

## Not verified
- Gross pay only; tax on the raise is not worked out (the page says so).
