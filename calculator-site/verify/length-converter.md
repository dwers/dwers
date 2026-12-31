# Verification: length-converter

Checked 2026-12-31. Test file: `tests/length-converter.test.mjs` (17 cases, all PASS). `node tests/check-engine.mjs length-converter`: ok.

## Sources opened (2026-12-31)
- NIST Handbook 44 (2026) Appendix C https://www.nist.gov/document/2026-nist-handbook-44-appendix-c : inch = 2.54 cm (exactly), foot = 0.3048 m (exactly), yard = 0.9144 m (exactly), mile = 5 280 ft = 1.609 344 km (exactly), nautical mile (international) = 1 852 m; nautical mile "approximately 6 076.115 49 feet".
- NIST SP 811 Appendix B.8 https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8 : yard 9.144 E-01 m (exact, bold); light year 9.460 73 E+15 m (rounded).
- NIST CODATA list https://physics.nist.gov/cuu/Constants/Table/allascii.txt : speed of light 299 792 458 m/s (exact).
- Wikipedia, Light-year https://en.wikipedia.org/wiki/Light-year : IAU definition 9 460 730 472 580 800 m exactly (Julian year 365.25 d). Matches 299 792 458 x 365.25 x 86 400 and SP 811's rounded 9.460 73 E+15.

## Cases (expected vs engine)
| Case | Expected (source) | Engine |
| --- | --- | --- |
| 1 m to ft | 3.2808398950131235 (PY 1/0.3048) | 3.2808399 ft |
| 1 in to cm | 2.54 (HB44) | 2.54 cm |
| 1 mi to km | 1.609344 (HB44) | 1.609344 km |
| 5,280 ft to mi | 1 (HB44) | 1 mi |
| 1 nmi to ft | 6,076.115486 (PY; HB44 approx 6 076.115 49) | 6,076.1155 ft |
| 1 ly to km | 9,460,730,472,580.8 (IAU) | 9,460,730,500,000 km (8 s.f.) |
| 1 km to yd | 1,093.6132983 (PY) | 1,093.6133 yd |
| 25.4 µm to in | 0.001 (PY) | 0.001 in |
| 0.1 m to cm | 10 (no float noise) | 10 cm |
| 0 m to ft | 0 | 0 ft |
| 1 m to ft at 4 and 15 s.f. | 3.281 / 3.28083989501312 | same |
| 1 m to ly | 1.0570008340e-16 (PY) | 1.0570008 × 10^-16 ly |
| blank, negative, 1e300 ly to mm | friendly message, no Infinity | same |
| line list | 10 other units, 1 m = 39.370079 in | same |

## Mismatches and fixes
- Guide first quoted 1.0570009 × 10^-16 ly; python gives 1.05700083..., so the guide was corrected to 1.0570008.

## Not verified / notes
- NIST https://www.nist.gov/pml/us-surveyfoot : survey foot = 1200/3937 m, obsolete from 1 January 2023 (mentioned in a note only, not a unit option). The "about 2 ppm" figure is my calculation from 0.304 800 6 vs 0.3048.
- Nothing else open.
