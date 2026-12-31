# Verification: interest-rate-calculator

Checked 2026-12-31. Test file: `tests/interest-rate-calculator.test.mjs` (12 cases, all PASS).

## Sources opened (2026-12-31)
- Calculator.net Interest Rate Calculator, default https://www.calculator.net/interest-rate-calculator.html and query-string runs https://www.calculator.net/interest-rate-calculator.html?cloanamount=<amount>&cloanterm=<years>&cloantermmonth=<months>&cmonthlypay=<payment>&printit=0&x=Calculate (rate to 3 decimals, totals, in page text):
  - cloanamount=20000&cloanterm=5&cloantermmonth=0&cmonthlypay=400
  - cloanamount=250000&cloanterm=30&cloantermmonth=0&cmonthlypay=1600
  - cloanamount=8000&cloanterm=1&cloantermmonth=6&cmonthlypay=500
  - cloanamount=1000000&cloanterm=15&cloantermmonth=0&cmonthlypay=9000
  - cloanamount=12000&cloanterm=2&cloantermmonth=0&cmonthlypay=480

## Cases (expected vs engine)
| Case | Expected | Engine |
| --- | --- | --- |
| CN $32,000, 3y, $960 | 5.065%; total $34,560; interest $2,560 | 5.064801% |
| CN $20,000, 5y, $400 | 7.420%; $24,000; $4,000 | 7.420096% |
| CN $250,000, 30y, $1,600 | 6.620%; $576,000; $326,000 | 6.620297% |
| CN $8,000, 1y6m, $500 | 15.245%; $9,000; $1,000 | 15.244677% |
| CN $1,000,000, 15y, $9,000 | 7.021%; $1,620,000; $620,000 | 7.020951% |
| CN $12,000, 2y, $480 | -3.888% (payments total less than the loan) | -3.888372%, with warning |
| PY $30,000, 6y, $550 | 9.617105% | 9.617105% |
| PY $400,000, 30y, $2,400 | 6.006990% | 6.006990% |
| HAND $10,000, 12 x $833.33... | 0% | 0% |
| HAND $5,000, one payment of $5,100 | 2% a month = 24%/yr; effective 1.02^12 - 1 = 26.824% | 24%; 26.824% |
| Check note | payment rebuilt from the rate = $1,600.00 | same |
| No payment entered | reference payment at 8%: $1,002.76 on $32,000 over 36 months (Python) | 1,002.7637 |

PY = independent Python bisection of amount = payment x (1 - (1+i)^-n) / i.

## Mismatches and fixes
- The first version returned a fixed zero result when the payment was blank, so the page did not change when the amount changed (the site client test flagged this). It now shows the payment at 8% and a small table of payments at 4% to 20%, so a visitor can compare with a quoted payment.
- Like Calculator.net, the engine returns a negative rate when payments add up to less than the loan, and warns.

## Not verified
- Only monthly payments with the first payment one month after the loan are handled; balloon payments and fees are not.
