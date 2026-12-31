# Verification: calories-burned-calculator

Checked 2026-12-31. Test file: `tests/calories-burned-calculator.test.mjs` (14 cases, all PASS).

## Sources opened (2026-12-31)
- 2024 Adult Compendium heading pages, read row by row (code | MET | description):
  - Walking https://pacompendium.com/walking/ : 17152 2.8, 17190 3.8, 17200 4.8, 17220 5.5, 17082 5.3, 17131 6.8.
  - Running https://pacompendium.com/running/ : 12020 7.5, 12030 8.5, 12050 9.3, 12070 11.0, 12090 12.0, 12120 14.8.
  - Bicycling https://pacompendium.com/bicycling : 01010 4.0, 01030 8.0, 01040 10.0, 01009 8.5 (marked estimated), 01200 6.8.
  - Conditioning https://pacompendium.com/conditioning-exercise : 02000 7.3, 02048 5.0, 02071 5.0, 02054 3.5, 02050 6.0, 02040 7.5, 02022 3.8, 02150 2.3, 02105 2.8, 02068 11.0.
  - Water https://pacompendium.com/water-activities : 18240 5.8, 18230 9.8, 18310 6.0.
  - Sports https://pacompendium.com/sports : 15055 7.5, 15610 7.0, 15675 6.8, 15265 4.3, 15720 3.0.
  - Dancing https://pacompendium.com/dancing : 03030 5.5, 03031 9.8.
  - Home https://pacompendium.com/home-activities : 05030 3.3. Lawn & garden https://pacompendium.com/lawn-garden : 08245 3.8, 08120 5.0, 08195 5.3.
- 2024 Compendium paper (PMC10818145) https://pmc.ncbi.nlm.nih.gov/articles/PMC10818145/ : "standardized RMR of 3.5 mL/kg/min or approximately 1.0 kcal/kg/h"; values are a starting point, not precise individual values.
- Corrected METs page https://pacompendium.com/corrected-mets/ : corrected METs for individual prescriptions (not used).

## Cases (expected from python3, command in the test file)
| Case | Expected kcal | Engine |
| --- | --- | --- |
| Running 6 mph, 70 kg, 30 min | 325.5 (net 290.5) | same |
| Brisk walk, 70 kg, 60 min | 336 | same |
| Hatha yoga, 55 kg, 90 min | 189.75 | same |
| Running 10 mph, 200 lb, 45 min | 1006.975 | same |
| Rope skipping, 90 kg, 20 min | 330 | same |
| Vigorous weights, 120 kg, 1,440 min (very large) | 17,280 | same; 5,000 min capped to the same with a note |
| House cleaning, 80 kg, 10 min | 44 | same |
| Mountain biking, 75 kg, 60 min | 637.5, estimated-value note | same |
| Golf walking, 68 kg, 240 min | 1169.6 | same |
| Zero/blank weight or minutes | friendly message | same |
| MET table spot check of 10 codes | as read from pages | same |

## Mismatches and fixes
Two unverified phrases removed from the text (an NIH-support claim and "over 1,000 activities").

## Not verified
- The Compendium paper and site give 1 MET ~ 1.0 kcal/kg/h but do not print the formula kcal = MET x kg x h; it follows directly from that definition and is the standard use.
- Page tables were read through a text extractor; codes and values were re-requested verbatim for the walking and conditioning rows and matched.
- km/h figures in labels are conversions of the mph ranges (1 mile = 1.609344 km).
