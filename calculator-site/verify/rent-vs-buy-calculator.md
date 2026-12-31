# Verification: rent-vs-buy-calculator (US)

Checked 2026-12-31. Test file: `tests/rent-vs-buy-calculator.test.mjs` (8 cases, all PASS).

## Model
Both households start with the same cash (down payment + buying costs) and spend the same each month; whoever pays less invests the difference at the investment return (monthly compounding). Net cost = all money paid out minus net worth at the end (home equity after selling costs and loan, plus investments). Break-even = first year buyer net worth >= renter net worth.

## Sources opened (2026-12-31)
- Calculator.net Mortgage Calculator ($320,000, 6.5%, 30y: P&I 2,022.62; balances y1-3 316,423 / 312,607 / 308,535): https://www.calculator.net/mortgage-calculator.html?chouseprice=400000&cdownpayment=20&cdownpaymentunit=p&cloanterm=30&cinterestrate=6.5&printit=0&x=Calculate
- HelpWithMyBank.gov PMI removal rules (78% / midpoint), as in mortgage-calculator.

## Cases (expected vs engine)
| Case | Expected (source) | Engine |
| --- | --- | --- |
| No growth/costs, rent $1,500, 3y | buyer 400,000 - 308,535 = 91,465; renter 80,000 + 36 x 522.62 = 98,814.32; renting saves 7,349.32 (CN + hand) | 91,465 / 98,814; 7,349.41 |
| Balances years 1-3 | 316,423 / 312,607 / 308,535 (CN) | same |
| Rent = P&I, 3% growth, 5% return, 3%/6% costs | renter 92,000 x 1.05^3 = 106,501.50; buyer equity 400,000 x 1.03^3 x 0.94 - 308,535 = 102,330.35 (hand + CN) | 106,502; 102,330.18 |
| Renter invests monthly at 6% | FV of lump sum + monthly annuity (hand) | match within $1 |
| Tax, maintenance, insurance grow with value | 9,200 then 9,568 (hand) | match |
| Buyer invests when rent is higher | 400,000 - 316,423 + 12 x 977.38 (CN + hand) | match |
| PMI | 0.5% x 360,000 / 12 = 150 | 150 |
| Break-even consistency | first year in the table where buyer >= renter; net-cost gap = net-worth gap | match |

The $0.09 and $0.17 gaps above come from Calculator.net balances being whole dollars.

## Mismatches and fixes
- None.

## Not verified
- No independent calculator uses this exact model (Calculator.net's Rent vs Buy calculator needs JavaScript and uses different inputs), so the overall answer was checked only through its parts. Results depend heavily on the growth and return assumptions.
- Tax effects (mortgage interest deduction, capital gains exclusion, tax on investment returns) are not modelled.
