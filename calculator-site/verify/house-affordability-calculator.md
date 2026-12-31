# Verification: house-affordability-calculator (US)

Checked 2026-12-31. Test file: `tests/house-affordability-calculator.test.mjs` (9 cases, all PASS).

## Sources opened (2026-12-31)
- Fannie Mae Selling Guide B3-6-02: maximum total DTI 36% for manually underwritten loans (up to 45% with credit score/reserves), 50% through DU: https://selling-guide.fanniemae.com/sel/b3-6-02/debt-income-ratios
- CFPB, What is a debt-to-income ratio? (DTI = monthly debt payments / gross monthly income; no fixed limit stated): https://www.consumerfinance.gov/ask-cfpb/what-is-a-debt-to-income-ratio-en-1791/
- Chase, What is the 28/36 rule? (worked example: $6,000 income -> ~$1,680 housing, $2,160 all debts; $480 debts): https://chase.com/personal/mortgage/education/buying-a-home/28-36-rule
- Calculator.net House Affordability page (rule options: conventional 28/36, FHA 31/43, VA 41% back-end; adds 0.5% PMI under 20% down on custom DTI): https://www.calculator.net/house-affordability-calculator.html
- Calculator.net Mortgage Calculator P&I figures used to build cases with known answers.

## Cases (expected vs engine)
Each [CN] case picks a home whose full monthly cost is known (P&I from Calculator.net plus tax/insurance/PMI by hand), sets income so the rule's limit equals that cost, and expects that price.
| Case | Expected | Engine |
| --- | --- | --- |
| Chase example: $72,000/yr, $480 debts | housing budget $1,680, back-end 36% | 1,680; 36% |
| 28/36 front-end binds | $400,000 (cost 2,022.62 + 400 + 125 = 2,547.62) | 400,000.00 |
| 28/36 back-end binds (debts 3,052.29, income 300k) | $750,000 (5,022.71 + 625 + 200 + 100) | 749,999.90 |
| PMI under 20% (0.5% x 315,000) | $350,000 (2,095.70 + 131.25 + 350) | 349,999.65 |
| FHA 31/43 | $400,000 at 31% | 400,000.00 |
| Cautious 25/33 | $400,000 at 25% | 400,000.00 |
| 36% total cap (Fannie Mae) | back-end exactly 36% when debts bind | 36.0% |
| Debts use the whole allowance | price = down payment | same |
| Budget between PMI/no-PMI answers | price = 5 x down payment | same |

Differences of $0.10 and $0.35 come from Calculator.net's cent-rounded P&I (tolerance $1).

## Mismatches and fixes
- None.

## Not verified
- Calculator.net's affordability results could not be read (fields come back blank by URL), so no direct independent price comparison was possible.
- The 28% front-end ratio is a traditional lender guideline (Chase, Calculator.net); Fannie Mae publishes only the total (back-end) limit. FHA 31/43 is taken from Calculator.net's rule list; it was not confirmed in HUD Handbook 4000.1 (the HUD training PDF opened did not list the chart).
- The cautious 25/33 option is our own cushion, labelled as such on the page.
