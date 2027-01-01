# Verification: saudi-salary-calculator

Checked 2026-12-31 / 2027-01-01. Test file: `tests/saudi-salary-calculator.test.mjs` (16 cases, all PASS). Year: calendar 2027.

## Sources opened
- Social Insurance Law 1445 (Royal Decree M/273) and implementing decision, text on Qanoniah https://qanoniah.com/en/File/MO1KpeND47mmRed7VbAa2dZxE-Social-Insurance-Law-1445 : annuities 18% in the first 12 months, then 19%, 20%, 21%, 22%; employer 50% / subscriber 50%; unemployment insurance 1.5% split equally; maximum contributory wage SAR 45,000 (Art. 8(2)); contributions on basic wage, regulations may add allowances; does not apply to people with earlier contribution periods.
- GOSI Saudi workers https://www.gosi.gov.sa/GOSIOnline/Saudi_Workers&locale=en_US : annuities 9% + 9%; contributory wage = basic plus housing allowance; not above SAR 45,000 nor below SAR 1,500 a month.
- GOSI Social Insurance Law (1421) https://beta.gosi.gov.sa/en/social-insurance : occupational hazards 2% employer only.
- Argaam citing GOSI https://www.argaam.com/en/article/articledetail/id/1824657 : new law effective 3 July 2024 for new entrants; +0.5% each (employee and employer) a year from the second to fifth year.
- Oracle Payroll 25B https://docs.oracle.com/en/cloud/saas/readiness/hcm/25b/payr-25b/25B-payroll-wn-f37393.htm : 9% from 3 Jul 2024, 9.5% 3 Jul 2025, 10% 3 Jul 2026, 10.5% 3 Jul 2027, 11% 3 Jul 2028.
- Emplotec GOSI calculator https://www.emplotec.com/tools/gosi-calculator : independent worked examples (see tests).
- PwC GCC social security updates 2026 https://www.pwc.com/m1/en/tax/documents/2026/gcc-social-security-employment-updates.pdf : legacy total 21.5%; new law total 23.5% from 1 July 2026 (matches 10% + 10% + 0.75% + 0.75% + 2%).
- PwC Worldwide Tax Summaries https://taxsummaries.pwc.com/saudi-arabia/individual/taxes-on-personal-income : "Income tax is not imposed on an individual's earnings if they are derived only from employment in Saudi Arabia."
- ZATCA Income Tax Law page https://zatca.gov.sa/en/RulesRegulations/Taxes/Pages/IncomeTaxLaw.aspx and ZATCA guidelines (Simplified Guideline for Income Tax, Guideline on Exempt Income, Implementing Regulations PDF).

## Cases (expected vs engine)
| Case | Expected | Source | Engine |
| --- | --- | --- | --- |
| New law, wage 10,000, Jan–Jun monthly | 1,075.00 employee; employer 1,275 / 1,325 → 15,600 a year | Emplotec + python | same |
| Legacy, wage 10,000 | 975 a month; employer 14,100 a year | Emplotec | same |
| Legacy, wage 5,000 | 487.50 / 587.50 a month | Emplotec | same |
| Legacy, 900,000 (cap 45,000) | 4,387.50 / 5,287.50 a month; net 847,350 | Emplotec + python | same |
| Non-Saudi 5,000 and 45,000 | employer 100 and 900 a month, no deduction | Emplotec | same |
| Legacy 120,000 | 108,300 | python | 108,300 |
| New law 120,000 | 106,800 | python | 106,800 |
| Legacy 60,000, wage 4,000 | 55,320 | python | 55,320 |
| New law 180,000, wage 10,000 | 166,800 | python | 166,800 |
| Legacy 12,000 (floor 1,500) | 10,245 | GOSI + python | 10,245 |
| New law 12,000 (floor) | 10,020 | python | 10,020 |
| New law 900,000 (cap) | 840,600 | python | 840,600 |
| New law 6,000,000 | 5,940,600 | python | 5,940,600 |
| Non-Saudi 3,000,000 | 3,000,000 | no tax, no GOSI | same |
| Income tax line | 0 | PwC | 0 |
| Blank / zero salary | "–" and message | contract | same |

Python one-liner is in the test file header.

## Mismatches and fixes
None.

## Not verified / limits
- ZATCA: no ZATCA page was found that says in so many words that salaries are not taxed. ZATCA's pages describe who is taxed (business activity, foreign shareholders of resident companies, non-residents with Saudi-source income); the explicit statement comes from PwC's Worldwide Tax Summaries.
- The law text on Qanoniah gives the 12-month steps from the law's effective date but not calendar dates; the 3 July step dates come from Argaam (citing GOSI), Oracle and Emplotec. The rate change is applied from July 2027 as a whole month.
- gosi.gov.sa's contribution FAQ did not load (JavaScript only), so SANED 0.75% comes from the new law's 1.5% split and from Emplotec/PwC totals.
- The SAR 1,500 floor is from GOSI's Saudi workers page; the new law only says "not less than the minimum wage set by the competent authority". No floor is applied to the non-Saudi hazards line.
- GCC nationals in Saudi Arabia (home-country scheme) are not covered.
