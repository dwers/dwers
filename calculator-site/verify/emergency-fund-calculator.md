# Verification: emergency-fund-calculator

Checked 2026-12-31. Test file: `tests/emergency-fund-calculator.test.mjs` (10 cases, all PASS).

## Sources opened (2026-12-31)
- Federal Reserve Bank of St. Louis, Page One Economics, "When the unexpected happens, be ready with an emergency fund" (Sep 2025) https://www.stlouisfed.org/publications/page-one-economics/2025/sep/when-unexpected-happens-be-ready-with-emergency-fund : "save 3-6 months of essential expenses" (rent, groceries, gas/transportation, phone, medicine, insurance). Example: $2,400 x 3 = $7,200; $300 a month for 24 months.
- CFPB fact sheet "Preparing for the unexpected with an emergency fund" (updated 1/2025), hosted by Purdue Extension https://extension.purdue.edu/county/whitley/_docs/emergency-funds.pdf : "between three and six months of living expenses", meaning what it costs to get by, not a multiple of salary. SMART goal example: $1,000 in six months at $170 a month.
- LibreTexts (University of St. Thomas Finite Mathematics) https://math.libretexts.org/Courses/University_of_St._Thomas/Math_101%3A_Finite_Mathematics/05%3A_Mathematics_of_Finance/5.02%3A_Future_Value_of_Annuities_and_Sinking_Funds : FV of an ordinary annuity with monthly compounding; Example 4: $500 a month at 6.25% to $1,000,000 takes 12t = 468.75 months.

## Cases (expected vs engine)
| Case | Expected | Engine | From |
| --- | --- | --- | --- |
| $2,400, 3 months, $300/month | target 7,200; 24 months | same | St. Louis Fed |
| $1,000 goal, $170/month | 6 months (5.88 rounded up) | 6 | CFPB |
| $1,000,000 goal, $500/month, 6.25% | 468.75 -> 469 whole months | 469 | LibreTexts Ex. 4 |
| $2,400, 6 months, $1,000 saved, $300/month | 14,400; gap 13,400; 45 months; 3-mo 7,200; 6-mo 14,400 | same | python3 |
| $3,500 x 6, $5,000 saved, $400/month, 4.5% | 21,000; 36 months; interest 1,707.67 | same | python3 |
| Custom 8 months of $2,500, $500 saved, $250/month | 20,000; 78 months | same | python3 |
| $4,000 x 6 with $30,000 saved | gap 0; 7.5 months covered | same | python3 |
| PKR Rs2,000,000 x 12, Rs1,000,000 saved, Rs50,000/month | 24,000,000; 460 months; 39 yearly rows | same | python3 |
| No monthly saving / tiny saving | no time shown, prompt; >100 years capped with a note | same | contract |
| Blank essentials / blank custom months | friendly message / 6 months used | same | contract |

python3 (separate from the engine): `T=E*months; gap=max(0,T-saved); i=r/1200; n=ceil(gap/m) if i==0 else ceil(log((T*i+m)/(saved*i+m))/log(1+i))`; interest = `saved*(1+i)**n + m*((1+i)**n-1)/i - saved - m*n`.

## Mismatches and fixes
None.

## Not verified
- The 3-6 month range is a guideline from the CFPB and the St. Louis Fed, not a rule; the right size depends on the household.
- No independent calculator page with readable results was opened; the interest case is checked by python3 and the LibreTexts example only.
