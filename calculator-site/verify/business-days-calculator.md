# Verification: business-days-calculator

Checked 2026-12-31. Test file: `tests/business-days-calculator.test.mjs` (19 cases, all PASS).

## Sources opened (2026-12-31)
- 5 U.S.C. 6103 (govinfo, USCODE 2023) https://www.govinfo.gov/content/pkg/USCODE-2023-title5/html/USCODE-2023-title5-partIII-subpartE-chap61-subchapI-sec6103.htm : the 11 legal public holidays and their rules (third Monday in January, last Monday in May, fourth Thursday in November, etc.); a Saturday holiday is observed on the Friday before.
- OPM Federal Holidays https://www.opm.gov/policy-data-oversight/pay-leave/federal-holidays/ : 2027 and 2028 lists (and historical 2020–2022); Sunday holidays observed the following Monday (Executive Order 11582 s.3(a)); New Year's Day 2028 observed Friday 31 December 2027; Inauguration Day applies only to DC-area employees. OPM lists 2011–2030, so US holidays are applied from 2011.
- Second copy of the same 2027/2028 lists: U.S. Bankruptcy Court W.D. Wis. https://www.wieb.uscourts.gov/court-info/court-holidays and fedpayscale.org (cites OPM) — both match.
- GOV.UK bank holidays https://www.gov.uk/bank-holidays and https://www.gov.uk/bank-holidays.json : England and Wales 2021–2029; substitute weekday "normally the following Monday".
- GOV.UK press release https://www.gov.uk/government/news/2020-may-bank-holiday-will-be-moved-to-mark-75th-anniversary-of-ve-day : early May 2020 moved from Monday 4 May to Friday 8 May.
- Privy Council proclamation (8 July 2026) https://privycouncil.independent.gov.uk/wp-content/uploads/2026/07/2026-07-08-Proclamation-England-Wales-and-Northern-Ireland-Bank-Holiday.pdf : appoints 1 Jan, 3 May and 28 Dec 2027 (matches GOV.UK; no extra 2027 day for England and Wales).
- Computus, anonymous Gregorian algorithm https://en.wikipedia.org/wiki/Computus : step table and worked example (2026 -> 5 April).
- USNO Easter FAQ https://aa.usno.navy.mil/faq/easter : a different (Oudin 1940) algorithm, used as the independent Easter check.

## Independent check
Python script /tmp/chk/bizdays.py (python3 -I): USNO algorithm for Easter (sample years and a checksum over 1700–9999), and day-by-day working-day counts using the OPM and GOV.UK lists typed in by hand.

## Cases (expected vs engine)
| Case | Expected | Engine |
| --- | --- | --- |
| US lists 2020, 2021, 2022, 2027, 2028 | OPM dates exactly (incl. 2021-12-31 and 2027-12-31 observed New Year) | same |
| E&W lists 2021–2029 | GOV.UK dates exactly (incl. 2022 jubilee/funeral, 2023 coronation, substitutes) | same |
| E&W 2020 | 8 May, not 4 May (GOV.UK) | same |
| Easter 2026 / 2010 / 2027 | 5 Apr (WIKI) / 4 Apr (USNO) / 28 Mar (USNO; GOV.UK Good Friday 26 Mar) | same |
| Easter sample years, checksum 1700–9999 | USNO algorithm: 3,255,472 | same (every year agrees) |
| 2027 weekdays | 261 (PY) | same |
| 2027 US | 249, 12 holidays incl. Fri 31 Dec 2027 (PY+OPM) | same |
| 2027 E&W | 253, 8 holidays (PY+GOV) | same |
| 4–8 Jan 2027 | 5; 3 with neither end counted (PY) | same |
| 2027–2028 US / E&W | 499 / 505 (PY) | same |
| 10 after Fri 17 Dec 2027 | US Tue 4 Jan 2028; E&W Wed 5 Jan 2028; none Fri 31 Dec 2027 (PY) | same |
| 5 before Thu 1 Apr 2027 E&W | Tue 23 Mar 2027 (PY) | same |
| 1 after Fri 8 Jan 2027 | Mon 11 Jan (PY) | same |
| 0 after | same date | same |
| 100,000 after 1 Jan 2027 | Fri 23 Apr 2410 (PY) | same |
| reversed dates; pre-2011 US range | swapped; note | same |
| blank / invalid / over 100,000 / past 9999 | message, no throw | same |

## Mismatches and fixes
None.

## Not verified
- US holidays before 2011 and England and Wales bank holidays before 2020 are not taken out (not checked against an official list); the result says so.
- Years after 2030 (US) and 2029 (E&W) are projected from the current rules; later laws, proclamations or one-off days (e.g. an executive-order closure or a royal event) are not known.
- Inauguration Day, executive-order closures, Scotland and Northern Ireland holidays are not included.
