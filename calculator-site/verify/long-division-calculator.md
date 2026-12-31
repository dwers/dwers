# Verification: long-division-calculator

Checked 2026-12-31. Test file: `tests/long-division-calculator.test.mjs` (11 cases, all PASS). Shape check: ok.

## Sources opened (2026-12-31)
- CalculatorSoup Long Division Calculator https://calculatorsoup.com/calculators/math/longdivision.php : 487 ÷ 32 worked step by step (48 ÷ 32 = 1, 48 − 32 = 16, bring down 7, 167 ÷ 32 = 5, 167 − 160 = 7) = 15 R 7. Its first step 4 ÷ 32 = 0 is skipped here (the table starts at the first part that is at least the divisor).
- Inch Calculator Long Division Calculator https://inchcalculator.com/long-division-calculator/ : 75 ÷ 4 = 18 R 3, and 3 ÷ 4 = 0.75 so 18.75.

## Cases (expected vs engine)
| Case | Expected (source) | Engine |
| --- | --- | --- |
| 487 ÷ 32 | 15 R 7 and the steps (CS); 15.21875 (python) | same; mixed 15 7/32 |
| 75 ÷ 4 | 18 R 3, 18.75, steps 7 − 4 = 3 and 35 − 32 = 3 (IC) | same |
| 1 ÷ 7; 22 ÷ 7 to 20 places | 0.(142857); 3.14285714285714285714 (python decimal) | same |
| 2 ÷ 3 to 5 places; 1 ÷ 6 | 0.66667 rounded, 0.66666 digits; 0.1(6) (python decimal) | same |
| 1 ÷ 998001 to 10 places | 0.0000010020 (python decimal) | same; note on 2,997-digit repeat |
| 12.5 ÷ 0.25; 3.75 ÷ 1.5 | 50; 2 R 0.75 (python Fraction) | same |
| −7 ÷ 2; 7 ÷ −2 | −3 R −1; −3 R 1 (python math.trunc) | same |
| 500 nines ÷ 123456789 | remainder 92964555 (python divmod) | same; table cut at 60 steps |
| 0 ÷ 5; 5 ÷ 0 | 0; message | same |
| blank, 1/2, places blank or 99999 | message; 10 places; capped at 1000 | same |

Extra check (not in the test file): 300 random divisions (dividend below 10^9, divisor below 10^4, 0–29 places) compared with python divmod and Decimal quantize (half-up and round-down); all matched.

## Mismatches and fixes
- Repeat detection first stopped computing digits once a cycle was found, so the "digits to N places" line was padded with zeros (1 ÷ 7 showed 0.142857000000); fixed.
- Repeat start was shifted for decimal dividends ending in 0 (0.1 ÷ 0.3 showed 0.3(3)); fixed to 0.(3).
- A blank "Decimal places" box gave 0 places; now defaults to 10.

## Not verified / limits
- Negative numbers use truncated division (remainder has the dividend's sign). Python's own divmod uses floor division, so its remainders differ for negatives; this is stated in the assumptions.
- Limits: 500 digits per number, 1000 decimal places, 60 table rows, repeat search up to 100,000 digits.
