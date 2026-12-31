# Verification: fraction-calculator

Checked 2026-12-31. Test file: `tests/fraction-calculator.test.mjs` (20 cases, all PASS). Exact string comparison, no tolerance.

This engine also exports the shared exact-number toolkit (BigInt fractions, decimal parsing incl. repeating decimals, rounding modes,
significant figures) used by the other math calculators (percentage, percent error, mixed number, ratio, rounding, average,
scientific notation, exponent, root, log).

## Sources opened (2026-12-31)
- Calculator.net Fraction Calculator https://www.calculator.net/fraction-calculator.html : the four formulas and worked examples
  3/4 + 1/6 = 11/12, 3/4 − 1/6 = 7/12, 3/4 × 1/6 = 1/8, 3/4 ÷ 1/6 = 9/2, 0.1234 = 617/5000 (the page prints "6175000", a typo).
- CalculatorSoup Mixed Numbers Calculator https://calculatorsoup.com/calculators/math/mixednumbers.php : 1 2/6 and 2 1/4:
  sum 3 7/12, difference −11/12, product 3, quotient 16/27.

## Cases (expected vs engine)
| Case | Expected (source) | Engine |
| --- | --- | --- |
| 3/4 + 1/6 | 11/12, decimal 0.91(6) (CN) | 11/12, 0.91(6) |
| 3/4 − 1/6 | 7/12 (CN) | 7/12 |
| 3/4 × 1/6 | 1/8 = 0.125 (CN) | 1/8, 0.125 |
| 3/4 ÷ 1/6 | 9/2 = 4 1/2 (CN) | 9/2, 4 1/2 |
| 0.1234 + 0 | 617/5000 (CN) | 617/5000 |
| 1 2/6 + 2 1/4 | 43/12 = 3 7/12 (CS) | 43/12, 3 7/12 |
| 1 2/6 − 2 1/4 | −11/12 (CS) | −11/12 |
| 1 2/6 × 2 1/4 | 3 (CS) | 3 |
| 1 2/6 ÷ 2 1/4 | 16/27 (CS) | 16/27 |
| −1 1/2 × 5 | −15/2 = −7 1/2 (Python fractions) | same |
| 2/−3 ÷ −4/9 | 3/2 (Python) | 3/2 |
| 5/8 − 7/8 | −1/4 (Python) | −1/4 |
| 1/3 + 0.(3) | 2/3 = 0.(6) (Python) | same |
| 2.5 + 1/4 | 11/4 = 2 3/4 (Python) | same |
| 123456789123456789/2 + 1/3 | 370370367370370369/6, mixed 61728394561728394 5/6 (Python fractions, divmod) | same |
| 11/12 to 12 places | 0.916666666667 (Python decimal) | same |
| ÷ 0, 3/0, "abc", blank | friendly message, no throw | message |

## Mismatches and fixes
None in the arithmetic. Summary wording changed to show the repeating form (e.g. 0.91(6)) before the rounded decimal.

## Not verified
- Inputs longer than 2,000 characters or with powers of ten beyond ±10,000 are refused with a message (cap so the page cannot hang); not compared to another calculator.
- Repeating decimals whose repeat is longer than 60 digits are shown rounded to 12 places only.
