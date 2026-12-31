# Verification: horsepower-calculator

Checked 2026-12-31. Test file: `tests/horsepower-calculator.test.mjs` (12 cases, all PASS).

## Sources opened (2026-12-31)
- NIST SP 811 Appendix B.8 https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8 : hp (550 ft·lbf/s) = 745.6999 W; metric hp = 735.4988 W; electric hp = 746 W (exact); lbf·ft = 1.355818 N·m. The engine builds these from the exact definitions (ft 0.3048 m, lb 0.45359237 kg, g 9.80665 m/s²).
- AJ Design https://www.ajdesigner.com/horsepower-from-torque/ : HP = T x RPM / 5252, 5252.113 = 33,000/2π; examples 350 lb-ft @ 4,000 = 266.6 hp, 1,050 lb-ft @ 1,800 = 359.9 hp.
- HowStuffWorks https://auto.howstuffworks.com/question622.htm : 300 lb-ft @ 4,000 rpm = 228 hp.

## Cases (expected vs engine)
| Case | Expected | Engine | From |
| --- | --- | --- | --- |
| 350 lb-ft, 4,000 rpm | 266.6 hp | 266.56 | AJ Design |
| 1,050 lb-ft, 1,800 rpm | 359.9 hp | 359.86 | AJ Design |
| 300 lb-ft, 4,000 rpm | 228 (228.48) hp | 228.48 | HowStuffWorks |
| same, exact | 228.4795 hp, 170.3771 kW, 231.6484 PS | same | python |
| 400 N·m, 6,000 rpm | 337.0356 hp, 251.3274 kW | same | python |
| 100 kW | 134.1022 hp, 135.9622 PS | same | python/NIST |
| 1 hp, 1 PS, 1 electric hp in W | 745.6999, 735.4988, 746 | same | NIST |
| 200 hp @ 5,000 rpm | 210.08 lb-ft, 284.84 N·m | 210.0845, 284.8364 | AJ formula / python |
| 5 electric hp @ 1,750 rpm | 20.3536 N·m | same | python |
| 2,000 lb-ft @ 100,000 rpm | 38,079.91 hp | same | python |
| 500 lb-ft @ 5,252 rpm | 500 hp | 499.99 | identity |
| zero / blank / negative / huge | 0 or message | same | — |

## Mismatches and fixes
None. Published examples use 5252; the engine uses 5252.113, a 0.002% difference inside the stated tolerance.

## Not verified
- Boiler, water and UK horsepower are not offered. Crank vs wheel horsepower (drivetrain loss) is not modelled.
