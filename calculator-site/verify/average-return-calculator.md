# Verification: average-return-calculator

Checked 2026-12-31. Test file: `tests/average-return-calculator.test.mjs` (15 cases, all PASS). Engine started by an earlier helper; kept its formulas, replaced one source link that had not been opened with the SEC filing that was, and let the starting value be 0 (allowZero) so an account opened by its first deposit works.

## Sources opened (2026-12-31)
- Microsoft Support, XIRR function https://support.microsoft.com/en-us/office/xirr-function-de1242ec-6477-445b-b11b-a303ad9adc9d : 365-day year; worked example result 0.373362535.
- Nasdaq glossary, dollar-weighted rate of return https://www.nasdaq.com/glossary/d/dollar-weighted-rate-of-return : "also called the internal rate of return".
- SEC EDGAR, Form N-1A filing (Institutional Investor Trust) https://www.sec.gov/Archives/edgar/data/0001493561/000149356110000007/iit100903n1a.htm : average annual total return P(1+T)^n = ERV.

## Cases (expected vs engine)
| Case | Expected | Engine | From |
| --- | --- | --- | --- |
| 10, -5, 20 | arith 8.333333%, geo 7.836515%, end $12,540, SD 12.583057% | same | python3 statistics |
| 50, -50 | 0%, -13.397460%, $7,500 | same | python3 |
| 25 -10 15 30 -20 5 | 7.5%, 5.928340%, SD 19.685020% | same | python3 |
| 7 | 7%, 7%, SD 0 | same | python3 |
| 0, 0, 0 (start 0) | 0%, no end value line | same | python3 |
| -100, 10 | geo -100%, arith -45%, note | same | python3 |
| 1000, 1000 on $1bn | geo 1000%, $121bn | same | python3 |
| 30 x 3.5% | 3.5%, 30 rows | same | python3 |
| blank / junk | friendly message; "abc" ignored with note | same | rule |
| Microsoft XIRR example as account | 37.3362535% | 37.33625% (tol 1e-4 points) | Microsoft |
| 10,000 -> 11,000 over 2024 (366 days) | 9.971359% | same | python3 bisection |
| deposit 5,000 mid-2024, end 17,000 | 7.056231% | same | python3 bisection |
| start 0, two deposits, end 3,300 | 14.014217% | same | python3 bisection |
| $1bn -> $2.5bn over 10 years | 9.587576% | same | python3 bisection |
| missing/reversed/invalid dates, flow outside period, no money in | friendly messages | same | rule |

python3 XIRR: `f=lambda r: sum(v/(1+r)**((d-d0).days/365) for d,v in cf)` solved by 300-step bisection on [-0.99, 10].

## Mismatches and fixes
None in results.

## Not verified
- No independent web calculator page for the arithmetic/geometric list was read; the list cases rest on python3.
- When cash flows change direction more than once, several rates can fit; the engine shows one and says so (not tested against another tool).
