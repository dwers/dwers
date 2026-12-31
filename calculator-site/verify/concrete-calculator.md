# Verification: concrete-calculator

Checked 2026-12-31. Test file: `tests/concrete-calculator.test.mjs` (14 cases, all PASS).

## Sources opened (2026-12-31)
- QUIKRETE Concrete Mix No. 1101 data sheet https://www.Quikrete.com/PDFs/DATA_SHEET-Concrete Mix 1101.pdf : "A 40 lb (18.1 kg) bag yields approximately 0.30 ft3 (8.5 L)", 60 lb approximately 0.45 ft3 (12.7 L), 80 lb approximately 0.60 ft3 (17 L). No metric bag sizes listed.
- SAKRETE Concrete Mix product data sheet (Canada, Sika) https://can.sika.com/dam/dms/ca01/i/Sakrete%20Concrete%20Mix_pds-en.pdf : 30 kg (66 lb) yields approximately 0.014 m3.
- Kilsaran Multi-Purpose Concrete 25 kg data sheet https://brooksonline.ie/media/product-files/file/UN0427_1.pdf : table 1 bag 0.01 m3, 5 bags 0.06, 10 bags 0.1, 40 bags 0.5 (approximate). Used only as a cross-check.
- NIST Handbook 44 (2026) Appendix C https://www.nist.gov/document/2026-nist-handbook-44-appendix-c : 1 cu ft = 0.028 316 846 592 m3, 1 cu yd = 27 cu ft, 1 ft = 0.3048 m.

## Cases (expected vs engine)
All expected values from python3 using the yields above (command pattern in the test file header).
| Case | Expected | Engine |
| --- | --- | --- |
| Slab 10x10 ft, 4 in | 33.333 cu ft, 1.2346 cu yd, 0.9439 m3; 112/75/56 bags (40/60/80 lb), 81 x 25 kg | same |
| 27 x 1 ft x 12 in (1 cu yd) | 45 x 80 lb (= 27 / 0.60 from Quikrete yield), 60 x 60 lb, 90 x 40 lb | same |
| Metric slab 3x4 m, 10 cm | 1.2 m3, 71 x 80 lb, 103 x 25 kg | same |
| Footing 20x2 ft, 18 in | 60 cu ft, 2.2222 cu yd | same |
| 8 columns 12 in x 4 ft | 25.1327 cu ft | same |
| Metric column 30 cm x 1.2 m | 0.0848 m3, 8 x 25 kg | same |
| 3 steps, 4 ft wide, 7 in rise, 11 in run | 12.8333 cu ft | same |
| Slab + 10% waste | 36.667 cu ft, 62 x 80 lb | same |
| Cost $160/cu yd; $6.50 per 80 lb bag; £120/m3 | $217.28; $364; £144 | same |
| 1,000x1,000 ft x 12 in; >1e6 m3 cap | 37,037.04 cu yd; message | same |
| Zero thickness; blank/negative/too many steps | 0 and 0 bags; friendly messages | same |

## Mismatches and fixes
- Zero volume produced -0 bags (Math.ceil of a tiny negative); fixed with Math.max(0, ...).

## Not verified
- No maker we could open prints a yield for a 25 kg bag of standard concrete mix with more than two decimals. The engine uses Sakrete's 30 kg yield scaled by weight (0.0116667 m3 = 11.7 L per 25 kg bag). Kilsaran's 25 kg table (0.01 to 0.0125 m3 a bag) is consistent but rounded. This is stated in META.assumptions.
- The steps formula (stacked solid blocks, no landing) is a standard simplification; no maker's worked example for steps was found.
- Bag yields are for Quikrete's standard Concrete Mix; other mixes (fast-setting, high-strength, crack-resistant) can differ slightly.
