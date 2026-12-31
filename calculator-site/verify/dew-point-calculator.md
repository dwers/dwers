# Verification: dew-point-calculator

Checked 2026-12-31. Test file: `tests/dew-point-calculator.test.mjs` (10 cases, all PASS).

## Sources opened (2026-12-31)
- Lawrence (2005), BAMS 86(2), copy at https://inspectapedia.com/Environment/Dew-Point-Calculation-Lawrence.pdf : Alduchov and Eskridge (1996) "recommend ... A1 = 17.625, B1 = 243.04 °C, and C1 = 610.94 Pa", relative error < 0.4% over -40 °C to 50 °C; dew point equation; rule of thumb Td ≈ t - (100 - RH)/5; Table 1 at 15 °C.
- Alduchov & Eskridge report, OSTI 548871 https://www.osti.gov/biblio/548871 and the UNT full-text copy: confirms the work and the -40 to 50 °C range; the coefficient tables did not extract as text.
- University of Miami (B. McNoldy) https://bmcnoldy.earth.miami.edu/Humidity.html : the same three equations with 17.625 and 243.04.

## Cases (expected vs engine)
| Case | Expected | Engine | From |
| --- | --- | --- | --- |
| 15 °C at 80 / 60 / 50% | 11.58 / 7.30 / 4.66 °C | 11.577 / 7.297 / 4.657 | Lawrence Table 1 |
| 20 °C 60%, 30 °C 90% | 11.99989, 28.17855 °C | same | python |
| 0 °C 50%, -10 °C 80% | -9.19648, -12.79510 °C | same | python |
| 25 °C 100% | 25 °C | same | identity |
| 40 °C 5% | -6.76866 °C | same | python |
| 86 °F 70% | 75.0748 °F | same | python |
| RH: 20/10 °C, 77/59 °F, 30/30 °C | 52.5413%, 53.8306%, 100% | same | python |
| round trip 15 °C 60% | 60% | same | — |
| vapour pressure | 6.1094 hPa at 0 °C; 23.3344 hPa at 20 °C | same | Lawrence C1 / python |
| blank, RH 0 or 120, Td > T, 200 °C | message | same | — |

## Mismatches and fixes
None. One FAQ with unsourced comfort thresholds was replaced by Lawrence's rule of thumb before testing.

## Not verified
- The coefficients were read from Lawrence (2005), which quotes Alduchov & Eskridge; the original report's coefficient tables could not be read as text.
- Below 0 °C the result is the dew point over water, not the frost point over ice (stated in a note).
