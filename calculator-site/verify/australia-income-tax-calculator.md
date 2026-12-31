# Verification: australia-income-tax-calculator (Australia Income Tax Calculator 2026-27)

Checked 2026-12-31. Test file: `tests/australia-income-tax-calculator.test.mjs`. Result: **40 checks passed, 0 failed**.
This engine also exports the shared rate tables and helpers used by `australia-pay-calculator.js`.

## Official sources opened (30-31 Dec 2026)
| Figure | Source |
|---|---|
| Resident rates 2026-27 (15% bottom rate, bases 4,020 / 31,020 / 51,370) and 2025-26 (16%, bases 4,288 / 31,288 / 51,638) | https://www.ato.gov.au/tax-rates-and-codes/tax-rates-australian-residents |
| Legislated cut 16% → 15% (1 July 2026) → 14% (1 July 2027) | https://www.ato.gov.au/about-ato/new-legislation/in-detail/individuals/personal-income-tax-new-tax-cuts-for-every-australian-taxpayer |
| Foreign resident 2026-27 and 2025-26 (identical: 30% to 135,000; 40,500 + 37%; 60,850 + 45%) | https://www.ato.gov.au/tax-rates-and-codes/tax-rates-foreign-residents |
| WHM 2025-26 (15% to 45,000; 6,750 + 30%; 33,750 + 37%; 54,100 + 45%); 2026-27 from Schedule 15 (same scale) | https://www.ato.gov.au/tax-rates-and-codes/tax-rates-working-holiday-makers and https://www.ato.gov.au/tax-rates-and-codes/schedule-15-tax-table-for-working-holiday-makers |
| LITO | https://www.ato.gov.au/individuals-and-families/income-deductions-offsets-and-records/tax-offsets/low-income-tax-offset |
| Medicare single thresholds 28,011 / 35,013 (2025-26) + Angie example | https://www.ato.gov.au/individuals-and-families/medicare-and-private-health-insurance/medicare-levy/medicare-levy-reduction/medicare-levy-reduction-for-low-income-earners |
| Medicare family thresholds 47,238 / 59,047, +4,338 / +5,423 per child (2025-26) | https://www.ato.gov.au/individuals-and-families/medicare-and-private-health-insurance/medicare-levy/medicare-levy-reduction/medicare-levy-reduction-family-income |
| MLS 2026-27 single 105,000 / 123,000 / 164,000, family 210,000 / 246,000 / 328,000; 2025-26 101,000 / 118,000 / 158,000 and 202,000 / 236,000 / 316,000; +1,500 per child after the first; definition of income for MLS | https://www.ato.gov.au/individuals-and-families/medicare-and-private-health-insurance/medicare-levy-surcharge/medicare-levy-surcharge-income-thresholds-and-rates |
| HELP 2026-27 (69,528 / 129,717 / 186,050, base 9,028) and 2025-26 (67,000 / 125,000 / 179,285, base 8,700); repayment income definition | https://www.ato.gov.au/tax-rates-and-codes/study-and-training-support-loans-rates-and-repayment-thresholds |
| Schedule 1 (from 1 July 2026) family levy adjustment examples (Wendy, Kareem) | https://www.ato.gov.au/tax-rates-and-codes/payg-withholding-schedule-1-statement-of-formulas-for-calculating-amounts-to-be-withheld/about-this-schedule (PDF NAT 1004) |
| $1,000 standard deduction (2026-27); Working Australians tax offset starts 2027-28 (not in 2026-27) | https://www.ato.gov.au/individuals-and-families/income-deductions-offsets-and-records/deductions-you-can-claim/work-related-deductions/standard-deduction-for-work-related-expenses ; https://www.ato.gov.au/about-ato/new-legislation/in-detail/individuals/working-australians-tax-offset |

Not yet published: 2026-27 Medicare levy low-income thresholds (single and family). The latest official (2025-26) figures are used for both years, stated in assumptions and in a result note. The ATO's 2026-27 Schedule 1 uses the same figures.

