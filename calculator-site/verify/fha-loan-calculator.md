# Verification: fha-loan-calculator

Checked 2026-12-31. Test file: `tests/fha-loan-calculator.test.mjs` (15 cases, all PASS).

## Sources opened (2026-12-31)
- HUD Mortgagee Letter 2023-05 https://archives.hud.gov/news/2024/2023-05hsgml.pdf : UFMIP 175 bps of the base loan amount; annual MIP tables (effective for case numbers endorsed on or after 20 March 2023).
- HUD Handbook 4000.1 Update 18 (12 August 2026) https://www.hud.gov/sites/default/files/Housing/documents/40001-hsgh-Update-18.pdf : contents list "Appendix 1.0 – Mortgage Insurance Premiums (03/20/2023)", i.e. the ML 2023-05 table is still the current one. (The appendix body was beyond what could be read; rates taken from the ML.)
- HUD No. 26-092 (16 Nov 2026) https://www.hud.gov/news/hud-no-26-092 : FY2026 MMI Fund report; mentions only the 2023 premium cut, no new change. ML 2026-05 (multifamily) and the June 2026 policy changes do not touch single-family MIP.
- HUD Monthly (Periodic) MIP Calculation https://www.hud.gov/hud-partners/housing-premium-calculation?oc=317242 : average of 12 scheduled balances per loan year, rounding at each step, division by (1 + upfront factor) when financed; worked example reproduced exactly.
- HUD premium business overview https://www.hud.gov/hud-partners/housing-premium-business-overview : one standard calculation for all loans; monthly = annual / 12 rounded.
- HUD ML 2026-11 https://www.hud.gov/sites/default/files/hudclips/documents/2026-11hsgml.pdf and ML 2010-29 https://www.hud.gov/sites/documents/10-29ml.pdf : 580+ maximum financing, 500–579 max 90% LTV, under 500 not eligible.
- HUD Let FHA Loans Help You https://www.hud.gov/helping-americans/loans?newTab=1 : down payment as low as 3.5%.
- HUD No. 26-103 (4 Dec 2026) https://hud.gov/news/hud-no-26-103 : 2027 one-unit limits $556,010 floor and $1,283,100 ceiling from 1 Jan 2027.
- Calculator.net FHA Loan Calculator https://www.calculator.net/fha-loan-calculator.html : opened for comparison only (see mismatches).

## Cases (expected vs engine)
| Case | Expected | Source | Engine |
| --- | --- | --- | --- |
| HUD example $106,605, 7.5%, P&I $745.40, 0.5%, UF 2.25% | year 1 $43.26, year 2 $42.85 | HUD | same |
| Table lookups (96.5% 30y; 90% 30y; $850k 15y 85%; $800k 30y 95%) | 55 bps term; 50 bps 11 y; 40 bps 11 y; 70 bps term | ML | same |
| $300,000, 3.5%, 6.25%, 30y | UFMIP $5,066.25; loan $294,566.25; P&I $1,813.70; MIP $131.98; total $2,345.68 | PY | same |
| 10% down | 50 bps 11 y; MIP $111.90; total MIP $13,678.56 | PY | same |
| 5% down | 50 bps term; MIP $118.12 | PY | same |
| 15y 3.5% 5.5% | 40 bps; P&I $2,406.85; MIP $94.57 | PY | same |
| $400,000 20% 15y 6% | 15 bps; MIP $39.23 | PY | same |
| $900,000 3.5% 6.5% | 75 bps; P&I $5,585.58; MIP $540.06; limit note | PY, LIM | same |
| $1m 15y 25% / 15% down | 15 bps $91.95 / 40 bps $277.88 | PY | same |
| Score 500–579, 3.5% entered | down raised to 10%; MIP $93.23 | CS, PY | same |
| Score < 500 | not eligible | CS | message |
| UFMIP paid in cash | loan $289,500; P&I $1,782.50 | PY | same |
| 0% rate | P&I $818.24; MIP $130.66 | PY | same |
| $1.5m price | ceiling note | LIM | note |
| Blank / zero | messages | contract | ok |

Python check (independent of the engine): `/tmp/fha.py`, core lines:
`down=max(price*downpct/100,price*minpct); base=price-down; uf=base*0.0175; loan=base+uf; pi=r2(annuity(loan)); for each year: s=sum of 12 start-of-month balances b=r2(b*i+b-pi); mip=r2(r2(r2(s/12*bps/10000)/1.0175)/12)`.

## Mismatches and fixes
- Calculator.net's FHA calculator shows upfront MIP $8,750 on a $500,000 price with 3.5% down, which is 1.75% of the price, not of the $482,500 base loan as HUD's ML requires ($8,443.75). It also charges annual MIP as base loan x rate / 12 ($221.15) instead of HUD's average-balance method. The engine follows HUD, so Calculator.net was not used as an expected value.

## Not verified
- The Appendix 1.0 body in Handbook Update 18 could not be read in full; the rates come from ML 2023-05, and Update 18's contents date that appendix 03/20/2023 (no later change found in HUD news through 31 Dec 2026).
- County loan limits are not looked up; only the national 2027 floor and ceiling are checked.
- LTV uses the price; lenders use the lower of price and appraised value. Streamline refinances and HECMs are not covered.
