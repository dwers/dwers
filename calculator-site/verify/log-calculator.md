# Verification: log-calculator

Checked 2026-12-31. Test file: `tests/log-calculator.test.mjs` (15 cases, all PASS).

## Sources opened (2026-12-31)
- Wolfram MathWorld, Logarithm https://mathworld.wolfram.com/Logarithm.html : log_b x is the exponent y with b^y = x, for x > 0 and base b > 0, b ≠ 1; change of base log_b x = log_n x / log_n b; ln is base e, log is base 10 in that article (advanced texts use log for ln).
- Lumen College Algebra, Use the change-of-base formula https://courses.lumenlearning.com/ivytech-collegealgebra/chapter/use-the-change-of-base-formula-for-logarithms/ : worked examples log_5 36 ≈ 2.2266 and log_2 10 ≈ 3.3219.

## Cases
| Case | Expected (source) | Engine |
| --- | --- | --- |
| log₅ 36 | 2.2266 (Lumen); 2.226565505118757 (python) | 2.22656550512 |
| log₂ 10 | 3.3219 (Lumen); 3.3219280948873626 (python) | 3.32192809489 |
| log₁₀ 1000, ln, log₂ | 3; 6.907755278982137; 9.965784284662087 (python) | same |
| ln 10 | 2.302585092994046 (python) | same |
| log₈ 4 | 2/3 (python 8**(2/3) ≈ 4) | 2/3 exact |
| log₀.₅ 8 | −3 (python) | −3 |
| log₁₀ 1e400, ln | 400; 921.0340371976182 (python on the integer 10**400) | same |
| ln e | 1 | 1 |
| 2^10, 10^−3, e^2.5 | 1024; 0.001; 12.182493960703473 (python) | same |
| b^4 = 81, b^3 = 10, b^−3 = 27/8 | 3; 2.154434690031884; 2/3 (python, fractions) | same |
| x ≤ 0, base 1, base −2, blank base, y = 0 in base mode, blank, "ten" | messages (MathWorld domain) | messages |

## Mismatches and fixes
- The check step printed 8^2/3; it now prints 8^(2/3).

## Not verified / choices
- Exact answers are only recognised when y is a fraction with denominator up to 12; others are rounded to 12 significant figures.
- Complex logarithms (of negative numbers) are not offered.
