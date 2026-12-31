# Verification: electricity-cost-calculator

Checked 2026-12-31. Test file: `tests/electricity-cost-calculator.test.mjs` (11 cases, all PASS).

## Sources opened (2026-12-31)
- US DOE Energy Saver, Estimating appliance and home electronic energy use: (wattage x hours per day) ÷ 1000 = daily kWh; amps x volts for watts; nameplate wattage is the maximum; standby loads. Kettle example (1,500 W, 1 h, 365 days, 11¢ -> 547.5 kWh, $60.23) and shredder example (3 A x 120 V = 360 W, 0.25 h, 52 days -> 4.68 kWh, $0.51). Opened at https://www.energy.gov/node/365749 (the energysaver/articles/... address of the same page refused the fetch).
- US DOE EERE, Energy Efficiency in the Home, Standard Appliance Energy Consumption data sheet: typical wattages used in the table. https://www1.eere.energy.gov/education/pdfs/efficiency_energyinhome.pdf
- NIST SP 811 Appendix B.8: kWh = 3.6 x 10^6 J. https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8

## Cases (expected vs engine)
| Case | Expected | Source | Engine |
| --- | --- | --- | --- |
| Kettle 1,500 W, 1 h, 365 d, $0.11 | 1.5 kWh/day, 547.5 kWh, $60.23 | DOE | 1.5, 547.5, 60.225 |
| Shredder 3 A x 120 V, 0.25 h, 52 d, $0.11 | 360 W, 0.09 kWh, 4.68 kWh, $0.51 | DOE | 360, 0.09, 4.68, 0.5148 |
| 1,500 W at $0.17, 8 h | $0.255/h, $2.04/day | python3 | same |
| 60 W, 5 h, £0.28 | £2.555/month, £30.66/year | python3 | same |
| 2.2 kW, 0.5 h, 200 d, Rs 55 | Rs 12,100/year | python3 | same |
| 10 A x 230 V, 24 h, 366 d, no price | 55.2 kWh/day, 20,203.2 kWh/year | python3 | same |
| Table at $0.17 | 23 rows; dryer 5,000 W $0.85/h; CFL 18 W $0.003/h | EERE + python3 | same |
| 0 days | $0 | arithmetic | same |
| Caps (30 h, 400 d, 1e12 W) | 24 h, 366 d, 10,000 kW with notes | design | same |
| Blank inputs | dash; blank days = 365 | contract | same |
| INR | formatted | design | same |

## Mismatches and fixes
None.

## Not verified
- The EERE data sheet is an older DOE teaching resource with no date shown; its wattages are labelled as typical values only, and modern appliances (especially fridges, TVs and bulbs) often use less. The current Energy Saver page no longer lists typical wattages itself; it points to product labels and ENERGY STAR.
- Electricity prices, standing charges and time-of-use rates are not included; the visitor enters a price per kWh.
