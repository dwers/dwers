# Verification: voltage-drop-calculator

Checked 2026-12-31. Test file: `tests/voltage-drop-calculator.test.mjs` (11 cases, all PASS).

## Sources opened (2026-12-31)
- NEC 2017 Chapter 9 (course copy) https://www.lorisweb.com/CMGT235/DIS26/Chapter%209%20NEC%202017.pdf : Table 8, all sizes 18 AWG to 2000 kcmil, circular mils, mm², DC resistance at 75 °C (ohm/kFT) for uncoated copper and aluminum, solid and stranded; Note 2: R2 = R1[1 + alpha(T2 - 75)], alpha Cu 0.00323, Al 0.00330.
- Abbreviated Table 8 https://ohiocertificate.com/wp-content/uploads/2022/05/Chapter-9-Table-8-Abreviated.pdf : stranded 14 AWG to 2000 kcmil, every value matches the first copy.
- Mike Holt voltage drop calculations https://www.mikeholt.com/technical-voltage-drop-calculations-part-one.php : formulas 2KQID/CM and 1.732KQID/CM, K 12.9 Cu / 21.2 Al, worked examples.
- EE Power NEC basics part 1 https://eepower.com/technical-articles/national-electrical-code-basics-computing-voltage-drop-in-branch-circuits-and-feeders-part-1/ : 210.19(A) and 215.2(A)(1) informational notes (3% branch or feeder, 5% total); example 2.

## Cases (expected vs engine)
| Case | Expected | Engine | From |
| --- | --- | --- | --- |
| 12 AWG Cu, 16 A, 100 ft, 120 V | 6.336 V, 5.28% (Holt: 6.4 V with 2 ohm/kft) | 6.336 V, 5.28% | Holt + python |
| 6 AWG Cu, 44 A, 160 ft, 240 V | 6.9 V, 2.9% | 6.913 V, 2.88% | Holt |
| 1 AWG Al, 3-ph, 100 A, 80 ft, 208 V | 3.5 V, 1.7% | 3.506 V, 1.69% | Holt |
| 10 AWG solid Cu, 14 A, 60 m, 240 V | 6.669 V (python, Table 8); EE Power 6.69 V with 3.984 ohm/km | 6.669 V | python + EE Power |
| DC 14 AWG solid, 10 A, 20 ft, 12 V | 1.228 V, 10.23% | same | python |
| 4/0 Al, 3-ph, 150 A, 300 ft, 480 V | 7.794 V, 1.62% | same | python |
| 12 AWG Cu at 20 °C | 5.2104 V | same | python, Note 2 |
| custom 2.5 mm² Cu, 10 A, 30 m, 230 V | 5.147 V | same | python, K = 12.9 |
| Smallest size for 3% (case 1) | 8 AWG | 8 AWG | Table 8 by hand |
| zero, blank, negative, huge | 0 V / message | same | — |

## Mismatches and fixes
None. Holt's 6.4 V uses a rounded 2 ohm/kft; the engine uses Table 8's 1.98.

## Not verified
- I could not open the official NFPA 70 text; Table 8 values come from two course copies (2017 edition) that agree with each other. Table 8 resistances have been the same in recent editions as far as I can tell, but the 2023/2026 tables were not opened.
- The NEC informational note wording was read through EE Power and Mike Holt summaries, not the NFPA text, and note numbering varies by edition.
- The custom mm² size is an estimate from K, not an IEC 60228 value. AC reactance (Table 9) is not included.
