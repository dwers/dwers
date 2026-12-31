# Verification: number-base-converter-calculator

Checked 2026-12-31. Test file: `tests/number-base-converter-calculator.test.mjs` (11 cases, all PASS). Shape check: ok.

## Sources opened (2026-12-31)
- Chortle (CCSU) Assembly Tutorial ch. 29 https://chortle.ccsu.edu/AssemblyTutorial/Chapter-29/ass29_13.html : 0.625 → 0.101 by repeated doubling (1.25, 0.5, 1.0).
- Chortle (CCSU) https://chortle.ccsu.edu/AssemblyTutorial/Chapter-29/ass29_15.html : 0.1 → 0.00011001100..., the pattern 0011 repeats forever.
- Wikipedia, Base36 https://en.wikipedia.org/wiki/Base36 : digits 0–9 and A–Z; 2147483647 = ZIK0ZJ; 9223372036854775807 = 1Y2P0IJ32E8E7.
- (University of Maryland CMSC311 notes on repeating fractions were opened but the fetched page stopped before its example, so they are not used.)

## Cases (expected vs engine)
| Case | Expected (source) | Engine |
| --- | --- | --- |
| 0.625 → base 2 | 0.101 and the three doubling steps (Chortle) | same |
| 0.1 → base 2, 20 digits | 0.0(0011) (Chortle); cut off 0.00011001100110011001 and rounded …1010 (python Fraction, round) | same |
| 2147483647 ↔ base 36; 2^63 − 1 → base 36 | ZIK0ZJ; 1Y2P0IJ32E8E7 (Wikipedia; python int(s, 36)) | same |
| 255.625 → base 2; FF.8 hex → octal | 11111111.101; 377.4 = 255.5 (python) | same |
| 0.1 → base 3; 0.1 (base 7) → decimal | 0.(0022), 0.00220022; 0.(142857) (python Fraction) | same |
| 3.141592653589793 → hex, 13 digits | 3.243F6A8885A2F (python Fraction) | same |
| −101.11 (base 2) | −5.75 (python) | same |
| 300 sevens (octal) → hex | 225 F's (python) | same |
| 0.9999 → base 2, 3 places | rounds to 1.000; cut off 0.111 | same |
| 0; 42 base 10 → 10; 0 places | 0; 42; 0 | same |
| blank, bad digit, 1/2, 1.2.3, base 1 or 37, blank bases, comma | message | same |

## Mismatches and fixes
- With target base 10 the summary repeated the decimal value; the extra decimal line is now shown only when neither base is 10.

## Not verified / limits
- Rounding is half up on the size; ties (such as 0.5 into base 3) round up.
- Limits: 1000 input digits, 1000 output fractional digits, repeat search up to 100,000 digits; the working table shows up to 30 division and 29 multiplication steps.
