# Verification: debt-to-income-ratio-calculator (US)

Checked 2026-12-31. Test file: `tests/debt-to-income-ratio-calculator.test.mjs` (9 cases, all PASS).

## Sources opened (2026-12-31)
- CFPB, What is a debt-to-income ratio? https://www.consumerfinance.gov/ask-cfpb/what-is-a-debt-to-income-ratio-why-is-the-43-debt-to-income-ratio-important-en-1791/ : DTI = all monthly debt payments / gross monthly income; worked example $1,500 mortgage + $100 auto + $400 other = $2,000 on $6,000 = 33%. The page itself does not state limits ("Different loan products and lenders will have different DTI limits").
- CFPB Your Money, Your Goals debt-to-income worksheet https://files.consumerfinance.gov/f/documents/cfpb_your-money-your-goals_debt_income_calc_tool_2018-11_ADA.pdf : homeowners keep all-debt DTI at 36% or less ("Some lenders will go up to 43 percent or higher"); mortgage DTI 28-35%; renters non-rent debts 15-20% or less.
- Fannie Mae Selling Guide B3-6-02 https://selling-guide.fanniemae.com/sel/b3-6-02/debt-income-ratios : maximum total DTI 36% for manually underwritten loans, up to 45% with credit score and reserve requirements, 50% for Desktop Underwriter (DU) loan casefiles; housing expense for a principal residence includes PITIA.
- Calculator.net Debt-to-Income Ratio Calculator https://www.calculator.net/debt-ratio-calculator.html : lists 28/36 (conventional), 31/43 (FHA), 41/41 (VA); no default results shown. FHA and VA figures are not used on the page because I did not open HUD or VA sources for them.

## Cases (expected vs engine)
| Case | Expected | Engine |
| --- | --- | --- |
| CFPB: $1,500 + $100 + $400 on $6,000/month | back-end 33.3% (CFPB rounds to 33%); front-end 25% | 0.33333; 0.25 |
| $90,000/year (=$7,500/month), housing $2,100, car $350, student $250 | 28% / 36%; "within 36%" message | 0.28 / 0.36, within |
| $5,000/month, $1,900 housing, $400 car, $300 cards | 38% / 52%; above Fannie Mae's 50% maximum; cut $800 to reach 36% | same |
| $8,000, $2,400 + $800 | 40%; "some lenders up to 43%" band | same |
| $10,000, $3,000 + $1,400 | 44%; Fannie Mae 45% band | same |
| $10,000, $3,000 + $1,800 | 48%; 50% DU band | same |
| Renter $4,000, rent $1,400, cards $200, student $400 | non-rent debts 15.0% vs 15-20% renter guideline; back-end 50% | same |
| $40,000/month, $9,000 + $3,000 | 22.5% / 30%; $28,000 left | same |
| Zero income | prompt, no NaN | same |

Expected ratios are simple divisions done by hand.

## Mismatches and fixes
None.

## Not verified
- Program-specific limits (FHA, VA, USDA, jumbo, non-QM) and lender overlays are not modelled or quoted, since their official sources were not opened.
- What counts as a debt (e.g. deferred student loans, which lenders count at a percentage of the balance) follows lender rules the calculator leaves to the user.
