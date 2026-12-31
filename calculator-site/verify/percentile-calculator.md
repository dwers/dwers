# Verification: percentile-calculator

Checked 2026-12-31. Test file: `tests/percentile-calculator.test.mjs` (10 cases, all PASS).

## Sources opened (2026-12-31)
- Microsoft Support, PERCENTILE.INC https://support.microsoft.com/office/percentile-inc-function-680f9539-45eb-410b-9a5e-c1355e5fe2ed : k from 0 to 1 inclusive, interpolates when k is not a multiple of 1/(n − 1); example data 1, 3, 2, 4 with k = 0.3 gives 1.9.
- Microsoft Support, PERCENTRANK.INC https://support.microsoft.com/en-us/Excel/functions/percentrank-inc-function : data 13, 12, 11, 8, 4, 3, 2, 1, 1, 1; x = 2 → 0.333, 4 → 0.555, 8 → 0.666, 5 → 0.583 (3 significant digits by default); interpolates when x is not in the list.
- NIST/SEMATECH e-Handbook 7.2.6.2 Percentiles https://www.itl.nist.gov/div898/handbook/prc/section2/prc262.htm : p(N + 1) = k + d method; the alternative 1 + p(N − 1) is Hyndman–Fan R7, the method Excel uses; 12 wafer values give a 90th percentile of 95.1981 (N + 1)p and 95.1957 (R7).
- Wikipedia, Percentile https://en.wikipedia.org/wiki/Percentile : nearest rank = "the smallest value in the list such that at least P percent of the data is less than or equal to that value"; inclusive interpolation OR = PC × (N − 1) + 1.
- Wikipedia, Percentile rank https://en.wikipedia.org/wiki/Percentile_rank : (CF − 0.5F)/N, with worked counts 5 below + half of 2 equal → 60%, 9 below + half of 1 → 95%, 9 below → 90%.

## Cases
| Case | Expected (source) | Engine |
| --- | --- | --- |
| 1,3,2,4 p30 INC | 1.9 (Microsoft) | 1.9 |
| NIST wafers p90 | R7 95.1957 / (N+1)p 95.1981 (NIST); python 95.19568 / 95.19807 | same |
| 15,20,35,40,50 nearest rank P5,20,30,40,50,100 | 15,15,20,20,35,50 (python search with fractions from the Wikipedia definition) | same |
| 15..50 INC p40, p50 | 29, 35 (python statistics) | same |
| 10..80 quartiles, p0, p100 | 27.5, 45, 62.5, 10, 80 (python) | same |
| 1..100000 p99 | INC 99000.01, nearest 99000 (python) | same |
| 1e15..4e15 p25 | 1.75e15 (python) | same |
| PERCENTRANK.INC 2, 4, 8, 5 | 0.333, 0.555, 0.666, 0.583 (Microsoft; full 1/3, 5/9, 2/3, 7/12 by python fractions) | same |
| textbook rank 4, 7, 6 on 1,2,3,3,3,4,4,5,5,7 | 60%, 95%, 90% (Wikipedia counts) | same |
| outside range, blank, bad token, p = 120, single value, zeros | #N/A + textbook fallback; messages; 7; 0 | same |

## Mismatches and fixes
- A formatting bug (passing an array index as the digit count) crashed the steps table; fixed before the tests passed.

## Not verified / choices
- Wikipedia's percentile-rank page does not print its data set; the test list was built to have exactly the counts it describes.
- Excel truncates PERCENTRANK.INC to 3 digits (5/9 shows 0.555); the engine shows full precision and Excel's truncated value.
- Floating-point noise in p × N (e.g. 0.3 × 10) is snapped to the whole number before rounding up for the nearest rank.
