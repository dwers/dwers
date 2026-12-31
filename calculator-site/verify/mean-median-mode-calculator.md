# Verification: mean-median-mode-calculator

Checked 2026-12-31. Test file: `tests/mean-median-mode-calculator.test.mjs` (9 cases, all PASS).

## Sources opened (2026-12-31)
- NIST/SEMATECH e-Handbook 1.3.5.1 Measures of Location https://itl.nist.gov/div898/handbook/eda/section3/eda351.htm : mean ΣY/N; median = value at (N+1)/2 for odd N, average of positions N/2 and N/2+1 for even N; mode = most frequent value, not necessarily unique.
- NIST/SEMATECH e-Handbook 1.3.5.6 Measures of Scale https://itl.nist.gov/div898/handbook/eda/section3/eda356.htm : range = max − min.
- NIST Dataplot GEOMETRIC MEAN https://itl.nist.gov/div898/software/dataplot/refman2/auxillar/geommean.htm : (ΠXᵢ)^(1/n).
- NIST Dataplot HARMONIC MEAN https://itl.nist.gov/div898/software/dataplot/refman2/auxillar/harmmean.htm : n / Σ(1/Xᵢ).

## Cases (expected from python3 statistics; engine matches to 1e-9 relative)
| Case | Expected |
| --- | --- |
| 2,3,3,5,7,10 | mean 5, median 4, mode 3, range 8, sum 30, GM 4.2975746, HM 3.7278107 |
| 1,2,2,3,3,4 | modes 2 and 3, median 2.5, GM 2.2894285, HM 2.0571429 |
| 42,4,23,8,16,15 | mean 18, median 15.5, no mode, range 38, GM 13.9654968, HM 10.4995245; sorted table |
| 30, 60 | HM 40, GM 42.4264069 |
| 1.1, 0.9 | GM 0.9949874 |
| −5,0,5,10,10 | mean 4, median 5, mode 10; GM/HM withheld with note |
| 1e12, 2e12, 4e12 | GM 2e12, HM 1.7142857e12 |
| 1..99999 | mean 50000, median 50000 (no table over 60 values) |
| blank / bad token / single value 7 | friendly message; single value: mean 7, mode 7, range 0 |

## Mismatches and fixes
None.

## Not verified / choices
- NIST does not say what to report when every value appears once; the engine says "No mode", which matches Python's convention only in spirit (Python's multimode lists every value). A single value is reported as its own mode, as Python does.
- Geometric mean is computed as exp(mean of logs) to avoid overflow of the product.
