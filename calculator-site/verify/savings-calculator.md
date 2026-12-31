# Verification: savings-calculator (savings goal)

Checked 2026-12-31. Test file: `tests/savings-calculator.test.mjs` (10 cases, all PASS).

## Sources opened (2026-12-31)
- Calculator.net Investment Calculator https://www.calculator.net/investment-calculator.html (independent; "Contribute Amount" = monthly saving needed, "Invest Length" = time to goal; results in page text).
- Calculator.net Interest Calculator https://www.calculator.net/interest-calculator.html (deposit timing convention).

## Cases (expected vs engine)
| Case | Expected | Engine |
| --- | --- | --- |
| Goal $10,000, $0, 4% monthly, 2 yrs | $400.92/mo, interest $378.02 (CNV) | $400.916, $378.02 |
| Goal $50,000, $5,000, 3.5% monthly, 5 yrs | $672.80/mo (CNV) | $672.795 |
| Goal $20,000, $1,000, 5% yearly cmp, 3 yrs, start of month | $485.04/mo (CNV) | $485.042 |
| $400/mo, $2,000, 4.5% monthly, goal $25,000 | 4.274 yrs = 51.3 months -> 52 months (CNV, rounded up) | 52 months |
| $750/mo start, $10,000, 5% daily, goal $100,000 | 7.743 yrs = 92.9 months -> 93 months (CNV) | 93 months |
| $12,000 in 1 yr, no interest | $1,000/mo (hand) | $1,000 |
| $10,000 at $300/mo, no interest | 33.3 -> 34 months (hand) | 34 |
| $9,000 at 5% for 3 yrs, goal $10,000 | 9,000 x (1+0.05/12)^36 = $10,453.25 > goal -> $0/mo (hand) | $0, $10,453.25 |
| Already saved more than goal | 0 months | 0 |

## Mismatches and fixes
- A hand figure in my first draft of the test ($10,456.65) was my arithmetic slip; recomputed as $10,453.25 and the engine already matched. An FAQ figure ($400.95) was corrected to $400.92 to match Calculator.net and the engine.

## Not verified
- No second independent savings-goal calculator was read (NerdWallet, Investor.gov and similar need JavaScript).
