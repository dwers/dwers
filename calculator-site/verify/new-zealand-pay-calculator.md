# Verification: new-zealand-pay-calculator

Checked 2026-12-31 / 2027-01-01. Tax year 2026-27 (1 April 2026 to 31 March 2027; Inland Revenue's "2027 tax year"), the year in force on 1 January 2027. Test file: `tests/new-zealand-pay-calculator.test.mjs` (13 cases, all PASS). `node tests/check-engine.mjs new-zealand-pay-calculator` -> ok.

## Sources opened
- Inland Revenue, Tax rates for individuals: 10.5% to $15,600, 17.5% to $53,500, 30% to $78,100, 33% to $180,000, 39% above (table "from 1 April 2025", unchanged for 2026-27; the IR335 secondary-code table for 2026-27 uses the same thresholds).
- Inland Revenue, IR335 Employer's guide (September 2026): ACC earners' levy 1.75% from 1 April 2026, maximum liable earnings $156,641, maximum levy $2,741.22; student loan threshold $24,128 ($464 a week), 12%; KiwiSaver employee rates 3.5% (default), 4%, 6%, 8%, 10%, employer minimum 3.5%; IETC up to $10 a week for income $24,000 to $70,000, reduced by 13c per dollar over $66,000.
- Inland Revenue, IR340 / IR341 PAYE deduction tables from 1 April 2026 (weekly rows $500, $800, $900; ESCT thresholds 18,720 / 64,200 / 93,720 / 216,000).
- Inland Revenue, KiwiSaver changes: default employee and employer rate 3% -> 3.5% from 1 April 2026, temporary reduction to 3% for 3 to 12 months, 4% from 1 April 2028; government contribution 25c per dollar up to $260.72, none above $180,000 taxable income.
- Inland Revenue, Changing my KiwiSaver contribution rate; Changes to the KiwiSaver contribution rate (2026 news); Payroll calculations and business rules specification (the current file is for 2027-28: ACC 1.83%, $160,244; used only to confirm the student loan and IETC rules are unchanged).
- Independent: nztax.tools "Tax on a $70,000 salary (2026-27)"; calculate.co.nz "What is my take-home pay".

## Cases (expected vs engine)
| Case | Expected (source) | Engine |
| --- | --- | --- |
| $500/week | M 75.25, ME 65.25, SL 4.32 (IR340) | same |
| $800/week | M 133.00, ME 123.00, SL 40.32 (IR340) | same |
| $900/week | M 152.25, ME 142.25, SL 52.32 (IR340) | same |
| $70,000, KiwiSaver 3.5% | tax 13,220.50; ACC 1,225; KS 2,450; net 53,104.50 (nztax.tools; calculate.co.nz 13,221 / 1,225) | same |
| $300,000, no KiwiSaver | ACC 2,741.22 (IR335); net 201,181.28 (PY) | same |
| Fortnightly $1,700 student loan | 92.64 (IR335 example) | 92.64 |
| IETC 24k / 66k / 68k / 70k | 520 / 520 / 260 / 0 (IR335 rule) | same |
| $68,000, KS 3%, IETC | net 52,409.50 (PY) | same |
| $100,000, KS 4%, student loan | tax 22,877.50; SL 9,104.64; net 62,267.86 (PY) | same |
| $200,000, KS 10%, student loan | net 99,076.64 (PY); no government contribution | same |
| $15,000, loan + IETC ticked | no SL, no IETC; net 12,637.50 (PY) | same |
| $53,500, KS 6% | tax 8,270.50; net 41,083.25 (PY) | same |
| Government KiwiSaver contribution | 260.72 at $70k; 175 at $20k (IRD rule) | same |
| Blank / zero / bad input | friendly message; bad KiwiSaver value falls back to 3.5% | ok |

PY = separate python3 computation of the official brackets, ACC, student loan and IETC rules (values in the test file).

## Mismatches and fixes
None.

## Could not verify / assumptions
- The IRD "ACC earners' levy rates" web page could not be opened (server error); the 2026-27 rate and cap were read from the IR335 employer's guide and cross-checked against the IR340 table rows, which only reconcile at 1.75%.
- The IRD online PAYE calculator was not used (interactive); IR340 table rows were used instead.
- Yearly figures are annual amounts spread evenly; IRD tables work per pay, so payslips can differ by cents. Secondary tax codes, tailored codes, extra student loan deductions and Working for Families are not modelled.
- The employer KiwiSaver line shows the 3.5% minimum even for a 3% temporary reduction (employers may choose to match 3%); ESCT is worked from salary plus employer contribution.
- Rates change again on 1 April 2027 (ACC 1.83%, cap $160,244 per IRD's 2027-28 payroll specification); this calculator covers 2026-27 only.
