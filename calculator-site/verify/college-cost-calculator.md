# Verification: college-cost-calculator

Checked 2026-12-31. Test file: `tests/college-cost-calculator.test.mjs` (11 cases, all PASS).

## Sources opened (2026-12-31)
- College Board, Trends in College Pricing highlights https://research.collegeboard.org/trends/college-pricing/highlights : 2026-27 average published tuition and fees: public two-year in-district $4,210 (+2.4%), public four-year in-state $12,290 (+2.9%), out-of-state $32,730 (+3.5%), private nonprofit four-year $46,350 (+3.7%). Used in the FAQ and guide and to pick the 3% default cost inflation. The page gives no housing and food figures, so none are quoted.
- LibreTexts (University of St. Thomas Finite Mathematics) future value of annuities and sinking funds https://math.libretexts.org/Courses/University_of_St._Thomas/Math_101%3A_Finite_Mathematics/05%3A_Mathematics_of_Finance/5.02%3A_Future_Value_of_Annuities_and_Sinking_Funds : FV of an ordinary annuity and the sinking-fund payment; Example 3: $5,000 in 3 years at 8% monthly = $123.35 a month.
- Investor.gov savings goal calculator https://www.investor.gov/financial-tools-calculators/calculators/savings-goal-calculator : same inputs idea (goal, initial amount, years, rate, monthly contribution); page shows no formula or example, so it is a reference only.
- Vertex42 college savings article https://www.vertex42.com/blog/money/saving/college-savings.html : $7,020 today at 6% gives $12,572 in year 10 then $13,326, $14,126, $14,974; total $54,998.

## Cases (expected vs engine)
| Case | Expected | Engine | From |
| --- | --- | --- | --- |
| $7,020, 6%, 10 y, 4 y | years 12,572 / 13,326 / 14,126 / 14,974; total 54,998 | 12,571.75 / 13,326.06 / 14,125.62 / 14,973.16; 54,996.58 | Vertex42 (±$1 a year, ±$2 total) |
| $5,000 needed in 3 y at 8% | $123.35/month | 123.3485 | LibreTexts Ex. 3 |
| Default $30,000, 10 y, 4 y, 3%, 5%, saved $5,000 | total 168,673.35; monthly 1,033.20 | same | python3 |
| Same, pay as you go | need 156,464.99; monthly 954.58 | same | python3 |
| $20,000, 5 y, 2 y, 4%, 0% return | total 49,639.44; monthly 827.32 | same | python3 |
| $45,000, 15 y, 5%, 6%, saved $10,000, 50% | need 201,609.91; monthly 608.86 | same | python3 |
| $25,000, starts now, saved $20,000 | total 104,590.68; gap 84,590.68 | same | python3 |
| $10,000, saved $200,000 | savings grow to 329,401.90; monthly 0 | same | python3 |
| $1,000,000, 40 y, 6 y, 5%, 7% | total 47,885,389.42; monthly 18,243.35 | same | python3 |
| INR ₹800,000, 12 y, 8%, 9%, saved ₹100,000 | monthly 34,086.33, ₹ in summary | same | python3 |
| Blank cost / blank years of study | friendly message / falls back to 4 years | same | contract |

python3 formulas (written separately from the engine): `costs=[C*(1+g/100)**(Y+k) for k in range(N)]; i=r/1200; n=round(Y*12); need=share/100*sum(costs)` (pay as you go: `sum(c/(1+i)**(12*k))`); `grown=saved*(1+i)**n; gap=max(0,need-grown); m=gap*i/((1+i)**n-1)` (0% return: `gap/n`).

## Mismatches and fixes
- Vertex42's later years differ from exact compounding by up to $1 (it rounds each year before growing it). Engine keeps full precision; test tolerance $1 a year and $2 total.

## Not verified
- Investor.gov's savings goal calculator does not show a formula, deposit timing or worked result, so its exact method could not be compared.
- No independent calculator page with a readable result for the "pay as you go" option was found; it is checked only by python3.
- Future cost inflation and investment returns are assumptions the visitor chooses; the 3% default is within the 2.4%-3.7% 2026-27 increases the College Board reports, not a forecast.
