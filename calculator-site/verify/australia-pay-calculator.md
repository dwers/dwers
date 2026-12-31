# Verification: australia-pay-calculator (Australia Pay Calculator 2026-27)

Checked 2026-12-31. Test file: `tests/australia-pay-calculator.test.mjs`. Result: **47 checks passed, 0 failed**.
Rates and helpers are shared with `engines/australia-income-tax-calculator.js` (imported).

## Official sources opened (30-31 Dec 2026)
| Figure | Source |
|---|---|
| Resident rates 2026-27: 0 / 15% / 30% / 37% / 45% at 18,200 / 45,000 / 135,000 / 190,000 (bases 4,020; 31,020; 51,370) | https://www.ato.gov.au/tax-rates-and-codes/tax-rates-australian-residents |
| 16% -> 15% from 1 July 2026 (14% from 1 July 2027), "now law" | https://www.ato.gov.au/about-ato/new-legislation/in-detail/individuals/personal-income-tax-new-tax-cuts-for-every-australian-taxpayer |
| Foreign resident 2026-27: 30% to 135,000, 37%, 45% | https://www.ato.gov.au/tax-rates-and-codes/tax-rates-foreign-residents |
| WHM: 15% to 45,000, then 30/37/45 (Schedule 15 applies from 1 July 2026) | https://www.ato.gov.au/tax-rates-and-codes/schedule-15-tax-table-for-working-holiday-makers |
| LITO $700 / 5c to 45,000 / 1.5c to 66,667 | https://www.ato.gov.au/individuals-and-families/income-deductions-offsets-and-records/tax-offsets/low-income-tax-offset |
| Medicare low-income thresholds $28,011 / $35,013 (2025-26, latest published) + Angie example | https://www.ato.gov.au/individuals-and-families/medicare-and-private-health-insurance/medicare-levy/medicare-levy-reduction/medicare-levy-reduction-for-low-income-earners |
| MLS 2026-27 single 105,000 / 123,000 / 164,000 at 1 / 1.25 / 1.5% | https://www.ato.gov.au/individuals-and-families/medicare-and-private-health-insurance/medicare-levy-surcharge/medicare-levy-surcharge-income-thresholds-and-rates |
| HELP 2026-27: 15c over 69,528; 9,028 + 17c over 129,717; 10% of all above 186,050 | https://www.ato.gov.au/tax-rates-and-codes/study-and-training-support-loans-rates-and-repayment-thresholds |
| SG 12% (2026-27); maximum contribution base $270,830 a year (Payday Super) | https://www.ato.gov.au/tax-rates-and-codes/key-superannuation-rates-and-thresholds/super-guarantee |
| Concessional cap $32,500 (2026-27) | https://www.ato.gov.au/tax-rates-and-codes/key-superannuation-rates-and-thresholds/contributions-caps |
| Schedule 1 (from 1 July 2026) coefficients + worked examples (PDF NAT 1004) | https://www.ato.gov.au/tax-rates-and-codes/payg-withholding-schedule-1-statement-of-formulas-for-calculating-amounts-to-be-withheld/about-this-schedule |
| Schedule 8 study loan component examples (from 1 July 2026) | ATO STSL schedule print page (api/public/content/0-a354c7db-…) linked from Schedule 1 |
| $1,000 standard deduction for work-related expenses, first applies 2026-27 (law, Royal Assent 26 June 2026) | https://www.ato.gov.au/individuals-and-families/income-deductions-offsets-and-records/deductions-you-can-claim/work-related-deductions/standard-deduction-for-work-related-expenses and https://www.ato.gov.au/about-ato/new-legislation/latest-news-on-tax-law-and-policy |

Not yet published by the ATO: 2026-27 Medicare levy low-income thresholds. The engine uses the 2025-26 thresholds and says so in assumptions and notes. The ATO's own 2026-27 Schedule 1 also still uses the 2025-26 thresholds ($538.67 a week x 52 = $28,011; family $47,238 + $4,338 per child).

## Independent calculators read (page text, 2026-27)
wagecalculator.com.au (/salary/80000, /120000, /200000, /tax-rates/2025-26), jobsearch.com.au (/tax-calculator/20000, 30000, 45000, 80000), austax.tools (non-resident page). wagecalculator.com.au /salary/20000 and /45000 failed to load (site error), so jobsearch.com.au was used for those. paycalculator.com.au shows no results in page text (needs JavaScript), so it was not used. The ATO Simple tax calculator and Tax withheld calculator need JavaScript and were not read.

