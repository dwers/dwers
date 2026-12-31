# Verification: ideal-weight-calculator

Checked 2026-12-31. Test file: `tests/ideal-weight-calculator.test.mjs` (10 cases, all PASS).

## Sources opened (2026-12-31)
- Pai & Paloucek 2000, Ann Pharmacother (ResearchGate PDF, link in META) : Devine 1974 (50 / 45.5 kg + 2.3 kg per inch over 5 ft), Robinson 1983 (52 + 1.9 / 49 + 1.7), Miller 1983 (56.2 + 1.41 / 53.1 + 1.36); Robinson's method can subtract per inch below 5 ft.
- Indian Heart Journal 2014, Table 5 https://pmc.ncbi.nlm.nih.gov/articles/PMC4297876/table/tbl5 : Hamwi rule, men 106 lb + 6 lb per inch, women 100 lb + 5 lb per inch.
- ClinCalc https://clincalc.com/Kinetics/IdealBW.aspx : Devine formula and references.
- NHLBI https://www.nhlbi.nih.gov/health/heart-healthy-living/healthy-weight : healthy BMI 18.5-24.9.
- Calculator.net https://www.calculator.net/ideal-weight-calculator.html : same four formulas (Hamwi in rounded kg: 48 + 2.7 / 45.5 + 2.2); default result Robinson 156.5, Miller 155.0, Devine 160.9, Hamwi 165.3 lb, BMI range 128.9-174.2 lb.

## Cases (expected vs engine)
| Case | Expected | Engine |
| --- | --- | --- |
| CN man 5'10" | 156.5 / 155.0 / 160.9 lb (page) | 156.53 / 154.98 / 160.94 |
| Hamwi man 5'10" | 166 lb (IHJ rule; CN's kg form gives 165.3) | 166.0 |
| BMI range 5'10" | 128.9 lb low (page); 173.5 lb at 24.9 (Python) | 128.9 – 173.5 lb |
| Man 177.8 cm, kg | 71.0 / 70.3 / 73.0 / 75.296 kg (Python) | same |
| Woman 165 cm | 57.433 / 59.846 / 56.909 / 56.610 kg; BMI 50.4-67.8 (Python) | same |
| Woman 4'10" | 45.6 / 50.38 / 40.9 kg + note (Pai rule, Python) | same |
| Man 200 cm | 87.606 / 82.624 / 93.102 / 99.083 kg (Python) | same |
| 70 in feet box; blank/zero | same as 5'10"; dash | same |

## Mismatches and fixes
- Hamwi: Calculator.net's 165.3 lb (rounded kg coefficients) vs 166.0 lb with the original pound rule. Kept the original pound rule and said so in META.assumptions.
- BMI range top: Calculator.net uses 25 (174.2 lb); we use 24.9 (NHLBI), giving 173.5 lb. Intended.

## Not verified
- Hamwi's 1964 original publication and Devine's 1974 article were not opened; their coefficients come from the review and journal table above.
- No formula has an official extension below 5 ft; the calculator subtracts per inch and warns.
