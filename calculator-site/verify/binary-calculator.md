# Verification: binary-calculator

Checked 2026-12-31. Test file: `tests/binary-calculator.test.mjs` (11 cases, all PASS). Shape check: ok.

## Sources opened (2026-12-31)
- Calculator.net Binary Calculator https://www.calculator.net/binary-calculator.html : addition example ending in 100100, 10111 × 11 = 1000101, 10101 ÷ 11 = 111, 10010 = 18 and 10111 = 23 by place values. The page has no two's complement section.
- Wikipedia, Two's complement https://en.wikipedia.org/wiki/Two%27s_complement : invert the bits and add 1; N-bit range −2^(N−1) to 2^(N−1) − 1; −5 in 8 bits = 1111 1011; −1 = 1111 1111; −128 = 1000 0000.

## Cases (expected vs engine)
| Case | Expected (source) | Engine |
| --- | --- | --- |
| 10111 + 1101 | 100100 (CN; python bin) | 100100, decimal 36 |
| 10111 × 11 | 1000101 (CN) | same |
| 10101 ÷ 11 | 111 r 0 (CN) | same |
| 10010 → decimal; 10111 | 18 with place values; 23 (CN) | same |
| 18 → binary | 10010, remainders 0,1,0,0,1 (python bin) | same |
| 101 − 1010 | −101; 8-bit 1111 1011 (Wikipedia −5) | same |
| −128, −1 in 8 bits; 128; −1 in 64 bits | 1000 0000, 1111 1111, does not fit, 64 ones (Wikipedia; python format) | same |
| 110111 ÷ 101; 1111 ÷ 100 | 1011 r 0; 11 r 11 (python divmod) | same |
| 1000 ones × (1011 × 200) | 1800 bits, first/last 10 bits (python) | same |
| 0b1011 0110 + 0 | 10110110 = 182 | same |
| bad digits, decimals, blanks, ÷ 0 | message | same |

## Mismatches and fixes
None.

## Not verified / limits
- Negative inputs are typed with a minus sign (signed magnitude); a typed bit pattern is not read as two's complement.
- Limits: 2000 binary digits per number, 600 digits for decimal input; conversion tables show at most 59 steps.