## Test cases
| # | Case | Expected | Engine | Source of expected |
|---|---|---|---|---|
| 1 | $20,000 resident | tax 0, Medicare 0, take-home 20,000 | 0 / 0 / 20,000 | jobsearch.com.au |
| 2 | $30,000 | tax 1,070; Medicare 198.90; take-home 28,731.10 | 1,070 / 198.90 / 28,731.10 | jobsearch.com.au |
| 3 | $45,000 | tax 3,695; LITO 325; take-home 40,405 | 3,695 / 325 / 40,405 | jobsearch.com.au |
| 4 | $80,000 | tax 14,520; Medicare 1,600; super 9,600; take-home 63,880; HELP ≈1,571; take-home with HELP 62,309 | 14,520 / 1,600 / 9,600 / 63,880 / 1,570.80 / 62,309.20 | wagecalculator.com.au + jobsearch.com.au |
| 5 | $120,000 no cover + HELP | tax 26,520; ML+MLS 3,600; HELP 7,571; take-home 82,309 | 26,520 / 3,600 / 7,570.80 / 82,309.20 | wagecalculator.com.au |
| 6 | $200,000 no cover + HELP | tax 55,870; ML+MLS 7,000; HELP 20,000; take-home 117,130 | 55,870 / 7,000 / 20,000 / 117,130 | wagecalculator.com.au |
| 7 | Foreign resident $80,000 | tax 24,000; no Medicare; take-home 56,000 | 24,000 / 0 / 56,000 | austax.tools + ATO foreign table |
| 8 | WHM $50,000 | tax 8,250; take-home 41,750 | 8,250 / 41,750 | wagecalculator.com.au (2025-26 page; scale unchanged in ATO Schedule 15 from 1 July 2026) |
| 9 | $29,000 Medicare | 98.90 | 98.90 | ATO worked example (Angie) |
| 10 | Weekly $1,333.45 (Schedule 1 Jabe) | 245 x 52 = 12,740 withheld | 12,708.61 annual tax + Medicare (diff −31) | ATO Schedule 1, tolerance $60 |
| 11a | Weekly $2,608.36 study loan (Schedule 8 Ex 1) | 193 x 52 = 10,036 | 10,034.01 | ATO Schedule 8, tolerance $60 |
| 11b | Fortnightly $4,409.75 (Schedule 8 Ex 2) | 260 x 26 = 6,760 | 6,768.82 | ATO Schedule 8, tolerance $60 |
| 12 | $112,000 package; $400,000 package | base 100,000, super 12,000, tax 20,520; super capped 32,499.60, base 367,500.40 | same | hand calc from ATO SG rate and max contribution base |
| 13 | $100,000 with $10,000 salary sacrifice + HELP | taxable 90,000; tax 17,520; HELP 4,570.80 (repayment income includes reportable super); SG 12,000 | same | hand calc from ATO tables |
| 14 | $30,000 second job (no tax-free threshold) | tax 4,980; Medicare 600 | same | hand calc from ATO resident table (model described below) |
| 15 | $80,000 with $1,000 standard deduction | taxable 79,000; tax + Medicare 15,800 | same | hand calc from ATO standard deduction page + rate table |
| 16 | Full Medicare exemption | 0 | 0 | rule |

Tolerances: 1 cent for hand calculations; $1 where an independent site prints whole dollars; $60 a year when comparing with ATO weekly/fortnightly withholding formulas (each pay rounded to whole dollars, earnings rounded down plus 99 cents).

## Annual tax vs payroll withholding (important)
The calculator shows the **final annual tax** for 2026-27 divided by 12, 26 or 52. Payroll withholding uses the ATO Schedule 1 formulas, which round each pay and build in the offset and Medicare phase-ins approximately. Cross-checks against Schedule 1 (scale 2, tax-free threshold claimed):
- $80,000 ($1,538.46/wk): withholding 0.32 x 1,538.99 − 181.7319 = 310.75 → $311/wk = $16,172/yr; annual tax + Medicare = $16,120 (diff $52).
- Schedule 1 Example 3 (Tan, $5,400.33/month): withholding $940/month = $11,280/yr; annual tax + Medicare on $64,803.96 = $11,229.33 (diff $51). Not used as a test because part of the gap comes from the withholding formula's design, not rounding alone.
So a payslip will typically show a few dollars more tax per pay than this calculator; the difference comes back at tax time. The $1,000 standard deduction (2026-27) is not in withholding either; the engine shows the expected refund in a note and offers an option to include it.

## Mismatches found and fixed
None of the independent or ATO-derived checks failed on the first run. Wording fixes only (summary grammar).

## Not verified / limitations
- 2026-27 Medicare levy low-income thresholds: not yet published; 2025-26 figures used.
- Tax-free threshold not claimed: modelled as a second job whose tax is worked out as if the $18,200 threshold is used by another job (no LITO, full 2% Medicare). This is a hand-calculation model, not an ATO-published figure. ATO Scale 1 withholding is higher (at $30,000: $112/wk = $5,824 vs $5,580 here) because Scale 1 also withholds Medicare on the assumed other income. Final tax depends on total income.
- Half Medicare levy exemption is applied as half of the levy after the low-income reduction; not checked against an ATO example.
- Medicare levy surcharge uses single thresholds only (no family test in this calculator); income for the surcharge test = taxable income + salary sacrifice.
- SAPTO, Division 293 tax, excess concessional contributions tax, part-year residency, and non-salary income are not modelled (notes warn where relevant).
- The ATO Simple tax calculator and Tax withheld calculator could not be read (JavaScript), so results were not compared with them directly.
- WHM and foreign residents are treated as not paying the Medicare levy; a WHM who is a resident for tax purposes (NDA countries) may differ.
