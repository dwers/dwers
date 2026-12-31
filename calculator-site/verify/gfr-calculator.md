# Verification: gfr-calculator

Checked 2026-12-31. Test file: `tests/gfr-calculator.test.mjs` (18 cases, all PASS). New engine.

## Sources opened (2026-12-31)
- National Kidney Foundation, CKD-EPI Creatinine Equation (2021) https://www.kidney.org/professionals/ckd-epi-creatinine-equation-2021 : eGFRcr = 142 × min(Scr/κ, 1)^α × max(Scr/κ, 1)^−1.200 × 0.9938^Age × 1.012 [if female]; κ 0.7 F / 0.9 M; α −0.241 F / −0.302 M; Scr standardized (IDMS) in mg/dL; NKF recommends the race-free equation.
- NIDDK eGFR equations for adults https://www.niddk.nih.gov/research-funding/research-programs/kidney-clinical-research-epidemiology/laboratory/glomerular-filtration-rate-equations/adults : same equation and constants; "serum creatinine µmol/L to mg/dL, divide by 88.4"; ages 18 and older.
- NKF How to classify CKD https://www.kidney.org/how-to-classify-ckd : G1 ≥90 normal or high; G2 60–89 mildly decreased; G3a 45–59 mildly to moderately decreased; G3b 30–44 moderately to severely decreased; G4 15–29 severely decreased; G5 <15 kidney failure; G1/G2 are not CKD without evidence of kidney damage.

## Cases (expected from python3 of the published equation; tolerance 1e-9)
| Case | Expected eGFR | Category | Engine |
| --- | --- | --- | --- |
| F 50, 0.8 mg/dL | 89.70737 (→ 90) | G1 | match |
| M 60, 1.5 mg/dL | 52.96749 | G3a | match |
| F 50, 1.0 mg/dL | 68.63350 | G2 | match |
| M 50, 1.0 mg/dL | 91.69148 | G1 | match |
| F 25, 0.5 mg/dL | 133.40144 | G1 | match |
| F 40, 0.7 mg/dL (= κ) | 112.05431 | G1 | match |
| M 40, 0.9 mg/dL (= κ) | 110.72560 | G1 | match |
| M 65, 150 µmol/L | 44.28402 (→ 44) | G3b | match |
| F 50, 71 µmol/L | 89.28301 | G2 | match |
| M 18, 88.4 µmol/L | 111.88226 | G1 | match |
| F 45, 1.2 mg/dL | 56.88839 | G3a | match |
| F 80, 2.0 mg/dL | 24.78962 | G4 | match |
| M 70, 3.0 mg/dL | 21.66523 | G4 | match |
| F 55, 8.0 mg/dL | 5.48685 | G5 | match |
Also: category from the eGFR rounded to a whole number (0.8 mg/dL F 50 shows 90, G1); blank/0/text creatinine, blank age, 17, 130 give messages; 90 "mg/dL" adds a unit hint; "not medical advice" note.

## Mismatches and fixes
- Guide first said 0.8 mg/dL F 50 gives "about 89" and 1.5 mg/dL M 60 "about 52"; python gives 89.7 and 53.0, so changed to "about 90" and "about 53".

## Not verified
- No independent calculator page with worked numbers was read; python of the NKF/NIDDK equation is the check.
- Rounding to a whole number before choosing the category is this calculator's choice (labs report whole numbers); NKF gives no rounding rule.
