# Verification: personal-loan-calculator

Checked 2026-12-31. Test file: `tests/personal-loan-calculator.test.mjs` (10 cases, all PASS).

## Sources opened (2026-12-31)
- Calculator.net Personal Loan Calculator https://www.calculator.net/personal-loan-calculator.html (default $20,000, 10%, 5 years; page text says "Some lenders ask for the origination fee upfront while most deduct the fee after approval").
- Query-string run https://www.calculator.net/personal-loan-calculator.html?cloanamount=15000&cinterestrate=12&cloanterm=3&cloantermmonth=0&cfee=5&printit=0&x=Calculate : the page took $15,000 and 12% but kept its 5-year term and no fee (the results show 60 payments and no fee), so the case is run as $15,000, 12%, 5 years.
- Calculator.net APR Calculator default https://www.calculator.net/apr-calculator.html ($100,000, 10y, 6%, $2,500 upfront -> 6.563%), used for the fee-included APR.
- CFPB Regulation Z Appendix J https://www.consumerfinance.gov/rules-policy/regulations/1026/2026-04-08/j/ (actuarial method; see apr-calculator.md for the official example check of the same equation).

## Cases (expected vs engine)
| Case | Expected | Engine |
| --- | --- | --- |
| CN $20,000, 10%, 5y, no fee | $424.94; total $25,496.45; interest $5,496.45; APR = 10% | 424.9409; 25,496.45; 5,496.45; 10.00000% |
| CN $15,000, 12%, 5y, no fee | $333.67; interest $5,020.00 (page rounds) | 333.6667; 5,020.00 |
| CN-APR $100,000, 6%, 10y, 2.5% fee deducted | APR 6.563%; receive $97,500 | 6.56269%; 97,500 |
| CN-APR same fee paid upfront | APR 6.563%; receive $100,000 | 6.56269%; 100,000 |
| HAND $10,000, 12%, 36m, 5% deducted | $332.1431; interest $1,957.15; APR 15.6052%; cost $2,457.15 (Python) | same |
| HAND same, fee added to balance | $348.7503; interest $2,055.01; APR 15.42746% | same |
| HAND $35,000, 8.5%, 60m, 8% deducted | $718.0786; interest $8,084.72; APR 12.11099% | same |
| HAND $2,000, 30%, 12m, 10% deducted | $194.9743; APR 51.41508% | same |
| HAND $100,000, 7%, 84m, 2% added | $1,539.4534; interest $27,314.08; APR 7.61387% | same |
| Borrow-to-receive note | $10,000 / 0.95 = $10,526.32 | same |

HAND APRs are from an independent Python bisection of amount financed = payment x (1 - (1+i)^-n) / i, the regular-loan form of the Appendix J equation.

## Mismatches and fixes
None.

## Not verified
- Calculator.net's own fee-handling result could not be read with a fee (its fee field did not take a URL value), so fee cases rely on its APR calculator and on hand calculation.
- Optional credit insurance, late fees and prepayment are not modelled.
