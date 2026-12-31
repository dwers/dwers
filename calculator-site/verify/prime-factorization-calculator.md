# Verification: prime-factorization-calculator

Checked 2026-12-31. Test file: `tests/prime-factorization-calculator.test.mjs` (12 cases, all PASS). Shape check: ok.

## Sources opened (2026-12-31)
- Calculator.net Prime Factorization Calculator https://calculator.net/prime-factorization-calculator.html : trial division of 820 (820 ÷ 2 = 410, 410 ÷ 2 = 205, 205 ÷ 5 = 41 → 2² × 5 × 41) and a table of factorizations from 2 to 150 and hundreds to 1000.
- OpenStax Prealgebra 2e 2.5 https://openstax.org/books/prealgebra/pages/2-5-prime-factorization-and-the-least-common-multiple : 48 = 2⁴·3, 84 = 2²·3·7, 120 = 2³·3·5.
- Wikipedia Trial division https://en.wikipedia.org/wiki/Trial_division : test divisors up to √n, skipping multiples of 2 and 3 is an optimization; 70 = 2 × 5 × 7.

## Cases (expected vs engine)
| Case | Expected (source) | Engine |
| --- | --- | --- |
| 820 | 2² × 5 × 41, ladder steps (CN) | same |
| 60, 121, 1000, 97 | 2² × 3 × 5, 11², 2³ × 5³, prime (CN table) | same |
| 48, 84, 120 | 2⁴ × 3, 2² × 3 × 7, 2³ × 3 × 5 (OpenStax) | same |
| 70 | 2 × 5 × 7 (Wikipedia) | same |
| divisors of 120; divisor sum of 820 | 16; 1764 (python) | same |
| 600851475143; 1,000,000 | 71 × 839 × 1471 × 6857; 2⁶ × 5⁶ (python) | same |
| 2^40 | 2⁴⁰ (python) | same |
| 2^53 − 1 | 6361 × 69431 × 20394401 (python) | same |
| 9007195909437503 | 94906247 × 94906249 (python) | same, about 0.4 s |
| 9007199254740881 | prime (python) | prime, about 0.4 s |
| −12, 0, 1 | −1 × 2² × 3; no factorization | same |
| blank, 12.5, text, 2^53, 1e20 | friendly message | same |

Extra check (not in the test file): 400 random numbers below 10^10 factored by the engine and by a python trial-division script; all matched.

## Mismatches and fixes
None.

## Not verified / limits
- Upper limit is 9,007,199,254,740,991 (2^53 − 1), a little above the 10^15 asked for; larger numbers get a message. The worst case (two primes near 9.5 × 10^7) took about 0.4 s in Node 22; a slow phone may take a few seconds.
