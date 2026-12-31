# Verification: volume-converter

Checked 2026-12-31. Test file: `tests/volume-converter.test.mjs` (18 cases, all PASS). `node tests/check-engine.mjs volume-converter`: ok.

## Sources opened (2026-12-31)
- NIST Handbook 44 (2026) Appendix C https://www.nist.gov/document/2026-nist-handbook-44-appendix-c : gallon = 231 cubic inches (exactly); liquid quart = 57.75 in³ (exactly); liquid pint = 28.875 in³ (exactly); cup = 8 fluid ounces (exactly); tablespoon = 3 teaspoons (exactly); British gallon = 160 British fluid ounces (exactly); Section 4 ml values: fl oz 29.573 53, pint 473.176 5, quart 946.352 9, cubic inch 16.387 064.
- NIST SP 811 Appendix B.8 https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8 : gallon (Imperial) 4.546 09 E-03 m³ (exact); gallon (U.S.) 3.785 412 E-03; ounce US fluid 2.957 353 E-05; cup 2.365 882 E-04; tablespoon 1.478 676 E+01 ml; teaspoon 4.928 922 ml; cubic foot 2.831 685 E-02; cubic inch 1.638 706 E-05 (all rounded forms of the exact values used).
- UK Weights and Measures Act 1985 Sch. 1 https://www.legislation.gov.uk/ukpga/1985/72/schedule/1 : GALLON = 4.54609 cubic decimetres; pint 0.568 261 25 dm³; fluid ounce = 1/20 pint.

## Cases (expected vs engine)
| Case | Expected (source) | Engine |
| --- | --- | --- |
| 1 L to US gal | 0.26417205236 (PY) | 0.26417205 US gal |
| 1 US gal to L / cu in | 3.785411784 / 231 (HB44) | same |
| 1 US qt to cu in | 57.75 (HB44) | same |
| 1 US cup to US fl oz / ml | 8 (HB44) / 236.5882365 (PY) | 8 / 236.58824 ml |
| 1 US tbsp to tsp | 3 (HB44) | 3 |
| 1 US fl oz to ml | 29.57353 (HB44) | 29.57353 ml |
| 1 UK gal to UK fl oz | 160 (HB44) | 160 |
| 1 UK pt to ml | 568.26125 (UK Act) | same |
| 1 UK pt to US pt | 1.2009499255 (PY) | 1.2009499 |
| 1 m³ to cu ft | 35.3146667215 (PY) | 35.314667 |
| 10^9 m³ to US gal | 264,172,052,358 (PY) | 264,172,050,000 (8 s.f.) |
| 1 cm³ to ml, 0, blank, US/UK note, 15 lines | as expected | same |

## Mismatches and fixes
None.

## Not verified
Nothing open. US dry measures are not included (stated in assumptions).
