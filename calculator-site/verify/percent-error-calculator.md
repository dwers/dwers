# Verification: percent-error-calculator

Checked 2026-12-31. Test file: `tests/percent-error-calculator.test.mjs` (12 cases, all PASS). Exact string comparison of the rounded display.

## Sources opened (2026-12-31)
- Calculator.net Percent Error Calculator https://calculator.net/percent-error-calculator.html : |Vobserved − Vtrue| / Vtrue × 100%;
  example 56.891 vs 62.327 → difference 5.436 → 8.722%.
- UMass Amherst Physics 132 lab manual https://openbooks.library.umass.edu/p132-lab-manual/chapter/percent-uncertainty/ :
  (measured − true) / true × 100 = percent error (the signed form). No worked example for percent error on that page.

## Cases (expected vs engine)
| Case | Expected (source) | Engine |
| --- | --- | --- |
| 56.891 vs 62.327, 3 places | 8.722%, difference 5.436 (CN) | 8.722%, −5.436 |
| same, 4 places | 8.7217% (Python decimal) | 8.7217% |
| 9.6 vs 9.81 | 2.1407%, signed −2.1407% (Python decimal; UM signed form) | same |
| 105 vs 100 | 5%, signed +5% (Python) | same |
| 0 vs 5 | 100%, signed −100% (Python) | same |
| −9 vs −10 | 10%, signed +10% (Python, divided by \|true\|) | same |
| 1e20 vs 3e20 | 66.6667% (Python decimal) | same |
| 3.14 vs 3.14159 | 0.0506% (Python decimal) | same |
| 2.5 vs 2.5 | 0% | 0% |
| true value 0; blank | friendly message | message |

## Mismatches and fixes
None.

## Not verified
- Calculator.net and UMass divide by the true value itself; this engine divides by |true| so the signed error still means above/below when the true value is negative. For positive true values (the usual case) the results are identical. Stated in META.assumptions.
