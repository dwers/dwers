# Verification: protein-calculator

Checked 2026-12-31. Test file: `tests/protein-calculator.test.mjs` (11 cases, all PASS).

## Sources opened (2026-12-31)
- National Academies DRI news release https://www.nationalacademies.org/news/report-offers-new-eating-and-physical-activity-targets-to-reduce-chronic-disease-risk : protein RDA 0.8 g/kg for adults; AMDR 10-35%.
- ISSN position stand (Jäger et al. 2017) https://pmc.ncbi.nlm.nih.gov/articles/PMC5477153/ and abstract at https://cdr.lib.unc.edu/concern/articles/gh93h184p : 1.4-2.0 g/kg/d for most exercising individuals; 2.3-3.1 g/kg/d may be needed to keep lean body mass in resistance-trained people during hypocaloric periods; above 3.0 g/kg/d may help body composition; about 0.25 g/kg or 20-40 g per dose, evenly every 3-4 h; RDA 0.8 g/kg/d.
- Dietary Guidelines 2025-2030 (NMSU extension copy) https://sandovalextension.nmsu.edu/documents/Dietary-Guidelines-for-Americans-2025-2030.pdf : 1.2-1.6 g/kg/day.
- NIST HB44 Appendix B https://nist.gov/document/appendb-09-hb44-finalpdf : 1 lb = 0.45359237 kg.

## Cases (expected from python3, command in the test file)
| Case | Expected | Engine |
| --- | --- | --- |
| 70 kg, RDA | 56 g | 56 |
| 70 kg, DGA 1.2-1.6 | 84-112 g | 84-112 |
| 55 kg, RDA | 44 g | 44 |
| 180 lb (81.6466 kg), ISSN 1.4-2.0 | 114.305-163.293 g | same |
| 90 kg, ISSN 2.3-3.1 | 207-279 g | same |
| 300 kg, ISSN 1.4-2.0 (very large) | 420-600 g | same |
| Per meal, 180 lb x 0.25 | 20.412 g | 20.412 |
| 100 kg at 2.0 g/kg vs 2,000 kcal | 40% of calories, over AMDR note | 40%, note shown |
| Headline text RDA / DGA | '56 g a day' / '84–112 g a day' | same |
| Zero, blank, 99,999 kg | friendly messages | same |

## Mismatches and fixes
None in figures. An FAQ line claiming the ISSN found "no harm" from high intakes was reworded because I could not find that sentence in the part of the paper I could read.

## Not verified
- The DGA 2025-2030 figure is from a state-extension-hosted copy of the guidelines; the dietaryguidelines.gov PDF would not open.
- PubMed blocked automated access; the ISSN figures were read from PMC and a university repository copy of the abstract.
