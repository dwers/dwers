# Verification: healthy-weight-calculator

Checked 2026-12-31. Test file: `tests/healthy-weight-calculator.test.mjs` (12 cases, all PASS).

## Sources opened (2026-12-31)
- NHLBI https://www.nhlbi.nih.gov/health/heart-healthy-living/healthy-weight : healthy BMI 18.5 to 24.9.
- CDC Adult BMI Categories https://www.cdc.gov/bmi/adult-calculator/bmi-categories.html : healthy weight 18.5 to below 25; at 5 ft 9 in, 125 to 168 lb.
- CDC Calculating BMI https://www.cdc.gov/growth-chart-training/hcp/using-bmi/calculating-bmi.html : formulas.
- NIST Handbook 133 Appendix E : exact inch and pound.
- Calculator.net BMI https://www.calculator.net/bmi-calculator.html : 5 ft 10 in healthy from 128.9 lb.

## Cases (expected vs engine)
| Case | Expected | Engine |
| --- | --- | --- |
| CDC 5'9" | 125-168 lb (page, whole lb) | 125.28 – 168.62 |
| CN 5'10" low | 128.9 lb (page) | 128.93 |
| 175 cm | 56.656 – 76.256 kg (Python); text "56.7 – 76.3 kg" | same |
| 170 cm, kg and lb | 53.465 – 71.961 kg; 117.870 – 158.647 lb (Python) | same |
| 5'9", 200 lb | BMI 29.535; 31.384 lb above (Python) | same |
| 5'9", 110 lb | 15.277 lb below (Python) | same |
| 160 cm, 80 kg | BMI 31.25; 16.256 kg above (Python) | same |
| 170 cm, 65 kg | within | within |
| 210 cm, 200 kg | top 109.809; 90.191 above (Python) | same |
| Weight blank/zero; height blank/zero | range only; dash | same |

## Mismatches and fixes
None. (CDC's table top of 168 lb is whole pounds with BMI rounded; the exact 24.9 limit is 168.6 lb.)

## Not verified
Nothing outstanding; the range is a direct use of the NHLBI/CDC cut-offs.
