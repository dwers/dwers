# Verification: us-paycheck-calculator (2027 default, 2026)

Checked 2026-12-31. Test file: `tests/us-paycheck-calculator.test.mjs` (16 cases, all PASS). Shared data: `engines/us-federal.js`.

## Sources opened (2026-12-31)
- IRS Pub 15-T (2027) https://www.irs.gov/pub/irs-prior/p15t--2027.pdf : Worksheet 1A (line 1g $12,900 MFJ / $8,600 others, $0 if Step 2 box checked), 2027 annual percentage method tables (STANDARD and Step 2 checkbox, all three statuses, every row copied into us-federal.js), wage bracket tables (biweekly, weekly, monthly, daily rows used as tests). "What's new" mentions the tips and overtime deductions and that employees account for them through Form W-4; no change to the employer computation.
- IRS Pub 15-T (2026) https://www.irs.gov/pub/irs-prior/p15t--2026.pdf : same items for 2026.
- IRS Pub 15 (2027) https://www.irs.gov/publications/p15 and https://www.irs.gov/pub/irs-prior/p15--2027.pdf : SS 6.2% each, wage base $192,300; Medicare 1.45% each; supplemental 22% / 37% over $1 million.
- SSA https://www.ssa.gov/OACT/COLA/cbb.html : 2026 $184,500, 2027 $192,300.
- IRS Additional Medicare Tax Q&A https://www.irs.gov/ADMTfaqs : employer withholds 0.9% over $200,000 regardless of filing status.
- Rev. Proc. 2026-35 https://www.irs.gov/pub/irs-drop/rp-26-35.pdf ; Rev. Proc. 2025-32 https://www.irs.gov/pub/irs-drop/rp-25-32.pdf (brackets the Pub 15-T tables are built from; base amounts re-added by hand and all match).
- Independent: Tax Form Calculator 2027 single examples https://taxformcalculator.com/tax/25000.html , /60000.html , /125000.html , /250000.html , /700000.html (results are in page text).

## Cases (expected vs engine)
Official wage-bracket rows (tables are figured at the row midpoint and rounded to whole dollars; engine run at the midpoint, tolerance $0.50). Columns: MFJ std / MFJ Step2 / HoH std / HoH Step2 / Single std / Single Step2.

| Year, table, row | Pub 15-T values | Engine (per period) |
| --- | --- | --- |
| 2027 biweekly 2,300-2,320 | 104 191 148 262 191 333 | 104.28 190.74 148.12 261.78 190.74 332.99 |
| 2027 biweekly 3,620-3,650 | 263 449 307 574 449 649 | 263.28 449.30 307.12 574.43 449.30 648.84 |
| 2027 biweekly 1,005-1,020 | 0 37 5 57 37 78 | 0.00 37.40 5.38 56.96 37.40 78.27 |
| 2027 monthly 5,005-5,045 | 228 416 323 572 416 726 | 228.33 415.67 323.33 571.59 415.67 725.89 |
| 2027 weekly 1,200-1,210 | 58 101 80 142 101 177 | 58.14 101.37 80.06 141.89 101.37 177.50 (exact 177.497) |
| 2027 daily 350-355 (10-cent table) | 25.00 42.50 29.40 54.80 42.50 62.20 | 25.008 42.510 29.392 54.803 42.510 62.244 |
| 2026 biweekly 2,285-2,305 | 108 192 150 266 192 335 | 107.71 191.55 150.32 266.21 191.55 335.09 |
| 2026 weekly 1,205-1,215 | 61 103 83 147 103 182 | 61.35 103.28 82.66 146.85 103.28 182.07 |
| 2026 monthly 4,985-5,025 | 237 419 330 584 419 733 | 237.27 418.93 329.60 583.93 418.93 733.18 |

Independent, 2027 single, TX, every pay frequency (annual withholding equals tax on salary - $16,600 for a plain W-4, which is what Tax Form Calculator shows as federal tax):

| Salary | TFC federal | Engine | TFC Medicare / Addl | Engine | Social Security expected | Engine |
| --- | --- | --- | --- | --- | --- | --- |
| 25,000 | 840.00 | 840.00 | 362.50 / 0 | 362.50 / 0 | 1,550.00 (TFC) | 1,550.00 |
| 60,000 | 4,952.00 | 4,952.00 | 870.00 / 0 | 870.00 / 0 | 3,720.00 (TFC) | 3,720.00 |
| 125,000 | 18,389.50 | 18,389.50 | 1,812.50 / 0 | 1,812.50 / 0 | 7,750.00 (TFC) | 7,750.00 |
| 250,000 | 50,380.99 | 50,381.00 | 3,625.00 / 450.00 | same | 11,922.60 (SSA x 6.2%) | 11,922.60 |
| 700,000 | 207,386.98 | 207,387.00 | 10,150.00 / 4,500.00 | same | 11,922.60 | 11,922.60 |

Hand check, Worksheet 1A: 2027 MFJ biweekly $90,000, 401(k) 6%, health $2,400, Step 3 $4,400, Step 4(c) $20: expected 57.2308 per period, engine 57.2308; SS on $87,600 = 5,431.20, engine 5,431.20. TX and FL show no state income tax.

## Mismatches and fixes
- Tax Form Calculator applies the 2026 Social Security wage base ($184,500) to 2027, giving SS $11,439.00 at $250,000 and $700,000. SSA and Pub 15 (2027) give $192,300, so the engine uses $192,300 (SS $11,922.60); its take-home is therefore $483.60 lower than TFC there. Not an engine error.
- TFC rounds federal tax to the cent oddly ($50,380.99 vs exact $50,381.00); within $0.05.
- No engine fixes were needed for this calculator.

## Not verified
- State lines: us-states.js is still a skeleton returning 0, so only TX and FL were tested. State results must be verified by the states helper.
- No 2027 worked percentage-method example exists in Pub 15-T 2027 (only a nonresident alien wage-bracket example), so official checks rely on the wage-bracket tables.
- The engine does not round per-period withholding to whole dollars (Pub 15-T allows but does not require it).
- Mid-year changes in pay, pre-tax deductions that are not Section 125 (e.g. post-tax HSA), nonresident alien adjustments and local taxes are not modeled.
