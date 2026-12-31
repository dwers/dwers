# Verification: slope-calculator

Checked 2026-12-31. Test file: `tests/slope-calculator.test.mjs` (11 cases, all PASS).

## Sources opened (2026-12-31)
- Wolfram MathWorld, Slope https://mathworld.wolfram.com/Slope.html : m = Δy/Δx = tan θ for a line at angle θ to the x-axis; slope-intercept form y = mx + b.
- Calculator.net, Slope Calculator https://www.calculator.net/slope-calculator.html : m = (y2 − y1)/(x2 − x1), m = tan θ, d = √((x2 − x1)² + (y2 − y1)²); worked example (3, 4), (6, 8): m = 4/3, d = 5, θ = 53.13°. The page has no worked example for its one-point mode.

## Cases
| Case | Expected (source) | Engine |
| --- | --- | --- |
| (3,4),(6,8) | m 4/3, d 5, θ 53.13° (Calculator.net); θ 53.13010235415598 (python) | 4/3, 5, 53.13010235°, y = 4/3x, 4x − 3y = 0, midpoint (4.5, 6) |
| (1,2),(3,5) | 3/2, 56.309932474°, √13 = 3.605551275, b = 1/2 (python) | same; 3x − 2y = −1 |
| (−2,5),(4,−7) | m −2, b 1, 6√5 = 13.416407865 (python) | same; x-intercept 0.5, grade −200% |
| (1/2,1/3),(2,3/4) | m 5/18, b 7/36, x-intercept −7/10 (python fractions) | same |
| horizontal (0.5,1.25),(2.5,1.25) | m 0, y = 1.25, 0° (MathWorld) | same |
| vertical (2,1),(2,9) | undefined slope, x = 2, distance 8 | same |
| (1e12,1e12),(2e12,3e12) | m 2, d 2236067977499.7896 (python) | 2, 2236067977499.79 |
| (1,1), m 4/3, d 5 | (4,5) and (−2,−3) (dx = 5/√(1+16/9) = 3) | same |
| (0,0), 30°, d 10 | (8.660254037844387, 5) (python) | (8.660254038, 5) |
| (0,0), m 2, d 1 | (0.4472135955, 0.894427191) (python) | same |
| vertical in point mode, same points, missing, bad text, d = 0 | (2,7)/(2,−1); messages | same |

## Mismatches and fixes
- Large distances were first shown with only 10 significant figures (2236067977500); big values now get up to 15.
- Tests were aligned with the engine's use of the minus sign "−" between terms of an equation.

## Not verified / choices
- Exact fractions are kept for the slope, intercepts and equation; the distance is shown as a simplified square root when the squared distance is a whole number up to 10¹².
- The angle is the line's inclination between −90° and 90°, not the direction from point 1 to point 2.
