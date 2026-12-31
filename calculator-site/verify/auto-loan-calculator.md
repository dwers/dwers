# Verification: auto-loan-calculator (US)

Checked 2026-12-31. Test file: `tests/auto-loan-calculator.test.mjs` (9 cases, all PASS).

## Sources opened (2026-12-31)
- Calculator.net Auto Loan Calculator https://www.calculator.net/auto-loan-calculator.html : default example and its text on trade-ins ("the sales tax collected is based on the difference between the new car and trade-in price", with California and Virginia as exceptions) and rebates (may or may not be taxed by state).
- Query-string runs of the same page (results in page text):
  - https://www.calculator.net/auto-loan-calculator.html?cloanamount=30000&cloanterm=48&cinterestrate=6&cdownpayment=3000&ctradeinvalue=8000&ctradeinowned=2000&csaletax=6&ctitlereg=1500&cincentive=1000&printit=0&x=Calculate
  - https://www.calculator.net/auto-loan-calculator.html?cloanterm=72&cinterestrate=7.5&cdownpayment=5000&ctradeinvalue=12000&ctradeinowned=15000&csaletax=8.25&ctitlereg=2000&cincentive=0&cinctaxfee=1&printit=0&x=Calculate
  The price field did not take a query value (cloanamount/cprice), so the page kept its $50,000 price; every result confirms $50,000 was used, so the cases are run at $50,000. The include-tax-in-loan flag was also not taken.

## How Calculator.net works it out (derived from its results, and matched exactly)
Sales tax = rate x (price - trade-in); the rebate does not reduce the tax base. Loan = price - rebate - down - trade-in + amount owed (+ tax and fees if financed). Upfront = down + tax + fees. Total cost = price - rebate + tax + fees + interest (the old-loan balance rolled in is not counted). The engine uses the same definitions and adds a "full price" tax option for states without a trade-in credit.

## Cases (expected vs engine)
| Case | Expected | Engine |
| --- | --- | --- |
| CN default: $50,000, 60m, 5%, down $10,000, 7% tax, fees $2,600 upfront | pay $754.85; loan $40,000; tax $3,500; upfront $16,100; payments $45,290.96; interest $5,290.96; total cost $61,390.96 | 754.8493; 40,000; 3,500; 16,100; 45,290.96; 5,290.96; 61,390.96 |
| CN: 48m 6%, down $3,000, trade $8,000, owed $2,000, 6% tax, fees $1,500, rebate $1,000 | $939.40; $40,000; $2,520; $7,020; $45,091.26; $5,091.26; $58,111.26 | 939.4012; 40,000; 2,520; 7,020; 45,091.26; 5,091.26; 58,111.26 |
| CN: 72m 7.5%, down $5,000, trade $12,000, owed $15,000, 8.25% tax, fees $2,000 | $829.93; $48,000; $3,135; $10,135; $59,754.63; $11,754.63; $66,889.63 | 829.9254; 48,000; 3,135; 10,135; 59,754.63; 11,754.63; 66,889.63 |
| HAND: $32,000, 60m 6.5%, down $4,000, trade $6,000, 6% tax on $26,000, fees $800 financed | loan $24,360; $476.6314; total $28,597.88; interest $4,237.88 (Python annuity) | 476.6314; 24,360; 28,597.88; 4,237.88 |
| HAND: same, full-price tax | tax $1,920; loan $24,720; $483.6752; interest $4,300.51 | same |
| HAND: $30,000, 36m, 0% | $833.33 | 833.3333 |
| HAND: $120,000, 84m 8.9%, down $20,000, trade $30,000, owed $35,000, 9.5% tax, fees $3,000 upfront | loan $105,000; tax $8,550; upfront $31,550; $1,684.0293; total $141,458.46; interest $36,458.46 | same |
| Down payment over price | nothing borrowed, no NaN | same |
| Schedule | 5 yearly rows ending at $0.00 | same |

## Mismatches and fixes
None. All Calculator.net figures matched to the cent.

## Not verified
- The "add tax and fees to the loan" option and the full-price tax option were checked by hand only (the page did not accept the flag from the URL).
- Real state rules are more detailed (caps on taxable value, taxed rebates, county taxes, doc-fee limits). The calculator asks for one tax rate and one fees figure and does not look up state rules.
