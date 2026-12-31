# Verification: gas-mileage-calculator

Checked 2026-12-31. Test file: `tests/gas-mileage-calculator.test.mjs` (11 cases, all PASS).

## Sources opened (2026-12-31)
- fueleconomy.gov My MPG help: the odometer method divides the miles since the last fill-up by the gallons used; fill the tank completely both times. https://fueleconomy.gov/mpg/help.shtml
- NIST Handbook 44 (2026) Appendix C: mile 1.609 344 km, US gallon 3.785 411 784 L. https://www.nist.gov/document/2026-nist-handbook-44-appendix-c
- NIST SP 811 Appendix B.8: Imperial gallon 4.546 09 L. https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8
- Inch Calculator gas mileage calculator: 100 miles on 6 gallons = 16.67 mpg. https://www.inchcalculator.com/gas-mileage-calculator/
- Inch Calculator mpg to L/100 km table: 30 mpg = 7.8405, 25 = 9.4086, 40 = 5.8804. https://www.inchcalculator.com/convert/mile-per-gallon-to-liter-per-hundred-kilometers/

## Cases (expected vs engine)
| Case | Expected | Source | Engine |
| --- | --- | --- | --- |
| 100 mi / 6 US gal | 16.67 mpg | Inch Calculator | 16.6667 |
| 30, 25, 40 mpg US to L/100 km | 7.8405, 9.4086, 5.8804 | Inch Calculator | within 0.0001 |
| 300 km / 22 L | 7.3333 L/100 km, 13.636 km/L, 32.0747 mpg US, 38.5201 mpg UK | python3 | same |
| 400 mi / 10 UK gal | 40 mpg UK, 33.3070 mpg US | python3 | same |
| 650 km / 40 L at 1.85/L | 16.25 km/L; 0.11385 per km; 0.18322 per mile | python3 | same |
| 300 mi / 10 US gal at $3.50 | 30 mpg, $35, $0.11667/mile | python3 | same |
| 523 mi / 14.2 US gal, $52.80 total | 36.831 mpg, $0.10096/mile, $3.7183/gal | python3 | same |
| 100 mi / 10 L | 16.09344 km/L headline | python3 | same |
| 1,000,000 km / 50,000 L | 5 L/100 km, 20 km/L | python3 | same |
| Blank / zero | dash | contract | same |
| 10 km on 22 L | unit warning | design | same |

## Mismatches and fixes
None.

## Not verified
- Accuracy depends on full fill-ups, as fueleconomy.gov notes; the calculator cannot check that.
