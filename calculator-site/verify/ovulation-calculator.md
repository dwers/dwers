# Verification: ovulation-calculator

Checked 2026-12-31. Test file: `tests/ovulation-calculator.test.mjs` (11 cases, all PASS).

## Sources opened (2026-12-31)
- NHS Fertility in the menstrual cycle https://www.nhs.uk/conditions/periods/fertility-in-the-menstrual-cycle/ : ovulation about 10 to 16 days before the next period; average cycle about 28 days (21-35 normal); sperm survive up to 7 days.
- Wilcox, Dunson, Baird, BMJ 2000 https://pmc.ncbi.nlm.nih.gov/articles/PMC27529 : fertile window = five days before ovulation plus ovulation day; probability lowest on the first day; timing varies even in regular cycles.
- Wilcox, Weinberg, Baird, NEJM 1995 abstract https://carta.anthropogeny.org/libraries/bibliography/timing-sexual-intercourse-relation-ovulation-effects-probability-conception : probability of conception 0.10 five days before ovulation to 0.33 on ovulation day; conception only in the six days ending on ovulation day.
- NHS Infertility https://www.nhs.uk/conditions/infertility/ : see a GP after a year of trying, sooner if 36 or over.
- Perinatology.com https://www.perinatology.com/calculators/Due-Date.htm and Cleveland Clinic (conception + 266 = due date) for the "due date if you conceive" line.

## Cases (expected vs engine)
All expected dates from python3 datetime with ovulation = period start + cycle - luteal; window = ovulation - 5 to ovulation.
| Case | Expected | Engine |
| --- | --- | --- |
| 1 Jan 2027, 28 d | ovulation 15 Jan (14 days after start), window 10-15 Jan, next period 29 Jan | same |
| 6th cycle of the same | starts 21 May, window 30 May-4 Jun, ovulation 4 Jun, next 18 Jun 2027 | same |
| 32 d | ovulation 19 Jan; 6th cycle 28 Jun, next 12 Jul 2027 | same |
| 25 d | ovulation 12 Jan; 6th window 12-17 May 2027 | same |
| 12-day luteal | ovulation 17 Jan 2027 | same |
| Best days | 13-15 Jan 2027 | same |
| Due date if conceived | Friday 8 Oct 2027 (+266) | same |
| From 10 Feb 2027, 4th cycle | starts 5 May, ovulation 19 May 2027 | same |
| Rows | 6 | 6 |
| Blank / 31 Feb / blank or 0 cycle / 60-day cycle and 20-day luteal | dash; 28 and 14 used, with notes | same |

## Mismatches and fixes
- First draft showed "cycle day 15" for a 28-day cycle, which reads as contradicting the NHS "around day 14"; changed to "days after your period started" (14).
- First draft called the last 3 days "most fertile" without a source; now worded from the NEJM 1995 figures.

## Not verified / judgement calls
- A fixed 14-day luteal phase (adjustable 10-16) is the usual calculator convention; the NHS gives 10-16 days.
