# Verification: flooring-calculator

Checked 2026-12-31. Test file: `tests/flooring-calculator.test.mjs` (11 cases, all PASS).

## Sources opened (2026-12-31)
- LL Flooring, How to measure and calculate square footage https://llflooring.com/b/education/flooring-basics/how-measure-and-calculate-square-footage-room : 12 x 10 ft bedroom = 120 sq ft; 10% waste = 132 sq ft; waste table 5% (laminate) to 15% (diagonal or custom).
- Inch Calculator, Flooring Calculator https://www.inchcalculator.com/flooring-calculator/ : area = length x width; add 10% for standard installs, 20% for diagonal, herringbone or parquet; round up to full boxes; cost = sq ft x price.
- NIST Handbook 44 (2027) Appendix C https://www.nist.gov/document/2027-hb-44-appendix-c : 1 sq ft = 0.092 903 04 sq m.

## Cases (expected vs engine)
| Case | Expected | Source | Engine |
| --- | --- | --- | --- |
| 12 x 10 ft, 10% | 120, 132 sq ft | LL Flooring | 120, 132 |
| 5% / 15% / 20% | 126 / 138 / 144 | LL Flooring, Inch | same |
| 22.5 sq ft boxes, $3.49/sq ft | 6 boxes, $471.15 (135 sq ft bought), 3 sq ft spare | python | same |
| 5 x 4 m, 10%, 2.13 sq m boxes, $45/box | 22 sq m, 11 boxes, $495 | python | same |
| 10 x 10 ft, 10%, 22 sq ft boxes | exactly 5 boxes | python fractions | 5 |
| 3.6 x 2.7 m + 1.5, 12% | 12.5664 sq m, buy 12.6; 135.2636 sq ft | python fractions + NIST | same |
| 0% waste | 120 | formula | 120 |
| 1,000 x 1,000 ft, 15%, 23.75 boxes | 48,422 boxes | python fractions | 48,422 |
| over 1e9 sq ft; box price with no coverage; blanks, zero, negative, text | messages / notes | rule | as expected |

## Mismatches and fixes
None. A float-noise guard keeps 110.00000000000001 sq ft from becoming a sixth box.

## Not verified
- No source gives a worked box count; box and cost cases are hand checks in Python.
- Rounding the area to buy to 1 sq ft or 0.1 sq m is this calculator's choice, not a published rule.
