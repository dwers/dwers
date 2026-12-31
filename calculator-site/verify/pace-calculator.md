# Verification: pace-calculator

Checked 2026-12-31. Test file: `tests/pace-calculator.test.mjs` (10 cases, all PASS).

## Sources opened (2026-12-31)
- World Athletics marathon page https://worldathletics.org/disciplines/road/marathon : "26 miles and 385 yards (42.195km)".
- NIST HB44 Appendix B https://nist.gov/document/appendb-09-hb44-finalpdf : 1760 yards = 1 international mile; 1 yard = 0.9144 m, so 1 mile = 1.609344 km.
- Calculator.net pace calculator https://www.calculator.net/pace-calculator.html was opened as an independent check but shows no worked example, so it was not used for a test value.

## Cases (expected from python3, command and outputs in the test file)
| Case | Expected | Engine |
| --- | --- | --- |
| 5K in 25:00 | 5:00 /km, 8:03 /mile, 12 km/h | same |
| 10K in 50:00 | 5:00 /km; 10 splits ending 50:00 | same |
| Marathon at 5:00 /km | 3:30:59; 43 split rows | same |
| Half marathon in 2:00:00 | 5:41 /km, 9:09 /mile | same |
| Marathon at 8:00 /mile | 3:29:45 | same |
| 1 mile in 6:30 | 6:30 /mile, 4:02 /km | same |
| Custom 8 miles in 1:04:00 | 8:00 /mile, 4:58 /km, 12.07 km/h | same |
| Marathon in 3:30:00 | 8:01 /mile | same |
| 100 km in 12 h (very large); 5,000 km | 7:12 /km, 8.33 km/h; splits stepped, max 60 rows | same |
| Blank/zero time, blank pace, blank custom distance | friendly messages | same |

## Mismatches and fixes
None in figures. Two FAQ statements I could not source (typical beginner 5K times, the 1908 Olympic origin) were replaced with figures from the sources.

## Not verified / design notes
- The World Athletics half-marathon page would not open; 21.0975 km is taken as half of 42.195 km.
- The main input is the distance select so the result can appear as soon as a time or pace is typed; the time and pace boxes start empty and the result says what is missing.
