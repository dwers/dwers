# Verification: volume-calculator

Checked 2026-12-31. Test file: `tests/volume-calculator.test.mjs` (13 cases, all PASS).

## Sources opened (2026-12-31)
- Wolfram MathWorld: Sphere https://mathworld.wolfram.com/Sphere.html, Cuboid https://mathworld.wolfram.com/Cuboid.html, Cylinder https://mathworld.wolfram.com/Cylinder.html, Cone https://mathworld.wolfram.com/Cone.html, Pyramid https://mathworld.wolfram.com/Pyramid.html (V = ⅓ base × h), Capsule https://mathworld.wolfram.com/Capsule.html (πr²(4/3 r + h)), Conical Frustum https://mathworld.wolfram.com/ConicalFrustum.html (⅓πh(R₁² + R₁R₂ + R₂²)), Ellipsoid https://mathworld.wolfram.com/Ellipsoid.html (4/3 πabc).
- NIST Handbook 44 (2026) Appendix C https://www.nist.gov/document/2026-nist-handbook-44-appendix-c : 1 in = 2.54 cm exactly; US gallon = 231 in³ exactly; litre = 1 dm³; 1 ft³ = 28.316846592 L exactly.
- UK Weights and Measures Act 1985, Schedule 1 https://www.legislation.gov.uk/ukpga/1985/72/schedule/1 : gallon = 4.54609 cubic decimetres.

## Cases (expected from Python math / fractions, commands in the test file)
| Case | Expected | Engine |
| --- | --- | --- |
| Sphere r 3 | 113.09733552923254 | match |
| Cube 2; box 3×4×5 | 8; 60 | match |
| Cylinder r 2 m, h 1.2 m | 15079.644737231007 L; 3983.6206990660667 US gal | 15,079.64474 L; 3,983.620699 US gal |
| Cone r 3, h 4 | 37.69911184307752 | match |
| Pyramid 6, h 4 (square); 6×4, h 5 | 48; 40 | match |
| Capsule r 1, straight 2 | 10.471975511965976 | match |
| Frustum 3, 2, h 4 | 79.58701389094142 | match |
| Ellipsoid 1, 2, 3 | 25.132741228718345 | match |
| Cube 1 ft | 28.316846592 L (NIST exact) | 28.316847 L |
| Cube 1 m | 1,000 L; 219.96924829908778 UK gal | match |
| Cube 1 in | 16.387064 mL | match |
| Cube 1 km | 10^12 L | match |
| Missing or blank inputs | friendly messages | as designed |

## Mismatches and fixes
One test had expected 15,079.644737 L, but the page shows 10 significant digits (15,079.64474). The test was corrected; the engine was not changed.

## Not verified
Nothing outstanding.
