# Verification: pressure-converter

Checked 2026-12-31. Test file: `tests/pressure-converter.test.mjs` (17 cases, all PASS). `node tests/check-engine.mjs pressure-converter`: ok.

## Sources opened (2026-12-31)
- NIST SP 811 Appendix B.8 https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8 : atmosphere, standard 1.013 25 E+05 Pa (exact); bar 1.0 E+05 (exact); millibar 1.0 E+02 (exact); torr 1.333 224 E+02.
- NIST SP 811 Appendix B.9 (Pressure) https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b9 : mmHg conventional 1.333 224 E+02 Pa; inHg conventional 3.386 389 E+03 Pa; psi 6.894 757 E+03 Pa. Footnote 12: mercury units use standard gravity and the density of mercury.
- NIST CODATA https://physics.nist.gov/cuu/Constants/Table/allascii.txt : standard atmosphere 101 325 Pa (exact); standard acceleration of gravity 9.806 65 m/s² (exact).
- Wikipedia, Millimetre of mercury https://en.wikipedia.org/wiki/MmHg : 13595.1 kg/m³ at standard gravity, "precisely 133.322387415 pascals"; torr ≈ 133.322368421 Pa, about one part in seven million smaller.

## Cases (expected vs engine)
| Case | Expected (source) | Engine |
| --- | --- | --- |
| 1 psi to Pa | 6,894.757 (SP 811) | 6,894.7573 Pa |
| 1 bar to psi | 14.5037738 (PY) | 14.503774 |
| 1 atm to psi / bar / torr | 14.6959488 (PY) / 1.01325 / 760 (SP 811) | same |
| 1 bar to mbar | 1,000 | 1,000 |
| 1 mmHg to Pa | 133.322387415 (WIKI) | same at 12 s.f. |
| 1 inHg to Pa | 3,386.389 (SP 811) | 3,386.3886 |
| 1 atm to inHg / mmHg | 29.9212556 / 759.99989 (PY) | same |
| 32 psi to bar | 2.20632233 (PY) | 2.2063223 |
| 120 mmHg to kPa | 15.9986865 (PY) | 15.998686 |
| 10^6 MPa to psi | 145,037,737.7 (PY) | 145,037,740 (8 s.f.) |
| 0, blank, gauge note, 9 lines | as expected | same |

## Mismatches and fixes
None.

## Not verified
- The mercury density 13,595.1 kg/m³ was read on Wikipedia, not on a NIST page; it reproduces SP 811's 1.333 224 E+02 Pa to all 7 shown figures.
