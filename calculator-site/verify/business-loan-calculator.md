# Verification: business-loan-calculator

Checked 2026-12-31. Test file: `tests/business-loan-calculator.test.mjs` (11 cases, all PASS).

## Sources opened (2026-12-31)
- CFPB Regulation Z Appendix J https://www.consumerfinance.gov/rules-policy/regulations/1026/2026-01-01/j/ : the APR is the unit-period rate times the number of unit-periods in a year; the unit-period is the most common payment period; 52 / weeks per unit-period for weekly-based periods.
- Calculator.net Business Loan Calculator https://www.calculator.net/business-loan-calculator.html : default page and one query-string run, results read from page text.

## Cases (expected vs engine)
| Case | Expected | Source | Engine |
| --- | --- | --- | --- |
| $10,000, 10%, 5 y monthly, fees $1,250 | $212.47; total $12,748.23; interest $2,748.23; interest + fee $3,998.23; APR 15.931% | CN default | 212.47; 12,748.23; 2,748.23; 3,998.23; 15.9327% |
| $50,000, 12%, 5 y, 3% + $200 | $1,112.22; total $66,733.34; interest $16,733.34; +fee $18,433.34; APR 13.534% | CN query | same; 13.5340% |
| $50,000, 10%, 5 y biweekly, 3% | $489.47; APR 11.3306% | PY | same |
| $50,000, 10%, 5 y weekly, 3% | $244.56; APR 11.3336% | PY | same |
| Fees added to loan ($51,500) | $1,094.22; APR 11.2843% | PY | same |
| $20,000, 0%, 2 y, 3% | $833.33; APR 2.9415% | PY | same |
| No fees | APR = 10% | PY | 10% |
| $2,000,000, 8.5%, 10 y, 2% + $1,500 (EUR) | €24,797.14; APR 8.9884% | PY | same |
| $25,000, 15%, 26 weekly, 3% | $999.43; APR 26.9808% | PY | same |
| Fees >= loan | friendly message | contract | ok |
| Blank / zero | no throw | contract | ok |

## Mismatches and fixes
- Calculator.net's default shows APR 15.931%; the exact root is 15.9327% (the amount received at 15.931% is $8,750.33, so its solver stops slightly early). Tolerance 0.002 points for that case only; the second CN case matches to 3 decimals.
- In the CN query run the "other fees" value did not register (fees shown total $1,700 = 3% of $50,000 + $200), so the test uses those two fees only.
- FAQ figure for a six-month loan corrected to 10.7 points after checking in Python.

## Not verified
- Appendix J's own worked examples are images on the CFPB page and could not be read; the APR method was checked against Calculator.net and Python.
- Interest per payment is the yearly rate / payments a year; lenders that charge daily interest or a factor rate will differ.
