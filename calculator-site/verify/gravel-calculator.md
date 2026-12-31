# Verification: gravel-calculator

Checked 2026-12-31. Test file: `tests/gravel-calculator.test.mjs` (10 cases, all PASS). Engine was started by an earlier helper; every density and unit factor in it was re-checked against the sources below and kept unchanged. Tests and this note are new.

## Sources opened (2026-12-31)
- New Mexico EMNRD, Conversion factors (adapted from BLM H-3890-1 Handbook for Mineral Examiners) https://www.emnrd.nm.gov/mmd/wp-content/uploads/sites/5/ConvFctrs.pdf : short tons per cubic yard: base course 1.25, gravel 1/4"-2" 1.42, pit run 1.62, limestone 1.3, sand 1.45, top soil 0.8. All match the engine.
- Missouri DOT 450 Estimate Factors https://epg.modot.org/files/archive/b/bf/20090421171137%21450_Estimate_Factors.pdf : "(Based on 1.40 Tons/yd3 of loose Aggregate)" for gravel, crushed stone and chat. Matches.
- NIST Handbook 44 (2026) Appendix C https://www.nist.gov/document/2026-nist-handbook-44-appendix-c : 1 ft = 0.3048 m, 1 ft3 = 0.028316846592 m3, 1 yd3 = 27 ft3, short ton = 907.18474 kg, metric ton = 1,000 kg. Matches.
- Calculator.net gravel calculator https://www.calculator.net/gravel-calculator.html was opened, but its page text showed no results to read, so it was not used for any expected value.

## Cases (expected from python3, command in the test file)
| Case | Expected | Engine |
| --- | --- | --- |
| 10x20 ft, 3 in, gravel 1.42 | 50 ft3, 1.851852 yd3, 2.629630 tons, 2.385560 t; buy 2.7 tons / 2.4 t | same |
| 6x3 m, 7.5 cm, gravel | 1.35 m3, 2.507341 tons, 2.274622 t (headline tonnes) | same |
| circle 12 ft, 4 in, crushed stone 1.40 | 37.699112 ft3, 1.954769 tons | same |
| 10x10 ft, 4 in, sand 1.45, +10% | 36.666667 ft3, 1.969136 tons | same |
| 5x4 m, 10 cm, topsoil 0.8 | 2 m3, 2.092721 tons, 1.898485 t | same |
| custom 1.6 t/m3 on 1.35 m3 | 2.16 t, 2.380992 tons | same |
| 1,000x1,000 ft, 12 in, pit run 1.62 | 37,037.037 yd3, 60,000 tons, 54,431.0844 t | same |
| cost 2.7 tons x $45; 1.9 yd3 x $60 | $121.50; $114.00 | same |
| density text for 1.42 tons/yd3 | 1.685 t/m3 | same |
| blank, zero, negative, too-dense custom, very large | friendly messages, no throw | same |

## Mismatches and fixes
None.

## Not verified
- Densities are typical published estimating figures; real gravel varies with size, moisture and compaction (the page says so).
- No independent web calculator result could be read for comparison.
