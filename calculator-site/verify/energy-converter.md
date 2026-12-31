# Verification: energy-converter

Checked 2026-12-31. Test file: `tests/energy-converter.test.mjs` (17 cases, all PASS). `node tests/check-engine.mjs energy-converter`: ok.

## Sources opened (2026-12-31)
- NIST SP 811 Appendix B.8 https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8 : calorie th 4.184 J (exact); calorie IT 4.1868 J (exact); kilocalorie IT 4.1868 E+03 J; watt hour 3.6 E+03 J (exact); BtuIT 1.055 056 E+03 J; therm (EC) 1.055 06 E+08 J and therm (U.S.) 1.054 804 E+08 J (both exact); electronvolt 1.602 177 E-19 J; foot pound-force 1.355 818 J.
- NIST SP 811 Appendix B.9 https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b9 : same energy entries.
- NIST SP 811 footnotes https://www.nist.gov/pml/special-publication-811/nist-guide-si-footnotes : "the exact conversion factor for the International Table Btu is 1.055 055 852 62 kJ"; pound-force exact 4.448 221 615 260 5 N; the kilocalorie "is the calorie used to express the energy content of foods"; "the therm (U.S.) is the legal unit used by the U.S. natural gas industry".
- NIST CODATA https://physics.nist.gov/cuu/Constants/Table/allascii.txt : electron volt-joule relationship 1.602 176 634 e-19 J (exact).

## Cases (expected vs engine)
| Case | Expected (source) | Engine |
| --- | --- | --- |
| 1 kcal to kJ; 1 cal to J | 4.184 (SP 811) | same |
| 1 Wh, 1 kWh to J | 3,600; 3,600,000 (SP 811) | same |
| 1 Btu to kJ | 1.05505585262 (SP 811 note) | 1.0550559 kJ |
| 1 US therm to J | 105,480,400 (SP 811) | same |
| 1 eV to J | 1.602176634e-19 (CODATA) | 1.6021766 × 10^-19 J |
| 1 ft·lbf to J | 1.355818 (SP 811, 7 figures) | 1.3558179 |
| 1 kWh to Btu | 3,412.14163 (PY) | 3,412.1416 |
| 1 therm to kWh | 29.3001111 (PY) | 29.300111 |
| 2,000 kcal to kJ | 8,368 (PY) | 8,368 |
| 1 kcal to Btu | 3.96566683 (PY) | 3.9656668 |
| 1 J to eV | 6.24150907e18 (PY) | 6.2415091 × 10^18 |
| 10^15 kWh to therms | 3.41295634e13 (PY) | 34,129,563,000,000 |
| 0, blank, 9 lines | as expected | same |

Cross-check: python `4.1868 x 453.59237 / 1.8` = 1055.05585262 exactly, confirming the footnote Btu value from the IT calorie definition.

## Mismatches and fixes
- Removed an unsourced claim that nutrition labels use 4.184 kJ per kcal; the assumptions now say the thermochemical kcal is used and the IT kcal (4.1868 kJ) is 0.07% larger.

## Not verified
- Which kilocalorie (thermochemical 4.184 kJ or IT 4.1868 kJ) a given country's food labels use was not checked against a food-labelling regulation; the engine uses 4.184 kJ and states it.
