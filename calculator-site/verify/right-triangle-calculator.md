# Verification: right-triangle-calculator

Checked 2026-12-31. Test file: `tests/right-triangle-calculator.test.mjs` (12 cases, all PASS).

## Sources opened (2026-12-31)
- Wolfram MathWorld, Right Triangle https://mathworld.wolfram.com/RightTriangle.html : a² + b² = c², area = ab/2, inradius r = ab/(a+b+c) = (a+b−c)/2, circumradius R = c/2.
- Wolfram MathWorld, Pythagorean Theorem https://mathworld.wolfram.com/PythagoreanTheorem.html : the 3:4:5 triangle.
- NIST DLMF §4.17 https://dlmf.nist.gov/4.17 : sin 30° = 1/2.

## Cases (expected vs engine, tolerance 1e-9)
| Given | Expected | Source |
| --- | --- | --- |
| a=3, b=4 | c=5, A=36.86989764584402°, area 6, r 1, R 2.5, height 2.4, perimeter 12 | MathWorld, Python |
| a=5, c=13 | b=12 | Python |
| b=12, c=13 | a=5 | Python |
| a=7, A=30° | c=14, b=12.124355652982143, B=60° | DLMF, Python |
| b=10, B=60° | a=5.773502691896257, c=11.547005383792515 | Python |
| c=10, A=40° | a=6.4278760968653925, b=7.66044443118978 | Python |
| area 24, a=6 | b=8, c=10 | Python |
| area 6, c=5 | a=4, b=3 | Python |
| area 50, A=35° | a=8.367840451452869, b=11.950514661478454, c=14.58888462135411 | Python |
| a=10^6, b=2×10^6 | c=2236067.9774997896 | Python |
| Units | 3, 4 in ft shows "5 ft", area "6 ft²" | by definition |
| Errors | none given, one value, three values, two angles, leg ≥ hypotenuse, area above c²/4, angle ≥ 90° | friendly messages |

All engine values matched. Python commands are in the test comments.

## Mismatches and fixes
None.

## Not verified / choices
- With the hypotenuse and area given, the two legs could be swapped. The longer one is shown as a, with a note.
- The main box is the length unit, because any two of the six values can be the inputs.
