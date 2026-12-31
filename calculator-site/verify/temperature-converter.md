# Verification: temperature-converter

Checked 2026-12-31. Test file: `tests/temperature-converter.test.mjs` (16 cases, all PASS). `node tests/check-engine.mjs temperature-converter`: ok.

## Sources opened (2026-12-31)
- NIST SP 811 Appendix B.9, Temperature https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b9 : "T/K = t/°C + 273.15"; "t/°C = (t/°F − 32)/1.8"; "T/K = (t/°F + 459.67)/1.8"; "T/K = (T/°R)/1.8" (all constants in bold = exact).
- NIST Handbook 44 (2026) Appendix C https://www.nist.gov/document/2026-nist-handbook-44-appendix-c (general tables; listed as background).

## Cases (expected vs engine), 2 decimals unless stated
| Case | Expected (source) | Engine |
| --- | --- | --- |
| 37 °C to °F | 98.6 (PY) | 98.6 °F |
| −40 °C to °F | −40 (SP 811) | −40 °F |
| 0 °C to K | 273.15 (SP 811) | 273.15 K |
| 451 °F to °C | 232.7777… (PY) | 232.78 °C |
| 0 °F to K | 255.3722… (PY) | 255.37 K |
| 1000 °C to °R | 2,291.67 (PY) | 2,291.67 °R |
| 491.67 °R to °C | 0 (PY) | 0 °C |
| 0 K to °F | −459.67 (SP 811) | −459.67 °F |
| −10 °C to °F | 14 (PY) | 14 °F |
| 1e9 °C to °F | 1,800,000,032 (PY) | same |
| 37.5 °C to °F, whole degrees | 99.5 → 100 | 100 °F |
| −300 °C | −508 °F plus below-absolute-zero warning | same |
| −273.15 °C | 0 K, no warning | same |
| blank | friendly message | same |

## Mismatches and fixes
None.

## Not verified / notes
- Rounding of exact halves uses JavaScript toFixed, which can round a few binary-inexact halves (e.g. x.xx5) down; differences are below the shown precision of the next decimal.
- Inputs beyond ±1e12 are refused with a message (no real use; keeps output tidy).
