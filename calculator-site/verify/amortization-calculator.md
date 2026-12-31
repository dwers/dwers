# Verification: amortization-calculator

Checked 2026-12-31. Test file: `tests/amortization-calculator.test.mjs` (10 cases, all PASS).

## Sources opened (2026-12-31)
- Calculator.net Amortization Calculator: https://www.calculator.net/amortization-calculator.html?cloanamount=200000&cloanterm=15&cloantermmonth=0&cinterestrate=5.5&printit=0&x=Calculate (payment, totals and the annual schedule in page text).
- Calculator.net Loan Calculator default https://www.calculator.net/loan-calculator.html ($100,000, 10y, 6%).
- Extra payments: I tried Calculator.net with extra-payment query values (cadditionmonth, cadditionyear); the page ignored them and showed no extra-payment results, and the form needs JavaScript. I did not look for other ways round this.

## Independent extra-payment check
Because no independent calculator could be read for extra payments, expected values come from a separate Python month-by-month calculation (`/tmp/amort.py`, written independently of the JS engine): interest = balance x rate/12, principal = payment - interest + extra (yearly extra on every 12th payment), capped at the balance. The same script reproduces the Calculator.net 15-year schedule to the cent (rows below), which is the check that it is sound.

## Cases (expected vs engine)
| Case | Expected | Engine |
| --- | --- | --- |
| CN $200,000, 15y, 5.5% | $1,634.17; interest $94,150.04; total $294,150.04 | 1,634.1669; 94,150.04; 294,150.04 |
| CN schedule year 1 / 2 / 5 / 10 / 15 (interest, principal, balance) | 10,779.61 / 8,830.40 / 191,169.60; 10,281.50 / 9,328.50 / 181,841.10; 8,612.18 / 10,997.82 / 150,577.99; 5,140.13 / 14,469.88 / 85,553.27; 571.93 / 19,038.07 / 0 | identical to the cent |
| CN $100,000, 10y, 6% | $1,110.21; interest $33,224.60 | 1,110.2050; 33,224.60 |
| PY $200,000 30y 6% + $100/month | base interest 231,676.38; 295 payments; interest 182,537.97; saved 49,138.41; 65 months | same |
| PY + $1,200/year | 297; 184,366.79; saved 47,309.59; 63 months | same |
| PY + $100/month + $1,200/year | 253; 153,247.18; saved 78,429.19; 107 months | same |
| PY $350,000 30y 7% + $250/month | payment 2,328.5587; base 488,281.14; 270 payments; 345,664.50; saved 142,616.64; 90 months | same |
| PY $25,000 10y 4.5% + $50/month + $500/year | 259.0960; 6,091.52; 84; 4,227.00; 1,864.52; 36 | same |
| PY $1,000,000 30y 6.5% + $1,000/month + $10,000/year | 6,320.6802; 1,275,444.88; 204; 656,639.63; 618,805.25; 156 | same |
| Start date Jan 2027, 15y | first row 2027, 15 calendar rows, last payment December 2041 | same |
| Start date Jul 2027, 15y | 16 calendar rows, last payment June 2042, interest still sums to 94,150.04 | same |
| 0% and zero term | $1,000/month on $12,000 over 1 year; no NaN | same |

## Mismatches and fixes
- In the Python script the no-extra $350,000 schedule ran to a 361st payment of a fraction of a cent (floating-point dust). The engine clears the balance on the final scheduled payment, so it reports 360 payments and 90 months saved (Python's raw count gives 91). Interest figures agree to the cent.

## Not verified
- Extra-payment results were not compared with a third-party calculator (see above); they rest on the independent Python calculation.
- One-time lump-sum extra payments and a chosen month for the yearly extra (Calculator.net offers both) are not offered; the yearly extra is paid with every 12th payment.
