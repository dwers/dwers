# Verification: fuel-cost-calculator

Checked 2026-12-31. Test file: `tests/fuel-cost-calculator.test.mjs` (12 cases, all PASS).

## Sources opened (2026-12-31)
- fueleconomy.gov, Gasoline vehicle label explained: consumption per 100 miles; annual cost based on 15,000 miles and a projected price ($3.70 a gallon in its example); 10 vs 15 mpg over 1,000 miles saves about 33 gallons. https://fueleconomy.gov/feg/label/learn-more-gasoline-label.shtml
- NIST Handbook 44 (2026) Appendix C: mile = 1.609 344 km (exact), US gallon = 231 in³ = 3.785 411 784 L. https://www.nist.gov/document/2026-nist-handbook-44-appendix-c
- NIST SP 811 Appendix B.8: Imperial gallon = 4.546 09 L. https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8
- UK Weights and Measures Act 1985, Schedule 1: gallon = 4.546 09 dm³. https://www.legislation.gov.uk/ukpga/1985/72/schedule/1
- Not opened: the fueleconomy.gov Fuel Economy Guide PDFs (the site's robots.txt could not be read, so the fetch was refused).

## Cases (expected vs engine)
| Case | Expected | Source | Engine |
| --- | --- | --- | --- |
| 1,000 mi at 10 and 15 mpg | 100 and 66.67 gal, ~33 saved | fueleconomy.gov | same |
| 15,000 mi, 25 mpg, $3.70 | $2,220 | fueleconomy.gov assumptions + python3 | same |
| 300 mi, 30 mpg, $3.50 | $35 | python3 | same |
| 100 mi, 25 mpg, $3.50 | $14; $0.14/mile | python3 | same |
| 300 km, 7.5 L/100 km, 1.60/L | 36.00 | python3 | same |
| 250 mi, 40 mpg UK, £1.45/L | £41.1989; 6.25 UK gal = 28.413 L | python3 | same |
| 120 km return, 15 km/L, Rs 85/L | Rs 1,360; 16 L; Rs 680 each way | python3 | same |
| 500 km, 30 mpg US, 1.20/L and 4.20/US gal | 47.0429; 43.4960 | python3 | same |
| 1,000,000 km, 6 L/100 km, 2.00/L | 120,000 | python3 | same |
| No price | 22.5 L used, note | python3 | same |
| Blank / zero inputs | dash | contract | same |
| 80 L/100 km, 3 mpg | unit warning | design | same |

## Mismatches and fixes
- One test first expected 28.413 UK gallons where python3's 28.413 was litres (6.25 UK gallons); the test was corrected. The engine was not changed.

## Not verified
- Real-world fuel economy differs from label values; the calculator uses whatever figure is entered.
