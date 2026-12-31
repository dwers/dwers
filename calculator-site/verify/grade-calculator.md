# Verification: grade-calculator

Checked 2026-12-31. Test file: `tests/grade-calculator.test.mjs` (12 cases, all PASS).

## Sources opened (2026-12-31)
- University of Calgary Student Success Centre, How to calculate your grades (tip sheet): weighted example 12 + 12 + 15 + 16 = 55 of 70 points. https://www.ucalgary.ca/sites/default/files/teams/23/How%20to%20Calculate%20your%20Grades%20Tip%20Sheet.pdf
- Indiana University High School handbook, grading scale: 97-100 A+, 93-96 A, 90-92 A-, 87-89 B+, 83-86 B, 80-82 B-, 77-79 C+, 73-76 C, 70-72 C-, 67-69 D+, 63-66 D, 60-62 D-, 0-59 F. https://handbook.iuhighschool.iu.edu/grades/grades.html
- College Board BigFuture (A 90-100, B 80-89, C 70-79): confirms the 10-point bands. https://bigfuture.collegeboard.org/plan-for-college/get-started/how-to-convert-gpa-4.0-scale

## Cases (expected vs engine)
| Case | Expected | Source | Engine |
| --- | --- | --- | --- |
| UCalgary 4 items, weights 15/15/20/20 | 55/70 = 78.571%, C+ | UCalgary + IUHS | 78.571, C+ |
| 92 x 20, 81 x 50 | 84.142857, B | python3 | same |
| No weights 100, 90, 80, 70 | 85, B | python3 | same |
| 88/10, 0/30, 95/60 | 65.8, D | python3 | same |
| 105/20, 98/80 (extra credit) | 99.4, A+ | python3 | same |
| 93.5/25, 71.2/25, 66/50 | 74.175, C | python3 | same |
| Letter boundaries 97, 96.99, 93, 90, 89.6, 87, 80, 70, 60, 59.99, 0 | A+, A, A, A-, B+, B+, B-, C-, D-, F, F | IUHS | same |
| Single 0 score | 0%, F | IUHS | same |
| Weights add to 70 | "so far" note | design | same |
| Score without weight among weighted | left out + note | design | same |
| 10 rows, weight 1e9 each | 72.5 | python3 | same |
| Blank / negative | dash, no throw | contract | same |

## Mismatches and fixes
- One test had the UCalgary expected value as a fraction (0.7857) instead of a percent; the test was corrected to 78.571%. The engine was not changed.

## Not verified
- Letter-grade cut-offs vary between schools and teachers (some round first, some use 94/90 bands without A+). The scale used is the IU High School one, stated in the assumptions.
