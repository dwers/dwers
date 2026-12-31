# Verification: mulch-calculator

Checked 2026-12-31. Test file: `tests/mulch-calculator.test.mjs` (11 cases, all PASS).

## Sources opened (2026-12-31)
- Scotts Nature Scapes Colour Enhanced Mulch (Canada) https://scottsmiraclegro.com/en-ca/scotts-nature-scapes-colour-enhanced-mulch.html : 2CF bag covers "12 sq. ft" at 2 in, "8 sq. ft." at 3 in, "6 sq. ft." at 4 in; "Spread the mulch ... in a layer 2-3 inches thick." (The page also mentions a 1.5 cu ft product in some headings; the coverage section is for the 2 cu ft bag.)
- NIST Handbook 44 (2026) Appendix C https://www.nist.gov/document/2026-nist-handbook-44-appendix-c : 1 cu yd = 27 cu ft; 1 cu ft = 0.028316846592 m³; 1 ft = 0.3048 m.

## Cases (expected vs engine)
| Case | Expected (source) | Engine |
| --- | --- | --- |
| 12 sq ft at 2 in, 8 at 3 in, 6 at 4 in | 2 cu ft = 1 bag each (Scotts) | same |
| 10x12 ft, 3 in | 30 cu ft; 1.1111 cu yd; 0.8495 m³; 15 bags (python3) | same |
| 4x3 m, 7.5 cm | 0.9 m³; 31.78 cu ft; 16 bags | same |
| Circle 8 ft, 2 in | 8.3776 cu ft; 5 bags | same |
| 9x9 ft, 4 in | 1 cu yd; 14 bags | same |
| 20x30 ft, 4 in, +10%, $38/cu yd | 8.1481 cu yd; $309.63 | same |
| 5x2 m, 5 cm, +10%, €60/m³ | 0.55 m³; €33; 10 bags | same |
| 15 bags at $4.98 | $74.70 | same |
| 1,000x1,000 ft at 3 in; >1e9 cu ft cap | 9,259.26 cu yd; message | same |
| Zero depth; blanks; negative | 0; messages | same |

## Mismatches and fixes
None.

## Not verified
- Only 2 cu ft bags are counted (other common sizes, such as 1.5 cu ft or 50 L, are not offered).
- Settling and compaction of mulch after spreading are not modelled.
