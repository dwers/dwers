# Verification: date-calculator

Checked 2026-12-31. Test file: `tests/date-calculator.test.mjs` (15 cases, all PASS).

## Sources opened (2026-12-31)
- timeanddate.com Date Duration help https://www.timeanddate.com/date/duration-help.html : larger units first; "January 31 + 1 month ... lands on February 28, then + 1 day = March 1". The engine uses the same order and month-end rule.
- Markus Kuhn, ISO 8601 summary https://fits.gsfc.nasa.gov/iso-time.html : Gregorian calendar, YYYY-MM-DD.

## Independent check
Python script /tmp/chk/dateadd.py (python3 -I): months with divmod and min(day, calendar.monthrange()[1]), then datetime.timedelta, weekday by strftime('%A'), day of year by tm_yday.

## Cases (expected vs engine)
| Case | Expected | Engine |
| --- | --- | --- |
| 2027-01-31 + 1 month | 2027-02-28 Sunday, +28 days (TAD, PY) | same, with month-end note |
| 2028-01-31 + 1 month | 2028-02-29 Tuesday (PY) | same |
| 2027-01-31 + 1 month + 1 day | 2027-03-01 Monday (TAD, PY) | same |
| 2027-03-31 − 1 month | 2027-02-28 Sunday, −31 days (PY) | same |
| 2027-03-15 + 4 weeks | 2027-04-12 Monday (PY) | same |
| 2026-12-31 + 90 days | 2027-03-31 Wednesday, day 90 of 365 (PY) | same |
| 2024-02-29 + 1 year | 2025-02-28 Friday (PY) | same |
| 2027-01-01 − 100 years | 1927-01-01 Saturday, −36,525 days (PY) | same |
| 2027-06-10 + 2y 3m 2w 5d | 2029-09-29 Saturday, +842 days (PY) | same |
| 2027-01-01 + 100,000 days | 2300-10-17 Wednesday (PY) | same |
| nothing added | 2027-01-01 Friday (PY) | same |
| 1.7 days | counted as 1 day with a note | same |
| blank / 2027-02-30 / 100,001 days / past 9999 / before year 1 / text | message, no throw | same |

## Mismatches and fixes
None.

## Not verified
- Some contracts or laws use a different month-end rule (for example "same day or the next business day"); the calculator always uses the last day of the month and says so in a note.
