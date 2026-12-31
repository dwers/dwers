# Verification: sample-size-calculator

Checked 2026-12-31. Test file: `tests/sample-size-calculator.test.mjs` (11 cases, all PASS).

## Sources opened (2026-12-31)
- Penn State STAT 506 Lesson 2 https://online.stat.psu.edu/stat506/Lesson02 : n ≈ z²p̂(1−p̂)/d²; with finite population correction n = N p̂(1−p̂) / ((N−1)d²/z² + p̂(1−p̂)); Example 2.4 (d = 0.03, 95%): p̂ 0.22 → 732.47 → 733; p = 0.5 → 1067.11 → 1068.
- NIST/SEMATECH e-Handbook 7.2.4.1 https://itl.nist.gov/div898/handbook/prc/section2/prc241.htm : normal-approximation interval p̂ ± z√(p̂(1−p̂)/n), the basis of the margin-of-error formula. (NIST 7.2.4.2 covers sample sizes for hypothesis tests, a different problem, so it was not used.)
- NIST/SEMATECH e-Handbook 1.3.6.7.1 https://itl.nist.gov/div898/handbook/eda/section3/eda3671.htm : z critical values.
- Calculator.net Sample Size Calculator https://www.calculator.net/sample-size-calculator.html : text example 95%, 5%, 0.5, unlimited → at least 385; describes the (N−n)/(N−1) correction factor.

## Cases (expected vs engine)
| Case | Expected | Source | Engine |
| --- | --- | --- | --- |
| 95%, ±5%, 50%, unlimited | 385 (n₀ 384.1458821) | CN + python3 | 385, 384.1458821 |
| 95%, ±3%, 50% | 1068 | PSU | 1068 |
| 95%, ±3%, 22% | 733 (n₀ 732.4381) | PSU + python3 | 733 |
| 95%, ±1% | 9604 | python3 | 9604 |
| 95%, ±5%, N 500 | 218 (217.4872181) | python3 | 218 |
| 99%, ±2%, 10%, N 1e6; 80%, ±5%, N 100 | 1491; 63 | python3 | 1491; 63 |
| 99.9%, ±0.1%; table row 95% | 2,706,892; 960,365 | python3 | match |
| margin n 1000; n 1068 (95%, 50%) | ±3.0989752%; ±2.9986962% | python3 | match |
| margin n 400, N 2000, 30%, 90%; n 1e9 at 99% | ±3.3717899%; ±0.0040727% | python3 | match |
| n = N | 0 + note | definition | match |
| blank, p 0, n > N, n 10.5, margin 100 | friendly messages | contract | match |

## Mismatches and fixes
- One test first expected the wrong table row value (my own arithmetic slip, 384,146 instead of 960,365 for ±0.1%); recomputed in Python and corrected the test. The engine was right.

## Not verified / notes
- The engine uses the exact z (1.959964) rather than 1.96, so in rare cases it can differ by one from a calculator that uses 1.96. All the published examples above still match.
- The page's main box takes the margin of error (sample size mode) or the sample size (margin mode); its label says so.
