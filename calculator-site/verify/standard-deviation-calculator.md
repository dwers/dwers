# Verification: standard-deviation-calculator

Checked 2026-12-31. Test file: `tests/standard-deviation-calculator.test.mjs` (10 cases, all PASS).

## Sources opened (2026-12-31)
- NIST/SEMATECH e-Handbook 1.3.5.6 Measures of Scale https://itl.nist.gov/div898/handbook/eda/section3/eda356.htm : variance = Σ(Y − Ȳ)² / (N − 1), standard deviation = its square root. (The page shows only the N − 1 form; no small worked example.)
- NIST/SEMATECH e-Handbook 1.3.5.1 Measures of Location https://itl.nist.gov/div898/handbook/eda/section3/eda351.htm : mean = ΣY / N.
- Math is Fun, Standard Deviation Formulas https://www.mathsisfun.com/data/standard-deviation-formulas.html : population (÷ N) and sample (÷ N − 1) formulas with two fully worked examples.

## Cases (expected vs engine)
| Case | Expected | Source | Engine |
| --- | --- | --- | --- |
| 20-value population | mean 7, SS 178, σ² 8.9, σ 2.983 | MIF worked example | 7, 178, 8.9, 2.98329 |
| 9,2,5,4,12,7 sample | mean 6.5, SS 65.5, s² 13.1, s 3.619; step (2−6.5)² = 20.25 | MIF worked example | 6.5, 65.5, 13.1, 3.61939; 20.25 |
| same list as population | σ² 10.916667, σ 3.304038, s 3.619392 | python3 statistics | match to 1e-9 |
| 1e9+4, +7, +13, +16 | s² 30, s 5.477226, σ 4.743416 | python3 statistics | match (two-pass method avoids cancellation) |
| −3.5, 0, 2.25, −1.1, 8.4 (new lines) | mean 1.21, s 4.521117, σ 4.043810, s² 20.4405 | python3 statistics | match |
| 0.1 ten times | 0 | python3 statistics | 0 |
| SE of mean for 1..10 | 0.9574271 | python3 statistics | match |
| 1..1000 | s 288.819436, σ 288.674990; table 60 rows + note | python3 statistics | match |
| single value 42 | sample SD undefined, σ 0 | definition (÷ n − 1 = 0) | '–', 0 |
| blank / "3, x, 5" / no input | friendly message, no throw | contract | message shown |

Commands are pasted in the test comments.

## Mismatches and fixes
None.

## Not verified
- Nothing outstanding. Commas are treated as separators, so numbers typed with thousands separators (1,500) are read as two numbers; the page help and assumptions say so.
