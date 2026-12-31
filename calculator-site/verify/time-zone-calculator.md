# Verification: time-zone-calculator

Checked 2026-12-31. Test file: `tests/time-zone-calculator.test.mjs` (15 cases, all PASS). Engine and tests were written by an earlier helper; reviewed, every expected value re-computed independently in python3, test comment updated with a runnable one-liner, and this note added.

## Sources opened (2026-12-31)
- IANA Time Zone Database https://www.iana.org/time-zones (zone names; data used by browsers and by python zoneinfo).
- MDN Intl.DateTimeFormat() constructor https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat/DateTimeFormat : timeZone "Can be any IANA time zone name … such as "UTC", "America/New_York""; timeZoneName "long" gives e.g. "Pacific Standard Time".
- timeanddate.com DST changes, first half of 2027 https://www.timeanddate.com/time/dst/2027a.html : Sun 14 Mar 2027 2:00 → 3:00 (US/Canada); Sun 28 Mar 2027 1:00 → 2:00 and 2:00 → 3:00 rows (UK and EU). Its extracted table lacks country labels, so the UK/EU row match is inferred from the times.

## Independent check
python3 3.13 `zoneinfo` with system tzdata 2026f (Node 22 here uses ICU tz 2026e; no rule changes affect these cases): from-zone wall time with fold=0 → UTC → to-zone, plus utcoffset() and dst() of each.

| Case | Expected (python3) | Engine |
| --- | --- | --- |
| 15 Jan 2027 09:00 New York → London | Fri 15 Jan 14:00; 14:00 UTC; −05:00 / +00:00; no DST either | match, "5 hours ahead" |
| 20 Mar 2027 09:00 New York → London | Sat 20 Mar 13:00; −04:00 (DST) / +00:00 | match, "4 hours ahead" |
| 1 Jul 2027 09:00 New York → London | 14:00; 13:00 UTC; −04:00 / +01:00; both DST | match |
| 14 Mar 2027 02:30 New York (skipped) → UTC | 07:30 UTC; New York wall 03:30 | match, "does not exist" note |
| 7 Nov 2027 01:30 New York (repeated) → UTC | 05:30 UTC (first, EDT) | match, "happens twice" note |
| 15 Jun 2027 18:00 Berlin → Kolkata | 21:30; +02:00 DST / +05:30 | match, "3:30 hours ahead" |
| 1 Jan 2027 00:00 Kathmandu → St John's | Thu 31 Dec 2026 14:45; 18:15 UTC; +05:45 / −03:30 | match |
| 10 Jan 2027 12:00 Adelaide → Auckland | 14:30; +10:30 / +13:00; both DST | match |
| 10 Jul 2027 12:00 Adelaide → Tokyo | 11:30; +09:30 / +09:00; no DST | match |
| 31 Dec 2027 23:30 Honolulu → Auckland | Sat 1 Jan 2028 22:30; 09:30 UTC; −10:00 / +13:00 | match |
| 3 Oct 2027 12:00 São Paulo → Santiago | 12:00; −03:00 / −03:00; Santiago DST | match, "Same time" |
| 31 Dec 2100 23:59 UTC → Tokyo | Sat 1 Jan 2101 08:59 | match |
| 1 Jan 1970 00:00 UTC → Los Angeles | Wed 31 Dec 1969 16:00; −08:00 | match |
Also: all 51 zone names accepted by Intl.DateTimeFormat; world table has one row per zone; blank, 30 Feb, 24:00, 1969 and 2101 give a message; calculate({}) does not throw.

## Mismatches and fixes
None.

## Not verified / notes
- Daylight saving is judged by comparing the offset with that year's 1 January and 1 July offsets. For Europe/Dublin the tz database marks winter (GMT) as "negative DST"; the engine shows the everyday answer (summer = daylight saving, "Irish Standard Time"), which differs from python's dst() sign for Dublin. Not in the tests.
- Future dates depend on the visitor's browser tz data; rule changes after the browser's data release will not show.
