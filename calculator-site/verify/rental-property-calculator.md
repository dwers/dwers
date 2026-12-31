# Verification: rental-property-calculator

Checked 2026-12-31. Test file: `tests/rental-property-calculator.test.mjs` (9 cases, all PASS).

## Sources opened (2026-12-31)
- Texas A&M Real Estate Center, Tierra Grande, "Expected Rate of Return: More than Interest" (W. Etter) https://trerc.tamu.edu/wp-content/uploads/files/PDFs/Articles/1145.pdf : overall cap rate = NOI / property's total cost; before-tax cash-on-cash = before-tax cash flow / initial equity. No numeric example.
- LoopNet, Cash-on-cash return https://loopnet.com/cre-explained/tools/cash-on-cash-return-in-real-estate-investments : worked example ($25,000 / $105,000 = 23.81%); cash invested = down payment + closing and other initial costs.
- LoopNet, Gross rent multiplier https://loopnet.com/cre-explained/tools/gross-rent-multiplier-grm-in-real-estate-investments : GRM = price / annual gross rent; $200,000 / $24,000 = 8.33.
- Calculator.net Amortization Calculator https://www.calculator.net/amortization-calculator.html : $200,000 at 6% over 180 months = $1,687.71 a month (inputs inferred from its schedule).
- Calculator.net Rental Property Calculator https://www.calculator.net/rental-property-calculator.html : cap rate definition, 1% and 50% rules (its default inputs and results were not in the page text).

## Cases (expected vs engine)
| Case | Expected | Engine |
| --- | --- | --- |
| PY default ($250k, 20% down, 6.5%/30y, $2,000 rent, 5% vacancy, 8% mgmt, 5% maint, $3,000 tax, $1,200 ins) | pmt 1,264.14; NOI 15,636; 38.86/month; cap 6.2544%; CoC 0.8111%; GRM 10.4167 | same |
| PY year 10 row (3% growth) | NOI 20,401; CF 5,232; value 335,979; balance 169,552; equity 166,427 | same |
| LoopNet CoC (rebuilt with a 0% loan of $400,000 over 320 months = $15,000/yr) | CF $25,000; invested $105,000; 23.81%; cap 8% | same |
| LoopNet GRM | 8.33 | 8.3333 |
| Calculator.net payment $200,000, 6%, 15 years | $1,687.71 | 1,687.71 |
| All cash; 0% loan | no debt, CoC = cap; $10,000/yr on $200,000 over 20 years | same |
| Rent $1,500 negative; other income + HOA $100 each | loss note; NOI 15,427.80 | same |
| Blank/zero price, blank rent, zero term | dash and message | same |
| Zero rent; $2 billion scaled case; INR/GBP | loss; cap 6.2544%; ₹; £24,000 | same |

Python one-liners are in the test file header.

## Mismatches and fixes
- A term under a year first charged 12 payments in year 1; now charges only the payments actually due.

## Not verified
- No single official worked example covers the whole model (vacancy, management, maintenance, tax, insurance and growth together); the full model was checked against an independent python computation of the stated formulas.
- Income tax, depreciation, selling costs and IRR are not modelled.
