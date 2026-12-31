# Verification: present-value-future-value-calculator

Checked 2026-12-31. Test file: `tests/present-value-future-value-calculator.test.mjs` (10 cases, all PASS).

## Sources opened (2026-12-31)
- Calculator.net Future Value Calculator https://www.calculator.net/future-value-calculator.html (independent; default page and `?cyearsv=20&cstartingprinciplev=5000&cinterestratev=4&ccontributeamountv=200`; results in page text).
- Calculator.net Present Value Calculator https://www.calculator.net/present-value-calculator.html (default lump-sum and periodic-deposit results).

## Cases (expected vs engine)
| Case | Expected | Engine |
| --- | --- | --- |
| FV: $1,000 + $100/period end, 6%, 10 | FV $3,108.93, PV $1,736.01, interest $1,108.93; period 1 interest $60.00, period 10 $170.32 (CNFV default) | $3,108.927, $1,736.009 |
| FV: $5,000 + $200/period end, 4%, 20 | FV $16,911.23, PV $7,718.07; period 20 interest $642.74 (CNFV) | $16,911.231, $7,718.065 |
| PV of $1,000 in 10 periods at 6% | $558.39 (CNPV) | $558.395 |
| PV of $100/period x 10 at 6%, end | $736.01 (CNPV) | $736.009 |
| FV annuity due $1,000 x 10 at 5% | 12.577893 x 1.05 x 1,000 = $13,206.79 (hand) | $13,206.79 |
| PV annuity due $1,000 x 10 at 5% | 7.721735 x 1.05 x 1,000 = $8,107.82 (hand) | $8,107.82 |
| FV ordinary $1,000 x 10 at 5% | $12,577.89 (hand) | $12,577.89 |
| PV: $10,000 in 5 + $500/period at 3% | 8,626.09 + 2,289.85 = $10,915.94; schedule ends at $10,000 (hand) | same |
| Zero rate | $220 / $220 (hand) | same |

## Mismatches
- None.

## Not verified
- Calculator.net's beginning-of-period option could not be set by URL, so annuity-due results were checked by hand (ordinary-annuity factor x (1 + r)), not against an independent page.
