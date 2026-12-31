# Verification: area-calculator

Checked 2026-12-31. Test file: `tests/area-calculator.test.mjs` (15 cases, all PASS).

## Sources opened (2026-12-31)
- Wolfram MathWorld: Trapezoid https://mathworld.wolfram.com/Trapezoid.html (A = ½(a+b)h), Parallelogram https://mathworld.wolfram.com/Parallelogram.html (A = bh), Triangle https://mathworld.wolfram.com/Triangle.html (A = ½ah), Circle https://mathworld.wolfram.com/Circle.html (A = πr²), Ellipse https://mathworld.wolfram.com/Ellipse.html (A = πab), Circular Sector https://mathworld.wolfram.com/CircularSector.html (A = ½r²θ), Regular Polygon https://mathworld.wolfram.com/RegularPolygon.html (A = ¼na² cot(π/n)).
- NIST Handbook 44 (2026) Appendix C https://www.nist.gov/document/2026-nist-handbook-44-appendix-c : 1 in = 2.54 cm, 1 ft = 0.3048 m, 1 yd = 0.9144 m, 1 mi = 1.609344 km, 1 acre = 43,560 ft² = 0.40468564224 ha, 1 ha = 10,000 m² (all exact).

## Cases (expected vs engine)
| Case | Expected (Python math / fractions) | Engine |
| --- | --- | --- |
| Rectangle 12 × 15 ft | 180 ft², 16.7225472 m², perimeter 54 ft | 180 ft², 16.722547 m², 54 ft |
| Square 1 m | 10.763910416709722 ft², 0.0002471053814671653 acres | 10.76391 ft², 0.000247105 acres |
| Triangle 10 × 6 | 30 | 30 |
| Trapezoid 8, 5, height 4 | 26 | 26 |
| Parallelogram 7 × 3 | 21 | 21 |
| Circle r 3 | 28.274333882308138 | match |
| Ellipse 5, 3 | 47.12388980384689 | match |
| Sector r 10, 90° | area 78.53981633974483, perimeter 35.70796326794897 | match |
| Hexagon side 2 | 10.392304845413264 (also (3√3/2)a²) | match |
| Pentagon side 1 | 1.720477400588967 | match |
| Square 1 mi | 640 acres | 640 acres |
| 100 × 50 yd | 1.0330578512396693 acres | 1.033058 acres |
| Square 10^6 km | 10^12 km², 10^18 m² | match |
| Errors | missing boxes, trapezoid without top base, 2.5 sides, 400° sector, 0° sector, bad unit or shape | friendly messages |

## Mismatches and fixes
The first run showed 0.000247 acres (6 decimals). The display was changed to 6 significant figures below 1, giving 0.000247105.

## Not verified / choices
- No ellipse perimeter is shown, because it has no simple exact formula (MathWorld gives it as an elliptic integral).
- No perimeter is shown for a triangle, parallelogram or trapezoid given only base and height, because the slanted sides are not known.
