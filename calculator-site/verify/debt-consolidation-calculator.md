# Verification: debt-consolidation-calculator

Checked 2026-12-31. Test file: `tests/debt-consolidation-calculator.test.mjs` (10 cases, all PASS). New engine.

## Sources opened (2026-12-31)
- CFPB, consolidating credit card debt https://www.consumerfinance.gov/ask-cfpb/what-do-i-need-to-know-if-im-thinking-about-consolidating-my-credit-card-debt-en-1861/ : longer terms can mean paying much more in total, including fees; teaser rates; consolidation does not fix overspending.
- CFPB, loan interest rate vs APR https://www.consumerfinance.gov/ask-cfpb/slug-en-733/ : APR = interest rate plus fees such as origination charges; compare APRs with APRs.
- Wolfram MathWorld, Mortgage https://mathworld.wolfram.com/Mortgage.html : level payment B x i x (1+i)^n / ((1+i)^n - 1).
- Calculator.net debt consolidation calculator https://www.calculator.net/debt-consolidation-calculator.html was opened, but its page text showed no results, so it was not used for expected values.

## Cases (expected from a separate python3 script; definitions in the test file header)
| Case | Expected | Engine |
| --- | --- | --- |
| Debts $6,000/22%/$200, $4,000/18%/$150, $2,500/25%/$100 | 44/35/36 months, interest $5,005.67, paid $17,505.67, $450/month | same |
| Loan $12,500, 11%, 5 y, no fee | $271.78, interest $3,806.82, cost $16,306.82, APR 11% | same |
| 5% fee in the loan | borrow $13,157.89, fee $657.89, $286.08, cost $17,165.07, APR 13.260721% | same |
| 5% fee in cash | fee $625, cost $16,931.82, APR 13.260721% | same |
| $250 fixed fee, 3 y | $12,750, $417.42, cost $15,027.07, APR 12.374561% | same |
| Six debts vs 9.5%, 4 y, 3% fee | now $21,420.86; loan $409.22, cost $19,642.67, APR 11.112399% | same |
| Guide example $10,000 at 20%, 36 months vs 11% 5 y with 5% fee | $13,378.89 vs $13,732.06 | same |
| 0% debt and 0% loan | 10 months; $83.33; APR 0 | same |
| $2m at 18% paying $40,000 vs 8% 10 y, 2% fee | 94 months, $3,724,471.50; $24,760.73, $2,971,288.03, APR 8.465953% | same |
| missing rate/payment/term, payment equal to interest, 100% fee | friendly messages | same |

## Mismatches and fixes
- The first draft of the guide said a 5-year 11% loan costs more than paying 20% cards over 3 years; python3 showed it costs less ($13,045 vs $13,379) unless there is a fee. The guide now gives the checked figures with and without a 5% fee.

## Not verified
- No independent web calculator result could be read; all expected values come from python3.
- Real lenders may compute APR under local rules (e.g. US Regulation Z) with small differences from this monthly-rate x 12 figure.
