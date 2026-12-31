# Verification: heat-index-calculator

Checked 2026-12-31. Test file: `tests/heat-index-calculator.test.mjs` (11 cases, all PASS).

## Sources opened (2026-12-31)
- NOAA/NWS WPC, The Heat Index Equation https://www.wpc.ncep.noaa.gov/html/heatindex_equation.shtml (and its body page heatindex_equationbody.html): simple formula 0.5{T + 61 + (T-68)1.2 + RH 0.094}; "computed first and the result averaged with the temperature. If this heat index value is 80 degrees F or higher, the full regression equation along with any adjustment ... is applied"; 9-term Rothfusz regression; subtract [(13-RH)/4]√{[17-|T-95|]/17} if RH < 13% and 80 ≤ T ≤ 112 °F; add [(RH-85)/10][(87-T)/5] if RH > 85% and 80 ≤ T ≤ 87 °F.
- NWS Amarillo https://www.weather.gov/ama/heatindex : Caution 80-90, Extreme Caution 90-103, Danger 103-124, Extreme Danger 125+ °F; 100 °F/55% = 124 °F; 100 °F/15% = 96 °F; regression error ±1.3 °F; sun adds up to 15 °F.
- NWS Tulsa https://www.weather.gov/tsa/heatindex : full chart, 80-110 °F by 40-100% RH (its legend uses older cut-offs 90/105/130).

## Cases (expected vs engine)
| Case | Expected | Engine | From |
| --- | --- | --- | --- |
| 100 °F, 55% | 124 °F, Danger | 123.64 | NWS AMA |
| 100 °F, 15% | 96 °F | 95.85 | NWS AMA |
| 8 chart cells (110/40 ... 92/65) | chart ±1.3 °F | within | NWS TSA |
| 90 °F, 50% | 94.5969 | same | python |
| 70 °F, 50% (simple) | 69.05 | same | python |
| 82 °F, 95% (humid adj.) | 93.9722 | same | python |
| 105 °F, 5% (dry adj.) | 96.8712 | same | python |
| 35 °C/60%, 30 °C/70% | 45.050 °C, 35.038 °C | same | python |
| 0 °C, 50% | -2.639 °C + note | same | python |
| levels | Caution; 120/80 Extreme danger + beyond-chart note | same | NWS AMA |
| blank / RH > 100 / silly T | message | same | — |

I also checked the whole Tulsa chart in python: 141 of 150 cells round to the chart value; the 9 others differ by 1-2 °F, all at very high humidity (where the humid adjustment applies, which the original Steadman chart does not) or at 90 °F/45% (regression error).

## Mismatches and fixes
None in the engine. Description shortened to pass the 160-character check.

## Not verified
- The WPC wording "computed first and the result averaged with the temperature" can be read two ways. The engine treats the simple formula as written (it already averages Steadman's estimate with T) and compares that value with 80 °F. NCAR's NCL function appears to average it with T a second time (its example 80 °F/40% gives 79.79 °F; this engine gives 79.58 °F). I could not open NWS's own calculator code to settle it; the difference only affects values just under 80 °F.
- The NWS levels changed over time; the engine uses the current weather.gov (Amarillo) cut-offs.
