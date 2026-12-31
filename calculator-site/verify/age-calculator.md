# Verification: age-calculator

Checked 2026-12-31. Test file: `tests/age-calculator.test.mjs` (11 cases, all PASS).

## Sources opened (2026-12-31)
- timeanddate.com Date Duration Calculator help https://www.timeanddate.com/date/duration-help.html : counts years, then months, then days; "January 31 to March 1 (common year)" is 1 month and 1 day because a month from 31 January lands on 28 February. The engine uses the same rule.
- Markus Kuhn, ISO 8601 summary https://fits.gsfc.nasa.gov/iso-time.html : Gregorian calendar and YYYY-MM-DD notation.
- Gregorian leap-year rule (every 4 years, not centuries unless divisible by 400) is checked by Python's datetime, which follows it.

## Independent check
A separate Python script (/tmp/chk/age.py, run with python3 -I) walks monthly anniversaries with datetime.date, sends a missing day to the month's last day (or the 1st of the next month for the 1 March rule), and uses date subtraction for total days and strftime('%A') for weekdays.

## Cases (expected vs engine)
| Case | Expected (source) | Engine |
| --- | --- | --- |
| 1990-05-15 as of 2026-12-31 | 36y 7m 16d; 439 months; 13,379 days; 1,911 weeks 2 days; 321,096 h; next Saturday 15 May 2027 in 135 days (PY) | same |
| 1985-01-31 to 1985-03-01 | 1 month 1 day (TAD), 29 days (PY) | same |
| 2000-02-29 as of 2001-02-28, 28 Feb rule | 1y 0m 0d; next Thursday 28 Feb 2002 (PY) | same |
| same, 1 March rule | 0y 11m 30d; next Thursday 1 Mar 2001 in 1 day (PY) | same |
| 2000-02-29 to 2003-03-01, 1 March rule | 3y 0m 0d; next Sunday 29 Feb 2004 (PY) | same |
| 2000-02-29 to 2004-02-29 | 4y; 1,461 days; 208 weeks 5 days; next Monday 28 Feb 2005 (PY) | same |
| 1900-03-01 to 2000-02-29 (1900 not leap) | 99y 11m 28d; 36,524 days (PY) | same |
| 1960-12-31 to 2027-01-01 | 66y 0m 1d; 24,107 days; next Friday 31 Dec 2027 (PY) | same |
| Same day 2027-01-01 | 0 days; next Saturday 1 Jan 2028 in 365 days (PY) | same |
| 0001-01-01 to 9999-12-31 | 9,998y 11m 30d; 3,652,058 days (PY one-liners) | same |
| Blank, 2023-02-29, missing as-of, as-of before birth | friendly message, no throw | same |

## Mismatches and fixes
- Very large case first failed only on formatting (engine prints 9,998 with a thousands comma); the test now expects the formatted text. No calculation mismatch.

## Not verified
- The legal date a 29 February birthday counts in common years differs by country; the calculator offers both 28 February and 1 March and does not state any country's law.
- Hours are whole days x 24 (no time of birth, no daylight-saving changes).
