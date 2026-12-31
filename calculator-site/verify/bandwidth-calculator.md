# Verification: bandwidth-calculator

Checked 2026-12-31. Test file: `tests/bandwidth-calculator.test.mjs` (11 cases, all PASS).

## Sources opened (2026-12-31)
- NIST binary prefixes https://physics.nist.gov/cuu/Units/binary.html : kilobit = 1000 bits, kibibit = 1024 bits, MB = 1,000,000 B, MiB = 1,048,576 B, GiB = 1,073,741,824 B, byte = 8 bits.
- Omni Calculator bandwidth https://www.omnicalculator.com/other/bandwidth : 10 Mbps = 1.25 MB/s; 100 Mbps = 12.5 MB/s; time = bytes x 8 / bit rate.
- GIGACalculator download time https://www.gigacalculator.com/calculators/download-time-calculator.php : table of times, which uses binary sizes.
- Calculator.net bandwidth calculator https://www.calculator.net/bandwidth-calculator.html was opened but shows no example numbers in its text.

## Cases (expected vs engine)
| Case | Expected | Engine | From |
| --- | --- | --- | --- |
| 1 GB / 1 GiB at 100 Mbps | 80 s / 85.899 s | same | python |
| 100 and 10 Mbps in MB/s | 12.5, 1.25 | same | Omni |
| 200 GiB at 100 Mbps | 4 h 46 min | 286.33 min | GIGA |
| 1 TiB at 1 Gbps | 2 h 27 min | 146.60 min | GIGA |
| 2 GiB at 50 Mbps | 6 min | 5.73 min | GIGA |
| 700 MB at 10 MB/s | 70 s | same | python |
| 4.7 GB in 10 min; 50 GB in 2 h | 62.667, 55.556 Mbps | same | python |
| 100,000 views x 2 MB | 200 GB, 0.6173 Mbps | same | python |
| 5M views x 500 KB x 1.5 | 3,750 GB, 11.574 Mbps | same | python |
| 1,000 TB at 10 kbps | 8e11 s | same | python |
| zero / blank / negative | 0 s or message | same | — |

## Mismatches and fixes
None.

## Not verified
- The 30-day month for website bandwidth and the optional safety factor are conventions I chose (stated in META.assumptions), not taken from a standard.
- Protocol overhead is not modelled; results are best-case line-rate times.
