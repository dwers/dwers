# Verification: rounding-calculator

Checked 2026-12-31. Test file: `tests/rounding-calculator.test.mjs` (21 cases, all PASS). Exact string comparison.
Rounds the exact typed decimal with BigInt arithmetic (shared toolkit in engines/fraction-calculator.js).

## Sources opened (2026-12-31)
- Calculator.net Rounding Calculator https://calculator.net/rounding-calculator.html : definitions and examples of half up (toward +∞),
  half down (toward −∞), ceiling, floor, half to even, half to odd, half away from zero, half toward zero, and rounding to 1/8.
  (Its half-even example "−8.5 ⇒ 8" is a typo on the page; not used.)
- Python decimal documentation https://docs.python.org/3/library/decimal.html : ROUND_HALF_UP = ties away from zero,
  ROUND_HALF_DOWN = ties toward zero, ROUND_HALF_EVEN, ROUND_CEILING, ROUND_FLOOR, ROUND_DOWN = toward zero; example 7.325 → 7.32 with ROUND_DOWN.

## Cases (expected vs engine)
| Case | Expected (source) | Engine |
| --- | --- | --- |
| 1.005, 2 places, half away | 1.01 (Python decimal; float round gives 1.0) | 1.01 |
| 2.675 / 2.665 half even | 2.68 / 2.66 (Python) | same |
| half up (+∞) −5.50, −5.51, −5.49 | −5, −6, −5 (CN) | same |
| half down (−∞) −5.50, −5.51, −5.49 | −6, −6, −5 (CN) | same |
| ceiling −5.01, −5.99, 5.01; floor −5.01, 5.99 | −5, −5, 6; −6, 5 (CN) | same |
| half even 5.5, 6.5, −7.5; away −5.5; toward zero 5.5, −5.5 | 6, 6, −8; −6; 5, −5 (CN) | same |
| truncate −2.9; floor −2.1; ceiling −2.9 | −2; −3; −2 (Python) | same |
| nearest 1/8: 15.65, 15.70, 15.80 | 15.625, 15.75, 15.75 (CN) | same |
| 1234 to 2 sf | 1.2E+3 (Python Context prec=2) | 1200 and 1.2 × 10³ |
| 0.004567 to 2 sf; 9.996 to 3 sf | 0.0046; 10.0 (Python) | same |
| 7.3 to nearest 0.5; 1234.5 to nearest 100 | 7.5; 1200 (Python) | same |
| 2.396 to nearest 0.01 | 2.40 | 2.40 |
| 7.325 truncated to 2 places | 7.32 (Python docs) | 7.32 |
| 123456789012345678901234567890.5 half even | ...890 (Python, prec 60) | same |
| 0 to 3 sf; 2/3 to 4 places | 0; 0.6667 | same |
| −0.0001 to 2 places | Python prints −0.00 | 0.00 (sign of zero dropped on purpose) |
| "abc", 0 sf, blank, multiple 0 | friendly message | message |

## Mismatches and fixes
- Nearest 0.5 first showed 7.0 and nearest 1/8 showed 15.750; changed so only 0.1, 0.01 ... keep fixed decimals and other multiples drop trailing zeros.
- Error text for a bad number said "not a fraction"; changed to "not a number".

## Not verified
- "Half up" has two meanings for negative numbers; both are offered and labelled (away from zero = Python ROUND_HALF_UP / Excel ROUND; toward +∞ = Calculator.net).
- Significant-figure counts above 1,000 and decimal places above 1,000 are refused (cap).
