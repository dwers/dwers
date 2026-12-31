# Verification: calorie-calculator

Checked 2026-12-31. Test file: `tests/calorie-calculator.test.mjs` (12 cases, all PASS).

## Sources opened (2026-12-31)
- Mifflin et al. 1990 abstract (FAO AGRIS) https://agris.fao.org/search/ar/records/65de26fe7c7033e84be9ee76 : simplified equations.
- Harvard Health, Calorie counting made easy https://www.health.harvard.edu/staying-healthy/calorie-counting-made-easy : "should not fall below 1,200 a day in women or 1,500 a day in men, except under the supervision of a health professional"; 500-1,000 kcal below maintenance for 1-2 lb a week.
- Topend Sports https://www.topendsports.com/weight-loss/energy-expenditure-methods.htm : multipliers 1.2, 1.375, 1.55, 1.725, 1.9.
- GlobalRPh https://globalrph.com/medcalcs/harris-benedict-equation-updated-basal-metabolic-rate/ : activity factors 1.2 to 1.9.
- Calculator.net Calorie https://www.calculator.net/calorie-calculator.html ("1 pound ... about 3,500 calories"; same 1,200/1,500 minimums) and BMR https://www.calculator.net/bmr-calculator.html (activity table for its default person).

## Cases (expected vs engine)
| Case | Expected | Engine |
| --- | --- | --- |
| CN male 25, 5'10", 160 lb at 1.2 / 1.375 / 1.55 / 1.725 / 1.9 | 2,060 / 2,361 / 2,661 / 2,962 / 3,262 (page) | 2,060.4 / 2,360.9 / 2,661.3 / 2,961.8 / 3,262.3 |
| Same, lose 1 lb, 2 lb, gain 0.5 lb a week | maintenance -500, -1,000, +250 (Harvard rule) | same |
| Woman 30, 165 cm, 60 kg, sedentary | 1,584.3; lose 0.5 kg 1,033.14 (flagged under 1,200); lose 1 kg 481.99; gain 0.25 kg 1,859.88 (Python) | same |
| Man 35, 180 cm, 80 kg, moderate | 2,720.25; lose 1 kg 1,617.94, none flagged (Python) | same |
| Man 40, 200 cm, 250 kg, extra active | 6,754.5 (Python) | same |
| Table rows; blank/zero inputs | 7 rows; dash + message | same |

## Mismatches and fixes
None.

## Not verified
- No official health body publishes the 1.2-1.9 activity multipliers; they come from fitness and pharmacy references (Topend Sports, GlobalRPh) and match Calculator.net's table.
- The 3,500 kcal per pound rule is a rule of thumb (Harvard's 500 kcal/day for 1 lb/week); metric targets use the same figure converted (7,716 kcal per kg). Other sites use 7,700 per kg, a difference under 0.3%.
- The 1,200/1,500 minimums come from Harvard Health Publishing, not a government body; no CDC/NIH page with those exact figures was found.
