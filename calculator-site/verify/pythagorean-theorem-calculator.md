# Verification: pythagorean-theorem-calculator

Checked 2026-12-31. Test file: `tests/pythagorean-theorem-calculator.test.mjs` (10 cases, all PASS).

## Sources opened (2026-12-31)
- Wolfram MathWorld, Pythagorean Theorem https://mathworld.wolfram.com/PythagoreanTheorem.html : a² + b² = c² for legs a, b and hypotenuse c; the 3:4:5 triangle.
- Wolfram MathWorld, Right Triangle https://mathworld.wolfram.com/RightTriangle.html : area ab/2.

## Cases (expected vs engine, tolerance 1e-9)
| Given | Expected | Engine | Source |
| --- | --- | --- | --- |
| a=3, b=4 | c=5 | 5 | MathWorld, Python |
| b=5, c=13 | a=12 | 12 | Python |
| a=7, c=25 | b=24 | 24 | Python |
| a=b=5 | 7.0710678118654755 = 5√2 | match, "5√2 cm" | Python; 50 = 25 × 2 |
| b=1, c=10 | 9.9498743710662 = 3√11 | match | Python; 99 = 9 × 11 |
| a=b=1 | 1.4142135623730951 = √2 | match | Python |
| a=1.5, b=2.5 | 2.9154759474226504, no exact form | match | Python |
| a=b=10^8 | 141421356.23730952, no exact form (above the 10^12 cap) | match | Python |
| simplifyRoot | √72 = 6√2; √1 = 1; 10^13 not attempted | match | by hand |
| Errors | missing legs, missing c, c not longer than the leg, blank, bad text | friendly messages | n/a |

## Mismatches and fixes
None. The exact-form check was changed to look only at the two sides used, so a stray value in the unused box does not switch it off.

## Not verified
Nothing outstanding.
