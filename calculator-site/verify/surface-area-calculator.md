# Verification: surface-area-calculator

Checked 2026-12-31. Test file: `tests/surface-area-calculator.test.mjs` (12 cases, all PASS).

## Sources opened (2026-12-31)
- Wolfram MathWorld: Sphere https://mathworld.wolfram.com/Sphere.html (4πr²), Cuboid https://mathworld.wolfram.com/Cuboid.html (2(ab+bc+ca), cube 6a²), Cylinder https://mathworld.wolfram.com/Cylinder.html (2πrh + 2πr²), Cone https://mathworld.wolfram.com/Cone.html (lateral πr√(r²+h²)), Square Pyramid https://mathworld.wolfram.com/SquarePyramid.html (a(a + √(a²+4h²))), Pyramid https://mathworld.wolfram.com/Pyramid.html, Capsule https://mathworld.wolfram.com/Capsule.html (2πr(2r+h)).
- NIST Handbook 44 (2026) Appendix C https://www.nist.gov/document/2026-nist-handbook-44-appendix-c : 1 ft = 0.3048 m, 1 in = 2.54 cm exactly.

## Cases (expected from Python math, commands in the test file)
| Case | Expected | Engine |
| --- | --- | --- |
| Sphere r 3 | 113.09733552923255 | match |
| Cube 2 | 24 | match |
| Box 3 × 4 × 5 | 94 | match |
| Cylinder r 2, h 5 | total 87.96459430051421, side 62.83185307179586 | match |
| Cone r 3, h 4 | total 75.39822368615503, side 47.12388980384689, slant 5 | match |
| Square pyramid 6, h 4 | 96 (MathWorld formula) | match |
| Rectangular pyramid 6 × 4, h 5 | 79.63479642218823 | match |
| Capsule r 1, straight 2 | 25.132741228718345 | match |
| Cylinder r 1 ft, h 1 ft | 4π = 12.566371 ft², 1.1674540318406348 m² | match |
| Sphere r 6371 km | 510064471.90978825 km² | match |
| Missing, blank, bad shape or unit | friendly messages, no throw | as designed |

## Mismatches and fixes
None.

## Not verified / choices
- The rectangular-base pyramid formula (two pairs of triangles with slant heights √(h² + (b/2)²) and √(h² + (a/2)²)) is a generalisation. MathWorld gives the square case, and the engine reduces to it exactly when the width is left empty (checked: 96).
- Ellipsoid and frustum surface areas are not offered here (they are not on the requested list).
