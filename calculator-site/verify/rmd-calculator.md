# Verification: rmd-calculator

Checked 2026-12-31. Test file: `tests/rmd-calculator.test.mjs` (13 cases, all PASS).

## Sources opened (2026-12-31)
- Federal Register 2020-24723 (T.D. 9930) https://www.govinfo.gov/content/pkg/FR-2020-11-12/html/2020-24723.htm : Uniform Lifetime Table, ages 72 to 120+ (27.4 ... 2.0), for distribution calendar years from 1 January 2022. All 49 values were transcribed into the engine.
- eCFR 26 CFR 1.401(a)(9)-9 https://www.ecfr.gov/current/title-26/chapter-I/subchapter-A/part-1/subject-group-ECFR6f8c3724b50e44d/section-1.401(a)(9)-9 : Joint and Last Survivor Table. Transcribed rows for owner ages 73-90 at spouse ages 50 to owner age - 10 (405 values), in 10 separate reads.
- IRS Publication 590-B https://www.irs.gov/publications/p590b : RMDs begin for the year you reach 73 (by 1 April of the next year); Table II when the spouse is sole beneficiary and more than 10 years younger; balance at close of business 31 December of the preceding year; several IRAs can be totalled; Roth original owners take none; worked examples ($100,000 / 24.6 = $4,065; spouse 11 years younger, 75/64, 25.3 -> $3,953; Justin $34,800 / 26.5 = $1,313).
- Federal Register 2024-14542 https://www.federalregister.gov/documents/2024/07/19/2024-14542/required-minimum-distributions : applicable age 73 for births 1 Jan 1951 to 31 Dec 1958; 75 for births from 1 Jan 1960.
- Federal Register 2024-14543 (proposed) https://govinfo.gov/content/pkg/FR-2024-07-19/pdf/2024-14543.pdf : "In the case of an employee born in 1959, the applicable age is age 73."
- IRS RMD FAQs https://www.irs.gov/retirement-plans/retirement-plan-and-ira-required-minimum-distributions-faqs : 25% excise tax, 10% if corrected within two years (Form 5329); two RMDs in the year after a delayed first one; still-working delay for workplace plans (not IRAs).
- Morgan Stanley Joint Life Expectancy Table 2022 https://www.morganstanley.com/cs/pdf/Morgan-Stanley-Joint-Life-Expectancy-Table-2022.pdf : spot check.

## Checks on the transcribed joint table
- Each row's value at spouse age = owner age - 10 equals the Uniform Lifetime Table value for the owner's age (the uniform table is defined from a beneficiary 10 years younger): all 18 rows match.
- Every row decreases as spouse age rises, and every column does not increase as owner age rises (python3 check, 0 failures).
- The cell (75, 64) = 25.3 matches the Pub 590-B worked example.
- A transposed read (rows 61-63 at columns 70-78) gave the same values as the direct reads.
- Morgan Stanley spot check: (73,55) 32.6, (76,55) 32.3, (79,58) 29.5, (80,60) 27.8, (82,67) 22.1, (83,66) 22.7, (85,55) 31.8, (87,62) 25.7, (88,70) 19.2, (89,75) 15.5, (90,64) 23.9, (90,70) 19.1 all match. Its reads for (73,62), (74,62) and (73,63) did not match (26.6, 26.5, 25.7); (73,63) = 25.7 would contradict the uniform table's 26.5 at 73, so those PDF reads were judged column-shifted and the eCFR values kept.

## Cases (expected vs engine)
| Case | Expected | Source | Engine |
| --- | --- | --- | --- |
| age 75, $100,000 | $4,065 (24.6) | Pub 590-B | 4,065.04 |
| owner 75, spouse 64, $100,000 | $3,953 (25.3) | Pub 590-B | 3,952.57 |
| age 73, $34,800 | $1,313 (26.5) | Pub 590-B | 1,313.21 |
| age 80 $500,000 / age 90 $1bn | 24,752.48 / 81,967,213.11 | ULT + python3 | same |
| age 122, $250,000 | 125,000 (2.0) | ULT | same |
| owner 80, spouse 60, $300,000 | 27.8 -> 10,791.37 | eCFR + MS | same |
| spouse 8 years younger | uniform 25.5 + note | Pub 590-B rule | yes |
| owner 95, spouse 70 | uniform 8.9 + note (excerpt ends at 90) | ULT | yes |
| born 1960, 2027 | none; first 2035 at 75; estimate 12,011.83 at 5% | FR 2024-14542 + python3 | same |
| born 1959 / 1958 | first RMD 2032 / 2031 | FR 2024-14543 / 14542 | same |
| projection born 1953 | 3,921.57 then 4,100.91 | python3 | same |
| own divisor 30 | 3,000 | arithmetic | same |
| blank / bad inputs | friendly messages | contract | yes |

## Mismatches and fixes
- First run: the age-120+ case returned 0 because the projection loop stopped above age 120; fixed so the first year is always computed.

## Not verified
- The joint table is held only for owner ages 73-90 and spouse ages 50 and over (the part I transcribed and checked). Outside that, the engine uses the Uniform table (larger RMD) and says so, or takes a divisor the user enters.
- The age-73 rule for people born in 1959 is from proposed regulations.
- Inherited IRAs and workplace-plan still-working delays are not modelled.
