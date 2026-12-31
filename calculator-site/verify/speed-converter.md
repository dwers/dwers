# Verification: speed-converter

Checked 2026-12-31. Test file: `tests/speed-converter.test.mjs` (15 cases, all PASS). `node tests/check-engine.mjs speed-converter`: ok.

## Sources opened (2026-12-31)
- NIST SP 811 Appendix B.8 https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8 : mile per hour 4.4704 E-01 m/s (exact) and 1.609 344 km/h (exact); knot 5.144 444 E-01 m/s; foot per second 3.048 E-01 m/s (exact).
- NIST Handbook 44 (2026) Appendix C https://www.nist.gov/document/2026-nist-handbook-44-appendix-c : nautical mile 1 852 m, mile 1.609 344 km.
- NASA Glenn https://www.grc.nasa.gov/WWW/BGH/sound.html : a² = R × T × gamma (no numeric values on the page).
- Univ. of Sydney page hosted at Cambridge https://www-mdp.eng.cam.ac.uk/web/library/enginfo/aerothermal_dvd_only/aero/atmos/atmos.html : ISA sea level 15 °C (288.2 K), speed of sound 340.3 m/s, gamma 1.40, R 287.1.
- Aerospaceweb https://aerospaceweb.org/question/atmosphere/q0160.shtml : sea-level standard speed of sound 761 mph (1,224 km/h) at 15 °C.

## Cases (expected vs engine)
| Case | Expected (source) | Engine |
| --- | --- | --- |
| 100 km/h to mph | 62.1371192 (PY) | 62.137119 mph |
| 1 mph to km/h, m/s | 1.609344, 0.44704 (SP 811) | same |
| 1 knot to m/s, km/h | 0.5144444 (SP 811), 1.852 (PY) | 0.51444444, 1.852 |
| 10 m/s to km/h | 36 | 36 |
| 60 mph to ft/s | 88 (PY) | 88 |
| Mach 1 to m/s | 340.3 (ISA page, rounded) | 340.294 |
| Mach 1 to mph | 761 (Aerospaceweb, rounded) | 761.216 |
| Mach 1 to km/h | 1,225.0584 (PY 340.294 x 3.6) | same |
| 299,792,458 m/s to Mach | 880,980.734 (PY) | 880,980.73 |
| 0, blank, Mach note, 5 lines | as expected | same |

## Mismatches and fixes
- Aerospaceweb gives 1,224 km/h; 340.294 m/s is 1,225.06 km/h and 761 mph is 1,224.7 km/h, so their km/h figure is a rounded conversion of 761 mph. The test uses their mph figure.

## Not verified
- The exact ICAO figure 340.294 m/s was not read on an ICAO or NASA page; it was computed with python from the ISA constants (gamma 1.4, R 287.05287 J/(kg·K), 288.15 K) = 340.293988 m/s and agrees with the 340.3 m/s and 761 mph published values. Stated in META.assumptions.
