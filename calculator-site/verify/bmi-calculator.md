# Verification: bmi-calculator

Checked 2026-12-31. Test file: `tests/bmi-calculator.test.mjs` (10 cases, all PASS).

## Sources opened (2026-12-31)
- CDC Adult BMI Categories https://www.cdc.gov/bmi/adult-calculator/bmi-categories.html : categories (under 18.5; 18.5 to <25; 25 to <30; 30 to <35 class 1; 35 to <40 class 2; 40+ class 3) and the weight table for 5 ft 9 in.
- CDC Calculating BMI https://www.cdc.gov/growth-chart-training/hcp/using-bmi/calculating-bmi.html : kg/m², and lb/in² x 703.
- NHLBI Aim for a healthy weight https://www.nhlbi.nih.gov/health/heart-healthy-living/healthy-weight : healthy 18.5 to 24.9; waist >35 in women, >40 in men.
- WHO Obesity and overweight fact sheet https://www.who.int/News-Room/Fact-Sheets/Detail/Obesity-and-Overweight : overweight ≥25, obesity ≥30, kg/m².
- NIST Handbook 133 Appendix E https://www.nist.gov/document/2027-hb-133-appendix-e : 1 in = 2.54 cm exactly, 1 lb = 0.45359237 kg exactly.
- Calculator.net BMI https://www.calculator.net/bmi-calculator.html : 5 ft 10 in, 160 lb -> BMI 23.0, BMI Prime 0.92, healthy 128.9-174.2 lb (it uses 25 as the top; we use 24.9, so our top differs by design).

## Cases (expected vs engine)
| Case | Expected | Engine |
| --- | --- | --- |
| CN 5'10", 160 lb | BMI 23.0 (22.957), Prime 0.92, low 128.9 lb; high at 24.9 = 173.54 lb (Python) | 22.957, 0.92, 128.93, 173.54 |
| CDC 5'9" table, 124/125/168/169/202/203/236/237/270/271 lb | the CDC category of each row | all match (BMI rounded to 1 decimal first; e.g. 169 lb = 24.957 -> 25.0 overweight, as CDC lists) |
| 175 cm, 70 kg | 22.857 (Python) | 22.857 |
| 180 cm, 50 kg | 15.43; gain 9.94 kg (Python) | 15.43; "Gain 9.9 kg" |
| 165 cm, 150 kg | 55.10; 50.37-67.79 kg; lose 82.21 kg (Python) | same |
| 69 in in the feet box | same as 5 ft 9 in | same |
| 1.75 typed in cm box | read as metres, 22.857 | 22.857 |
| 200 cm, 400 kg | 100.0 plus check-units note | same |
| Blank / zero / text | dash and "Enter your..." | same |

## Mismatches and fixes
- The very-large-BMI warning first used "> 100", which missed exactly 100; changed to "> 90 or < 10".

## Not verified
- The original BMI Prime paper (Gupta, PubMed 16768059) could not be read: the fetch service's rate limit for pubmed.ncbi.nlm.nih.gov, not a site refusal. The definition (BMI / 25) was taken from Calculator.net's page text.
- WHO's own full classification table page was not found; the WHO fact sheet confirms 25 and 30, and the CDC page gives the 35 and 40 class cut-offs (the same as WHO's).
