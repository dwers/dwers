# Verification: down-payment-calculator (US)

Checked 2026-12-31. Test file: `tests/down-payment-calculator.test.mjs` (8 cases, all PASS).

## Sources opened (2026-12-31)
- Calculator.net Down Payment Calculator default results (independent): https://www.calculator.net/down-payment-calculator.html
- Calculator.net Mortgage Calculator P&I figures.
- Fannie Mae 97% LTV options (3% down; Standard needs a first-time buyer, HomeReady income-limited): https://singlefamily.fanniemae.com/originating-underwriting/mortgage-products/97-loan-value-options
- VA.gov purchase loan: no down payment (price not above appraisal), no PMI: https://www.va.gov/housing-assistance/home-loans/loan-types/purchase-loan/
- Chase FHA down payments: 3.5% with 580+ credit score, 10% with 500-579: https://chase.com/personal/mortgage/education/financing-a-home/fha-loan-down-payments-decoded
- HelpWithMyBank.gov PMI removal rules.

## Cases (expected vs engine)
| Case | Expected (source) | Engine |
| --- | --- | --- |
| $500k, 20%, 3% closing | down 100,000; closing 15,000; cash 115,000; loan 400,000 (CND) | same |
| $100k cash at 20% + 3% | max price 434,783; down 86,957; closing 13,043; loan 347,826 (CND) | 434,782.61; same after rounding |
| $500k home, $100k cash | down 85,000 (17.0%); loan 415,000 (CND) | same |
| $400k, 20%, 6.5%, 30y | P&I 2,022.62 (CN) | same |
| $750k, 20%, 5.875%, 15y | P&I 5,022.71 (CN) | same |
| PMI $350k, 10% down | 131.25/month; $35,000 more to reach 20% (hand) | same |
| Minimum down notes | 3% Fannie Mae 97% LTV; below 3% only VA/USDA | notes shown |
| Cash short | $52,000 needed vs $40,000 -> $12,000 short | same |

## Mismatches and fixes
- None.

## Not verified
- Calculator.net's monthly payments on that page use its own default rate (about 7.3%), so only its dollar figures (down payment, closing costs, loan, price) were compared.
- The USDA no-down-payment mention comes from Calculator.net's page text; no USDA page was opened. FHA rules come from Chase, not HUD.
