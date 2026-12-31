# Verification: uk-capital-gains-tax-calculator (UK, 2026/27)

Checked 2026-12-31. Test file: `tests/uk-capital-gains-tax-calculator.test.mjs` — **19 tests, all PASS**.

## Sources opened
- https://www.gov.uk/guidance/capital-gains-tax-rates-and-allowances (read 2026-12-30): 2026/27 annual exempt amount £3,000 (most trusts £1,500); individuals 18% and 24%; BADR/Investors' Relief 18%; no separate residential-property rate listed.
- https://www.gov.uk/capital-gains-tax/rates (read 2026-12-29): higher/additional-rate taxpayers 24%; basic-rate taxpayers 18% within the £37,700 basic rate band, 24% above; two 2026/27 worked examples; carried interest now taxed as income.
- https://www.gov.uk/hmrc-internal-manuals/capital-gains-manual/cg21204 (read 2026-12-29): available basic rate band is computed assuming the individual is not a Scottish or Welsh taxpayer (TCGA92/S1J(6)).
- https://www.gov.uk/business-asset-disposal-relief (read 2026-12-29): 18% for disposals from 6 April 2026.
- https://www.gov.uk/income-tax-rates (read 2026-12-30): PA £12,570, taper over £100,000.
- https://www.gov.uk/report-and-pay-your-capital-gains-tax/if-you-sold-a-property-in-the-uk-on-or-after-6-april-2020 (read 2026-12-29): report and pay within 60 days of completion.
- Independent: ukcapitalgainstaxcalculator.co.uk result pages /cgt/20000 and /cgt/200000 (read 2026-12-31).

## Test cases
| Case | Expected | Engine | Source |
|---|---|---|---|
| Taxable income £20,000 (income £32,570), gain £12,600 | £1,728 | £1,728.00 | GOV.UK example 1 |
| Same, gain £52,600 | £17,700×18% + £31,900×24% = £10,842 | £10,842.00 | GOV.UK example 2 |
| Both examples as residential property | same | same | GOV.UK (one rate set) |
| Gain £2,900 | £0 | £0 | £3,000 AEA |
| Income £60,000, gain £20,000 | 24% × 17,000 = £4,080 | £4,080 | GOV.UK higher-rate 24% |
| No income, gain £40,700 | 18% × 37,700 = £6,786 | £6,786 | GOV.UK band rule |
| Income £150,000, gain £100,000 | 24% × 97,000 = £23,280 | £23,280 | GOV.UK |
| Gain £20,000, losses £5,000, taxable income £20,000 | 18% × 12,000 = £2,160 | £2,160 | GOV.UK method |
| BADR, gain £100,000 | 18% × 97,000 = £17,460 | £17,460 | GOV.UK BADR |
| Scotland, income £50,000, gain £13,270 | 270×18% + 10,000×24% = £2,448.60; same as rUK | £2,448.60 | HMRC CG21204 |
| Income £110,000 (taxable £102,430), gain £13,000 | £2,400 | £2,400 | GOV.UK taper + 24% |
| Independent: £20,000 gain at income £20k / £35k / £45k / £55k | £3,060 / £3,163.80 / £3,763.80 / £4,080 | identical | ukcapitalgainstaxcalculator.co.uk |
| Independent: £200,000 gain at income £20k / £35k / £45k / £55k | £45,463.80 / £46,363.80 / £46,963.80 / £47,280 | identical | ukcapitalgainstaxcalculator.co.uk |

## Mismatches found and fixed
- None in figures. Removed an unverified "£1 million" BADR lifetime-limit figure from the notes (the GOV.UK BADR pages opened did not state it); the note now says only that a lifetime limit applies.

## Could NOT be verified
- HMRC's own CGT calculator needs JavaScript and was not read. The independent site used is a smaller specialist site, not a long-established brand; its figures agree exactly with GOV.UK's method.
- Not modelled: savings/dividend income position, Gift Aid or relief-at-source pension band extension, multiple disposals with different rates, trusts, non-residents, carried interest, BADR lifetime limit.
