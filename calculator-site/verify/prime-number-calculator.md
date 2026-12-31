# Verification: prime-number-calculator

Checked 2026-12-31. Test file: `tests/prime-number-calculator.test.mjs` (13 cases, all PASS).

## Sources opened (2026-12-31)
- Wolfram MathWorld, Prime Number https://mathworld.wolfram.com/PrimeNumber.html : a prime is a positive integer p > 1 whose only positive divisors are 1 and p; 1 is neither prime nor composite.
- Wikipedia, Miller–Rabin primality test https://en.wikipedia.org/wiki/Miller%E2%80%93Rabin_primality_test : "if n < 3317044064679887385961981, it is enough to test a = 2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, and 41" (Sorenson and Webster).
- Wolfram Functions Site https://functions.wolfram.com/NumberTheoryFunctions/Prime/03/01/0054 : Prime[1000000] = 15485863.
- OEIS A006988 https://oeis.org/A006988 : (10^n)-th prime: 2, 29, 541, 7919, 104729, 1299709, 15485863, ...

## Cases
| Case | Expected (source) | Engine |
| --- | --- | --- |
| 97 | prime, 25th, next 101, prev 89 (python sieve) | same |
| 600,851,475,143 | 71 × 8,462,696,833 (python) | same |
| 1, 0, −7, 2 | not prime ×3 (MathWorld), 2 prime | same |
| 1,000,000,007 and 2⁶¹ − 1 | prime (python Miller–Rabin) | Yes |
| 1,000,036,000,099 = 1,000,003 × 1,000,033 | composite with no factor below 10,000 | No |
| next prime after 2⁶⁴; previous below 10¹⁸ | 18446744073709551629; 999999999999999989 (python MR) | same |
| 2⁸⁹ − 1 | prime (python MR); above the deterministic bound | Yes (probable prime) |
| next prime after 10¹⁰⁰ − 1 | 10¹⁰⁰ + 267 (python MR, 25 bases) | same |
| range 1–100 | 25 primes, 2 … 97 (python sieve) | same |
| range 1,000,100 back to 1,000,000 | 1000003, 1000033, 1000037, 1000039, 1000081, 1000099 | same (ends swapped) |
| range 1–1,000,000 | 78,498 (python sieve), list capped at 500 | same |
| nth: 1, 100, 10,000, 1,000,000 | 2, 541, 104729, 15485863 (OEIS, Wolfram Functions, python) | same |
| caps / bad input | n > 1,000,000; width > 10M; end > 10¹²; 7.5; 101 digits; blank | messages |

## Mismatches and fixes
- None in the engine. One test first used 10¹⁰⁰ (101 digits), which is over the 100-digit cap; it now uses 10¹⁰⁰ − 1.

## Not verified / choices
- Above 3,317,044,064,679,887,385,961,981 a "Yes" is a probable prime (25 Miller–Rabin bases), and the page says so. "No" is always certain.
- For composites with no factor below 10,000 the engine does not give a factor; the prime-factorization calculator covers factoring.
