# Verification: uk-student-loan-repayment-calculator (UK, 2026/27)

Checked 2026-12-31. Test file: `tests/uk-student-loan-repayment-calculator.test.mjs` — **17 tests, all PASS**.

## Sources opened
- https://www.gov.uk/guidance/rates-and-thresholds-for-employers-2026-to-2027 (read 2026-12-30): P1 £26,900, P2 £29,385, P4 £33,795, P5 £25,000, PG £21,000; 9% / 6%.
- https://www.gov.uk/repaying-your-student-loan/what-you-pay (read 2026-12-30): same thresholds; worked examples; interest 4.1% (Plans 1, 4, 5), 6% (PG), Plan 2 4.1% at ≤£29,385, "4.1% plus up to 1.9%" between £29,386 and £52,884, 6% at ≥£52,885; Plan 1+2 and PG+Plan 2 combination rules.
- https://www.gov.uk/repaying-your-student-loan/when-your-student-loan-gets-written-off-or-cancelled (read 2026-12-30): write-off 25 years (Plan 1, post-Sept-2006 loans), 30 (Plan 2, Plan 4 post-Aug-2007, PG), 40 (Plan 5) after the April first due.
- https://www.gov.uk/government/news/interest-rate-cap-introduced-to-protect-plan-2-borrowers (read 2026-12-06 copy): 6% cap on Plan 2/3 from 1 September 2026.
- Independent: Save the Student, https://www.savethestudent.org/student-finance/student-loan-repayments.html (read 2026-12-31), 2026/27 monthly repayment tables (rounded to nearest £).

## Test cases
| Case | Expected | Engine | Source |
|---|---|---|---|
| Plan 1, £33,000 | £45/month | 45.75 → £45 | GOV.UK example |
| Plan 4, £36,000 | £16/month | 16.54 → £16 | GOV.UK example |
| Plan 1+2, £38,400 | £86 total; Plan 1 £18, Plan 2 £68 | 86.25 / 18.64 / 67.61 → 86 / 18 / 67* | GOV.UK example (*within £1; GOV.UK rounds the total, then caps Plan 1) |
| PG + Plan 2, £30,000 | £45 + £4.68 = £49 | £45 + £4.61 → £49 | GOV.UK example |
| £45,000 each plan | P1 £1,629; P2 £1,405.35; P4 £1,008.45; P5 £1,800; PG £1,440 | identical | HMRC thresholds × rate |
| £24,000 Plan 2 | £0 | £0 | threshold |
| £150,000 Plan 2 + PG | £18,595.35 | £18,595.35 | HMRC thresholds |
| Save the Student P1 £30k/40k/60k/100k | 23 / 98 / 248 / 548 per month | 23.25 / 98.25 / 248.25 / 548.25 | independent |
| Save the Student P2 £30k/40k/60k/100k | 5 / 80 / 230 / 530 | 4.61 / 79.61 / 229.61 / 529.61 | independent |
| Save the Student P4 £40k/60k/100k | 47 / 197 / 497 | 46.54 / 196.54 / 496.54 | independent |
| Save the Student P5 £30k/40k/60k/100k | 38 / 113 / 263 / 563 | 37.50 / 112.50 / 262.50 / 562.50 | independent |
| Save the Student annual: P1 £31,900, P2 £33,385, P4 £38,795, P5 £30,000 | £450 / £360 / £450 / £450 | identical | independent |
| Plan 2 interest at £25k / £29,385 / £60k | 4.1% / 4.1% / 6% | same | GOV.UK |
| Payoff: Plan 1 £10,000, 4.1%, £1,629/yr | n = −ln(1 − rB/P)/ln(1+r) = 85.0 months; total ≈ £11,539 | 7.2 years (86 whole months incl. final part-month); £11,539.30 | closed-form amortisation |
| Write-off: Plan 2 £50,000, income £30,000, first due 2022 | April 2052; repaid 9%×615×26 = £1,439.10 | April 2052; £1,439.10 | GOV.UK 30 years |
| Plan 5 first due 2027 / Plan 1 first due 2010 | April 2067 / April 2035 | same | GOV.UK |

## Mismatches found and fixed
- None in figures. The interest-rate line was moved from `lines` to `notes` (it is a percentage, not money).

## Assumptions / could NOT be verified
- Plan 2 interest between £29,385 and £52,885 is interpolated linearly; GOV.UK says only "4.1% plus up to 1.9%", so the exact in-between rate is an assumption.
- The payoff estimate holds income, thresholds and interest flat from April 2026 and adds interest monthly (SLC adds it daily); it is a guide only. Age-65 write-off for pre-2006 Plan 1 and older Plan 4 loans is not modelled.
- No payoff estimate for Plan 1 + Plan 2 together (would need two balances).
- Save the Student is an independent consumer site, not an official calculator.
