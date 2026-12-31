# Verification: unit-price-calculator

Checked 2026-12-31. Test file: `tests/unit-price-calculator.test.mjs` (11 cases, all PASS).

## Sources opened (2026-12-31)
- NIST SP 1181 (2025), Unit Pricing Guide: unit pricing is cost per unit of measure; recommended units (100 g or kg; ounce or pound; litre or 100 ml; gallon, quart, pint, fluid ounce; piece/count/each); unit prices of $1.00 or more to the cent, under $1.00 to the cent or to a tenth of a cent (this engine uses a tenth of a cent). https://nvlpubs.nist.gov/nistpubs/SpecialPublications/1181e2025/NIST.SP.1181e2025.html
- NIST Handbook 44 (2026) Appendix C: avoirdupois ounce 28.349 523 125 g, pound 453.592 37 g (exact), US gallon 3.785 411 784 L, US fluid ounce 29.573 53 ml. https://www.nist.gov/document/2026-nist-handbook-44-appendix-c
- NIST SP 811 Appendix B.8: US fluid ounce 2.957 353 x 10^1 ml. https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8
- The engine uses the exact fluid ounce, 1/128 of a US gallon = 29.5735295625 ml, which rounds to NIST's 29.573 53.

## Cases (expected vs engine)
| Case | Expected (python3) | Engine |
| --- | --- | --- |
| 16 oz $3.49 vs 24 oz $4.99 | item 2 best, $0.208/oz vs $0.2181; 4.68% cheaper; saving $0.1633 | same |
| 500 g £2.50, 1 kg £4.50, 2 lb £8.99 (per kg) | 5.00, 4.50, 9.9098; item 2 best | same |
| 1.5 L 1.99, 12 fl oz 0.89, 500 ml 0.79 (per L) | 1.3267, 2.5079, 1.58; item 1 best | same |
| 24 for $11.99 vs 36 for $16.49 | 0.4996 vs 0.4581; 9.1% more | same |
| 750 g ₹450 | ₹60 per 100 g | same |
| 1 fl oz vs 29.5735295625 ml, same price | tie | same |
| g vs ml | not compared, note | same |
| Per litre chosen for a gram item | falls back to per 100 g, note | same |
| 1,000,000 kg $2.5M vs 1 lb $1.20 | 2.50 vs 2.6455/kg | same |
| Blank / zero / half-filled | dash or left out | same |
| Two of three tie | "tie" summary | same |

## Mismatches and fixes
- Defaults switched from oz to g (metric first for ALL-country pages, per the contract). Defaults are hints only.

## Not verified
- UK fluid ounces (28.41 ml) are not offered; "fl oz" is the US fluid ounce, stated in the label and assumptions.
