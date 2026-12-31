# Verification: water-intake-calculator

Checked 2026-12-31. Test file: `tests/water-intake-calculator.test.mjs` (10 cases, all PASS).

## Sources opened (2026-12-31)
- NASEM/IOM DRIs: The Essential Guide to Nutrient Requirements, Part II Water, Table 1 https://nap.edu/read/11537/chapter/15 : total water AI (from beverages): men 19+ 3.7 (3.0) L; women 19+ 2.7 (2.2); pregnancy 3.0 (2.3); lactation 3.8 (3.1); boys 14-18 3.3 (2.6); girls 14-18 2.3 (1.8). Food supplies about 19-25% of total water. (Machine-read text; figures match the news release below.)
- National Academies news release, 11 Feb 2004 https://www.nationalacademies.org/news/report-sets-dietary-intake-levels-for-water-salt-and-potassium-to-maintain-health-and-reduce-chronic-disease-risk : women about 2.7 L (91 oz), men about 3.7 L (125 oz); most people meet needs by letting thirst be their guide.
- NICE CG174 https://nice.org.uk/guidance/CG174/chapter/recommendations : routine maintenance 25 to 30 ml/kg/day of water; for obese patients use ideal body weight.
- NATA position statement 2017 https://pmc.ncbi.nlm.nih.gov/articles/PMC5634236 : adult sweat rates 0.5 to 4.0 L/h; drinking to thirst is the safest default when sweat rate is unknown.
- NHS https://www.nhs.uk/live-well/eat-well/food-guidelines-and-food-labels/water-drinks-nutrition/ : 6 to 8 cups or glasses a day; tea and coffee count; more when pregnant/breastfeeding, hot, active for long periods or ill.

## Cases (expected vs engine)
| Case | Expected (source) | Engine |
| --- | --- | --- |
| All six life stages | AI and drinks share from NASEM Table 1 | same |
| 70 kg woman | 1.75-2.1 L (Python), shown 1.8-2.1 | same |
| 90 kg man, 120 min | 3.25-3.7 L (Python), shown 3.3-3.7 | same |
| Pregnant 60 kg | 1.8-2.1 L (incl. +0.3) | same |
| Breastfeeding 65 kg, 90 min | 3.475-3.8 L, shown 3.5-3.8 | same |
| 150 lb, 60 min, imperial | 2.20-2.54 L, 74-86 fl oz (Python) | same |
| AI in fl oz | women 91, men 125 (National Academies release) | same |
| Blank/0 weight | NASEM figure only, no estimate | same |
| 5000 kg; 2000 minutes | rejected with note; capped at 600 min = 5 L | same |
| Unknown group | falls back to women 19+; "Official" vs "Estimate" labels | same |

## Mismatches and fixes
None.

## Not verified / judgement calls
- No official body gives a per-kg drinking target for healthy people. The 25-30 mL/kg range is NICE's hospital maintenance figure, used here only as a clearly labelled rule-of-thumb estimate.
- The exercise add-on uses the lowest NATA sweat rate (0.5 L/h) as a minimum; real needs vary widely.
- The pregnancy and breastfeeding add-ons (0.3 L, 1.1 L) are the NASEM differences from the 2.7 L women's figure, applied to the estimate by me.
