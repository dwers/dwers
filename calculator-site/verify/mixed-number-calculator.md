# Verification: mixed-number-calculator

Checked 2026-12-31. Test file: `tests/mixed-number-calculator.test.mjs` (16 cases, all PASS). Exact string comparison.
Uses the exact-fraction toolkit exported by engines/fraction-calculator.js.

## Sources opened (2026-12-31)
- CalculatorSoup Mixed Numbers Calculator https://calculatorsoup.com/calculators/math/mixednumbers.php : "Multiply the whole number by
  the denominator, then add the numerator. Place that result over the denominator." Examples 1 2/6 = 8/6, 2 1/4 = 9/4.
- Calculator.net Fraction Calculator https://www.calculator.net/fraction-calculator.html : 0.1234 = 1234/10000 = 617/5000.

## Cases (expected vs engine)
| Case | Expected (source) | Engine |
| --- | --- | --- |
| 1 2/6 → improper | 8/6 (CS), simplified 4/3 | step 8/6, result 4/3 |
| 2 1/4 → improper | 9/4 (CS) | 9/4, 2.25 |
| −2 3/4 → improper | −11/4 (Python) | −11/4 |
| 11/4 → mixed | 2 3/4 (Python) | 2 3/4 |
| 1000001/7 → mixed | 142857 2/7 (Python divmod) | same |
| 0 → mixed | 0 | 0 |
| 0.1234 → fraction | 617/5000 (CN) | 617/5000 |
| 0.375 | 3/8 (Python Fraction('0.375')) | 3/8 |
| 0.(3), 0.1(6), 0.(142857), 0.(9) | 1/3, 1/6, 1/7, 1 (Python: 3/9, 15/90, 142857/999999, 9/9) | same |
| −1.2(45) | −137/110 (Python) | −137/110, −1 27/110 |
| 3.14159265358979323846 | 157079632679489661923/50000000000000000000 (Python) | same |
| 1.5e-3 | 3/2000 (Python) | same |
| "0.333...", blank, 2 3/0 | friendly message (hint about brackets) | message |

## Mismatches and fixes
None.

## Not verified
- Python's Fraction does not read bracket notation; repeating-decimal expected values were built by hand from the standard
  formula (digits through repeat − digits before) / (9s and 0s) and then reduced with Python's Fraction, as shown in the test comments.
- Repeats longer than 60 digits are shown rounded in the decimal line.
