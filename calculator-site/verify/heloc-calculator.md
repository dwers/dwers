# Verification: heloc-calculator (US)

Checked 2026-12-31. Test file: `tests/heloc-calculator.test.mjs` (9 cases, all PASS).

## Sources opened (2026-12-31)
- CFPB HELOC booklet (limit = a percentage of home value minus what you owe; draw period, repayment often over 10 or 15 years, interest-only plans, variable rates): https://files.consumerfinance.gov/f/documents/cfpb_heloc-booklet-web.pdf_202610.pdf
- Calculator.net HELOC Calculator (independent; full draw at start, interest-only draw period, amortized repayment, fixed rate):
  default https://www.calculator.net/heloc-calculator.html ; https://www.calculator.net/heloc-calculator.html?cloanamount=100000&cinterestrate=7.5&cdrawperiod=10&x=Calculate ; ?cloanamount=35000&cinterestrate=9.25&cdrawperiod=3&x=Calculate

## Cases (expected vs engine)
| Case | Expected (source) | Engine |
| --- | --- | --- |
| $50k, 8%, 5y draw, 15y repay | 333.33; 477.83; total interest 56,008.69 (CNH) | same |
| $100k, 7.5%, 10y draw, 15y repay | 625.00; 927.01; 141,862.22 (CNH) | same |
| $35k, 9.25%, 3y draw, 15y repay | 269.79; 360.22; 39,551.61 (CNH) | same |
| Credit line on $500k, $250k owed | 80% 150,000; 85% 175,000; 90% 200,000 (CFPB rule, hand) | same |
| Empty draw = full line | 175,000 at 8% -> 1,166.67 | same |
| Draw above line | capped with note | same |
| Mortgage above limit | line 0 with note | same |
| $100k at 8% over 15y | 2 x 477.83 (CNH scaled) | same |
| No draw period | headline = 477.83 | same |

## Mismatches and fixes
- None. Note: the guessed URL parameter for Calculator.net's repayment period did not take effect (it stayed at its 15-year default), so all independent cases use 15-year repayment.

## Not verified
- Repayment periods other than 15 years were checked only through the standard amortization formula.
- Variable rates, minimum-payment plans that include principal, balloon repayments, fees and partial draws are not modelled. The 80/85/90% CLTV choices are typical lender limits, not a CFPB figure.
