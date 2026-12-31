# Verification: days-between-dates-calculator

Checked 2026-12-31. Test file: `tests/days-between-dates-calculator.test.mjs` (14 cases, all PASS).

## Sources opened (2026-12-31)
- timeanddate.com Date Duration help https://www.timeanddate.com/date/duration-help.html : the end date is left out unless you include it ("1st through the 4th" = 3 days, or 4 with the end date); months counted after years, then days; "January 31 to March 1 (common year)" = 1 month 1 day.
- Markus Kuhn, ISO 8601 summary https://fits.gsfc.nasa.gov/iso-time.html : Gregorian calendar; weeks Monday to Sunday.

## Independent check
Python script /tmp/chk/between.py (python3 -I): date subtraction for days, a day-by-day loop with date.weekday() < 5 for weekdays, calendar months via calendar.monthrange, years = days / 365.2425. Full-range weekday count by a one-line brute-force loop (in the test comment).

## Cases (expected vs engine)
| Case | Expected | Engine |
| --- | --- | --- |
| 2027-03-01 to 03-04 | 3 days, 3 weekdays (TAD, PY) | same |
| same, end counted | 4 days (TAD, PY) | same |
| 2027-01-01 to 12-31 | 364 days; 52 weeks 0 days; 11 months 30 days; 0.9966 years; 260 weekdays (PY) | same |
| same, end counted | 365; 52 weeks 1 day; 12 months 0 days; 0.9993; 261 weekdays, 104 weekend (PY) | same |
| 2027-01-31 to 03-01 | 29 days; 1 month 1 day (TAD, PY); 20 weekdays | same |
| 2027-01-15 to 03-20 | 64 days; 2 months 5 days; 9 weeks 1 day; 46 weekdays (PY) | same |
| same date | 0 days; with end counted 1 day (PY) | same |
| 2028-12-25 to 2027-12-25 (reversed) | 366 days; 260 weekdays; swap note (PY) | same |
| 2024-02-29 to 2028-02-29 | 1,461 days; 48 months 0 days; 4.0001 years; 1,043 weekdays (PY) | same |
| 1900-01-01 to 2100-12-31 | 73,413 days; 2,411 months 30 days; 200y 11m 30d; 200.998 years; 52,439 weekdays (PY) | same |
| 0001-01-01 to 9999-12-31 | 3,652,058 days; 2,608,614 weekdays (PY brute force) | same |
| blank / invalid dates | message, no throw | same |

## Mismatches and fixes
None.

## Not verified
- Public holidays are not removed (by design; the business days calculator does that).
