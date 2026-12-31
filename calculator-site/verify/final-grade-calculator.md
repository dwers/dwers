# Verification: final-grade-calculator

Checked 2026-12-31. Test file: `tests/final-grade-calculator.test.mjs` (11 cases, all PASS).

## Sources opened (2026-12-31)
- CalculatorSoup Final Grade Calculator: formula F = (G − (1 − w) x C) ÷ w; example C 85, G 90, w 0.40 -> 97.5%; reverse example C 91, F 88.6, w 0.15 -> G 90.64%. https://www.calculatorsoup.com/calculators/statistics/final-grade-calculator.php
- University of Calgary tip sheet: 55 of 70 points so far, final worth 30, goal 80 -> 25/30 = 83.33%. https://www.ucalgary.ca/sites/default/files/teams/23/How%20to%20Calculate%20your%20Grades%20Tip%20Sheet.pdf
- IU High School grading scale (for the letter table). https://handbook.iuhighschool.iu.edu/grades/grades.html

## Cases (expected vs engine)
| Case | Expected | Source | Engine |
| --- | --- | --- | --- |
| 85 -> 90, final 40% | 97.5% | CalculatorSoup | 97.5 |
| 91 -> 90.64, final 15% | 88.6% | CalculatorSoup (reverse) | 88.6 |
| 78.571 -> 80, final 30% | 83.33% | UCalgary | 83.333 |
| 70 -> 90, final 20% | 170% (best 76%) | python3 | same |
| 95 -> 80, final 25% | 35% (worst 71.25%) | python3 | same |
| 0 -> 60, final 50% | 120% | python3 | same |
| 88 -> 90, final 100% | 90% | python3 | same |
| 72.4 -> 77, final 35% | 85.542857% | python3 | same |
| 99.99 -> 97, final 1% | −199.01 (headline 0%, "even with 0%") | python3 | same |
| Letter table, CS example | A- 97.5%, A out of reach, D- 22.5% | python3 | same |
| Blank / 0 / 120% weight / negative | dash | contract | same |

## Mismatches and fixes
- My first test said D- would be "already reached" for the CS example; python3 gives 22.5%, so the test was wrong and was corrected. The engine was not changed.

## Not verified
- Courses that drop the lowest score, or need a minimum on the final to pass, are not modelled.
