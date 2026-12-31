# Verification: macro-calculator

Checked 2026-12-31. Test file: `tests/macro-calculator.test.mjs` (11 cases, all PASS).

## Sources opened (2026-12-31)
- PubMed 2305711, Mifflin-St Jeor (1990) https://pubmed.ncbi.nlm.nih.gov/2305711/ : men 10W + 6.25H - 5A + 5; women 10W + 6.25H - 5A - 161; derived on 498 adults aged 19-78.
- FAO/WHO/UNU Human energy requirements, Table 5.3 https://www.fao.org/3/y5686e/y5686e07.htm : sedentary/light 1.40-1.69 (example 1.53), active 1.70-1.99 (1.76), vigorous 2.00-2.40 (2.25); 1.40 is the sustainable floor.
- National Academies AMDR letter report https://www.nationalacademies.org/read/27957/chapter/5 : carbs 45-65%, fat 20-35%, protein 10-35%.
- National Academies DRI news release https://www.nationalacademies.org/news/report-offers-new-eating-and-physical-activity-targets-to-reduce-chronic-disease-risk : same AMDRs, carb RDA 130 g, protein RDA 0.8 g/kg.
- MedlinePlus https://medlineplus.gov/ency/patientinstructions/000892.htm : "cutting about 500 calories a day is a good place to start", about a pound a week.
- Dietary Guidelines 2025-2030 (copy hosted by NMSU extension) https://sandovalextension.nmsu.edu/documents/Dietary-Guidelines-for-Americans-2025-2030.pdf : protein 1.2-1.6 g/kg/day; saturated fat not over 10% of calories; no % ranges for carbs or total fat.
- 21 CFR 101.9(c)(1)(i)(B) https://www.law.cornell.edu/cfr/text/21/101.9 : 4, 4 and 9 kcal per gram.
- NIST HB44 Appendix B https://nist.gov/document/appendb-09-hb44-finalpdf : 1 lb = 0.45359237 kg; 1 in = 25.4 mm.

## Cases (expected from python3 one-liner in the test file; engine matched to 0.01)
| Case | REE | kcal | P g | C g | F g |
| --- | --- | --- | --- | --- | --- |
| M 80 kg 180 cm 30 y, 1.53, maintain, 20/50/30 | 1780 | 2723.4 | 136.17 | 340.425 | 90.78 |
| F 60 kg 165 cm 40 y, 1.40, lose, 20/60/20 | 1270.25 | 1278.35 | 63.92 | 191.75 | 28.41 |
| M 200 lb 70 in 50 y, 1.76, gain, 25/45/30 | 1773.43 | 3621.25 | 226.33 | 407.39 | 120.71 |
| F 70 kg 170 cm 35 y, 2.25, maintain, 35/45/20 | 1426.5 | 3209.63 | 280.84 | 361.08 | 71.33 |
| M 150 kg 190 cm 25 y, 2.25, gain (very large) | 2567.5 | 6276.88 | 313.84 | 784.61 | 209.23 |
| F 55 kg 160 cm 78 y, 1.53, lose, 25/45/30 | 999 | 1028.47 | 64.28 | 115.70 | 34.28 |
| F 50 kg 155 cm 70 y, 1.40, lose (warning) | 957.75 | 840.85 | | | |
Plus blank/zero weight, blank height/age, absurd weight, preset table and medical note checks.

## Mismatches and fixes
One test of mine wrongly expected the below-resting-energy warning for the 55 kg case (1028 > 999); the test case was replaced with one that is truly below. Engine unchanged.

## Not verified / judgement calls
- The +500 kcal for gaining has no official source; it mirrors the MedlinePlus loss figure (stated in assumptions).
- FAO PALs are multiples of basal metabolic rate; the engine applies them to Mifflin-St Jeor resting energy (stated).
- The DGA 2025-2030 dropped percentage ranges; presets follow the National Academies AMDRs. The official dietaryguidelines.gov PDF would not open; a state-extension copy of the 2025-2030 guidelines was used.
- Preset percentages (20/50/30 etc.) are this site's choice inside the AMDRs, not an official preset.
