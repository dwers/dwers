# Verification: data-storage-converter

Checked 2026-12-31. Test file: `tests/data-storage-converter.test.mjs` (19 cases, all PASS). `node tests/check-engine.mjs data-storage-converter`: ok.

## Sources opened (2026-12-31)
- NIST, Prefixes for binary multiples https://www.physics.nist.gov/cgi-bin/cuu/Info/Units/binary.html : kibi 2^10, mebi 2^20, gibi 2^30, tebi 2^40, pebi 2^50 (IEC, 1998); 1 B = 2^3 bit = 8 bit; 1 Kibit = 1024 bit; 1 kbit = 1000 bit; 1 MiB = 1 048 576 B; 1 MB = 1 000 000 B; 1 GiB = 1 073 741 824 B; 1 GB = 1 000 000 000 B.
- NIST SP 811 Chapter 4 https://www.nist.gov/pml/special-publication-811/nist-guide-si-chapter-4-two-classes-si-units-and-si-prefixes : kilo 10^3, mega 10^6, giga 10^9, tera 10^12, peta 10^15; "Alternative definitions of the SI prefixes ... are not permitted", e.g. kilo for 2^10 = 1024.
- Seagate support https://www.seagate.com/support/kb/lacie/why-does-my-hard-drive-report-less-capacity-than-indicated-on-the-drives-label-172191en/ : drives are sold in decimal capacity; Windows uses binary; a 1,000 GB (1 TB) drive shows as 931 GB, 500 GB as 465 GB, 5 TB as 4.54 TB.

## Cases (expected vs engine)
| Case | Expected (source) | Engine |
| --- | --- | --- |
| 1 TB to GiB | 931.3225746 (PY 10^12/2^30; Seagate 931) | 931.32257 GiB |
| 500 GB to GiB | 465.6612873 (PY; Seagate 465) | 465.66129 GiB |
| 5 TB to TiB | 4.5474735 (PY; Seagate 4.54) | 4.5474735 TiB |
| 1 TB to TiB | 0.9094947 (PY) | same |
| 1 GiB / 1 GB / 1 MiB to bytes | 1,073,741,824 / 10^9 / 1,048,576 (NIST) | same |
| 1 byte to bits | 8 (NIST) | 8 bits |
| 1024 bits to KB | 0.128 | 0.128 KB |
| 1 PB to TB, 1 GB to MB | 1,000 (SP 811 prefixes) | 1,000 |
| 10^8 bits to MB | 12.5 (PY) | 12.5 MB |
| 1 PB to bits | 8 x 10^15 (PY) | 8 × 10^15 bits |
| 5 x 10^20 B to TiB | 454,747,350.89 (PY) | 454,747,350 TiB (8 s.f.) |
| 0, blank, 931 note only when mixing families, 10 lines | as expected | same |

## Mismatches and fixes
None. Seagate's figures are binary values cut down (not rounded) to whole numbers, which matches the engine's unrounded results.

## Not verified
Nothing open. Pebibytes (PiB) are not offered because they were not on the requested list; PB is.
