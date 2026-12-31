# Verification: break-even-calculator

Checked 2026-12-31. Test file: `tests/break-even-calculator.test.mjs` (10 cases, all PASS).

## Sources opened (2026-12-31)
- OpenStax (Rice University) Principles of Managerial Accounting, 3.2 Calculate a Break-Even Point in Units and Dollars https://openstax.org/books/principles-managerial-accounting/pages/3-2-calculate-a-break-even-point-in-units-and-dollars : formulas and five worked examples (Hicks, Channing's Chairs, Marshall & Hirito, salon, College Creations), including target profit and after-tax target. The page labels Channing's break-even sales "$42,500" in one figure; 42 x $1,250 = $52,500 is used.

## Cases (expected vs engine)
| Case | Expected | Engine |
| --- | --- | --- |
| Hicks $18,000 / $100 / $20 | CM $80, 80%, 225 units, $22,500 | same |
| Hicks $16,000 target | 425 units, $42,500 | same |
| Hicks $24,000 after tax, 40% | $40,000 pre-tax, 725 units, $72,500 | same |
| Hicks 175 and 300 units | -$4,000; +$6,000 (margin of safety $7,500) | same |
| Channing $1,250 / $850 / $16,800 | 42 units, $52,500, 32% | same |
| Marshall & Hirito $400 / $150 / $14,000, $10,000 target | 56, $22,400; 96, $38,400 | same |
| Salon $35 / $20 / $3,000 | 200 | 200 |
| College Creations $500 / $300 / $100,000, $50,000 target | 500; 750 | same |
| PY $10,000 / $7 / $4, $5,000 target | 3,333.33 units (3,334 whole), $23,333.33; 5,000 | same |
| Price <= variable cost, blank/zero price, blank fixed | dash and message | same |
| Zero fixed; $50 billion fixed; table rows; GBP | 0; 625,000,000 units; 11; £18,000.00 | same |

Python: `python3 -c "import math; print(10000/3, math.ceil(10000/3), 10000/(3/7), (10000+5000)/3)"`.

## Mismatches and fixes
- Zero fixed costs first showed "-0" units (Math.ceil of a tiny negative); fixed by clamping at 0.

## Not verified
- Nothing outstanding. Single-product (or fixed average mix) model with constant price and costs, as stated in the assumptions.
