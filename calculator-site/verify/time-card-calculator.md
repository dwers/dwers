# Verification: time-card-calculator

Checked 2026-12-31. Test file: `tests/time-card-calculator.test.mjs` (14 cases, all PASS).

## Sources opened (2026-12-31)
- U.S. DOL Fact Sheet #23 https://www.dol.gov/whd/regs/compliance/whdfs23.htm : overtime "for hours worked in excess of 40 in a workweek" at "not less than time and one-half"; the workweek is a fixed 168-hour period that can start on any day; the Act applies on a workweek basis (no daily overtime).
- California Labor Commissioner overtime FAQ https://dir.ca.gov/dlse/FAQ_overtime.htm : 1.5x for hours over 8 in a workday up to 12, and over 40 in a workweek; 2x over 12 a day and some seventh-day hours (double time is NOT modelled; stated in assumptions).
- U.S. DOL Fact Sheet #22 https://www.dol.gov/agencies/whd/fact-sheets/22-flsa-hours-worked : rest breaks (usually 20 minutes or less) are paid; bona fide meal periods (typically 30 minutes or more) need not be.

## Independent check
Python script /tmp/chk/timecard.py (python3 -I): datetime per day with overnight handling, weekly and daily overtime rules written separately, pay rounded to cents.

## Cases (expected vs engine)
| Case | Expected (PY) | Engine |
| --- | --- | --- |
| 5 x 09:00–17:30 − 30 min, $20 | 40 h, 0 OT, $800 | same |
| 5 x 08:00–18:00 − 30 min, $20, weekly | 47.5 h, 7.5 OT, $1,025 | same |
| same, daily rule | 47.5 h, 7.5 OT, $1,025 | same |
| 3 x 12 h + 2 x 4 h, $18.50, daily | 44 h, 32 reg, 12 OT, $925 | same |
| same, weekly | 40 reg, 4 OT, $851 | same |
| 6 x 22:00–06:30 − 30 (overnight), $25 | 48 h, 8 OT, $1,300 | same |
| 4 x 8 h + 12 h + 10 h, $30, daily | 54 h, 40 reg, 14 OT, $1,830 | same |
| 7 x 00:00–23:59, $1,000, 2x | 167.8833 h, 127.8833 OT, $295,766.67 | same |
| 1 day 09:00–17:00 − 60, $15 | 7 h, $105 | same |
| no-overtime option | 40 h regular | same |
| zero rate | hours only, no pay lines | same |
| GBP currency | £105.00 in summary | same |
| half-filled day | skipped with note; 12 h from 2 days | same |
| no days / empty object / bad time | message, no throw | same |

## Mismatches and fixes
None.

## Not verified
- California double time (over 12 hours a day, seventh consecutive day) and other state or country rules are not modelled.
- Employer rounding of clock times (for example to the nearest quarter hour) is not applied.
