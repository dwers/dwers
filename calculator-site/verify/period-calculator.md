# Verification: period-calculator

Checked 2026-12-31. Test file: `tests/period-calculator.test.mjs` (11 cases, all PASS).

## Sources opened (2026-12-31)
- NHS Fertility in the menstrual cycle https://www.nhs.uk/conditions/periods/fertility-in-the-menstrual-cycle/ : average cycle about 28 days, 21 to 35 common; periods 2 to 7 days; ovulation 10 to 16 days before the next period.
- NHS Periods https://www.nhs.uk/conditions/periods/ : bleeding between periods or after sex needs checking; changes in periods should be investigated.
- NHS Stopped or missed periods https://www.nhs.uk/conditions/stopped-or-missed-periods/ : causes (pregnancy, stress, breastfeeding, weight loss, exercise, hormonal contraception, perimenopause); see a GP after three missed periods.
- NHS Doing a pregnancy test https://www.nhs.uk/pregnancy/trying-for-a-baby/doing-a-pregnancy-test/ : most tests work from the first day of a missed period.
- Wilcox et al. BMJ 2000 https://pmc.ncbi.nlm.nih.gov/articles/PMC27529 : fertile window (5 days before ovulation + ovulation day), used for the table column.

## Cases (expected vs engine)
All expected dates and weekdays from python3 datetime (commands in the test file): start = last start + n x cycle; end = start + length - 1.
| Case | Expected | Engine |
| --- | --- | --- |
| 1 Jan 2027, 28 d, 5 d | Fri 29 Jan - Tue 2 Feb 2027 | same |
| same, 6th period | Fri 18 Jun - Tue 22 Jun 2027 | same |
| 31 d, 4 d | 1-4 Feb 2027; 6th Tue 6 Jul - Fri 9 Jul 2027 | same |
| 24 d, 7 d | 25 Jan - Sun 31 Jan 2027; 6th Tue 25 May 2027 | same |
| Guide example 1 Mar 2027 | 29 Mar 2027 | same |
| Leap: 9 Feb 2028, 20 d, 3 d | 29 Feb - Thu 2 Mar 2028; 2nd Mon 20 Mar 2028 | same |
| Ovulation estimate | Fri 15 Jan 2027 | same |
| Today 8 Feb 2027 | 10 days since due, late note | same |
| 1-day period; 6 rows | start = end | same |
| Blank / 31 Jun / blank or 0 / 90-day cycle, 15-day period | dash; 28 and 5 used, with notes | same |

## Mismatches and fixes
None in the arithmetic. Some advice wording in the first draft (heavy or painful periods) was replaced with what the NHS pages I opened actually say.

## Not verified / judgement calls
- Accepts cycles of 20-45 days and periods of 1-10 days; outside those it falls back to 28 and 5 with a note.
