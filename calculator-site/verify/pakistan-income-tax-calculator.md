# Verification: pakistan-income-tax-calculator (Tax Year 2027)

Checked 2026-12-31. Test file: `tests/pakistan-income-tax-calculator.test.mjs` (19 cases, all PASS). Shape check `node tests/check-engine.mjs pakistan-income-tax-calculator`: ok.

Tax year in force on 1 January 2027: **Tax Year 2027** (1 July 2026 to 30 June 2027), rates set by the **Finance Act 2026**.

## Sources opened (2026-12-31)
| Figure | Source |
|---|---|
| Salaried slabs (section 149 / First Schedule Part I Division I): 0% to 600,000; 1%; 6,000+11% over 1.2m; 116,000+20% over 2.2m; 316,000+25% over 3.2m; 541,000+29% over 4.1m; 976,000+32% over 5.6m; 1,424,000+35% over 7m | FBR Withholding Tax Rates Card "updated up to June 30, 2026 as per Finance Act, 2026" https://download1.fbr.gov.pk/Docs/202681113864992WithholdingTaxRatesCard2027.pdf |
| Same salaried table as substituted by the Bill; section 4AB proviso (9% surcharge on salaried above Rs 10m) replaced by "no surcharge shall be payable"; section 4C super tax for other persons 8% of income above Rs 500m | FBR Finance Bill 2026 https://fbr.gov.pk/Budget2026-27/FinanceBill/Finance-Bill-2026.pdf |
| 35% threshold raised from Rs 4.1m to Rs 7m; super tax abolished up to Rs 500m, 10% -> 8% above | FBR Budget 2026-27 salient features https://fbr.gov.pk/Budget2026-27/SalientFeatures/Salient-Feature.pdf |
| Section 4AB: 10% of Division I tax for individuals and AOPs where taxable income exceeds Rs 10m | FBR Finance Act 2024 https://download1.fbr.gov.pk/Docs/2024630146346801FinanceAct-2024.pdf |
| Enacted tables (salaried as above; non-salaried 0 / 15% / 90,000+20% over 1.2m / 170,000+30% over 1.6m / 650,000+40% over 3.2m / 1,610,000+45% over 5.6m, "not revised" by the Act); salaried exempted from surcharge; 75% salary condition | KPMG Pakistan, A Brief of Finance Act 2026 https://assets.kpmg.com/content/dam/kpmgsites/pk/pdf/2026/07/A%20Brief%20of%20Finance%20Act%202026.pdf.coredownload.inline.pdf |
| Finance Act 2026 is listed by FBR | https://fbr.gov.pk/Categ/Income-Tax-Ordinance/620 |

Independent calculators / worked examples (page text):
- ProPakistani (12 June 2026) monthly tax table, new vs old slabs: https://propakistani.pk/2026/06/12/heres-how-much-tax-youll-be-paying-after-revised-tax-slabs/
- ToolsFluent worked examples 2026-27: https://www.toolsfluent.com/blog/salary-tax-worked-examples-pakistan-2026-27

## Cases (expected vs engine)
| Case | Expected yearly tax | Engine | From |
| --- | --- | --- | --- |
| Salaried 720,000 | 1,200 (100/month) | 1,200 | ProPakistani |
| Salaried 1,200,000 | 6,000 (500/month) | 6,000 | ProPakistani, ToolsFluent |
| Salaried 1,800,000 | 72,000 | 72,000 | ProPakistani, ToolsFluent |
| Salaried 2,400,000 | 156,000 | 156,000 | ProPakistani, ToolsFluent |
| Salaried 3,300,000 | 28,417 x 12 = 341,004 (page rounds monthly) | 341,000 | ProPakistani (tol Rs 12) |
| Salaried 4,800,000 | 744,000 | 744,000 | ProPakistani, ToolsFluent |
| Salaried 7,200,000 | 1,494,000 | 1,494,000 | ProPakistani |
| Salaried 12,000,000 (no surcharge) | 3,174,000 | 3,174,000 | ProPakistani, ToolsFluent |
| Salaried 480,000 / 600,000 / 0 | 0 | 0 | ToolsFluent / slab table |
| Monthly take-home at 1,500,000 | 121,750 a month (tax 3,250) | 121,750 / 3,250 | ToolsFluent |
| Non-salaried 1,500,000 | 150,000 | 150,000 | python3 of official table |
| Non-salaried 9,000,000 | 3,140,000 | 3,140,000 | python3 |
| Non-salaried 12,000,000 | 4,490,000 + 449,000 surcharge = 4,939,000 | 4,939,000 | python3 |
| Salaried 600,000,000 | 208,974,000 + 48,000,000 super tax = 256,974,000 | 256,974,000 | python3 |
| Blank salary | friendly message | "Enter your yearly gross salary…" | — |

Cross-check: ProPakistani's old-slab figure for Rs 1,000,000/month (3,685,296 a year) equals the Tax Year 2026 slab tax plus the old 9% salaried surcharge, which confirms the surcharge was the only change at that level besides the slabs.

## Mismatches and fixes
None. (Marginal rate is taken from the slab rate so it does not spike at the Rs 10m surcharge and Rs 500m super tax cliffs.)

## Not verified
- The Finance Act 2026 PDF on download1.fbr.gov.pk could not be opened (site error); the enacted figures come from FBR's own rate card updated per the Finance Act 2026, the FBR Finance Bill, and KPMG's brief of the enacted Act, which all agree.
- No official FBR table of the non-salaried rates for Tax Year 2027 was opened; KPMG states the Act did not revise them, and the engine uses the table KPMG quotes.
- FBR's own online tax calculator was not opened (no page for it found in search).
- The section 4C "income" for super tax is wider than taxable income; the engine uses taxable income. Tax credits, exempt allowances, EOBI and provincial social security are not modelled.
