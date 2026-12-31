# Verification: molarity-calculator

Checked 2026-12-31. Test file: `tests/molarity-calculator.test.mjs` (13 cases, all PASS).

## Sources opened (2026-12-31)
- IUPAC Gold Book, amount concentration https://goldbook.iupac.org/terms/view/A00295 : amount of a constituent divided by the volume of the mixture; also called molarity; unit mol dm⁻³ or mol L⁻¹, sometimes written M.
- OpenStax Chemistry 2e, 3.3 Molarity https://openstax.org/books/chemistry-2e/pages/3-3-molarity : M = mol solute / L solution; C1V1 = C2V2; worked examples 3.14-3.21 with answers.

## Cases (expected vs engine)
| Case | Expected | Engine | From |
| --- | --- | --- | --- |
| 25.2 g acetic acid, 0.500 L | 0.839 M | 0.8393 | OpenStax 3.16 |
| 6.52 g CoCl2, 75.0 mL | 0.674 M | 0.6744 | OpenStax 3.16 check |
| 0.250 L of 5.30 M NaCl | 77.4 g | 77.433 | OpenStax 3.17 |
| 250.0 mL of 0.200 M CaCl2 | 5.55 g | 5.549 | OpenStax 3.17 check |
| 75.6 g acetic acid at 0.839 M; 66.0 g KBr at 1.50 M | 1.50 L; 0.370 L | 1.5005; 0.3697 | OpenStax 3.18 |
| 0.850 L 5.00 M to 1.80 L; 25.0 mL 2.04 M to 500 mL | 2.36 M; 0.102 M | 2.3611; 0.102 | OpenStax 3.19 |
| 11 mL 0.45 M to 0.12 M; 0.250 L 1.88 M to 0.125 M | 41 mL; 3.76 L | 41.25; 3.76 | OpenStax 3.20 |
| 5.00 L of 0.100 M from 1.59 M | 0.314 L | 0.3145 | OpenStax 3.21 |
| find C1 | 2 M | 2 | python |
| molar mass 5.844 g / 100 mL / 1 M | 58.44 g/mol | same | python |
| 50 mM glucose, 200 mL, in mg | 1801.6 mg | same | python |
| 1,000 M x 10^6 L | 5.844e10 g + warning | same | python |
| blank / zero / negative | message | same | — |

## Mismatches and fixes
None.

## Not verified
- Molar masses are entered by the user; the calculator does not parse chemical formulas. Temperature effects on volume are ignored.
