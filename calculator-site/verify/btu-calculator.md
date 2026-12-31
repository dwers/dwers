# Verification: btu-calculator

Checked 2026-12-31. Test file: `tests/btu-calculator.test.mjs` (13 cases, all PASS).

## Sources opened (2026-12-31)
- ENERGY STAR, Room Air Conditioners https://www.energystar.gov/products/room_air_conditioners : chart of 14 bands from "100 up to 150" sq ft (5,000 BTU/h) to "2,000 up to 2,500" sq ft (34,000 BTU/h); heavily shaded -10%; very sunny +10%; add 600 BTU/h for each person over two; kitchen +4,000 BTU/h. All 14 rows are copied into the engine's CHART table.
- NIST Handbook 44 (2027) Appendix C https://www.nist.gov/document/2027-hb-44-appendix-c : 1 sq ft = 0.092 903 04 sq m.
- NIST Guide to the SI (SP 811) Appendix B https://www.nist.gov/node/777661 : Btu(IT)/h to W = 2.930 711 E-01.

## Cases (expected vs engine)
| Case | Expected | Source | Engine |
| --- | --- | --- | --- |
| 15 x 18 ft (270 sq ft) | 7,000 | ENERGY STAR | 7,000 |
| 12 x 12.5 ft (150 exactly) | 6,000 | ENERGY STAR (150 up to 250) | 6,000 |
| 5 x 4 m (215.278 sq ft) | 6,000 | ENERGY STAR + NIST | 6,000 |
| 1.8288 x 12.7 m (250 sq ft, float 249.99999999999994) | 7,000 | ENERGY STAR | 7,000 |
| 500 sq ft very sunny | 13,200 | ENERGY STAR | 13,200 |
| 300 sq ft shaded, 4 people | 8,400 | ENERGY STAR, python | 8,400 |
| 120 sq ft kitchen | 9,000 | ENERGY STAR | 9,000 |
| 270 sq ft sunny, 5 people, kitchen | 13,500 | ENERGY STAR, python | 13,500 |
| 2,500 / 2,501 sq ft | 34,000 / beyond chart | ENERGY STAR | same |
| 25 sq ft | 5,000 + note | assumption | same |
| 12,000 BTU/h in kW | 3.5168532 | NIST SP 811, python | same |
| 0, 1, 2.5 people; blanks; zero; text | 7,000, 7,000, 7,600; messages | ENERGY STAR + rule | same |

## Mismatches and fixes
- Metric sizes that land exactly on a band edge could fall into the band below because of float noise; the area in sq ft is now rounded to a millionth before the chart is read.

## Not verified / judgement calls
- ENERGY STAR does not say in which order to apply the adjustments, whether band upper limits are inclusive, or what to do below 100 or above 2,500 sq ft. The choices made are listed in META.assumptions.
- The waste % and price options asked for the home-and-building category were left out of this calculator: there is nothing to waste or buy by quantity when sizing an air conditioner, and the chart gives no prices.
