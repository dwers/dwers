# Verification: ratio-calculator

Checked 2026-12-31. Test file: `tests/ratio-calculator.test.mjs` (15 cases, all PASS). Exact string comparison.

## Sources opened (2026-12-31)
- Newcastle University maths support, Ratios https://www.mas.ncl.ac.uk/ask/numeracy-maths-statistics/numeracy/ratios.html :
  16:4 → 4:1; 75:45:30:60 → 5:3:2:4; 9:14 = 1 : 14/9; £64 in 5:3 → £40 and £24 (8 parts of £8); 12 m³ in 3:2:1 → 6 m³ gravel.
- Calculator.net Ratio Calculator https://calculator.net/ratio-calculator.html : A:B = C:D form (no worked numbers); cake 1:2:3 × 5 = 5:10:15.

## Cases (expected vs engine)
| Case | Expected (source) | Engine |
| --- | --- | --- |
| 16:4 | 4:1 (NCL) | 4:1 |
| 75:45:30:60 | 5:3:2:4 (NCL) | 5:3:2:4 |
| 9:14 as 1:n | 1 : 14/9 (NCL) | 1 : 14/9 |
| 1.5:2.5 | 3:5 (Python Fraction) | 3:5 |
| 1/2:1/3 | 3:2 (Python) | 3:2 |
| 123456789000:987654321000 | 13717421:109739369 (Python math.gcd) | same |
| 0:5 | 0:1 | 0:1 |
| 3:4 = 6:? | 8 (Python) | 8 |
| 3:7 = 5:? | 35/3 = 11.(6) (Python) | 35/3 (11.(6)) |
| 1:2:3 × 5 | 5:10:15 (CN) | 5 : 10 : 15 |
| 2:3 × 0.6 | 1.2 : 1.8 (Python) | same |
| 64 in 5:3 | 40 : 24, one part 8 (NCL) | same |
| 12 in 3:2:1 | first share 6 (NCL) | 6 |
| 100 in 1:2 | 100/3 and 200/3 (Python) | same, with 33.(3) and 66.(6) |
| blank, one term, 0:0, A = 0, missing C | friendly message | message |

## Mismatches and fixes
- The 1 : n line first showed 1.555556 for 9:14; changed to show the exact fraction (14/9) when the decimal does not end, to match NCL.
- The BBC Bitesize source first planned could not be opened from search results; replaced with the Newcastle University page.

## Not verified
- Calculator.net's page has no worked A:B = C:D example; the proportion cases rely on Python and the cross-product rule.
