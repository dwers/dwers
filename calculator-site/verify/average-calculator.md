# Verification: average-calculator

Checked 2026-12-31. Test file: `tests/average-calculator.test.mjs` (15 cases, all PASS). Exact string comparison of displayed values.
Exact fraction arithmetic (like Python's statistics.mean, which also uses exact fractions).

## Sources opened (2026-12-31)
- Omni Calculator Average https://www.omnicalculator.com/math/average : 24, 55, 17, 87, 100 → sum 283, mean 56.6; 56, 75, 88, 45, 92 → 71.2;
  GPA points 4, 3, 3, 2 with credits 3, 4, 4, 2 → 40/13 ≈ 3.08; four salaries of $1,000 and one of $16,000 → mean $4,000.
- Google Docs Editors Help, AVERAGE.WEIGHTED https://support.google.com/docs/answer/9084098 : 2, 4 weights 1, 3 → 3.5; 2, 4 weights 10, 15 → 3.2;
  95, 90, 85, 88, 82 weights 25%, 10%, 15%, 20%, 30% → 87.7.

## Cases (expected vs engine)
| Case | Expected (source) | Engine |
| --- | --- | --- |
| 24, 55, 17, 87, 100 | mean 56.6, sum 283 (OMNI); median 55 (Python) | same; min 17, max 100, range 83 |
| 56, 75, 88, 45, 92 | 71.2 (OMNI) | 71.2 |
| 1000 ×4, 16000 | mean 4,000 (OMNI); median 1,000 (Python) | same; mode 1,000 |
| 1, 2, 2, 3, 12 | mean 4, median 2, mode 2 (Python statistics) | same |
| 3, 1, 4, 1, 5, 9 (+5) | median 3.5; modes 1 and 5 (Python median, multimode) | same |
| 0.1, 0.2 | 0.15 exactly (Python Fraction) | 0.15 |
| −5, 0, 5, 10 | mean 2.5, median 2.5 (Python) | same |
| 1, 2, 2 | 5/3 → 1.6667, exact 1.(6) (Python) | same |
| 1e20+1, 1e20+3 | 100000000000000000002 (Python) | 100,000,000,000,000,000,002 |
| 1e300, 3e300 | 2 × 10³⁰⁰ (Python) | 2 × 10³⁰⁰ |
| weighted 2,4 / 1,3 | 3.5 (GD) | 3.5 |
| weighted 2,4 / 10,15 | 3.2 (GD) | 3.2 |
| weighted grades | 87.7 (GD; Python 877/10) | 87.7, Σ 8,770 |
| GPA | 40/13 = 3.0769 (OMNI ≈ 3.08; Python round) | 3.0769 |
| blank, "x", 3 values 2 weights, weights sum 0 | friendly message | message |

## Mismatches and fixes
- Very large values first printed every digit; whole numbers up to 30 digits are now shown exactly, larger values as m × 10ⁿ.
- A huge repeating "exact mean" line is no longer shown when it would be too long.

## Not verified
- Lists longer than 10,000 numbers are refused (cap). Thousands separators are not supported (commas separate values); stated in the assumptions.
