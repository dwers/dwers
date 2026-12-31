# Verification: matrix-calculator

Checked 2026-12-31. Test file: `tests/matrix-calculator.test.mjs` (11 cases, all PASS).

## Sources opened (2026-12-31)
- Wolfram MathWorld, Determinant https://mathworld.wolfram.com/Determinant.html : 2x2 det = ad − bc; 3x3 expansion a₁b₂c₃ − a₁b₃c₂ − a₂b₁c₃ + a₂b₃c₁ + a₃b₁c₂ − a₃b₂c₁; det(AB) = det(A)det(B); det(Aᵀ) = det(A).
- Wolfram MathWorld, Matrix Inverse https://mathworld.wolfram.com/MatrixInverse.html : [a b; c d]⁻¹ = 1/(ad − bc)[d −b; −c a]; 3x3 inverse from signed 2x2 minors, transposed, over |A|; invertible iff |A| ≠ 0.
- Wolfram MathWorld, Matrix Rank https://mathworld.wolfram.com/MatrixRank.html : rank = maximum number of linearly independent rows or columns.

## Cases (expected from a separate python3 fractions script: cofactor determinant, Gauss–Jordan inverse on [A | I], elimination rank, row × column products)
| Case | Expected | Engine |
| --- | --- | --- |
| det / inverse [1 2; 3 4] | −2; [−2, 1; 3/2, −1/2] | same, A × A⁻¹ = I, decimals [−2, 1; 1.5, −0.5] |
| [2 0 1; 1 3 2; 1 1 2] | det 6; inverse [2/3, 1/6, −1/2; 0, 1/2, −1/2; −1/3, −1/3, 1]; rank 3 | same |
| [6 1 1; 4 −2 5; 2 8 7] | det −306; inverse [3/17, −1/306, −7/306; 1/17, −20/153, 13/153; −2/17, 23/153, 8/153] | same |
| singular [2 0 1; 1 3 2; 1 1 1], [1..9], [1 2 3; 2 4 6; 3 6 9], zero 2x2 | det 0 / no inverse; ranks 2, 2, 1, 0 | same |
| [1/2 1/3; 1/4 1/5] (also typed 0.5, 0.25, 0.2) | det 1/60; inverse [12, −20; −15, 30] | same |
| A × B, B × A for [1 2; 3 4], [5 6; 7 8] | [19, 22; 43, 50]; [23, 34; 31, 46]; det 4 = (−2)(−2) (MathWorld product rule) | same |
| A + B, A − B | [6, 8; 10, 12]; [−4, −4; −4, −4] | same |
| 3x3 product | [9, 12, 15; 27, 33, 39; 19, 23, 27] | same |
| transpose [1..9]; [1 2; 2 1] | [1, 4, 7; 2, 5, 8; 3, 6, 9]; symmetric | same |
| [1e12 1; 1 1e12] | det 999999999999999999999999 exactly | same |
| blanks, 2x3, 1x1, bad entry, size mismatch, missing B | messages | same |

## Mismatches and fixes
- Exact answers first showed terminating fractions as decimals (−0.5); matrix answers now always show fractions (−1/2), with a separate decimal line.

## Not verified / choices
- Only square 2x2 and 3x3 matrices are accepted, as asked; non-square products are not offered.
- Fractions with more than 30 characters are shown as 10-significant-figure decimals.
