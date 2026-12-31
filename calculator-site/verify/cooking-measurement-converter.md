# Verification: cooking-measurement-converter

Checked 2026-12-31. Test file: `tests/cooking-measurement-converter.test.mjs` (21 cases, all PASS). `node tests/check-engine.mjs cooking-measurement-converter`: ok.

## Sources opened (2026-12-31)
- King Arthur Baking, Ingredient weight chart https://kingarthurbaking.com/learn/ingredient-weight-chart (rows read from the page text):
  All-Purpose Flour 1 cup 4 1/4 oz 120 g; Sugar (granulated white) 1 cup 7 oz 198 g; Brown sugar (dark or light, packed) 1 cup 7 1/2 oz 213 g;
  Butter 8 tablespoons (1/2 cup) 4 oz 113 g; Rice (long grain, dry) 1/2 cup 3 1/2 oz 99 g; Milk (fresh) 1 cup 8 oz 227 g; Water 1 cup 8 oz 227 g;
  Honey 1 tablespoon 3/4 oz 21 g; Oats (old-fashioned or quick-cooking) 1 cup 3 1/8 oz 89 g.
- NIST Handbook 44 (2026) Appendix C https://www.nist.gov/document/2026-nist-handbook-44-appendix-c : cup = 8 fluid ounces (exactly); tablespoon = 3 teaspoons (exactly); gallon = 231 in³; US fl oz 29.573 53 ml.
- NIST SP 811 B.8 https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8 : cup 2.365 882 E-04 m³; tablespoon 1.478 676 E+01 ml; teaspoon 4.928 922 ml.
- USGS Water density https://www.usgs.gov/water-science-school/science/water-density : 1.00000 g/cm³ at 4 °C, 0.99802 g/cm³ at 21 °C.

## Cases (expected vs engine)
| Case | Expected (source) | Engine |
| --- | --- | --- |
| 1 US cup flour | 120 g (KA) | 120 g |
| 1/2 cup and 8 tbsp butter | 113 g (KA) | 113 g |
| 1 tbsp honey | 21 g (KA) | 21 g |
| 1/2 cup rice | 99 g (KA) | 99 g |
| 1 cup brown sugar / milk | 213 g / 227 g (KA) | same |
| 3 cups oats | 267 g (KA 89 x 3) | 267 g |
| 250 g sugar to US cups | 1.26263 (PY 250/198) | 1.263 US cups (about 1 1/4) |
| 1 metric cup flour | 126.8026 g (PY 120 x 250 / 236.5882365) | 126.8 g |
| 1 US cup to tbsp / fl oz / ml | 16 / 8 (HB44) / 236.5882365 | 16 / 8 / 236.6 ml |
| 1 tbsp to tsp | 3 (HB44) | 3 |
| 500 ml to US cups | 2.11338 (PY) | 2.113 (about 2 1/8) |
| 2 metric cups to ml | 500 | 500 |
| 1,000,000 g flour to cups | 8,333.33 (PY) | 8,333 |
| 0, blank, 9-row table (honey 336 g/cup = 16 x 21), water note | as expected | same |

## Mismatches and fixes
- First test expected no kitchen fraction for 2.113 cups; the engine labels any value within 1% of a common fraction, and 2.113 is 0.6% from 2 1/8, so the test was updated (the behaviour is intended).

## Not verified / notes
- Per-cup grams for butter (226), rice (198) and honey (336) are scaled from King Arthur's 1/2-cup and 1-tablespoon rows.
- King Arthur lists water and milk at 227 g (8 oz) per cup; by USGS density a level 236.6 ml cup of water weighs about 236 g. The engine keeps King Arthur's figure for consistency with the chart and says so in a note and in META.assumptions. USDA FoodData Central portion weights could not be opened (API and food pages did not load), so milk was not cross-checked against USDA.
- The "US cup 236.6 ml" in the brief is the rounded customary cup (236.5882365 ml exact), which is what the engine uses.
