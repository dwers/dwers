# Verification: percentage-calculator

Checked 2026-12-31. Test file: `tests/percentage-calculator.test.mjs` (18 cases, all PASS). Exact string comparison of the displayed result.

## Sources opened (2026-12-31)
- Calculator.net Percentage Calculator https://www.calculator.net/percent-calculator.html?ctype=3 : P × V1 = V2 (P × 30 = 1.5 → 5%);
  percentage difference |V1 − V2| / ((V1 + V2)/2) × 100 (10 and 6 → 50%); 500 × (1 + 0.1) = 550; 500 × (1 − 0.1) = 450.
- CalculatorSoup Percent Difference Calculator https://www.calculatorsoup.com/calculators/algebra/percent-difference-calculator.php :
  same formula; 5 and 7 → 33.33%, order does not matter.

## Cases (expected vs engine)
| Case | Expected (source) | Engine |
| --- | --- | --- |
| 15% of 80 | 12 (Python fractions) | 12 |
| 1.5 is what % of 30 | 5% (CN) | 5% |
| change 80 → 100 | 25% increase (Python) | 25% |
| change 120 → 40 | −66.6666666667% (Python decimal) | same, "decrease" |
| change −50 → −25 | 50% increase, against \|X\| (Python) | 50% |
| 500 + 10% / 500 − 10% | 550 / 450 (CN) | 550 / 450 |
| % difference 10 and 6 | 50% (CN) | 50% |
| % difference 5 and 7, and 7 and 5 | 33.33% (CS); 33.3333333333 to 10 places (Python decimal) | 33.3333333333% |
| 0.1% of 0.3 | 0.0003 exactly (Python fractions) | 0.0003 |
| 250% of 1e300 | 2.5 × 10³⁰⁰ (Python fractions) | 2.5 × 10³⁰⁰ |
| 5% of 1e-12 | 1/20000000000000 = 5 × 10⁻¹⁴ (Python) | 5 × 10⁻¹⁴ |
| 1 is what % of 3 | 33.(3)% (Python: 100/3) | 33.3333333333%, repeating 33.(3)% |
| 0% of 0 | 0 | 0 |
| 20% of 1234567 | 246,913.4 (Python: 1234567/5) | 246,913.4 |
| change from 0; % of 0; average 0; blank | friendly message | message |

## Mismatches and fixes
- Very large and very small results first printed every digit (or 0 at 10 places); they now switch to m × 10ⁿ with 12 significant figures.

## Not verified
- Percentage change from a negative starting value is divided by |X| (a common convention, so a rise shows as positive); some sources divide by X itself. Stated in the assumptions and a note.
- Percentage difference with negative values is flagged as possibly misleading rather than refused.
