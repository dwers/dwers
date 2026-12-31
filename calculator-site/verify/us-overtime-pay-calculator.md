# Verification: us-overtime-pay-calculator (2027 default, 2026)

Checked 2026-12-31. Test file: `tests/us-overtime-pay-calculator.test.mjs` (9 cases, all PASS).

## Sources opened (2026-12-31)
- IRS FAQs, qualified overtime compensation https://www.irs.gov/node/154641 (A1: the "half" of time-and-a-half is qualified; when an employer pays more, e.g. double time, only the one-half portion relied on to meet the FLSA counts; employees not covered by FLSA overtime do not qualify regardless of other laws or union contracts; A4 thresholds). The page says it is superseded by FS-2026-13; the newer fact sheet was found in search (https://www.irs.gov/pub/taxpros/fs-2026-13.pdf) but not opened.
- IRS OBBBA deductions page https://www.irs.gov/newsroom/one-big-beautiful-bill-act-tax-deductions-for-working-americans-and-seniors (cap $12,500 / $25,000 joint; phase-out above $150,000 / $300,000 MAGI; 2025-2028; joint filing if married).
- IRS Schedule 1-A draft https://www.irs.gov/pub/irs-dft/f1040s1a--dft.pdf lines 21-27 (excess / $1,000 rounded down x $100).
- Rev. Proc. 2026-35 and 2025-32 (brackets and standard deduction used for the tax-saving estimate).

## Cases (all hand calculations from the rules above; expected = engine)
| Case | Expected | Engine |
| --- | --- | --- |
| $30/h, 40 + 10 OT weekly, 1.5x | gross 85,800; premium 7,800; qualified 7,800; deduction 7,800 | same |
| same, 2027 single saving | 7,800 x 22% = 1,716 | 1,716.00 |
| double time | gross 93,600; premium 15,600; qualified 7,800 | same |
| $40/h, 20 OT | gross 145,600; qualified 20,800; deduction 12,500 (cap) | same |
| same, MFJ | deduction 20,800 (under $25,000 cap) | same |
| $50/h, 15 OT | gross 162,500; 12,500 - 12 x 100 = 11,300 | same |
| $60/h, 15 OT | gross 195,000; deduction 8,000; saving 1,920 (24%) | same |
| MAGI 150,999 vs 151,000 | 2,600 vs 2,500 (rounding down to full $1,000) | same |
| $22/h, 80 + 12 OT, 26 periods, 2026 | gross 56,056; saving 411.84 (12%) | same |

## Mismatches and fixes
- My own first test case wrongly assumed $50/h with 15 OT hours stays under $150,000; gross is $162,500, so the phase-out applies (engine 11,300 was right). Test corrected and kept as a phase-out case.

## Not verified
- No independent overtime-deduction calculator showing results in page text was found, so all expected values are hand calculations from IRS rules.
- FS-2026-13 (the newer IRS fact sheet) was not opened; if it changed the "half-time only" rule for double time, the double-time case would need review.
- Tax saving assumes the standard deduction, no credits and no other deductions; it uses the rate schedule (not the Tax Table), so it can differ from a return by a few dollars.
- The FLSA 40-hours-per-workweek rule is assumed; the engine does not check that "overtime hours" really are FLSA overtime.
