# Verification: hours-calculator

Checked 2026-12-31. Test file: `tests/hours-calculator.test.mjs` (12 cases, all PASS).

## Sources opened (2026-12-31)
- Markus Kuhn, ISO 8601 summary https://fits.gsfc.nasa.gov/iso-time.html : hh is complete hours since midnight, mm complete minutes (00-59); 00:00 is the preferred notation for midnight.
- U.S. DOL Fact Sheet #22 https://www.dol.gov/agencies/whd/fact-sheets/22-flsa-hours-worked : short rest periods "usually 20 minutes or less" are paid working time; bona fide meal periods "typically 30 minutes or more" with the employee relieved from duty need not be. Used only for the FAQ wording on breaks.

## Independent check
Python script /tmp/chk/hours.py (python3 -I): datetime.strptime, one day added when the end is earlier, minutes minus break, decimal = minutes / 60.

## Cases (expected vs engine)
| Case | Expected (PY) | Engine |
| --- | --- | --- |
| 09:00–17:30 | 8:30, 8.5 h, 510 min | same |
| 08:30–17:15, 30 min break | 8:15, 8.25 h, 495 min | same; headline "8:15 (8.25 hours)" |
| 22:00–06:00 | 8:00, 8 h (overnight) | same, with note |
| 23:45–00:15 | 0:30, 0.5 h | same |
| 07:00–15:00, 45 min break | 7:15, 7.25 h | same |
| 00:00–23:59 | 23:59, 23.9833 h | same |
| 12:00–12:00 | 0 h | same, with note |
| 06:10–14:20, 20 min break | 7:50, 7.8333 h | same |
| 09:00–09:01 | 0.0167 h | same |
| blank / 24:00 / break longer than shift / empty | message, no throw | same |

## Mismatches and fixes
- FAQ first said rest breaks are "usually 5 to 20 minutes"; corrected to DOL's wording "usually 20 minutes or less".

## Not verified
- Daylight-saving nights (an overnight shift is an hour longer or shorter) are not adjusted; stated in assumptions.
- Whether a break is paid depends on employer and local law outside the US; the calculator only subtracts what you enter.
