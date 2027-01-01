# Verification: india-income-tax-calculator (tax year 2026-27)

Checked 2026-12-31. Test file: `tests/india-income-tax-calculator.test.mjs` (33 cases, all PASS). Shape check `node tests/check-engine.mjs india-income-tax-calculator`: ok.

Tax year in force on 1 January 2027: **tax year 2026-27** (1 April 2026 to 31 March 2027). This is the first tax year under the **Income-tax Act, 2025** (which replaced the 1961 Act and its "assessment year"). The surcharge and cess for the year come from section 3 of the **Finance Act, 2026**.

## Sources opened (2026-12-31)
| Figure | Source |
|---|---|
| New regime slabs, section 202(1): nil to 4,00,000; 5% to 8,00,000; 10% to 12,00,000; 15% to 16,00,000; 20% to 20,00,000; 25% to 24,00,000; 30% above | https://www.incometaxindia.gov.in/w/section-202-78 |
| Rebate, section 156: old 100% of tax or Rs 12,500 if income ≤ 5,00,000; section 202 income ≤ 12 lakh: up to Rs 60,000; above 12 lakh relief = tax in excess of income over 12 lakh | https://www.incometaxindia.gov.in/w/section-156-84 |
| Standard deduction, section 19: Rs 75,000 under section 202(1), Rs 50,000 otherwise | https://www.incometaxindia.gov.in/w/section-19-199 |
| Old regime slabs by age (2.5 / 3 / 5 lakh nil bands; 5%, 20%, 30%), surcharge 10/15/25/37% at 50 lakh / 1 cr / 2 cr / 5 cr, marginal relief rule | Finance Act, 2026 First Schedule https://www.incometaxindia.gov.in/w/first-schedule-104 |
| Section 3 applies to the tax year from 1 April 2026; section 202 income surcharge 10/15/25% (no 37% tier); cess 4% of tax plus surcharge | Finance Bill 2026 https://incometaxindia.gov.in/Budgets%20and%20Bills/2026/Finance_Bill-2026.pdf |
| Section 123 limit Rs 1,50,000; Schedule XV para 1(f) employee contribution to a recognised PF qualifies | https://www.incometaxindia.gov.in/w/section-123-96 , https://www.incometaxindia.gov.in/w/schedule-xv-2 |
| Section 126: Rs 25,000 self/family, Rs 25,000 parents, Rs 50,000 for a senior citizen | https://www.incometaxindia.gov.in/w/section-126-96 |
| EPF 12% of wages (employee and employer), wage ceiling Rs 15,000 a month | Ministry of Labour PIB note https://labour.gov.in/sites/default/files/pib1942083.pdf ; ceiling still Rs 15,000 under the EPF Scheme 2026 per Business Today (7 July 2026) |
| ITD worked examples for tax year 2026-27 (Mukesh, Raja, Karan) | https://www.incometaxindia.gov.in/documents/d/guest/faqs-on-computation-of-tax |
| Older rate summary pages (AY 2025-26 / 2026-27), same slabs | https://incometaxindia.gov.in/Documents/Left%20Menu/TAX%20RATES_Indvl.htm , https://www.incometaxindia.gov.in/w/tax-rates%E2%80%8B |

Independent worked examples (page text): Masai School tax year 2026-27 table, TaxGarden 13-lakh article, ClearTax marginal-relief examples (URLs in the test file header).

## Cases (expected vs engine, total tax incl. cess)
| Case | Expected | Engine | From |
| --- | --- | --- | --- |
| New 10,00,000 / 12,75,000 | 0 / 0 | 0 / 0 | Masai School, TaxGarden |
| New 12,80,000 | 5,200 | 5,200 | TaxGarden |
| New 13,00,000 | 26,000 | 26,000 | Masai School, TaxGarden |
| New 13,25,000 / 13,50,000 / 14,00,000 | 52,000 / 74,100 / 81,900 | same | TaxGarden |
| New 15 / 18 / 20 / 25 / 30 / 40 lakh | 97,500 / 1,50,800 / 1,92,400 / 3,19,800 / 4,75,800 / 7,87,800 | same | Masai School |
| New total income 51 lakh | 12,27,200 | 12,27,200 | ClearTax |
| New 6 crore salary | 2,28,24,750 (surcharge stays 25%) | same | python3 |
| New regime with HRA/80C entered | 97,500 (ignored) | 97,500 | rule |
| Old 13 lakh A / B / C | 1,95,000 / 1,40,400 / 91,520 | same | TaxGarden |
| Old total income 51 lakh | 14,69,000 | 14,69,000 | ITD (Mukesh) |
| Old total income 1.02 crore | 34,25,500 | 34,25,500 | ITD (Raja) |
| Old total income 1.07 crore | 36,14,910 | 36,14,910 | ITD (Karan) |
| Old total income 1.01 crore | 33,21,500 | 33,21,500 | ClearTax figures + python3 |
| Old 6 crore salary | 2,53,57,878 | same | python3 |
| Old 5,50,000 / 5,60,000 below 60 | 0 / 15,080 | same | python3 |
| Old 60-79 10 lakh; 80+ 9 lakh | 1,04,000; 72,800 | same | python3 |
| Old 80D self entered 40,000 (capped 25,000) | 1,40,400 | same | TaxGarden B + cap |
| EPF 12% of 6 lakh basic; ceiling | 72,000; 21,600 | same | python3 |
| New 15 lakh take-home with EPF | 13,30,500 | same | python3 |
| Old 15 lakh, EPF + 80C capped at 1.5 lakh | tax 2,10,600, take-home 12,17,400 | same | python3 |
| Zero / blank salary | 0 / friendly message | same | — |

Note on the ITD Raja example: its text says 10% for the 1-2 crore band but its figures use 15%; the statute (15% above Rs 1 crore) and its figures agree with the engine.

## Mismatches and fixes
None in the final run. (A draft note comparing the other regime and a reference to a TDS section number were removed as not verified.)

## Not verified
- The Income Tax Department's own online tax calculator needs JavaScript and was not read; its FAQ worked examples were used instead.
- The enacted Finance Act, 2026 text was read only through the Department's First Schedule page and the Finance Bill 2026; the section 202 surcharge table (no 37% tier) was read from the Bill.
- EPFO's own contribution-rate PDF could not be opened; the 12% rate and Rs 15,000 ceiling come from the Ministry of Labour note and a news report on the EPF Scheme 2026.
- Parents' health-insurance cap is applied as Rs 50,000 (correct only if a parent is a senior citizen; otherwise Rs 25,000) — stated in the assumptions. Professional tax, employer NPS, the Rs 5,000 preventive check-up sub-limit and non-resident rules are not modelled.
