# Verification: payback-period-calculator

Checked 2026-12-31. Test file: `tests/payback-period-calculator.test.mjs` (11 cases, all PASS).

## Sources opened (2026-12-31)
- ACCA technical article "Discounted payback" https://www.accaglobal.com/gb/en/student/exam-support-resources/foundation-level-study-resources/ffm/ffm-technical-articles/discounted-payback.html : $40,000 cost, $17,500 a year; payback 2 years 3 months with cash during the year (5,000 / 17,500 x 12 months), 3 years with year-end cash; delayed-inflow variant 4 years 3 months / 5 years; discounted payback at 10% with year-end cash 3 years. (The article's table misprints the variant's cost as 400,000; its text and running totals use 40,000.)
- Calculator.net Payback Period https://www.calculator.net/payback-period : $100 cost, $20 a year, payback 5 years; discounted at 10% it gives 7.27 years from a continuous log formula.

## Cases (expected vs engine)
| Case | Expected | Source | Engine |
| --- | --- | --- | --- |
| 40,000; 17,500 x 3; even | 2.2857 yr, "2 years 3 months" | ACCA | 2.2857, same text |
| same, year end | 3 yr simple, 3 yr discounted at 10% | ACCA | 3, 3 |
| same, discounted 10%, even | 2.7322857 yr | python | 2.7322857 |
| 0, 0, 17,500 x 3 | 4 yr 3 mo even, 5 yr year end; discounted not reached | ACCA + python | same |
| 100; 20 every year | simple 5 yr | Calculator.net | 5 |
| same, discounted 10% | 7.282056 yr (interpolated) | python | 7.282056 |
| 2.5bn; 400m x 20; 7.5% | 6.25 / 8.752893 yr | python | same |
| 1,000; 300 x 5; 0% | 3.3333 yr both, "3 years 4 months" | python | same |
| zero cost; never repaid; later dip; blanks; bad text | 0 yr; "Not reached"; note; messages | rule | as expected |

## Mismatches and fixes
None in the engine. Calculator.net's discounted 7.27 years comes from a continuous-cash formula; this engine uses ACCA's year-by-year discounting with interpolation (7.28). Explained in the FAQ.

## Not verified
- ACCA does not show a discounted payback with interpolation; that case is checked by a separate Python calculation only.
