# Verification: tile-calculator

Checked 2026-12-31. Test file: `tests/tile-calculator.test.mjs` (11 cases, all PASS).

## Sources opened (2026-12-31)
- Inch Calculator, Tile Calculator https://www.inchcalculator.com/tile-calculator/ : method (area / tile area x overage; boxes = area / box coverage), 10% overage standard for straight lay, 15-20% for patterns; worked example 12 ft x 18 in backsplash, 4 x 4 in tile = 18 sq ft / 0.111 = 162 tiles, x 1.1 = 178.
- Porcelanosa, Tile calculator guide https://store.porcelanosa.com/uk/ask-the-expert/tile-calculator : divide the area by the tile area; add 10% for breakage and spares; check tiles per box.
- CLE Tile, How much extra tile to buy https://www.cletile.com/blogs/cle-education/how-much-extra-tile-to-buy : 10% baseline, 15% for intricate or diagonal layouts.
- Calculator.net, Tile Calculator https://www.calculator.net/tile-calculator.html : has a gap (grout spacing) input; no formula or default example in page text.
- NIST Handbook 44 (2026) Appendix C https://www.nist.gov/document/2026-nist-handbook-44-appendix-c : 1 in = 2.54 cm, 1 sq ft = 0.09290304 sq m.

## Cases (expected vs engine)
| Case | Expected (source) | Engine |
| --- | --- | --- |
| IC backsplash 12 ft x 18 in, 4x4 in, 10% | 18 sq ft; 162 tiles; 178.2 with overage (IC shows 178) | 18; 162; 179 (rounded up to buy) |
| 12x10 ft, 12x12 in, 1/8 in gap, 10% | 117.54 -> 118; 130 to buy (python3) | 118; 130 |
| 3x2.5 m, 30x30 cm, 3 mm, 10%, 10/box | 82; 90; 9 boxes | same |
| 4x5 m, 60x30 cm, 2 mm, 15%, 8/box, €40/box | 111; 127; 16 boxes; €640 | same |
| 12x10 ft, 12x12 in, 15/box, $3.50/sq ft | 132 tiles; 9 boxes = 135 sq ft; $472.50 | same |
| 130 tiles at $1.25 | $162.50 | same |
| Zero waste | 162 | 162 |
| 1,000x1,000 ft, 2x2 in mosaic | 36,000,000 | same |
| Over cap; zero area; zero tile size; blank/bad input; per-box price with no box size | messages / 0 | same |

## Mismatches and fixes
- Inch Calculator's example shows 178 tiles (178.2 rounded to nearest). This calculator rounds amounts to buy up, so it gives 179; the 162 tiles before overage match exactly.
- The 36,000,000 mosaic case first gave 36,000,001 because of floating-point noise from the unit conversion; the round-up now ignores a relative error of 1e-12.

## Not verified
- None of the pages opened states the grout formula in words. The engine uses (tile length + gap) x (tile width + gap) per tile, which is plain geometry for a grid of tiles; leaving the gap blank gives the more cautious count.
- Waste percentages are sellers' typical advice, not a standard.
