# Verification: ohms-law-calculator

Checked 2026-12-31. Test file: `tests/ohms-law-calculator.test.mjs` (11 cases, all PASS).

## Sources opened (2026-12-31)
- NIST SP 330 Section 2 https://www.nist.gov/pml/special-publication-330/sp-330-section-2 : Table 4 gives ohm = V/A, volt = W/A, watt = J/s. These give V = I x R and P = V x I; the other forms are algebra.

## Cases (expected vs engine)
Expected values from separate python3 one-liners (commands in the test file).
| Case | Expected | Engine |
| --- | --- | --- |
| 12 V, 6 Ω | 2 A, 24 W | same |
| 5 V, 25 mA | 200 Ω, 0.125 W | same |
| 120 V, 1500 W | 12.5 A, 9.6 Ω | same |
| 2 mA, 4.7 kΩ | 9.4 V, 0.0188 W | same |
| 10 A, 2.3 kW | 230 V, 23 Ω | same |
| 220 Ω, 0.25 W | 7.416198 V, 0.033710 A | same |
| 11 kV, 2 MΩ | 5.5 mA, 60.5 W | same |
| 230 V, 2000 W | 8.695652 A, 26.45 Ω | same |
| Headline | current, unit A | same |
| Blank / 0 / negative / text | '–' and a message | same |
| 1e16 V on 1 Ω | refused | refused |

## Mismatches and fixes
None.

## Not verified
- No independent calculator page was opened; the checks are python3 computations of the exact formulas. AC circuits with reactance (power factor) are out of scope and stated as an assumption.