## Independent calculators read
wagecalculator.com.au (/salary/80000, /120000, /200000, /tax-rates/2025-26), jobsearch.com.au (/tax-calculator/20000, 30000, 45000), austax.tools (non-resident page, 2026-27). paycalculator.com.au and the ATO Simple tax calculator need JavaScript and could not be read.

## Test cases
| # | Case | Expected | Engine | Source |
|---|---|---|---|---|
| 1 | $80,000, 2026-27 | tax 14,520; total 16,120; marginal 32% | 14,520 / 16,120 / 0.32 | wagecalculator.com.au, austax.tools; marginal by hand from ATO table |
| 2 | $80,000, 2025-26 | tax 14,788; total 16,388 | 14,788 / 16,388 | wagecalculator.com.au 2025-26 page |
| 3 | $29,000, 2025-26 | Medicare 98.90; tax 1,028 | 98.90 / 1,028 | ATO Angie example; tax by hand from ATO 2025-26 table |
| 4 | $30,000 | tax 1,070; Medicare 198.90 | same | jobsearch.com.au |
| 5 | $20,000; $45,000 | total 0; tax 3,695 + Medicare 900 | same | jobsearch.com.au |
| 6 | $120,000 no cover + HELP; with cover | 26,520; ML+MLS 3,600; HELP 7,571; with cover total 28,920 | 26,520 / 3,600 / 7,570.80 / 28,920 | wagecalculator.com.au; ATO MLS page |
| 7 | $200,000 no cover + HELP | 55,870; 7,000; 20,000; marginal 47% | same | wagecalculator.com.au |
| 8 | Foreign $80,000; $250,000 | 24,000; 87,850 | same | austax.tools; ATO foreign table by hand |
| 9 | WHM $50,000 (2025-26 and 2026-27) | 8,250 | 8,250 | wagecalculator.com.au; ATO Schedule 15 |
| 10 | Family Medicare reduction | Wendy: reduction 18.6128/wk x 52 = 967.87; Kareem 18.0658/wk x 52 = 939.42; family income 47,000 → nil | 967.84 / 939.40 / 0 (within $1) | ATO Schedule 1 worked examples; ATO family threshold page |
| 11 | MLS family tier 1 (240,000 combined, 2 children) | 1,500 | 1,500 | hand calc from ATO MLS table |
| 11b | MLS single: $130k 1.25% = 1,625; $103k nil (2026-27) vs 1,030 (2025-26); reportable super counted | same | same | hand calc from ATO MLS table |
| 12 | HELP table points | 0 at 69,528; 12,476.11 at 150k (2026-27); 12,950 (2025-26); 19,000 at 190k | same | ATO HELP table |
| 13 | LITO | 700; 575 at 40k; 100 at 60k; 0 at 70k | same | ATO LITO page |

Tolerances: 1 cent for ATO tables/examples; $1 for sites printing whole dollars and for Schedule 1 weekly figures x 52 (weekly threshold rounded to cents).

## Mismatches found and fixed
No failing checks. One note fixed: the "thresholds not yet published" note now shows only for 2026-27 residents (for 2025-26 the thresholds are the actual ones).

## Not verified / limitations
- 2026-27 Medicare low-income thresholds (latest official 2025-26 figures used).
- Half Medicare levy exemption: applied as half the levy after the low-income reduction; no ATO example checked.
- MLS family rules are simplified: the spouse's fringe benefits and other MLS items are not asked for, and the rule that a person with very low income does not pay the surcharge on their share is not modelled (note shown).
- MLS is charged on taxable income + reportable fringe benefits; the family trust distribution tax component is ignored.
- SAPTO and other offsets, part-year residency, the foreign-resident HELP worldwide-income rules, and NDA-country WHMs taxed as residents are not modelled.
- ATO Simple tax calculator results could not be read (JavaScript), so no direct comparison with it.
- HELP at exactly $129,717 follows the ATO table literally (15c band gives $9,028.35, while the next band starts from the ATO's rounded $9,028), a 35-cent step that comes from the published table.
