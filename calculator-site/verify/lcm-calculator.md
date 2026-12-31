# Verification: lcm-calculator

Checked 2026-12-31. Test file: `tests/lcm-calculator.test.mjs` (11 cases, all PASS). Shape check: ok.

## Sources opened (2026-12-31)
- Calculator.net LCM Calculator https://www.calculator.net/lcm : LCM(18, 26) by listing multiples (234); LCM(21, 14, 38) by prime factors (3 × 7, 2 × 7, 2 × 19 → 798) and by the GCF method (LCM(14, 38) = 266, LCM(266, 21) = 798).
- OpenStax Prealgebra 2e, section 2.5 https://openstax.org/books/prealgebra/pages/2-5-prime-factorization-and-the-least-common-multiple : LCM(12, 18) = 36, LCM(15, 18) = 90, LCM(50, 100) = 100, LCM(15, 20) = 60.
- Wikipedia, Euclidean algorithm https://en.wikipedia.org/wiki/Euclidean_algorithm : GCD by repeated division (used inside LCM = a × b ÷ GCF).

## Cases (expected vs engine)
| Case | Expected (source) | Engine |
| --- | --- | --- |
| 18, 26 | 234 (CN) | 234 |
| 21, 14, 38 | 798; rows 3 × 7, 2 × 7, 2 × 19 (CN) | same |
| 12, 18 / 15, 18 / 50, 100 / 15, 20 | 36 / 90 / 100 / 60 (OpenStax) | same |
| 12, 18, 30 | LCM 180, GCF 6 (python math.lcm, math.gcd) | same |
| 1 to 50 | 3099044504245996706400 (python) | same |
| two 30-digit numbers | 13548070124980948012498094801236261410 (python) | same |
| 2^64, 3^40, 10^30 | 60-digit value from python math.lcm | same; factor steps skipped with note |
| 999999999989, 999999999959 | 999999999948000000000451 (python) | same, both shown as prime |
| −4, 6 | 12 (python math.lcm) | 12 |
| 0, 5 | 0 (python math.lcm) | 0 with note |
| blank, one number, 1.5, text, 101 numbers | friendly message | same |

## Mismatches and fixes
- Test first expected commas in a 22-digit answer; the engine shows numbers over 18 digits without commas (easier to copy). The test was corrected; the value was right.

## Not verified / limits
- Limits: 100 numbers, 500 digits each. Prime-factor steps only when every number is at most 10^12 (6k±1 trial division); the LCM itself is always exact via Euclid. The table lists at most 25 factorizations and 30 pairwise steps.
