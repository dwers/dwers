# Verification: roofing-calculator

Checked 2026-12-31. Test file: `tests/roofing-calculator.test.mjs` (11 cases, all PASS).

## Sources opened (2026-12-31)
- GAF, How many bundles of shingles are in a square https://www.gaf.com/en-us/blog/your-home/how-many-bundles-of-shingles-are-in-a-square---63a47862-f7e1-4e73-abcf-8d09917a8b8d : "A roofing square is equal to 100 square feet"; "three bundles per square" for standard 3-tab and architectural; specialty up to five; add 10-15% waste; example two 40 x 30 ft planes = 2,400 sq ft = 24 squares = 72 bundles; quick reference 1,000 sq ft = 30 bundles.
- IKO, Estimating How Much Roofing Is Required https://www.iko.com/na/wp-content/uploads/sites/8/document-library/Estimating-How-Much-Roofing-Is-Required.pdf : Table 1 area/rake factors 4 = 1.054 ... 12 = 1.414; example 1,302 ft² x 1.250 = 1,627.5 ft²; 10% waste in its example.
- GAF FeltBuster sell sheet https://www.gaf.com/en-us/document-library/documents/data-sheets/feltbuster-sell-sheet-resul183_data-sheet.pdf : 48 in x 250 ft, 10 squares (1,000 sq ft) a roll.
- TAMKO No. 15 felt data sheet https://www.tamko.com/docs/default-source/data-sheets/TAMKO_No_15_ASTM_Asphalt_Saturated_Organic_Felt_Data_Sheet_Phillipsburg.pdf?sfvrsn=3 : 144 ft x 36 in, 4 squares a roll.
- NIST Handbook 44 (2026) Appendix C: 1 ft = 0.3048 m.

## Cases (expected vs engine)
| Case | Expected (source) | Engine |
| --- | --- | --- |
| 2,400 sq ft, no waste | 24 squares, 72 bundles (GAF); 3 synthetic rolls | same |
| 1,000 sq ft | 30 bundles (GAF) | 30 |
| Pitch factors 4/6/9/12 | 1.054 / 1.118 / 1.250 / 1.414 (IKO) | 1.0541 / 1.118 / 1.25 / 1.4142 |
| 1,302 sq ft at 9/12 | 1,627.5 sq ft (IKO) | 1,627.5 |
| 40x30 ft, 12 in overhang, 6/12, 10% | 1,502.64 sq ft; 50 bundles; 2 synthetic / 5 felt rolls (python3) | same |
| 12x9 m, 50 cm, 4/12, 15% | 137.032 m²; 51 bundles; 2 rolls (python3) | same |
| 30x50 ft, 8/12, 10%, 4/square, $120/square | 80 bundles; $2,400 | same |
| 50 bundles at C$42.50 | C$2,125 | same |
| 5,000x5,000 ft at 12/12; >1e8 sq ft cap | 1,060,661 bundles; message | same |
| Zero width; pitch 30; blank/negative | 0; messages | same |

## Mismatches and fixes
- Removed a draft note about a minimum shingle pitch because no source for it was opened.

## Not verified
- The pitch multiplier formula sqrt(1 + (pitch/12)²) is checked only against IKO's 3-decimal table, which it matches.
- Hips, valleys, dormers, ridge caps, starter strip and flashing are not counted; they are left to the waste allowance. Underlayment rolls apply the same waste percentage as shingles; GAF's 10 squares a roll excludes laps.
