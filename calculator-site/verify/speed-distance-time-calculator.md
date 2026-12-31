# Verification: speed-distance-time-calculator

Checked 2026-12-31. Test file: `tests/speed-distance-time-calculator.test.mjs` (11 cases, all PASS).

## Sources opened (2026-12-31)
- NIST SP 811 Appendix B.8 https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8 : mile = 1.609344 km (exact); mph = 0.44704 m/s (exact) = 1.609344 km/h (exact); km/h = 0.2777778 m/s; knot = 0.5144444 m/s; ft/s = 0.3048 m/s (exact).

## Cases (expected vs engine)
Expected values from python3 one-liners (commands in the test file) and the NIST factors.
| Case | Expected | Engine |
| --- | --- | --- |
| 150 km at 100 km/h | 5,400 s, 1:30:00 | same |
| 120 mi in 2 h 15 min | 53.3333 mph, 85.83168 km/h | same |
| 1 mi in 1 h; 1 nmi in 1 h | 0.44704 m/s, 1.609344 km/h; 0.5144444 m/s | same |
| 90 km/h | 25 m/s | same |
| 60 mph for 45 min | 45 mi, 72.42048 km | same |
| 100 m in 9.58 s | 10.4384 m/s, 37.5783 km/h, 23.3501 mph | same |
| 42.195 km at 12 km/h | 12,658.5 s | same |
| 10 knots for 3 h | 30 nmi, 55.56 km | same |
| 5,000 ft at 20 ft/s | 250 s, 0:04:10 | same |
| 1.496e8 km at 1e6 km/h | 149.6 h (6 d 5:36:00) | same |
| zero / blank / zero speed / negative / faster than light | 0 or message | same |

## Mismatches and fixes
None.

## Not verified
- The nautical mile (1,852 m) row of NIST B.8 was not quoted in my reading; it is consistent with NIST's knot factor 0.5144444 m/s (1,852 / 3,600). No independent calculator page was opened; the checks are exact python arithmetic.
