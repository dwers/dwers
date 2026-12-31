# Verification: week-number-calculator

Checked 2026-12-31. Test file: `tests/week-number-calculator.test.mjs` (15 cases, all PASS).

## Sources opened (2026-12-31)
- Markus Kuhn, ISO 8601 summary https://fits.gsfc.nasa.gov/iso-time.html : weeks Monday to Sunday; week 01 is the week with the first Thursday (= the week with 4 January); 1996-12-31 is 1997-W01-2; week 1 of 1997 runs 1996-12-30 to 1997-01-05.
- Microsoft, The Old New Thing https://devblogs.microsoft.com/oldnewthing/20160311-00/?p=93144 : US scheme, week 1 begins on 1 January, weeks start on Sunday, week 1 and week 53 are usually partial; week 53 of 2015 = 27–31 December, week 1 of 2016 = 1–2 January.
- timeanddate.com week number help https://www.timeanddate.com/date/weeknumber-help.html : US calendars usually start the week on Sunday; ISO on Monday with the 4-day rule.

## Independent check
Python script /tmp/chk/week.py (python3 -I): date.isocalendar(), date.fromisocalendar(), weeks in an ISO year from 28 December; US week = strftime('%U') + 1 unless 1 January is a Sunday.

## Cases (expected vs engine)
| Case | Expected | Engine |
| --- | --- | --- |
| 1996-12-31 | 1997-W01-2, 30 Dec 1996–5 Jan 1997 (ISO); US 53 (PY) | same |
| 2027-01-01 | 2026-W53-5, 28 Dec 2026–3 Jan 2027, 53 ISO weeks in 2026; US 1 (PY) | same |
| 2027-01-03 | 2026-W53-7; US 2 (PY) | same |
| 2027-01-04 | 2027-W01-1; 52 ISO weeks; 53 US weeks (PY) | same |
| 2015-12-27 | US 53, 27–31 Dec part week (MS); 2015-W52-7 (PY) | same |
| 2016-01-01 | US 1, 1–2 Jan part week (MS); 2015-W53-5 (PY) | same |
| 2027-07-04 | 2027-W26-7; US 28 (PY) | same |
| 2028-12-31 | 2028-W52-7; US 54, 54 US weeks (PY) | same |
| 0001-01-01 | 0001-W01-1; US 1 (PY) | same |
| 9999-12-31 | 9999-W52-5; US 53 (PY) | same |
| 53-week ISO years 2026–2039 | 2026, 2032, 2037 (PY) | same |
| Lookup 2027 W1 / 2020 W53 / date's year W52 | 4–10 Jan 2027; 28 Dec 2020–3 Jan 2021; 27 Dec 2027–2 Jan 2028 (PY) | same |
| Lookup 2027 W53 | does not exist (2027 has 52) | note, no line |
| US / ISO headline switch | Week 2 / Week 53 of 2026 | same |
| blank / invalid | message, no throw | same |

## Mismatches and fixes
None.

## Not verified
- Other week schemes (for example Excel's WEEKNUM return types, or Middle East weeks starting Saturday) are not offered.
