# Verification: irr-calculator

Checked 2026-12-31. Test file: `tests/irr-calculator.test.mjs` (18 cases, all PASS).

## Sources opened (2026-12-31)
- Microsoft Support, IRR function https://support.microsoft.com/en-gb/office/irr-function-64925eaa-9988-495b-b290-3ad0c163c1bc : IRR is the rate that makes NPV zero; worked example (business costing $70,000) with results -2.1%, 8.7%, -44.4%; default guess 10%.
- Microsoft Support, NPV function https://support.microsoft.com/en-us/office/npv-function-8672cb67-2576-4d07-b67b-ac28acf2a568 : NPV = sum value_i / (1+rate)^i, first value one period away; examples $1,188.44, $1,922.06, -$3,749.47.
- Calculator.net IRR Calculator https://www.calculator.net/irr-calculator.html : example -40,000, 10,000, 20,000, 30,000 gives 19.438%; notes that alternating signs can give more than one IRR.

## Cases (expected vs engine)
| Case | Expected | Source | Engine |
| --- | --- | --- | --- |
| -70000, 12000, 15000, 18000, 21000 | -2.1% | MS-IRR | -2.1245% |
| ... + 26000 | 8.7% | MS-IRR | 8.6631% |
| -70000, 12000, 15000 | -44.4% | MS-IRR | -44.3507% |
| -40000, 10000, 20000, 30000 | 19.438% | Calculator.net | 19.4377% |
| -100, 50, 50 | 0% | python | 0% |
| -100, 1000 | 900% | python | 900% |
| -1e9 then 5 x 3e8 | 15.238237% | python | 15.238237% |
| -410, -96, -841, 542 (Newton fails, bisection used) | -46.360895% | python | -46.360895% |
| 186, 797, 442, 949, -487 (bisection used) | -61.112861% | python | -61.112861% |
| NPV 8%: -40000, 8000, 9200, 10000, 12000, 14500 | $1,922.06 | MS-NPV | 1,922.0616 |
| NPV 10%: 0, -10000, 3000, 4200, 6800 | $1,188.44 | MS-NPV | 1,188.4434 |
| NPV 8% with -9000 in year 6; two IRRs | -$3,749.47; -58.388434% and 4.144006% | MS-NPV, python | -3,749.4651; both listed, headline 4.1440% |
| -100, 230, -132 | IRRs 10% and 20% | python | 10% headline, both listed |
| -1000, 3000, -2500 | no real IRR | python (quadratic has negative discriminant) | dash + message |
| zeros, all positive, blank, one flow, bad text | friendly messages | rule | as expected |
| -1000 then 150 x 100 | capped at 101 flows; 9.999274% | python | 9.999274%, table 61 rows |

Python values: /tmp/scratch/irr.py, a separate brute-force sign scan (200,000 steps, -99% to 1,000%) plus bisection; also the one-liner in the test header.

## Mismatches and fixes
- A rate of essentially zero printed as "-0.00%"; tiny values are now shown as 0.

## Not verified / limits
- Microsoft prints IRRs to one decimal, so those cases only check to 0.05 points.
- The NPV here treats the first flow as today (year 0), unlike the spreadsheet NPV function, which discounts its first value; stated in the FAQ.
- Rates are searched for all IRRs only between -99% and 1,000%; Newton's method may still find a rate above 1,000%.
