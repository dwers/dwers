# Verification: hex-calculator

Checked 2026-12-31. Test file: `tests/hex-calculator.test.mjs` (11 cases, all PASS). Shape check: ok.

## Sources opened (2026-12-31)
- Calculator.net Hex Calculator https://www.calculator.net/hex-calculator.html : 8AB + B78 = 1423, 5DC − 3AF = 22D, FA × C3 = BE6E, FACE ÷ 12 = DEF, 2AA = 682 and 1024 = 4132 by place values, 1500 = 5DC. (The fetched text ran the addition digits together as "18 1A B"; the operands were read as 8AB and B78, which python confirms give 1423.)
- Wikipedia, Two's complement https://en.wikipedia.org/wiki/Two%27s_complement : invert and add 1; N-bit range.

## Cases (expected vs engine)
| Case | Expected (source) | Engine |
| --- | --- | --- |
| 8AB + B78 | 1423 (CN; python hex) | same |
| 5DC − 3AF | 22D (CN) | same |
| fa × c3 | BE6E (CN) | same |
| FACE ÷ 12 | DEF r 0 (CN; python divmod) | same |
| 2AA → decimal; 1024 | 682 with 512 + 160 + 10; 4132 (CN) | same |
| 1500 → hex | 5DC, remainders 12 (C), 13 (D), 5 (CN) | same |
| 1 − 2 in 16 bits; −100 hex in 32 bits | FFFF; FFFFFF00 (python format) | same |
| DEADBEEF ÷ FF | DF8D4C r 3B (python) | same |
| 500 F's + 1 | 1 and 500 zeros (python) | same |
| 123456789012345678901234567890 → hex | 18EE90FF6C373E0EE4E3F0AD2 (python hex) | same |
| bad digits, blanks, ÷ 0 | message | same |

## Mismatches and fixes
None.

## Not verified / limits
- Same limits as the binary calculator: signed magnitude input, 2000 hex digits, 600 decimal digits, 59 table steps.
- binary-calculator.js and hex-calculator.js were produced from one shared template (/tmp script, not kept in the project), so a fix to one needs the same fix in the other.
