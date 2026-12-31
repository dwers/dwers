# Verification: paint-calculator

Checked 2026-12-31. Test file: `tests/paint-calculator.test.mjs` (10 cases, all PASS).

## Sources opened (2026-12-31)
- Sherwin-Williams Emerald Interior Latex Matte (K36) product data sheet https://sherwin-williams.com/document/PDS/en/035777358153 : "Coverage: 350 - 400 sq.ft. per gallon @ 4 mils wet".
- Benjamin Moore Regal Select Satin/Pearl N550 (US) https://www.benjaminmoore.com/en-us/product/regal-select-waterborne-interior-paint-satin-pearl-1-gallon/N550 : Coverage 400-450 sq ft/gal; recommended coats 1 or 2. (TDS for N551 also says 400-450 sq ft.)
- Benjamin Moore Regal Select Eggshell F549 (Canada) https://www.benjaminmoore.com/en-ca/product/regal-select-waterborne-interior-paint-eggshell-3-79-l/F549 : "37-42 m2/3.79 L can".
- Behr, How much exterior paint to buy https://www.behr.com/how-to/exterior/how-much-exterior-paint-to-buy : "An average window is 15 square feet and an average door is 20 square feet"; 250-400 sq ft a gallon.
- CalculatorSoup paint calculator https://www.calculatorsoup.com/calculators/construction/paint-calculator.php : uses 21 sq ft per 3x7 ft door and 15 sq ft per 3x5 ft window (read for comparison; the engine uses Behr's 20 sq ft).
- NIST Handbook 44 (2026) Appendix C: 1 US gal = 3.785411784 L; 1 sq ft = 0.09290304 m².

## Cases (expected vs engine)
All expected values from python3 (commands in the test file).
| Case | Expected | Engine |
| --- | --- | --- |
| 48 ft x 8 ft, 1 door, 1 window, 2 coats, 350 | 349 sq ft; 1.9943 gal; buy 2 | same |
| Same, 3 coats, 400 | 2.6175 gal; buy 3 | same |
| 14 m x 2.4 m, typical openings, 2 coats, 350 | 30.3484 m²; 7.0661 L; buy 8 L (2 gal) | same |
| Same with 37 m² / 3.79 L | 6.2173 L; buy 7 | same |
| Own 12 m²/L, +10%, £8/L | 5.5639 L; 6 L; £48 | same |
| 60x9 ft, 2 doors 21, 3 windows 12, 300/gal, $45.99 | 462 sq ft; 3.08 -> 4 gal; $183.96 | same |
| 100,000 ft x 10 ft | 5,715 gal; >1e8 sq ft message | same |
| Openings > wall; zero height; blanks; custom with no figure | 0 with note; 0; messages; falls back to 350 | same |

## Mismatches and fixes
None.

## Not verified
- Coverage uses the low end of each maker's printed range; real coverage depends on surface texture, colour change and application.
- Door and window sizes are Behr's typical figures; CalculatorSoup uses 21 sq ft for a door, so results can differ by a few square feet per door.
- Ceilings and trim are not included.
