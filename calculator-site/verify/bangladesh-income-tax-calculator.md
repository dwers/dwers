# Verification: bangladesh-income-tax-calculator

Checked 2026-12-31. Test file: `tests/bangladesh-income-tax-calculator.test.mjs` (19 cases, all PASS). Year: income year 2026-27 (1 July 2026 – 30 June 2027), assessment year 2027-28, Income Tax Act 2023 as amended by the Finance Act 2026.

## Sources opened (2026-12-31)
- PwC Bangladesh, Finance Act 2026 key amendments: thresholds general 400,000; women / 65+ 450,000; disability 525,000; war-wounded gazetted and July fighters 550,000; third gender 525,000; slabs 10% / 15% / 20% / 25% / 30% on 300k / 400k / 500k / 2m / rest; rebate cut from 15% to 10% of investment and from Tk 1m to Tk 0.75m.
- PwC Tax Summaries, Bangladesh (reviewed 31 July 2026): same thresholds for "FY 2025/26 and FY 2026/27", +50,000 for a parent of a physically challenged person, minimum tax Tk 5,000 (Tk 1,000 new taxpayers), net-wealth surcharge table; deductions page: one-third of employment income or Tk 500,000 exempt; rebate lowest of 3% of taxable income, 10% of investment, Tk 750,000; sample calculation (used as a test).
- UNB 29 June 2026: Parliament passed the Finance Bill with the tax-free threshold raised to Tk 400,000 (the Bill proposed Tk 375,000).
- PwC Key budget proposals 2026 and KPMG Salient features of Finance Bill 2026: the Bill's figures (375,000 etc.), parent of a disabled person +50,000, minimum tax Tk 5,000 / Tk 1,000, rebate formula.
- The Financial Express 2 June 2025: minimum tax set at Tk 5,000 in all areas, replacing Tk 5,000 / 4,000 / 3,000 by area; Tk 1,000 for new taxpayers.
- NBR: Income Tax Act 2023 (authentic English text) — opened, but the readable part stops at section 51, so the Sixth Schedule and section 78 could not be read there.

## Cases (expected vs engine)
| Case | Expected tax | Source | Engine |
| --- | --- | --- | --- |
| Woman, salary 1,625,600 + other 350,346, invest 465,000 | exemption 500,000; total 1,475,946; gross tax 155,189; rebate 44,278; net 110,911 | PWC sample | 155,189.20; 44,278.38; 110,910.82 |
| 0 / 600,000 | 0 / 0 | PY | same |
| 610,000 | 5,000 (minimum) | PY | same |
| 610,000 first-time | 1,000 | PY | same |
| 900,000 / 1.5m / 3m / 6m / 50m | 20,000 / 75,000 / 415,000 / 1,260,000 / 14,460,000 | PY | same |
| Women 900,000 | 15,000 | PY | same |
| Disability / third gender / freedom fighter 1.2m | 27,500 / 27,500 / 25,000 | PY | same |
| General + parent of disabled child 1.2m | 37,500 | PY | same |
| 1.2m invest 100k / 3m invest 500k / 50m invest 10m | 35,000 / 365,000 / 13,710,000 | PY | same |

PY = separate python3 computation (command pasted in the test file).

## Mismatches and fixes
None.

## Not verified / limits
- The Finance Act 2026 text itself was not found on nbr.gov.bd; figures rest on PwC and KPMG summaries and news of the passed Act. PwC's Finance Act table labels the 400,000 column for "AY 2026-27 and AY 2027-28" while its Tax Summaries page says FY 2025/26 and FY 2026/27; both put income year 2026-27 at Tk 400,000.
- The brief asked for minimum tax by area; the area-based minimums were replaced by a flat Tk 5,000 from 2025-26, so the engine has no area option.
- Whether the minimum tax applies to the tax after the investment rebate is assumed (tax after rebate is raised to the minimum), following common practice; not confirmed from the Act text.
- Net-wealth surcharge, return-filing rebate / late additional tax, and tax on non-residents are not included.
