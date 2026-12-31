# Verification: gcf-calculator

Checked 2026-12-31. Test file: `tests/gcf-calculator.test.mjs` (11 cases, all PASS). Shape check: ok.

## Sources opened (2026-12-31)
- Wikipedia, Euclidean algorithm https://en.wikipedia.org/wiki/Euclidean_algorithm : worked example 1071 and 462 (steps 1071 = 2 × 462 + 147, 462 = 3 × 147 + 21, 147 = 7 × 21 + 0; GCD 21) and gcd(a, b, c) = gcd(a, gcd(b, c)).
- Calculator.net GCF Calculator https://www.calculator.net/gcf-calculator.html : GCF(16, 88, 104) = 8 by prime factors; GCF(268442, 178296) = 2 with the remainder chain 90146, 88150, 1996, 326, 40, 6, 4, 2, 0; GCF(268442, 178296, 66888) = 2.

## Cases (expected vs engine)
| Case | Expected (source) | Engine |
| --- | --- | --- |
| 1071, 462 | 21 and the three steps (Wikipedia) | same |
| 16, 88, 104 | 8, common 2³ (CN) | same |
| 268442, 178296 | 2, remainders 90146 … 2, 0 (CN) | same |
| 268442, 178296, 66888 | 2 (CN) | 2 |
| 8, 15 | 1, coprime (python math.gcd) | same |
| 100 multiples of 7919 | 7919 (python) | 7,919 |
| 12345678901234567890, 98765432109876543210 | 900000000090 (python) | same |
| 2^100·3^50, 2^80·3^70·5 | 48-digit value (python) | same |
| 500-digit 9…9 and 8…87 | 3 (python); table ≤ 60 rows | same |
| −12, 18 / 0, 12 | 6 / 12 (python) | same |
| blank, one number, all zeros, 2.5, text | friendly message | same |

## Mismatches and fixes
None in values. Euclid rows were first shown with an empty step label; now numbered "Step 1, 2, ...".

## Not verified / limits
- Calculator.net writes Euclid's steps as subtractions; this calculator writes them as divisions (a = q × b + r). The remainders match.
- Limits: 100 numbers, 500 digits each; at most 60 working rows (long Euclid chains are cut with a note). Prime-factor steps only when every number is at most 10^12.
