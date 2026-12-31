# Verification: gpa-calculator

Checked 2026-12-31. Test file: `tests/gpa-calculator.test.mjs` (13 cases, all PASS).

## Sources opened (2026-12-31)
- UC Santa Cruz General Catalog, Grade points: A+ 4.0, A 4.0, A- 3.7, B+ 3.3, B 3.0, B- 2.7, C+ 2.3, C 2.0, C- 1.7, D+ 1.3, D 1.0, D- 0.7, F 0. https://catalog.ucsc.edu/en/current/general-catalog/undergraduate-information/undergraduate-academic-program/evaluating-academic-performance/grade-points
- Same values at HWS https://www.hws.edu/offices/registrar/gpa.aspx and CCNY https://www.ccny.cuny.edu/registrar/calculate-your-gpa
- Cornell Courses of Study, Exams and grading: A+ = 4.3 (the option). https://catalog.cornell.edu/enrollment-credit-requirements/exams-grading/
- UNC-Chapel Hill Registrar worked example (2.635). https://registrar.unc.edu/academic-services/grades/how-to-calculate-your-grade-point-average
- Old Dominion University worked example (34 / 15, shown as 2.26 truncated) and the cumulative rule (total points ÷ total credits, not an average of terms). https://www.odu.edu/academics/academic-records/grades/gpa-calculator
- College Board BigFuture, How to convert your GPA to a 4.0 scale (A 4, B 3, C 2; example 3.4). https://bigfuture.collegeboard.org/plan-for-college/get-started/how-to-convert-gpa-4.0-scale
- For comparison, Pitt (A- 3.75) https://registrar.pitt.edu/sites/default/files/pdf/Grading%20System.pdf uses other plus/minus values; this is mentioned in the assumptions.

## Cases (expected vs engine)
| Case | Expected | Source | Engine |
| --- | --- | --- | --- |
| UNC 7 courses | 44.80 / 17 = 2.635 | UNC | 2.63529 |
| HWS 3 graded + 1 credit-only | 10 / 3 = 3.330 | HWS | 3.33333 |
| CCNY 24 credits | 72 / 24 = 3.00 | CCNY | 3.00 |
| ODU 15 credits | 34 / 15 = 2.2667 (2.26 truncated) | ODU | 2.26667 |
| Three A, one B, one C | 3.4 | College Board | 3.4 |
| A+ 4.3 option: A+ 3, A- 4, B 3 | 3.67 | python3 | 3.67 |
| A+ default 4.0 | 4.0 | UCSC | 4.0 |
| Cumulative 3.2/45 + 10 new credits | 3.212727 | python3 | 3.212727 |
| Cumulative 0.0/10 + A 3 | 0.923077 | python3 | 0.923077 |
| Cumulative 3.9/100 + F 3 | 3.786408 | python3 | 3.786408 |
| No complete course | dash, waits | contract | dash |
| Half-filled course | left out with a note | design | same |
| Current GPA 5 on a 4.0 scale | refused with a note | design | same |

## Mismatches and fixes
- ODU truncates GPAs; the engine rounds to 2 decimals (2.27 for 34/15). Kept rounding, and the assumptions say some schools truncate.
- First draft gave GPA lines unit '' which the page would have shown as money; changed to text lines.

## Not verified
- Plus/minus point values vary by school (e.g. Pitt A- 3.75, Memphis A- 3.84 seen in search results); only the common 0.3/0.7 scale is offered.
- Weighted (honors/AP) GPAs are not covered.
