# Verification: factor-calculator

Checked 2026-12-31. Test file: `tests/factor-calculator.test.mjs` (10 cases, all PASS). Shape check: ok.

## Sources opened (2026-12-31)
- CalculatorSoup Factors Calculator https://calculatorsoup.com/calculators/math/factors.php : factors and pairs of 48, pairs of 18 by trial division to √18, factors of 16, signed pairs of −6.
- Cuemath, Factors of 36 https://www.cuemath.com/numbers/factors-of-36 : positive and negative factors and pairs of 36, 36 = 2² × 3², sum 91. (Its "points to remember" box wrongly lists 24; the main text is right and was used.)
- Wikipedia, Trial division https://en.wikipedia.org/wiki/Trial_division (method).
- Calculator.net Factor Calculator was opened but its fetched text had no results and an incomplete list for 30, so it was not used.

## Cases (expected vs engine)
| Case | Expected (source) | Engine |
| --- | --- | --- |
| 48 | 10 factors; pairs 1×48 … 6×8 (CS) | same |
| 18; 16 | pairs 1×18, 2×9, 3×6; 1, 2, 4, 8, 16 (CS) | same |
| −6 | (1, −6), (−1, 6), (2, −3), (−2, 3) (CS) | same |
| 36 with negatives | ±1 … ±36, 2² × 3², sum 91, negative pairs (Cuemath) | same; perfect square noted |
| 6, 28, 12, 97 | 6 and 28 perfect (python), 12 abundant, 97 prime | same |
| 8,648,640 | 448 factors, sum 40965120 (python brute force) | same; table capped at 60 pairs with note |
| 2^53 − 1 | 8 factors from primes 6361, 69431, 20394401 (python) | same |
| 963761198400 | 6720 factors, sum 5531765944320 (python from exponents) | same; list capped at 1000 |
| 1; 0 | factor 1; message | same |
| blank, 4.5, text, 2^53 | message | same |

## Mismatches and fixes
None in values. Negative-number "type" now says it refers to the number's size.

## Not verified / limits
- Limit 2^53 − 1. The list shows at most 1,000 factors and the table 60 pairs; counts and sums cover all factors.
