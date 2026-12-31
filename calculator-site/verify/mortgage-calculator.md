# Verification: mortgage-calculator (US)

Checked 2026-12-31. Test file: `tests/mortgage-calculator.test.mjs` (11 cases, all PASS).

## Sources opened (2026-12-31)
- Calculator.net Mortgage Calculator (independent; results are in the page text of a GET request), e.g.
  https://www.calculator.net/mortgage-calculator.html?chouseprice=400000&cdownpayment=20&cdownpaymentunit=p&cloanterm=30&cinterestrate=6.5&printit=0&x=Calculate
  Page text also describes PMI as lasting until the balance falls below 80% of the original price (lenders often use 78–80%).
- HelpWithMyBank.gov (OCC), PMI removal: borrower may request at 80%, lender must cancel automatically at 78% of original value on the original schedule, or at the midpoint of the amortization period.
  https://helpwithmybank.gov/help-topics/mortgages-home-equity/private-mortgage-insurance/pmi-removal.html

## Cases (expected vs engine)
| Case | Expected (source) | Engine |
| --- | --- | --- |
| $400k, 20% down, 30y, 6.5% | P&I 2,022.62; interest 408,142.36; balances y1-3 316,423 / 312,607 / 308,535 (CN) | 2,022.62; 408,142.36; same |
| $350k, 10% down, 30y, 7% | 2,095.70; 439,453.03; 311,800 / 308,369 / 304,690 (CN) | 2,095.70; 439,453.03; same |
| $750k, $150k down, 15y, 5.875% | 5,022.71; 304,087.97; y5 454,981, y10 260,585 (CN) | 5,022.71; 304,087.97; same |
| $180k, 3.5% down, 20y, 7.25% | 1,372.88; 155,791.94; y10 116,940 (CN) | 1,372.88; 155,791.94; same |
| $2.5M, 25% down, 10y, 6.125% | 20,934.24; 637,108.39; y5 1,079,586 (CN) | 20,934.24; 637,108.39; same |
| Tax 1.2%, insurance $1,500, HOA $250 on $400k | 400 + 125 + 250 + 2,022.62 = 2,797.62 (hand) | 2,797.62 |
| PMI 0.5% on $315,000 | 131.25/month for 115 payments (closed-form balance crosses 78% x 350,000 after payment 115) = 15,093.75 (HPA + hand) | 131.25; 15,093.75 |
| PMI end rules | 78% test: 3% down, 0%, 10y -> 24 months; midpoint: 1% down, 9%, 30y -> 180 months (HPA + hand) | 24; 180 |
| Extra $300/month on the $320k loan | payoff and interest from the NPER closed form (hand) | 269,696.46 interest, 254 payments (253.9 by NPER) |
| 0% rate; payoff date | 1,000/month on 120,000/10y; first payment Dec 2026 -> last Nov 2056 (CN schedule's final row 11/2056) | same |

## Mismatches and fixes
- None in payment math. Calculator.net uses full precision (not cent-rounded payments) and so does the engine; totals match to the cent.
- Calculator.net labels the payoff date "Dec. 2056" while its own schedule's last payment is 11/2056. The engine reports the month of the last payment (Nov 2056).

## Not verified
- Calculator.net's PMI/tax/insurance inputs could not be set by URL (only P&I results came back), so the PMI, tax, insurance and HOA lines are checked by hand against the HPA rules, not against an independent calculator.
- The PMI rate itself is the user's input; real PMI pricing (credit score, LTV) is not modelled.
- Extra-payment results were checked with the closed-form NPER formula only (Calculator.net's extra-payment field could not be set by URL).
