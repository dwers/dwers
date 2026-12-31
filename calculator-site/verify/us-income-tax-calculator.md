# Verification: us-income-tax-calculator (2026 default, 2027)

Checked 2026-12-31. Test file: `tests/us-income-tax-calculator.test.mjs` (20 cases, all PASS).

## Sources opened (2026-12-31)
- IRS release, tax year 2026 (OBBB amendments) https://www.irs.gov/newsroom/irs-releases-tax-inflation-adjustments-for-tax-year-2026-including-amendments-from-the-one-big-beautiful-bill and Rev. Proc. 2025-32 https://www.irs.gov/pub/irs-drop/rp-25-32.pdf : 2026 brackets (single, MFJ, HoH, MFS with base amounts), standard deduction $16,100 / $32,200 / $24,150, aged/blind $1,650 ($2,050 unmarried), CTC $2,200 / refundable $1,700.
- IRS IR-2026-133 https://www.irs.gov/newsroom/irs-releases-tax-inflation-adjustments-for-tax-year-2027-taxpayers-continue-to-benefit-from-the-working-families-tax-cuts and Rev. Proc. 2026-35 https://www.irs.gov/pub/irs-drop/rp-26-35.pdf : 2027 brackets incl. HoH (not in the release, taken from s.3.01), standard deduction $16,600 / $33,200 / $24,925, aged $1,700 ($2,100 unmarried), CTC $2,300 / refundable $1,800. All bracket base amounts re-added by hand: they match.
- IRS OBBBA deductions page https://www.irs.gov/newsroom/one-big-beautiful-bill-act-tax-deductions-for-working-americans-and-seniors : tips max $25,000; overtime max $12,500 ($25,000 joint); senior $6,000 per person 65+; phase-outs over $150,000/$300,000 and $75,000/$150,000 MAGI; joint filing required if married; available to non-itemizers; 2025-2028.
- IRS Schedule 1-A https://www.irs.gov/pub/irs-dft/f1040s1a--dft.pdf (early-release draft): phase-out lines: (MAGI - threshold) / $1,000 rounded down x $100 for tips and overtime; 6% of excess for seniors; MAGI = Form 1040 line 11b plus foreign exclusions.
- IRS FAQs on qualified overtime https://www.irs.gov/node/154641 : only the FLSA-required half-time premium qualifies.
- IRS Schedule 8812 (2026) https://www.irs.gov/pub/irs-pdf/f1040s8.pdf : $2,200 per child, $500 other dependents, thresholds $400,000/$200,000, excess rounded up to next $1,000 x 5%, $1,700 per child refundable, 15% of earned income over $2,500. IRS CTC page https://www.irs.gov/credits-deductions/individuals/child-tax-credit .
- IRS Pub 1040 (2026) Tax Table https://www.irs.gov/pub/irs-pdf/p1040.pdf and https://www.irs.gov/publications/p1040 (MFJ $25,300 example = $2,543).
- Independent: Thomson Reuters PPC 2026 Form 1040 Quick Tax Method https://www.thomsonreuters.com/content/dam/helpandsupp/en-us/Topics/ppc/files/2026-form-1040-quick-tax-method.pdf (rate x taxable - subtraction, all statuses; also says to round taxable income under $100,000 to the $25/$75 midpoint, confirming the Tax Table method).
- Independent: Tax Form Calculator 2027 single examples https://taxformcalculator.com/tax/<salary>.html .

## Cases (expected vs engine)
| Case | Expected (source) | Engine |
| --- | --- | --- |
| 2026 MFJ taxable 25,300 | 2,543 (Pub 1040 example) | 2,543 |
| 2026 row 21,450-21,500 S/MFJ/HoH | 2,329 / 2,148 / 2,223 (Tax Table) | same |
| 2026 row 33,900-33,950 S/MFJ/HoH | 3,823 / 3,575 / 3,717 (Tax Table) | same |
| 2026 row 50,000-50,050 S/MFJ/HoH; row 5,000-5,050 | 5,755 / 5,507 / 5,649; 503 (Tax Table) | same |
| 2026 single taxable 150,000 | 28,598 (TR) | 28,598.00 |
| 2026 HoH taxable 250,000 | 54,647 (TR) | 54,647.00 |
| 2026 MFJ taxable 700,000 | 182,538.50 (TR) | 182,538.50 |
| 2026 single taxable 700,000 | 214,957.25 (TR), marginal 37% | 214,957.25, 37% |
| 2026 MFJ taxable 120,000 | 15,824 (TR) | 15,824.00 |
| 2027 single wages 125,000 / 250,000 / 700,000 | 18,389.50 / 50,380.99 / 207,386.98 (TFC) | 18,389.50 / 50,381.00 / 207,387.00 |
| 2027 single wages 60,000 / 25,000 | 4,955 / 843 (Tax Table method by hand; TFC shows 4,952 / 840 with the plain bracket formula) | 4,955 / 843 |
| 2027 MFJ taxable 416,650; HoH taxable 661,350 | 84,714; 197,360 (Rev. Proc. 2026-35 base amounts) | same |
| 2026 single 80,000 + 8,000 overtime | deduction 8,000; tax 7,016 (Schedule 1-A + Tax Table by hand) | same |
| 2026 MFJ 320,000, OT 20,000, tips 10,000 | OT 18,000, tips 8,000, tax 48,028 (Schedule 1-A by hand) | same |
| 2026 single 65+, 90,000 | senior deduction 5,100, tax 9,403 (Rev. Proc. + Schedule 1-A by hand) | same |
| Caps | OT 12,500 single, tips 25,000 (IRS OBBBA page) | same |
| 2026 MFJ 60,000, 2 children | tax 2,843, ACTC 1,557, net -1,557 (Schedule 8812 by hand) | same |
| 2026 single 230,500, 1 child | credit 650, net 44,414 (Schedule 8812 by hand) | 44,414.00 |
| 2027 MFJ 150,000, 3 children | 7,879 (Rev. Proc. 2026-35 CTC $2,300, by hand) | 7,879.00 |

## Mismatches and fixes
- Tax Form Calculator (2027, under $100,000 taxable) uses the bracket formula, while IRS rules require the Tax Table below $100,000 (tax on the middle of the $50 row, rounded). Differences of $3 at $60,000 and $25,000. The engine follows the IRS method; the 2027 Tax Table itself is not published yet (it comes with the 2027 Form 1040 instructions), so 2027 table values are the IRS method applied to the Rev. Proc. 2026-35 brackets.
- No engine fixes were needed; two of my own hand calculations in other test files were corrected during testing (see those notes).

## Not verified / not modeled
- Schedule 1-A was read from the IRS early-release draft; the final 2026 Schedule 1-A text could not be confirmed. The $100-per-$1,000 rounding down for tips/overtime and 6% for seniors follow that draft.
- Not modeled: earned income credit, credits other than the CTC/ODC, the 2026 limitation on itemized deductions for taxpayers in the 37% bracket (Pub 505 2026 lists an "Overall Limitation on Itemized Deductions" worksheet), the $1,000/$2,000 charitable deduction for non-itemizers, the SALT cap inside the itemized total (users enter their own capped total), car loan interest deduction, AMT, the three-or-more-children ACTC alternative (Schedule 8812 Part II-B), married filing separately.
- State estimate depends on us-states.js (skeleton today; returns 0).
- Independent check for MFJ and HoH at 2027 relies on Rev. Proc. 2026-35 base amounts (no independent 2027 MFJ/HoH calculator with results in page text was found).
