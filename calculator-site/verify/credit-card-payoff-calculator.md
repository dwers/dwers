# Verification: credit-card-payoff-calculator

Checked 2026-12-31. Test file: `tests/credit-card-payoff-calculator.test.mjs` (11 cases, all PASS).

## Sources opened (2026-12-31)
- Calculator.net Credit Card Calculator https://www.calculator.net/credit-card-calculator.html : modes (fixed payment, interest + % of balance, pay off in a set time) and its text on the average daily balance method. Its results do not take query-string values (every URL I tried returned the same unlabeled example), so it could not be used for numbers.
- Calculator.net Payment Calculator, fixed-payment mode (same month-by-month maths, interest = balance x APR / 12), results in page text:
  - https://www.calculator.net/payment-calculator.html?ctype=fixpay&cloanamount=5000&cinterestrate=22&cmonthlypay=200&printit=0&x=Calculate
  - https://www.calculator.net/payment-calculator.html?ctype=fixpay&cloanamount=2500&cinterestrate=24.99&cmonthlypay=100&printit=0&x=Calculate
  - https://www.calculator.net/payment-calculator.html?ctype=fixpay&cloanamount=20000&cinterestrate=29.99&cmonthlypay=600&printit=0&x=Calculate
- CFPB: three-year payment information https://www.consumerfinance.gov/ask-cfpb/what-is-the-three-year-payment-information-on-a-credit-card-statement-en-36/ and minimum payment https://www.consumerfinance.gov/ask-cfpb/what-is-the-minimum-payment-on-a-credit-card-en-36/ (statements must show the minimum-payment payoff time and the 36-month payment; neither page gives a minimum-payment formula or a numeric example).

## Cases (expected vs engine)
| Case | Expected | Engine |
| --- | --- | --- |
| $5,000, 22%, $200/month | CN: 34 payments (33.75), interest $1,749.54; PY: 34 months, $1,749.88 | 34; 1,749.88 |
| $2,500, 24.99%, $100/month | CN: 36 payments (35.67), $1,067.36; PY: 36, $1,067.58 | 36; 1,067.58 |
| $20,000, 29.99%, $600/month | CN: 73 payments (72.52), $23,511.40; PY: 73, $23,513.25 | 73; 23,513.25 |
| $5,000, 18%, $200/month | PY: 32 months, $1,313.96 | 32; 1,313.96 |
| Pay off $5,000 at 22% in 24 months | PY annuity: $259.3908, interest $1,225.38 | 259.3908; 1,225.38 |
| Pay off $10,000 at 19.9% in 36 months | PY: $371.1265, interest $3,360.55 | 371.1265; 3,360.55 |
| Minimum only (interest + 1%, floor $25), $5,000 at 22% | PY: 230 months, $8,099.77; first minimum $141.67 | 230; 8,099.77; 141.6667 |
| Minimum (interest + 2%, floor $35), $3,000 at 18% | PY: 92 months, $1,815.49 | 92; 1,815.49 |
| 36-month payment, $5,000 at 22% | $190.95 (annuity) | 190.95 |
| $80/month on $5,000 at 22% | warning: never paid off ($91.67 interest a month) | warning, no NaN/Infinity |
| $100/month on $5,000 at 22% | warning: below the typical minimum | same |

PY = independent Python month-by-month script (`/tmp/cc.py`): each month interest = balance x APR/12 is added, then the payment (or the balance due, if smaller) is taken.

## Mismatches and fixes
- Calculator.net's totals are $0.22 to $1.85 lower because it multiplies a fractional payment count by the payment and pro-rates the last month's interest. The engine charges a full month of interest on the last balance, as a card statement would, and pays the remaining balance plus that interest as the final payment. The number of months matches in all three cases; totals agree within $0.50 ($1.85 on the 73-month case). No change.

## Not verified
- Card issuers charge interest on the average daily balance with a daily rate (APR/365), and they round each statement; the engine uses APR/12 on the month-end balance, so real statements will differ by small amounts. Not compared with an issuer statement.
- The minimum-payment formula (interest + 1% of balance, $25 floor by default) is a common pattern but is not taken from an official source; the CFPB pages opened do not give one. Users can change both settings.
