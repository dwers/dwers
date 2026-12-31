# Verification: pregnancy-calculator

Checked 2026-12-31. Test file: `tests/pregnancy-calculator.test.mjs` (13 cases, all PASS; also PASS with TZ=America/New_York and TZ=Pacific/Kiritimati, showing that time zones and daylight saving do not move any day).

## Sources opened (2026-12-31)
- ACOG Committee Opinion No. 700, Methods for Estimating the Due Date (2017), full text copy https://www.healthcare.uiowa.edu/familymedicine/fpinfo/OB/OB2017/ACOG%20redating%20gestational%20age.pdf and PubMed record https://pubmed.ncbi.nlm.nih.gov/28426621/ : "By convention, the EDD is 280 days after the first day of the LMP"; trimester ranges (first up to 13 6/7 weeks, second 14 0/7 to 27 6/7, third 28 0/7 on).
- Perinatology.com due date calculator https://www.perinatology.com/calculators/Due-Date.htm : "corrected LMP = LMP + (cycle length - 28)"; conception: LMP about conception - 14 days, EDD = conception + 266.
- Cleveland Clinic https://my.clevelandclinic.org/health/articles/10043-calculating-your-estimated-due-date : 1 February LMP -> 8 November due date; conception + 266 days.
- NIH NICHD Know your terms https://www.nichd.nih.gov/ncmhep/initiatives/know-your-terms/health-care-providers : early term 37w-38w6d, full term 39w-40w6d, late term 41w-41w6d, postterm 42w+.
- NHS ultrasound scans https://www.nhs.uk/pregnancy/your-pregnancy-care/ultrasound-scans/ : dating scan 11 to 14 weeks; mid-pregnancy scan 18 to 21 weeks.
- NHS doing a pregnancy test https://www.nhs.uk/pregnancy/trying-for-a-baby/doing-a-pregnancy-test/ : most tests work from the first day of a missed period.
- CDC Tdap in pregnancy https://www.cdc.gov/pertussis/pregnant/hcp/pregnant-patients.html : optimal timing 27 to 36 weeks.
- AAFP Prenatal care 2023 https://www.aafp.org/pubs/afp/issues/2023/0800/prenatal-care.html : glucose screening 24 to 28 weeks, group B strep swab 36 to 37 weeks, anatomy scan 18 to 22 weeks (all cited to ACOG); care starting 6 to 10 weeks.

## Cases (expected vs engine)
| Case | Expected (source) | Engine |
| --- | --- | --- |
| LMP 1 Feb 2027, 28 days | due Monday 8 Nov 2027 (Cleveland Clinic; Python) | same |
| LMP 1 Nov 2026, as of 1 Jan 2027 | 61 days = 8w5d, first trimester, due 8 Aug 2027, 219 days to go (Python) | same |
| 35-day cycle | due 15 Aug 2027; 7w5d (Perinatology rule; Python) | same |
| 24-day cycle | due 4 Aug 2027 (Python) | same |
| Known due date 30 Jun 2027 as of 1 Jan 2027 | 100 days = 14w2d, second trimester (Python) | same |
| Conception 1 Dec 2026, as of 1 Mar 2027 | due 24 Aug 2027; 104 days = 14w6d (Python) | same |
| Trimester edges 97/98/195/196 days | first/second/second/third (ACOG) | same |
| LMP 1 Jun 2027 | due 7 Mar 2028, across 29 Feb (Python) | same |
| LMP 14 Mar 2027 (US daylight saving start) as of 7 Nov 2027 (end) | 238 days = 34w0d, due 19 Dec 2027 (Python) | same |
| Blank / 30 Feb / text date | dash and "Enter ..." message | same |
| As of before LMP; as of 2030 | dash with explanation | same |
| Cycle blank/0 -> 28; cycle 60 -> 28 with a note | due 8 Aug 2027 | same |
| Week table | 43 rows (weeks 0-42), row 8 marked now, first row 1-7 Nov 2026 | same |

## Mismatches and fixes
None.

## Not verified / judgement calls
- The cycle-length correction (LMP + cycle - 28) is a common clinical calculator convention (Perinatology.com); ACOG's opinion itself only gives the 280-day rule and notes cycle irregularity limits it.
- Milestone weeks are typical ranges; I tagged the table rows whose completed-week number falls inside each range (inclusive). Local care schedules differ, which the page says.
- Cycles outside 20-45 days fall back to 28 days with a note; outside 21-35 days a note says last-period dating is less reliable.
