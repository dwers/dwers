# Verification: fuel-economy-converter

Checked 2026-12-31. Test file: `tests/fuel-economy-converter.test.mjs` (16 cases, all PASS). `node tests/check-engine.mjs fuel-economy-converter`: ok.

## Sources opened (2026-12-31)
- NIST Handbook 44 (2026) Appendix C https://www.nist.gov/document/2026-nist-handbook-44-appendix-c : mile = 1.609 344 km (exactly); gallon = 231 cubic inches (exactly) = 3.785411784 L.
- UK Weights and Measures Act 1985 Sch. 1 https://www.legislation.gov.uk/ukpga/1985/72/schedule/1 : GALLON = 4.54609 cubic decimetres.
- NIST SP 811 Appendix B.8 https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8 : gallon (Imperial) 4.546 09 E-03 m³ (exact).
- Inch Calculator https://www.inchcalculator.com/convert/mile-per-gallon-to-liter-per-hundred-kilometers/ : "liters per 100 kilometers = 235.2145 / miles per gallon (US)"; table 1 → 235.21, 10 → 23.52, 20 → 11.76, 25 → 9.4086, 30 → 7.8405, 40 → 5.8804.

## Cases (expected vs engine)
| Case | Expected (source) | Engine |
| --- | --- | --- |
| 30 mpg (US) to L/100 km | 7.8405 (IC) | 7.840486 (shows 7.84) |
| 10 / 25 / 40 mpg (US) | 23.52 / 9.4086 / 5.8804 (IC) | 23.5215 / 9.40858 / 5.88036 |
| 1 mpg (US) | 235.2145833 (PY; IC 235.21) | 235.21458 at 8 s.f. |
| 50 mpg (UK) | 5.6496187 (PY) | 5.65 |
| 30 mpg (US) to mpg (UK) | 36.0284978 (PY) | 36.03 |
| 15 km/L to L/100 km | 6.6666667 (PY) | 6.667 |
| 10 L/100 km to mpg (US) / km/L | 23.5214583 (PY) / 10 | 23.52 / 10 |
| 1e9 mpg (US) | 2.3521458e-7 (PY) | 2.352 × 10^-7 |
| 0 mpg to L/100 km; 0 L/100 km to mpg | not defined, no Infinity | "Not defined" + note |
| 0 mpg (US) to mpg (UK) | 0 | 0 |
| blank | friendly message | same |
| Table row 20 mpg (US) | 11.76 (IC) | 11.76 |

## Mismatches and fixes
- Headline amounts were first stored at 12 significant figures, which failed a 1e-10 check against python's 235.2145833333; they are now kept at 15 figures.

## Not verified
Nothing open.
