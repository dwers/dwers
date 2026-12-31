# Verification: big-number-calculator

Checked 2026-12-31. Test file: `tests/big-number-calculator.test.mjs` (19 cases, all PASS). Engine started by an earlier helper; reviewed and kept, with one wording fix (rounding of negative halves).

## Sources opened (2026-12-31)
- Calculator.net Big Number Calculator https://www.calculator.net/big-number-calculator.html : operations (+, −, ×, ÷, X^Y, √X, MOD, …), a precision setting for digits after the decimal point, and E-notation input such as 3.5e19. The page has no worked examples.
- Wikipedia, Euclidean algorithm https://en.wikipedia.org/wiki/Euclidean_algorithm : division with remainder; quotient and remainder exist and are unique (remainder non-negative and less than |divisor| in the mathematical form).

## Independent check
Every expected value is printed by Python 3 (arbitrary-precision int, and `decimal` with prec=200 and ROUND_HALF_UP). The exact python3 command is in the comment above each case.

| Case | Expected (python3) | Engine |
| --- | --- | --- |
| 30-digit X + Y | 1111111110111111111011111111100 | same |
| X − Y | -864197532086419753208641975320 | same |
| X × Y | 121932631137021795226185032733622923332237463801111263526900 | same |
| 1 ÷ 7, 50 places | 0.14285714285714285714285714285714285714285714285714 | same |
| 2 ÷ 3, 20 places | 0.66666666666666666667 | same |
| −7 ÷ 2, 0 places | −4 (ROUND_HALF_UP) | −4 |
| √2, 100 places | 1.41421356…276415727 (100 places) | same |
| 2^1000 | 302 digits, starts 10715086071862673209, ends 24386837205668069376 | same |
| 2^−10 | 0.0009765625 | same |
| (10^100 + 7) mod 97 | 16 | 16 |
| −17 mod 5 | truncated −2; floored 3 | −2; 3 |
| 3.5e19 + 1 | 35000000000000000001 | same |
| 0.1 − 12345678901234567890.25 | −12345678901234567890.15 | same |
| 500 nines × 500 eights | 1000 digits, 888888888888888…111111111111112 | same |
| 99^99 | 198 digits | 198 |
| √−16 | 4 (shown as 4 i, exact) | 4 i, Exact |
| 0^0, 0 × Y | 1, 0 | 1, 0 |
| Blank X, "abc", ÷0, mod 0, 0^−1, 7^1000000, blank Y | friendly message, display "–" | same |

## Limits (caps so nothing hangs)
Inputs up to 1,000 digits, E-notation exponent ±10,000, up to 1,000 decimal places, powers up to |Y| = 1,000,000 and about 200,000 result digits (9^209000 took about 0.2 s in Node 22). Results over 20,000 characters show in scientific notation only.

## Mismatches and fixes
None in the numbers. The assumption now says halves round away from zero (−3.5 → −4), which is what the engine and Python's ROUND_HALF_UP do.

## Not verified
- No outside calculator page with worked big-number results could be read; Python is the independent check.
