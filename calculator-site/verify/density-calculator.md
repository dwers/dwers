# Verification: density-calculator

Checked 2026-12-31. Test file: `tests/density-calculator.test.mjs` (11 cases, all PASS).

## Sources opened (2026-12-31)
- NIST SP 811 Appendix B.8 https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8 : lb = 0.4535924 kg, in = 2.54 cm (exact), ft = 0.3048 m (exact), US gal = 3.785412 L, UK gal = 4.54609 L (exact), US fl oz = 29.57353 mL, ft³ = 0.02831685 m³, in³ = 1.638706e-5 m³, yd³ = 0.7645549 m³, lb/ft³ = 16.01846 kg/m³, lb/in³ = 27,679.90 kg/m³, lb/gal = 119.8264 kg/m³, g/cm³ = 1,000 kg/m³ (exact).
- NIST SP 330 Section 2 https://www.nist.gov/pml/special-publication-330/sp-330-section-2 : SI derived units.

The engine builds every factor from exact definitions (lb 0.45359237 kg, inch 2.54 cm, US gallon 231 in³); all agree with NIST's rounded factors to the digits printed.

## Cases (expected vs engine)
| Case | Expected | Engine | From |
| --- | --- | --- | --- |
| 1 lb / 1 ft³ | 16.01846 kg/m³ | 16.018463 | NIST |
| 1 lb / 1 in³ | 27,679.90 kg/m³ | 27,679.905 | NIST |
| 1 lb / 1 US gal | 119.8264 kg/m³ | 119.82643 | NIST |
| 1 g / 1 mL; 1 UK gal at 1 kg/L | 1,000 kg/m³; 4.54609 kg | same | NIST |
| 1 g/cm³ in lb/ft³ and lb/gal | 62.42796, 8.345404 | same | python |
| 250 g / 92 mL | 2.71739 g/cm³ | same | python |
| 0.5 m³ at 7,850 kg/m³ | 3,925 kg, 8,653.14 lb | same | python |
| 10 US gal at 0.745 g/cm³ | 62.1733 lb | same | python |
| 1,000 lb at 100 lb/ft³; 1 kg at 13.534 g/cm³ | 10 ft³; 73.888 mL | same | python |
| 1e12 kg in 1 mL | warning note | yes | — |
| zero / blank / negative / too large | 0 or message | same | — |

## Mismatches and fixes
None. Two unsourced material comparisons (osmium, aluminium) were removed from the text.

## Not verified
- No material density table is included; users supply the density.
