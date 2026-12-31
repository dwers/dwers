# Verification: cd-calculator

Checked 2026-12-31. Test file: `tests/cd-calculator.test.mjs` (10 cases, all PASS).

## Sources opened (2026-12-31)
- CFPB Regulation DD (Truth in Savings), Appendix A to Part 1030, Annual Percentage Yield Calculation https://www.consumerfinance.gov/rules-policy/regulations/1030/a/ : APY = 100 [(1 + Interest/Principal)^(365/Days in term) - 1]; Example: $1,000 earning $61.68 in 365 days has APY 6.17%.
- Calculator.net CD Calculator https://www.calculator.net/cd-calculator.html (independent; `?cstartingprinciple=&cinterestrate=&ccompound=&cyears=&cmonths=`; results in page text; its page also notes early withdrawals are normally penalised).
- The FDIC Regulation DD page (fdic.gov/regulations/laws/rules/6500-3250.html) failed to load; the CFPB copy of the same appendix was used.

## Cases (expected vs engine)
| Case | Expected | Engine |
| --- | --- | --- |
| $10,000, 5% annual, 36 months | $11,576.25; year 3 interest $551.25 (CNCD default) | $11,576.25 |
| $25,000, 4.25% monthly, 18 months | $26,642.65; "equivalent to annual rate of 4.334%" (CNCD) | $26,642.647; APY 4.334% |
| $5,000, 3.9% daily, 9 months | $5,148.41; 3.977% (CNCD) | $5,148.402; 3.977% |
| $100,000, 4.6% quarterly, 60 months | $125,694.92; yr1 interest $4,679.96; 4.680% (CNCD) | $125,694.92 |
| $1,000, 6% monthly, 12 months | interest $61.68, APY 6.17% (Reg DD Example 1) | $61.68, 6.168% |
| $1,000, 6.18% APY, 12 months | $61.80 (Reg DD formula) | $61.80 |
| $10,000, 4.5% APY, 6 months | 10,000 x 1.045^0.5 = $10,222.52 (hand) | $10,222.52 |
| $10,000, 5% APY, 36 months, 24% tax | tax $378.30, after tax $11,197.95 (hand) | same |
| $2,500, 4% semi-annual, 24 months | 2,500 x 1.02^4 = $2,706.08 (hand) | $2,706.08 |

## Mismatches
- Daily 9-month case: engine $5,148.40 vs Calculator.net $5,148.41. Calculator.net appears to round each month's interest to the cent (doing that gives exactly $5,148.41). The engine keeps full precision as the contract requires; the test allows $0.01 for this case only.

## Not verified
- Early-withdrawal penalties are not modelled (stated in the notes and assumptions). Banks that count actual days (including leap years) may differ by a few cents.
- The after-tax figure is a simple share of interest, checked by hand only.
