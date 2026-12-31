# Verification: tdee-calculator

Checked 2026-12-31. Test file: `tests/tdee-calculator.test.mjs` (11 cases, all PASS).

## Sources opened (2026-12-31)
- Mifflin et al. 1990 abstract (FAO AGRIS) https://agris.fao.org/search/ar/records/65de26fe7c7033e84be9ee76 : simplified Mifflin-St Jeor equations.
- GlobalRPh https://globalrph.com/medcalcs/harris-benedict-equation-updated-basal-metabolic-rate/ : revised Harris-Benedict coefficients (Roza & Shizgal 1984) and activity factors 1.2-1.9.
- J Clin Med 2021 table https://pmc.ncbi.nlm.nih.gov/articles/PMC8070373/table/jcm-10-01644-t001 : 370 + 21.6 FFM.
- Topend Sports https://www.topendsports.com/weight-loss/energy-expenditure-methods.htm : multipliers 1.2, 1.375, 1.55, 1.725, 1.9 with level descriptions.
- Calculator.net BMR https://www.calculator.net/bmr-calculator.html : BMR 1,717 and the activity table 2,060 / 2,361 / 2,661 / 2,962 / 3,262 (it also has a 2,515 row at about 1.465 for 4-5 days a week, which we do not use).

## Cases (expected vs engine)
| Case | Expected | Engine |
| --- | --- | --- |
| CN male 25, 5'10", 160 lb: BMR and five levels | 1,717; 2,060 / 2,361 / 2,661 / 2,962 / 3,262 (page) | 1,717.0; 2,060.4 / 2,360.9 / 2,661.3 / 2,961.8 / 3,262.3 |
| CN very active headline; table row for extra active | 2,962; "3,262" | same |
| Woman 30, 165 cm, 60 kg, H-B, moderate | 2,144.709 (Python) | same |
| 80 kg, 15% fat, Katch, very active | 3,171.93 (Python) | same |
| Woman 40, 5'5", 150 lb, Mifflin, sedentary | 1,621.516 (Python) | same |
| Man 40, 200 cm, 250 kg, extra, weekly | 47,281.5 (Python) | same |
| Metric vs imperial for the same person | equal | equal |
| Katch without body fat; blank/zero | message; dash | same |

## Mismatches and fixes
None.

## Not verified
- The 1.2-1.9 multipliers are not published by a government health body; they are the long-used Harris-Benedict factors as given by Topend Sports and GlobalRPh, matching Calculator.net.
