# Verification: weight-converter

Checked 2026-12-31. Test file: `tests/weight-converter.test.mjs` (16 cases, all PASS). `node tests/check-engine.mjs weight-converter`: ok.

## Sources opened (2026-12-31)
- NIST Handbook 44 (2026) Appendix C https://www.nist.gov/document/2026-nist-handbook-44-appendix-c : avoirdupois pound = 453.592 37 g (exactly); ounce 28.349 523 125 g; troy ounce 31.103 476 8 g; metric carat = 200 mg (exactly); short ton = 2 000 lb (exactly); long ton = 2 240 lb (exactly); 14 lb = 1 stone (British table).
- NIST SP 811 Appendix B.8 https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8 : carat metric 2.0 E-04 kg (exact); ton long 1.016 047 E+03 kg, ton short 9.071 847 E+02 kg, ounce troy 3.110 348 E-02 kg (rounded forms of the exact values used).
- UK Weights and Measures Act 1985 Sch. 1 https://www.legislation.gov.uk/ukpga/1985/72/schedule/1 : POUND = 0.453 592 37 kg; stone = 14 pounds; ton = 2240 pounds; OUNCE TROY = 0.031 103 476 8 kg; carat (metric) = 1/5 gram. (The page says Schedule 1 is to be omitted by 2025 c. 20 s. 11(3); the unit values are unchanged and match NIST.)

## Cases (expected vs engine)
| Case | Expected (source) | Engine |
| --- | --- | --- |
| 1 kg to lb | 2.2046226218 (PY 1/0.45359237) | 2.2046226 lb |
| 1 lb to g | 453.59237 (HB44) | 453.59237 g |
| 1 st to lb / kg | 14 / 6.35029318 (UK, PY) | 14 lb / 6.3502932 kg |
| 1 kg to oz | 35.273961950 (PY) | 35.273962 oz |
| 1 troy oz to oz | 1.0971428571 (PY) | 1.0971429 oz |
| 5 ct to g | 1 (HB44) | 1 g |
| 1 US ton to UK ton | 0.8928571429 (2000/2240) | 0.89285714 UK ton |
| 1 UK ton to t (12 s.f.) | 1.0160469088 (PY) | 1.0160469088 t |
| 1,000,000 t to US tons | 1,102,311.3109 (PY) | 1,102,311.3 US ton |
| 1 mg to oz | 3.5273962e-5 (PY) | 0.000035273962 oz |
| 0, 0.3 kg to g, blank, negative | 0 / 300 / message / message | same |

## Mismatches and fixes
None.

## Not verified
Nothing open. All factors are exact legal definitions.
