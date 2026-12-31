# Verification: fat-intake-calculator

Checked 2026-12-31. Test file: `tests/fat-intake-calculator.test.mjs` (11 cases, all PASS).

## Sources opened (2026-12-31)
- National Academies AMDR letter report https://www.nationalacademies.org/read/27957/chapter/5 : fat 20-35% of energy.
- Dietary Guidelines 2025-2030 (NMSU copy) https://sandovalextension.nmsu.edu/documents/Dietary-Guidelines-for-Americans-2025-2030.pdf : "saturated fat consumption should not exceed 10% of total daily calories".
- 21 CFR 101.9 https://www.law.cornell.edu/cfr/text/21/101.9 : 9 kcal per gram of fat; label DRVs on 2,000 kcal are 78 g total fat and 20 g saturated fat (used in an FAQ).
- Independent check: Mayo Clinic News Network https://newsnetwork.mayoclinic.org/discussion/fat-grams-how-to-track-fat-in-your-diet/ : 2,000 kcal -> 44 to 78 g total fat, saturated fat no more than 22 g.

## Cases
| Case | Expected | Source | Engine |
| --- | --- | --- | --- |
| 2,000 kcal, 30% | 44-78 g, sat <= 22 g; 66.67 g | Mayo / python | 44.44-77.78, 22.22, 66.67 |
| 2,500 kcal, 25% | 55.56-97.22; 69.44; sat 27.78 | python | same |
| 1,600 kcal, 25% | 35.56-62.22; 44.44; sat 17.78 | python | same |
| 1,200 kcal, 30% | 26.67-46.67; 40; sat 13.33 | python | same |
| 3,000 kcal, 35% | 66.67-116.67; 116.67; sat 33.33 | python | same |
| 12,000 kcal (very large) | 266.67-466.67; 400; sat 133.33 | python | same |
| Share 50% | capped to 35% with note | rule | same |
| 0 / blank / 30,000 kcal; blank share | friendly messages; 30% default | rule | same |

## Mismatches and fixes
None.

## Not verified
- The dietaryguidelines.gov PDF would not open; the 10% saturated fat wording is from a state-extension copy (the same 10% limit was also in the 2020-2025 edition and is repeated by AAFP's summary).
