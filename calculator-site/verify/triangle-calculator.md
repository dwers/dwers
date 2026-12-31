# Verification: triangle-calculator

Checked 2026-12-31. Test file: `tests/triangle-calculator.test.mjs` (14 cases, all PASS).

## Sources opened (2026-12-31)
- Wolfram MathWorld, Triangle https://mathworld.wolfram.com/Triangle.html : semiperimeter, Heron's formula, area = ½ab sin C, area = abc/(4R), law of cosines.
- Wolfram MathWorld, Law of Sines https://mathworld.wolfram.com/LawofSines.html : a/sin A = b/sin B = c/sin C = 2R.
- Wolfram MathWorld, Inradius https://mathworld.wolfram.com/Inradius.html : r = area / s.
- Lumen Learning Precalculus, Law of Sines https://courses.lumenlearning.com/pdx-precalculus/chapter/non-right-triangles-law-of-sines/ : textbook worked examples (answers to 1 decimal).

## Cases (expected vs engine)
| Case | Expected (textbook, then Python full precision) | Engine |
| --- | --- | --- |
| AAS A=50, C=30, a=10 | B=100, b≈12.9 (12.855752193730787), c≈6.5 (6.527036446661392) | match to 1e-9 |
| SSA a=6, b=8, A=35 (two triangles) | B≈49.9, c≈10.4 (10.41904674200633); B≈130.1, C≈14.9, c≈2.7 (2.687385966617538) | match |
| SSA b=9, c=12, C=85 | A≈46.7, B≈48.3, a≈8.8 (8.760320816904574) | match |
| SSA side 4 opposite 50°, other side 10 | no triangle, sin = 1.915 | "No triangle", shows 1.915 |
| SAS area a=90, b=52, C=102 | ≈2289 (2288.8653857171053) | match |
| SAS a=10, c=12, B=30 | b≈6.013 (6.012811579596913), A≈56.3, C≈93.7 | match |
| SSS 20, 25, 18 | A≈52.4 (52.41049703514314) | match |
| Heron 10, 15, 7 | ≈29.4 (29.393876913398138) | match |
| SSA A=80, a=120, b=121 | c≈35.2 (35.170531500889254), c'≈6.8 (6.852327494507886) | match |
| 3-4-5 (MathWorld formulas, Python) | area 6, r 1, R 2.5, heights 4, 3, 2.4, right | match |
| ASA A=B=45, c=10 | a = 7.0710678118654755 | match |
| Equilateral side 10^6 | area 433012701892.2193 | match |
| Errors | 1-2-3, angles over 180°, three angles, four values, blank, SSA with an obtuse angle opposite the shorter side | friendly messages, no throw |

Python commands are in the test comments.

## Mismatches and fixes
None.

## Not verified / choices
- Angles are in degrees only (radians are shown alongside as output).
- The chosen case is a guide. The triangle is solved from the boxes filled, and a note appears if they make a different case.
- Equality tests (right angle, isosceles) use a 1e-9 tolerance.
