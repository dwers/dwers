# Verification: quadratic-formula-calculator

Checked 2026-12-31. Test file: `tests/quadratic-formula-calculator.test.mjs` (12 cases, all PASS). Shape check `node tests/check-engine.mjs quadratic-formula-calculator`: ok.

## Sources opened (2026-12-31)
- CalculatorSoup Quadratic Formula Calculator https://calculatorsoup.com/calculators/algebra/quadratic-formula-calculator.php : three worked examples (radical roots, complex roots, vertex).
- Newcastle University, The quadratic formula https://www.mas.ncl.ac.uk/ask/numeracy-maths-statistics/core-mathematics/pure-maths/algebra/the-quadratic-formula.html : formula, discriminant cases, worked examples.
- Wikipedia, Quadratic formula https://en.wikipedia.org/wiki/Quadratic_formula : discriminant cases and the numerically stable ("citardauq") variant. Formulas did not render in the fetched text; only the prose was used.
- Calculator.net quadratic page was opened but showed no results in the fetched text, so it is not used.

## Cases (expected vs engine)
| Case | Expected (source) | Engine |
| --- | --- | --- |
| x² − 8x + 5 = 0 | D = 44, √44 = 2√11, 4 ± √11 ≈ 7.31662, 0.683375 (CS) | same; 7.316625, 0.683375 |
| 5x² + 20x + 32 = 0 | D = −240, −2 ± (2√15/5)i ≈ −2 ± 1.54919i (CS) | same; −2 + 1.549193i |
| x² − 4x − 5 = 0 | 5 and −1, axis x = 2, vertex (2, −9) (CS) | same |
| x² + 4x − 1 = 0 | D = 20, −2 ± √5 (NCL) | same |
| 3x² − 6x + 3 = 0 | D = 0, x = 1 (NCL) | same |
| x² − 2x + 3 = 0 | D = −8 (NCL); 1 ± 1.41421356i (python cmath) | 1 ± i√2; 1 + 1.414214i |
| 2x² + 4x − 1 = 0 | 0.22474487139, −2.22474487139 (python cmath) | −1 ± √6/2; same decimals |
| 0.5x² + x − 1 = 0 | 0.73205080757 (python cmath) | −1 ± √3, note on scaling by 10 |
| x² + 2x + 10 = 0; −2x² + 3x + 5 = 0 | −1 ± 3i; −1 and 2.5, vertex (0.75, 6.125) (python) | same |
| x² − 10⁸x + 1 = 0 | small root 1.0000000000000001e−8 (python decimal, 40 digits) | same (naive formula would give 7.45e−9) |
| a = 0 | 2x + 3 = 0 → −3/2 (python Fraction); 0 = 0 every x; 4 = 0 none | same |
| blank / text input | friendly message, no throw | same |

Extra check (not in the test file): 20,000 random integer equations (|a| ≤ 20, |b|, |c| ≤ 100); every exact root, evaluated back into ax² + bx + c, gave 0 within 1e−7.

## Mismatches and fixes
- First draft wrote complex roots as "1 ± √2i" (reads like √(2i)); changed to "1 ± i√2". Summary repeated "x =" for rational roots; fixed.

## Not verified / limits
- The exact radical form is skipped (decimals only) when the discriminant after scaling is above 10^18, or when a coefficient has more than 6 decimal places or is typed in exponent form.
- Coefficients above 10^150 are refused with a message. Decimal answers use double precision (about 15–16 significant digits).
