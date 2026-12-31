# Verification: margin-calculator

Checked 2026-12-31. Test file: `tests/margin-calculator.test.mjs` (11 cases, all PASS).

## Sources opened (2026-12-31)
- Toronto Metropolitan University, Ted Rogers School, Margins vs Markups https://www.torontomu.ca/content/dam/tedrogersschool/success/resources/MKT100_MKT300_Margins_vs_Markups.pdf : formulas (margin % = (price - cost)/price, price = cost/(1 - margin), markup % = (price - cost)/cost, price = cost x (1 + markup), cost = price/(1 + markup)) and the hat examples.
- AccountingCoach, Gross margin and markup https://accountingcoach.com/blog/gross-margin-markup : $8 cost, $10 price, 20% margin vs 25% markup.
- Calculator.net Margin Calculator https://www.calculator.net/margin-calculator.html : default result margin 25.00%, profit $40.00, markup 33.33% (cost $120, revenue $160; the input values themselves were blank in the page text, inferred from the results).

## Cases (expected vs engine)
| Case | Expected | Engine |
| --- | --- | --- |
| TMU $10 cost / $15 price | $5 profit, 33.33% margin, 50% markup | same |
| AC $8 / $10 | 20% margin, 25% markup | same |
| CN $120 / $160 | 25%, $40, 33.33% | same |
| TMU $10 at 20% margin | price $12.50 (markup 25%) | same |
| TMU $12.50 + 10% markup; $13.75 + 30% | $13.75; $17.875 (page shows $17.88) | same |
| PY price $50, 20% margin | cost $40 | 40 |
| PY price $17.875, 30% markup | cost $13.75 | 13.75 |
| PY loss $100 / $80 | -25% margin, -20% markup, loss note | same |
| PY 30% margin | 42.857% markup | same |
| Blank, zero cost, missing field, 100% margin, -100% markup | dash and message | same |
| Zero margin; $5 billion + 40%; GBP/PKR | 99; 7e9; £8.00; Rs | same |

Python: `python3 -c "print(50*(1-0.2), 17.875/1.3, (80-100)/80, (80-100)/100, 0.3/0.7)"`.

## Mismatches and fixes
None.

## Not verified
- Nothing outstanding. Margins are gross per item; overheads, discounts and sales tax/VAT are not modelled.
