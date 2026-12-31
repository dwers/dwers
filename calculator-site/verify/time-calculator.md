# Verification: time-calculator

Checked 2026-12-31. Test file: `tests/time-calculator.test.mjs` (14 cases, all PASS).

## Sources opened (2026-12-31)
- Markus Kuhn, ISO 8601 summary https://fits.gsfc.nasa.gov/iso-time.html : 24-hour hh:mm:ss time of day; 00:00 is midnight at the start of a day.
- Unit facts (60 s, 60 min, 24 h) need no external figure; Python's datetime.timedelta uses the same.

## Independent check
Python script /tmp/chk/timecalc.py (python3 -I): datetime + timedelta for clock times (strftime '%H:%M:%S' and '%I:%M:%S %p', day offset from the date change) and timedelta sums for durations.

## Cases (expected vs engine)
| Case | Expected (PY) | Engine |
| --- | --- | --- |
| 19:30 + 8 h | 03:30, 3:30 AM, next day | same |
| 22:00 + 30 h | 04:00, 2 days later | same |
| 00:15 − 30 min | 23:45, 11:45 PM, day before | same |
| 12:00 + 0 | 12:00, 12:00 PM, same day | same |
| 09:00 − 3 d 2 h 5 min 10 s | 06:54:50, 3 days earlier | same |
| 23:59 + 61 s | 00:00:01, 12:00:01 AM, next day | same |
| 08:00 + 1.5 h | 09:30 | same |
| 3 h 40 min + 2 h 35 min | 6 h 15 min = 22,500 s = 6.25 h = 375 min = 6:15:00 | same |
| 1 h 30 min − 2 h 45 min | −4,500 s = −1.25 h | same, shown as −1 h 15 min |
| 2 d 5:06:07 + 20:55:53 | 3 days 2:02:00 = 266,520 s = 74.0333 h | same |
| 1,000,000,000 h + 1 s | 41,666,666 days 16:00:01 = 3,600,000,000,001 s | same |
| zero durations | 0 | same |
| blank / 25:00 / "9am" / over-limit boxes / empty object | message, no throw | same |

## Mismatches and fixes
None.

## Not verified
- Daylight saving changes and leap seconds are deliberately ignored (stated in the assumptions).
