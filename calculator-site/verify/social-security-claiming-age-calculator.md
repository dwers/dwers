# Verification: social-security-claiming-age-calculator

Checked 2026-12-31. Test file: `tests/social-security-claiming-age-calculator.test.mjs` (15 cases, all PASS).

## Sources opened (2026-12-31)
- SSA OACT, Early or late retirement https://www.ssa.gov/oact/quickcalc/early_late.html : reduction 5/9 of 1% a month for up to 36 months, then 5/12 of 1% a month; 60 months early = 30%; delayed credit per year by birth year (8.0% for 1943 and later); 1 January births use the previous year.
- SSA OACT, Normal retirement age https://www.ssa.gov/oact/ProgData/nra.html : 66 for 1943-54, +2 months a year 1955-59, 67 for 1960 and later.
- SSA OACT, Effect of early or delayed retirement https://www.ssa.gov/oact/ProgData/ar_drc.html : % of PIA at 62, 63, 64, 65, 66, 67 and 70 by birth year (rows 1943-54, 1955, 1957, 1959, 1960+ used as test values).
- SSA, Benefit reduction for early retirement https://www.ssa.gov/benefits/retirement/planner/agereduction.html : $1,000 at 62 by birth year ($750 ... $716 for 1958 ... $700); 1st-of-month and 1 January birthday rules.
- SSA, Delayed retirement credits https://www.ssa.gov/benefits/retirement/planner/delayret.html : 2/3 of 1% a month (8% a year) for 1943+; increase stops at 70; some credits applied the following January.
- SSA OACT, Benefit calculation examples https://www.ssa.gov/OACT/ProgData/retirebenefit2.html : PIA $2,720.20 claimed at 62 -> $1,904.00; benefit rounded down to the dollar.
- SSA Handbook 301 https://www.ssa.gov/OP_Home/handbook/handbook.03/handbook-0301.html : must be at least 62 throughout the first month of entitlement.

## Cases (expected vs engine)
| Case | Expected | Source | Engine |
| --- | --- | --- | --- |
| 1950 row, ages 62-67, 70 | 75, 80, 86 2/3, 93 1/3, 100, 108, 132 | ar_drc | same (4 dp) |
| 1955 row | 74 1/6, 79 1/6, 85 5/9, 92 2/9, 98 8/9, 106 2/3, 130 2/3 | ar_drc | same |
| 1957 row | 72 1/2, 77 1/2, 83 1/3, 90, 96 2/3, 104, 128 | ar_drc | same |
| 1959 row | 70 5/6, 75 5/6, 81 1/9, 87 7/9, 94 4/9, 101 1/3, 125 1/3 | ar_drc | same |
| 1960 and 1990 rows | 70, 75, 80, 86 2/3, 93 1/3, 100, 124 | ar_drc | same |
| $1,000 at 62, born 1958 / 1960 | $716 / $700 | agereduction | same |
| PIA $2,720.20 at 62 (born 1965) | $1,904 | SSA example | $1,904 |
| 1 Jan 1955 birth | FRA 66, 75% at 62 | nra + agereduction footnotes | same |
| PIA $3,456.70, 1962, 66y6m | $3,341 | python3 fractions | $3,341 |
| 1957 table includes FRA row | 10 rows | — | yes |
| claim 75 / 60 | capped to 70 ($1,240) / 62 ($700) | delayret | yes |
| totals to 85 | $193,200 / $223,200 | arithmetic | same |
| PIA $1,000,000 at 70 | $1,240,000 | ar_drc 124% | same |
| blank / zero / 1930 | friendly messages | contract | yes |

## Mismatches and fixes
- First test run compared the 4-decimal display line with 1e-6 tolerance; tolerance changed to 0.0001 percentage points (the underlying factor is exact).
- The FAQ draft said people born on the 1st or 2nd can start at 62 in their birthday month; only the 1st-of-month rule is on the SSA page I opened, so the 2nd was removed.

## Not verified
- Spouse, survivor and disability benefits, the earnings test and COLAs are not modelled.
- Birth years before 1943 are refused rather than modelled (all such people are past 70).
