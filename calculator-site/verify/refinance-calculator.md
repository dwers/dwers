# Verification: refinance-calculator (US)

Checked 2026-12-31. Test file: `tests/refinance-calculator.test.mjs` (9 cases, all PASS).

## Sources opened (2026-12-31)
- Chase: break-even point = total closing costs / monthly savings ($5,000 / $200 = 25 months): https://www.chase.com/personal/mortgage/education/financing-a-home/break-even-point-refinance
- NerdWallet: old payment - new payment = monthly savings; total loan costs / monthly savings = months to break even: https://www.nerdwallet.com/mortgages/learn/if-you-refinance-a-mortgage-when-will-you-break-even
- Calculator.net Mortgage Calculator (independent) for each loan's payment and total interest (27y 7.25%, 30y 6.25%, 22y 6.875%, 15y 5.75%), e.g. https://www.calculator.net/mortgage-calculator.html?chouseprice=300000&cdownpayment=0&cdownpaymentunit=p&cloanterm=27&cinterestrate=7.25&x=Calculate
- Calculator.net Refinance Calculator page was opened, but it shows no default results and its URL parameters are unknown, so it could not be used.

## Cases (expected vs engine)
| Case | Expected (source) | Engine |
| --- | --- | --- |
| $300k 7.25% 27y left -> 6.25% 30y | current 2,112.58, new 1,847.15 (CN); savings 265.43 | same |
| Break-even, $5,000 costs | ceil(5,000 / 265.43) = 19 months (Chase formula) | 19 |
| Lifetime interest | 384,476.57 vs 364,974.58 (CN) -> 19,501.99 saved | same |
| $250k 6.875% 22y -> 5.75% 15y | 1,839.36 -> 2,076.03 (CN): payment up 236.66, no break-even; interest saved 235,592.16 - 123,684.54 = 111,907.62 | same |
| $200/month saving with $5,000 costs | 25 months (Chase / NerdWallet) | 25 |
| 1 point | costs 8,000 -> 31 months | 31 |
| Costs rolled in | loan 305,000; payment 1,847.15 x 305/300 (CN scaled) | 1,877.94 |
| $30,000 cash out | loan 330,000; payment 1,847.15 x 1.1 (CN scaled) | 2,031.87 |
| 15 years left -> new 30y at a lower rate | more lifetime interest (sign check) | "Extra lifetime interest" |

## Mismatches and fixes
- None.

## Not verified
- No independent refinance calculator result could be read (Calculator.net refinance and Bankrate need JavaScript or unknown parameters); refinance-specific outputs are built from independently verified payment figures and the published break-even formula.
- The "overall cost" note (all payments plus cash at closing, minus cash out) is our own comparison and ignores the time value of money.
