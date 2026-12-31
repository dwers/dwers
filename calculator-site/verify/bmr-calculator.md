# Verification: bmr-calculator

Checked 2026-12-31. Test file: `tests/bmr-calculator.test.mjs` (11 cases, all PASS).

## Sources opened (2026-12-31)
- Mifflin et al. 1990 abstract (FAO AGRIS record) https://agris.fao.org/search/ar/records/65de26fe7c7033e84be9ee76 : simplified equations men 10W + 6.25H - 5A + 5, women ... - 161; 498 subjects aged 19-78.
- NIH/NCBI Endotext table "Estimating Resting Metabolic Rate" https://www.ncbi.nlm.nih.gov/books/NBK278991/table/diet-treatment-obes.table12est/ : unrounded Mifflin form (9.99, 6.25, 4.92).
- GlobalRPh revised Harris-Benedict https://globalrph.com/medcalcs/harris-benedict-equation-updated-basal-metabolic-rate/ and Wikipedia's Harris-Benedict article (citing Roza & Shizgal, AJCN 1984;40:168-82): men 88.362 + 13.397W + 4.799H - 5.677A; women 447.593 + 9.247W + 3.098H - 4.330A.
- J Clin Med 2021 table https://pmc.ncbi.nlm.nih.gov/articles/PMC8070373/table/jcm-10-01644-t001 : Cunningham 1991, RMR = 370 + 21.6 FFM (the form used as Katch-McArdle).
- Calculator.net BMR https://www.calculator.net/bmr-calculator.html : same three equations; default result 1,717 kcal/day (male 25, 5'10", 160 lb).

## Cases (expected vs engine)
| Case | Expected | Engine |
| --- | --- | --- |
| CN male 25, 5'10", 160 lb, Mifflin | 1,717 (page) | 1,716.998 |
| Woman 30, 165 cm, 60 kg, revised H-B | 1,383.683 (Python) | 1,383.683 |
| Man 35, 180 cm, 80 kg, revised H-B | 1,825.247 (Python) | 1,825.247 |
| Woman 30, 165 cm, 60 kg, Mifflin | 1,320.25 (Python) | 1,320.25 |
| 80 kg, 15% fat, Katch-McArdle | 1,838.8; lean 68 kg (Python) | same |
| 200 lb, 25% fat, Katch-McArdle, no age/height | 1,839.639 (Python) | same |
| Woman 50, 5'4", 140 lb, revised H-B | 1,321.915 (Python) | same |
| Man 40, 200 cm, 250 kg, Mifflin | 3,555 (Python) | 3,555 |
| Katch without body fat; blank/zero/text | dash + message | same |

## Mismatches and fixes
None in results. A test comment first called the two H-B values a GlobalRPh worked example; the page shows only the equations, so they are labelled as Python checks.

## Not verified
- The Roza & Shizgal 1984 paper itself and the McArdle/Katch textbook were not opened; their coefficients come from GlobalRPh, Wikipedia, the J Clin Med table and Calculator.net, which agree.
- Age and height are marked required on the page, so a Katch-McArdle visitor still fills them in although that formula does not use them.
