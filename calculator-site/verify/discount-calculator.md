# Verification: discount-calculator

Checked 2026-12-31. Test file: `tests/discount-calculator.test.mjs` (12 cases, all PASS).

## Sources opened (2026-12-31)
- CalculatorSoup Discount Calculator: D = (L − S) ÷ L x 100, S = L − D/100 x L; examples $120 at 75% off = $30 (save $90), $120 -> $90 = 25% (save $30), $165.99 -> $89.63 = 46%. https://www.calculatorsoup.com/calculators/financial/discount-calculator.php
- calculate.co.nz Discount Stacking Calculator: each discount applied to the running price; $100, 20% then 10% = $72, saved $28, effective 28%. https://www.calculate.co.nz/discount-stacking-calculator.php

## Cases (expected vs engine)
| Case | Expected | Source | Engine |
| --- | --- | --- | --- |
| $120, 75% off | $30, save $90 | CalculatorSoup | same |
| $120 -> $90 | 25%, save $30 | CalculatorSoup | same |
| $165.99 -> $89.63 | 46% | CalculatorSoup | 46.0028% |
| $100, 20% + extra 10% | $72, $28, 28%, $80 after first | calculate.co.nz | same |
| $249.99, 30% + 15%, 8.25% tax | $148.74405, 40.5%, $161.015434 | python3 | same |
| C$59.99, 40% off, 13% tax | $40.67322 | python3 | same |
| $1,000,000,000 at 5% | $950,000,000 | python3 | same |
| $50 -> $60 | 20% increase, note | python3 | same |
| 0% and 100% off | $120 with note; $0 | arithmetic | same |
| Sale price 0 | 100% off | arithmetic | same |
| Blank inputs | dash / rates treated as 0 | contract | same |
| INR / PKR | formatted | design | same |

## Mismatches and fixes
None.

## Not verified
- Sales tax rates are entered by the visitor; the calculator holds no tax tables. Shops that round each step to the cent can differ by a cent.
