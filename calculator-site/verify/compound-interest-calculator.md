# Verification: compound-interest-calculator

Checked 2026-12-31. Test file: `tests/compound-interest-calculator.test.mjs` (11 cases, all PASS).

## Sources opened (2026-12-31)
- Calculator.net Interest Calculator https://www.calculator.net/interest-calculator.html (independent). Results are in the page text; queried with `?cstartingprinciple=&cannualaddition=&cmonthlyaddition=&cadditionat1=&cinterestrate=&ccompound=&cyears=`. Its month-1 interest figures confirmed the convention used for deposits that happen at a different frequency from compounding (each deposit earns the equivalent compound rate).
- Calculator.net Investment Calculator https://www.calculator.net/investment-calculator.html (independent): month-1 interest $48.68 on $10,000 at 6% compounded annually = 10,000 x (1.06^(1/12) - 1), the same general-annuity convention.
- U.S. SEC Investor.gov compound interest calculator https://www.investor.gov/financial-tools-calculators/calculators/compound-interest-calculator (lists the compounding options; gives no formula; results need JavaScript).

## Cases (expected vs engine)
| Case | Expected (source) | Engine |
| --- | --- | --- |
| $20,000 + $5,000/yr at start, 5% annual, 5 yrs | $54,535.20; yearly interest 1,250.00 / 1,562.50 / 1,890.63 / 2,235.16 / 2,596.91 (CNI default page) | $54,535.195 (same yearly rows) |
| $10,000 + $200/mo at end, 6% monthly, 10 yrs | $50,969.84; yr1 $683.89 / $13,083.89; yr10 $2,884.86 (CNI) | $50,969.837, same rows |
| $5,000 + $150/mo at start, 7% quarterly, 8 yrs | $28,018.79; yr1 $428.61; yr8 $1,822.42 (CNI) | $28,018.79, same rows |
| $25,000, 4.5% daily, 15 yrs | $49,098.78; yr1 $1,150.62 (CNI) | $49,098.78 |
| $1,000 + $50/mo at end, 8% continuous, 20 yrs | $34,502.06; yr20 interest $2,627.35 (CNI) | $34,502.06 |
| $100 + $2,000/yr at end, 3% semi-annual, 30 yrs | $95,742.74; yr1 $3.02 (CNI) | $95,742.74 |
| $10,000 + $100/mo at end, 6% annual, 10 yrs | $34,155.82; yr1 $11,832.65 (CNV) | $34,155.82 |
| $10,000, 5% monthly, 10 yrs, 2% inflation | 10,000 x (1+0.05/12)^120 = $16,470.09; / 1.02^10 = $13,511.21 (hand) | $16,470.09 / $13,511.21 |
| APY at 5% | annual 5%, monthly 5.1162%, daily 5.1267%, continuous e^0.05-1 = 5.1271% (hand) | same |
| 11 months, $1,000 at 5% monthly + $100 each quarter end | 1000 x g^11 + 100 x (g^8 + g^5 + g^2), g = 1.0041667 -> $1,353.12 (hand) | $1,353.12 |

## Mismatches and fixes
- First version showed only the last year's deposits/interest in rows when a long table is thinned to 60 rows; fixed to add up the years since the previous row.

## Not verified
- Weekly and every-two-weeks deposit frequencies were not checked against an independent calculator (Calculator.net only offers monthly and yearly deposits); they use the same formula as the verified monthly case.
- Investor.gov results need JavaScript and could not be read.
