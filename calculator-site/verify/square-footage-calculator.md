# Verification: square-footage-calculator

Checked 2026-12-31. Test file: `tests/square-footage-calculator.test.mjs` (14 cases, all PASS).

## Sources opened (2026-12-31)
- NIST Handbook 44 (2026), Appendix C, General Tables of Units of Measurement https://www.nist.gov/document/2026-nist-handbook-44-appendix-c : 1 international foot = 0.3048 m exactly; 1 sq ft = 0.092 903 04 sq m; 1 sq yd = 9 sq ft = 0.836 127 36 sq m exactly.
- Shape formulas (rectangle l x w, circle pi r², triangle base x height / 2) are standard geometry; checked numerically with python3.

## Cases (expected vs engine)
| Case | Expected (source) | Engine |
| --- | --- | --- |
| 12 x 10 ft rectangle | 120 sq ft; 11.1483648 sq m; 13.3333 sq yd (NIST factors, python3) | same |
| 4 x 5 m (unit switch) | 20 sq m; 215.2782 sq ft; 23.9198 sq yd (python3) | same |
| Circle 10 ft across | 78.5398 sq ft (python3 math.pi*25) | same |
| Triangle 6 m base, 4 m height | 12 sq m; 129.1669 sq ft | same |
| 12x15 rect + 8 ft circle + 10x6 triangle, 10% waste | 260.2655 sq ft; 286.2920 with waste; buy 287 | same |
| 20 x 15 ft + 10% at $30/sq yd | 36.67 -> 37 sq yd; $1,110 | same |
| 4 x 5 m + 15% at €20/sq m | 23 sq m; €460 | same |
| 12 x 10 ft priced per sq m at 25 | 11.15 -> 12 sq m; 300 | same |
| 1,000,000 x 1,000,000 ft | 9.290304e10 sq m | same |
| Over 10,000,000 cap; zero; blank; missing width; negative/text | friendly message or 0, no throw | same |

## Mismatches and fixes
- First version always rounded the amount to buy in square feet; changed so that with no price it rounds in the unit the sizes were entered in, and with a price in the unit the price is per.

## Not verified
- No independent online calculator page was read; all expected values are python3 computations of the standard formulas with NIST's exact factors.
- Feet and inches are entered as decimal feet (10 ft 6 in = 10.5), not as two separate boxes.
