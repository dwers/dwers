# Verification: conception-calculator

Checked 2026-12-31. Test file: `tests/conception-calculator.test.mjs` (11 cases, all PASS).

## Sources opened (2026-12-31)
- ACOG Committee Opinion No. 700 (PubMed https://pubmed.ncbi.nlm.nih.gov/28426621/, full text https://www.healthcare.uiowa.edu/familymedicine/fpinfo/OB/OB2017/ACOG%20redating%20gestational%20age.pdf): EDD = LMP + 280; ultrasound dating is the most accurate.
- Cleveland Clinic https://my.clevelandclinic.org/health/articles/10043-calculating-your-estimated-due-date : due date = conception + 266 days; to go back from a due date subtract 266.
- Perinatology.com https://www.perinatology.com/calculators/Due-Date.htm : LMP is about conception - 14 days; corrected LMP = LMP + (cycle - 28).
- NHS https://www.nhs.uk/conditions/periods/fertility-in-the-menstrual-cycle/ : ovulation around 10 to 16 days before the next period; sperm survive up to 7 days.
- Wilcox, Dunson, Baird, BMJ 2000 (NIEHS authors) https://pmc.ncbi.nlm.nih.gov/articles/PMC27529 : fertile window = five days before ovulation plus ovulation day; timing highly variable even in regular cycles.

## Cases (expected vs engine)
| Case | Expected (source) | Engine |
| --- | --- | --- |
| Due 1 Sep 2027 | conception Wednesday 9 Dec 2026 (due - 266; Python) | same |
| Fertile window | 4-9 Dec 2026 (Wilcox; Python) | same |
| Possible range | 7-13 Dec 2026 (NHS 10-16 days; Python) | same |
| Due 8 Nov 2027 and LMP 1 Feb 2027 | both 15 Feb 2027 (Cleveland Clinic round trip) | same |
| LMP 5 Jan 2027, 28 d | 19 Jan 2027, due 12 Oct 2027 (Python) | same |
| LMP 5 Jan 2027, 35 d | 26 Jan 2027 (Python) | same |
| LMP 5 Jan 2027, 24 d | 15 Jan, range 13-19 Jan 2027 (Python) | same |
| Leap 2028 | 15 Mar 2028; 30-day cycle from 20 Feb -> 7 Mar 2028 (Python) | same |
| Blank / 31 Apr / text | dash and message | same |
| Cycle 0, 70; cycle with due-date method | 28 used; note; ignored | same |

## Mismatches and fixes
None.

## Not verified / judgement calls
- Conception is taken as ovulation day; fertilisation can follow ovulation by up to about a day, which is within the stated uncertainty.
- The page warns that the dates cannot prove when or with whom a pregnancy began.
