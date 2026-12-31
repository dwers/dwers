# Verification: australia-mortgage-repayment-calculator

Checked 2026-12-31. Test file: `tests/australia-mortgage-repayment-calculator.test.mjs` (9 cases, all PASS).

## Sources opened (2026-12-31)
- Moneysmart (ASIC) mortgage calculator assumptions: "Interest is calculated by compounding on the same frequency as the repayment selected"; rates fixed for the life of the loan; fees not included. https://moneysmart.gov.au/home-loans/mortgage-calculator (calculator itself needs JavaScript)
- Aussie Home Loans (independent broker), "Explained: Home loan repayments" ($500,000, 30 years): https://www.aussie.com.au/insights/articles/home-loan-repayments/
- Calculator.net Mortgage Calculator (independent, monthly amortization): https://www.calculator.net/mortgage-calculator.html?chouseprice=600000&cdownpayment=0&cdownpaymentunit=p&cloanterm=25&cinterestrate=6&x=Calculate and ?chouseprice=850000&...&cloanterm=30&cinterestrate=5.89

## Cases (expected vs engine)
| Case | Expected (source) | Engine |
| --- | --- | --- |
| $500k 6% 30y monthly | ~$2,998 (Aussie) | 2,997.75 |
| $500k 6.5% 30y monthly | $3,160 (Aussie) | 3,160.34 |
| $500k 6.5% interest-only | ~$2,708 (Aussie) | 2,708.33 |
| $500k 6% fortnightly, half the monthly | ~$1,499; ~$38,974 a year (Aussie) | 1,498.88; 24.5-year payoff |
| $600k 6% 25y | $3,865.81; interest $559,742.52; y1 589,320, y10 458,112 (CN) | same |
| $850k 5.89% 30y | $5,036.22; $963,040.15; y1 839,346, y10 709,228 (CN) | same |
| $600k 6%, 5y interest-only then 25y P&I | $3,000 then $3,865.81; interest 180,000 + 559,742.52 (CN + hand) | same, 739,742.52 |
| $500k 6% fortnightly / weekly (Moneysmart method) | 1,382.92 / 691.32 (hand, i = 6%/26 and 6%/52) | same |
| Zero rate | $300,000 / 300 = $1,000 | same |

## Mismatches and fixes
- Aussie's "fortnightly ~$1,499" is half the monthly repayment (the "accelerated" style), while Moneysmart compounds at the repayment frequency (true fortnightly $1,382.92). Both conventions are offered: "Fortnightly" (Moneysmart) and "Fortnightly, half the monthly repayment".

## Not verified
- Lenders charge interest daily and debit it monthly, so their exact repayments can differ by a few dollars from the Moneysmart-style frequency compounding.
- No independent calculator for weekly/fortnightly compounding could be read (Moneysmart needs JavaScript); these were checked by hand formula only.
- LMI, offset accounts and fees are out of scope.
