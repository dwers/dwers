# Verification: carbohydrate-calculator

Checked 2026-12-31. Test file: `tests/carbohydrate-calculator.test.mjs` (11 cases, all PASS).

## Sources opened (2026-12-31)
- National Academies AMDR letter report https://www.nationalacademies.org/read/27957/chapter/5 : carbohydrate 45-65% of energy.
- National Academies DRI news release https://www.nationalacademies.org/news/report-offers-new-eating-and-physical-activity-targets-to-reduce-chronic-disease-risk : AMDR 45-65%; RDA at least 130 g a day for children and adults.
- 21 CFR 101.9 https://www.law.cornell.edu/cfr/text/21/101.9 : 4 kcal per gram of total carbohydrate.
- Dietary Guidelines 2025-2030 (NMSU copy) https://sandovalextension.nmsu.edu/documents/Dietary-Guidelines-for-Americans-2025-2030.pdf : no amount of added sugars recommended; no more than 10 g added sugars per meal; no % range for carbohydrate.
- NHS calorie counting https://www.nhs.uk/better-health/lose-weight/calorie-counting/ : about 2,000 kcal women, 2,500 men (help text only).
- Independent check: Cleveland Clinic https://health.clevelandclinic.org/how-many-carbs-to-eat-to-lose-weight : "2,000-calorie diet ... 225 to 325 grams of carbohydrates".

## Cases
| Case | Expected | Source | Engine |
| --- | --- | --- | --- |
| 2,000 kcal | 225-325 g; 250 g at 50% | Cleveland Clinic page / python | same |
| 2,500 kcal, 60% | 281.25-406.25; 375 g | python | same |
| 1,800 kcal, 50% | 202.5-292.5; 225 g | python | same |
| 1,200 kcal, 60% | 135-195; 180 g | python | same |
| 10,000 kcal (very large) | 1,125-1,625; 1,250 g | python | same |
| Share 30% entered | clamped to 45% -> 225 g with note | rule | same |
| 1,000 kcal, 50% | 125 g < 130 g RDA; 52% needed | python | same |
| 800 kcal | 65% = 130 g exactly, no "even 65%" note; 700 kcal gets it | python | same |
| 0 / blank / 50,000 kcal | friendly messages | rule | same |
| Blank share | falls back to 50% | rule | same |

## Mismatches and fixes
None.

## Not verified
- The dietaryguidelines.gov PDF would not open; the 2025-2030 added-sugar wording comes from a state-extension copy of the guidelines.
