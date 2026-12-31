# Verification: day-of-the-week-calculator

Checked 2026-12-31. Test file: `tests/day-of-the-week-calculator.test.mjs` (15 cases, all PASS).

## Sources opened (2026-12-31)
- Markus Kuhn, ISO 8601 summary https://fits.gsfc.nasa.gov/iso-time.html : leap-year rule (1900 not leap, 2000 leap); 1995-02-04 = day 35 = 1995-035; 1996-12-31 = 1997-W01-2; 1976 starts on a Thursday, 1999 on a Friday; week 1 holds the first Thursday / 4 January.
- OPM 2027 federal holidays https://www.opm.gov/policy-data-oversight/pay-leave/federal-holidays/ : Monday 31 May 2027 (Memorial Day, last Monday of May), Thursday 25 November 2027 (Thanksgiving, fourth Thursday).

## Independent check
Python script /tmp/chk/dow.py (python3 -I): date.strftime('%A'), tm_yday, date.isocalendar().

## Cases (expected vs engine)
| Date | Expected | Engine |
| --- | --- | --- |
| 2027-07-04 | Sunday, day 185, 2027-W26-7, 180 days left (PY) | same |
| 1995-02-04 | Saturday, day 35 / 1995-035 (ISO, PY), 1995-W05-6 | same |
| 1996-12-31 | Tuesday, day 366, 1997-W01-2 (ISO, PY) | same |
| 1976-01-01 | Thursday (ISO) | same |
| 1999-01-01 | Friday (ISO), 1998-W53-5 (PY) | same |
| 2027-01-01 and 2427-01-01 | Friday, 2026-W53-5 / 2426-W53-5 (PY; 400-year cycle = 20,871 weeks) | same |
| 2000-02-29 | Tuesday, day 60, leap (ISO, PY) | same |
| 1900-03-01 | Thursday, day 60, not leap (ISO, PY) | same |
| 0001-01-01 | Monday, 0001-W01-1 (PY) | same |
| 9999-12-31 | Friday, day 365, 9999-W52-5 (PY) | same |
| 2027-05-31 | 5th (last) Monday of May (OPM) | same |
| 2027-11-25 | 4th Thursday of November (OPM), also the last one (PY) | same |
| blank / 1900-02-29 / month 00 / text / year 0 | message, no throw | same |

## Mismatches and fixes
- The test first expected "The 4th Thursday of November 2027"; the engine said "4th (last)". Python confirms 25 Nov + 7 days is in December, so the engine was right and the test text was corrected.

## Not verified
- Historic dates in the Julian calendar are not converted; the calculator uses the Gregorian calendar extended backwards and says so for years before 1950.
