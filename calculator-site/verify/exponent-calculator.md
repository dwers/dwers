# Verification: exponent-calculator

Checked 2026-12-31. Test file: `tests/exponent-calculator.test.mjs` (18 cases, all PASS). Exact string comparison; irrational answers to 12 significant figures (Python '%.12g').
Exact answers use BigInt fractions (shared toolkit in engines/fraction-calculator.js) up to 20,000 digits.

## Sources opened (2026-12-31)
- OpenStax College Algebra 1.2 https://openstax.org/books/college-algebra/pages/1-2-exponents-and-scientific-notation : product, quotient and power rules; 2³ · 2⁴ = 2⁷ = 128.
- OpenStax College Algebra 2e 1.3 https://openstax.org/books/college-algebra-2e/pages/1-3-radicals-and-rational-exponents :
  a^(m/n) = (a^(1/n))^m; 343^(2/3) = 49; principal nth root has the sign of a, (−3)⁵ = −243; "If the index n is even, then a cannot be negative."

## Cases (expected vs engine)
| Case | Expected (source) | Engine |
| --- | --- | --- |
| 2^7 | 128 (OS1) | 128 |
| 343^(2/3) | 49 (OS3) | 49 |
| (−3)^5 | −243 (OS3) | −243 |
| (−8)^(1/2) | not real (OS3) | message |
| (−8)^(1/3) | −2 (Python (−2)**3 = −8) | −2 |
| 2^−3 | 1/8 = 0.125 (Python Fraction) | same |
| (2/3)^2 | 4/9 (Python) | 4/9 |
| 1.5^20 | 3325.25673007965087890625 (Python Fraction) | same (exact decimal line) |
| 2^0.5, 3^2.5, 2^(1/3) | 1.41421356237, 15.5884572681, 1.25992104989 (Python %.12g) | same |
| 2^64 | 18446744073709551616 (Python int) | 18,446,744,073,709,551,616 |
| 2^1000 | 302 digits, 1071508607186267320948425…837205668069376 (Python) | same; 1.07150860719 × 10³⁰¹ |
| 2^100000 | 9.990020930143845…E+30102 (Python decimal, prec 40) | 9.99002093 × 10³⁰¹⁰² |
| 10^−20 | 1e-20 | 1 × 10⁻²⁰ |
| 0^5, 0^0, 0^−1 | 0, 1 (convention, noted), undefined | same |
| x² = 9, x³ = −8, x^(1/2) = 3, x^(2/3) = 4, x² = −4 | ±3, −2, 9, ±8, none (Python checks) | same |
| 2^x = 32, 4^x = 8, 10^x = 0.001, (1/2)^x = 8, (−2)^x = −8 | 5, 1.5, −3, −3, 3 (Python; exact integer check 4³ = 8²) | same |
| 2^x = 10 | 3.32192809489 (Python log2) | same |
| blank, "x", base 1, positive base with negative result | friendly message | message |

## Mismatches and fixes
- Negative bases first showed as -8^(1/3) (reads as −(8^(1/3))); now shown in brackets, (−8)^(1/3).
- 10^−20 first showed as a long fraction; terminating answers now show as m × 10ⁿ or a decimal, with the fraction and exact decimal in the lines.
- The scientific-notation line for 2^64 printed the plain number; fixed.

## Not verified
- For exponents beyond 20,000 digits of answer, the mantissa comes from floating-point logarithms; the digit count shown is reduced (here 9) so that only reliable digits appear.
- Solving a^x = c reports an exact fraction only when it has a denominator up to 12 and checks exactly; other answers are rounded floating-point values.
- Decimal exponents are read exactly (0.333 = 333/1000), so a negative base with such an exponent is reported as not real; type 1/3 for a cube root.
