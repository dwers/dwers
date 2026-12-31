# Verification: due-date-calculator

Checked 2026-12-31. Test file: `tests/due-date-calculator.test.mjs` (12 cases, all PASS; also PASS with TZ=Asia/Kolkata).

## Sources opened (2026-12-31)
- ACOG Committee Opinion No. 700 (2017), full text https://www.healthcare.uiowa.edu/familymedicine/fpinfo/OB/OB2017/ACOG%20redating%20gestational%20age.pdf, PubMed https://pubmed.ncbi.nlm.nih.gov/28426621/ : EDD = LMP + 280 days; day-5 embryo EDD = transfer + 261 days; day-3 embryo = transfer + 263 days.
- Cleveland Clinic https://my.clevelandclinic.org/health/articles/10043-calculating-your-estimated-due-date : 1 Feb LMP -> 8 Nov; conception + 266 days; IVF day-5 + 261, day-3 + 263.
- Perinatology.com https://www.perinatology.com/calculators/Due-Date.htm : corrected LMP = LMP + (cycle - 28); IVF conception = transfer - embryo age, EDD = conception + 266.
- NIH NICHD https://www.nichd.nih.gov/ncmhep/initiatives/know-your-terms/health-care-providers : term definitions.
- NHS due date calculator https://www.nhs.uk/pregnancy/finding-out/due-date-calculator/ : pregnancy normally lasts 37 to 42 weeks; adjust for cycle length.

## Cases (expected vs engine)
| Case | Expected (source) | Engine |
| --- | --- | --- |
| LMP 1 Feb 2027 | Monday 8 Nov 2027 (Cleveland Clinic; Python) | same |
| LMP 1 Dec 2026, as of 1 Jan 2027 | 7 Sep 2027; 31 days = 4w3d (Python) | same |
| 40-day cycle | 19 Sep 2027 (Perinatology rule; Python) | same |
| 21-day cycle | 31 Aug 2027 (Python) | same |
| Conception 10 Jan 2027 | 3 Oct 2027 (+266; Python) | same |
| Day-3 transfer 3 Mar 2027 | 21 Nov 2027 (+263, ACOG; Python); retrieval-equivalent 28 Feb 2027 | same |
| Day-5 transfer 3 Mar 2027 | 19 Nov 2027 (+261 ACOG = -5 +266 Perinatology; Python) | same |
| Key dates, LMP 1 Dec 2026 (a Tuesday) | 14w 9 Mar, 28w 15 Jun, 37w 17 Aug, full term 31 Aug-13 Sep, 42w 21 Sep 2027 (NICHD; Python) | same |
| Leap days | LMP 29 Feb 2024 -> 5 Dec 2024; day-3 transfer 20 May 2028 -> 7 Feb 2029 (Python) | same |
| Blank / 13th month / 29 Feb 2027 / text | dash and an "Enter ..." message | same |
| Cycle 0, blank, 99; blank as-of | 28 days used (with a note for 99); no weeks line | same |

## Mismatches and fixes
None.

## Not verified / judgement calls
- The cycle-length correction is the standard calculator convention (Perinatology.com, NHS advice to adjust); ACOG's opinion does not give a formula for it.
- Day-6 embryo transfers are not offered (ACOG gives only day-3 and day-5 examples).
