# Verification: qatar-salary-calculator

Checked 2026-12-31 / 2027-01-01. Test file: `tests/qatar-salary-calculator.test.mjs` (16 cases, all PASS). Year: 2027 (Qatar has no personal tax year for salaries; rules in force on 1 January 2027).

## Sources opened
- General Tax Authority, Taxes in Qatar https://gta.gov.qa/en/taxes-info : the Income Tax section lists taxable income streams (business, investment) and does not include employment income. It does not say "salaries are exempt" in plain words.
- Income Tax Law No. 24 of 2018 with Executive Regulations (KPMG compilation of the official text) https://assets.kpmg.com/content/dam/kpmg/qa/pdf/2024/12/qatars-tax-law-and-regulations_feb1_digital-2024.pdf : Article 2, item 3: the law does not apply to "Salaries, wages, allowances, and the like."
- PwC Tax Summaries https://taxsummaries.pwc.com/qatar/individual/taxes-on-personal-income : "Income tax is not imposed on employed individuals' salaries, wages, and allowances."
- ISSA country profile (2025) https://www.issa.int/sites/default/files/documents/2025-10/Qatar.pdf : Law No. 1 of 2022; insured 7%, employer 14% of basic monthly earnings including social and housing allowances; no minimum; maximum QAR 100,000 a month; household and foreign workers excluded; citizens only (and Qataris working in other GCC states).
- Paul Hastings (Feb 2026) https://www.paulhastings.com/thought-leadership/2026/02/qatar : 14% employer, 7% employee; contributory wage basic + social + housing; QAR 100,000 cap incl. QAR 6,000 housing (Cabinet Resolution No. 3 of 2025); GCC nationals covered by the 2025 regulations.
- Al Tamimi 2025 roundup https://www.tamimi.com/news/state-of-qatar-qatar-financial-centre-2025-roundup-what-employers-need-to-know/ : capped monthly salary QAR 100,000 including QAR 6,000 housing.
- Clyde & Co https://www.clydeco.com/en/insights/2022/09/qatar-announces-new-retirement-pension-plan : total 21% (14% + 7%); GCC nationals pay the minimum rate of their home country.
- Oracle HCM Qatar social insurance https://docs.oracle.com/en/cloud/saas/human-resources/faapq/social-insurance-calculation-for-qatar.html : 7% / 14% from 3 January 2023; QAR 100,000 limit; housing capped at QAR 6,000; legacy members above QAR 100,000 before 19 April 2022 may keep a higher base.
- Labour Law No. 14 of 2004 (English text) https://www4.aucegypt.edu/CMRS/Files/Law_14_2004_3961%20(1).pdf : Article 54: gratuity to a worker with one year or more, not less than three weeks' remuneration for every year, fractions pro rata, last basic wage as the basis.
- Doha Guides https://www.dohaguides.com/calculate-end-of-service-gratuity-qatar and Commoner Law https://commoner-law.com/qatar/workers-rights/end-of-service-gratuity : daily wage = basic / 30; worked examples.
- Oracle HCM gratuity for Qatar https://docs.oracle.com/en/cloud/saas/human-resources/faapq/gratuity-entitlement-for-qatar.html : people registered for social insurance get no Labour Law gratuity unless service exceeds 20 years (used only for the note to Qataris).

## Cases (expected vs engine)
| Case | Expected | Source | Engine |
| --- | --- | --- | --- |
| Expat 240,000 | 240,000 | ITL + ISSA | 240,000 |
| Expat 10,000,000 | 10,000,000 | same | 10,000,000 |
| Qatari 240,000 | net 223,200; pension 16,800 | ISSA + python | same |
| Qatari 60,000 | 55,800 | python | same |
| Qatari 600,000 | 558,000 | python | same |
| Qatari 1,200,000 | 1,116,000 | PH + python | same |
| Qatari 3,000,000 | 2,916,000 (cap) | ISSA + python | same |
| Qatari 360,000, wage 20,000 entered | 343,200; employer 33,600 | python | same |
| Qatari 360,000 employer share | 50,400 | ISSA + python | same |
| GCC national 360,000 at 10.5% | 322,200 | python | same |
| GCC national, no rate | 360,000 | — | same |
| Gratuity 1,500 x 5.6 years | 5,880 | Doha Guides | 5,880 |
| Gratuity 5,000 x 8 years | 28,000 | Commoner Law | 28,000 |
| Gratuity 10,000 x 2.5 years | 17,500 | python | 17,500 |
| Gratuity 0.5 years | none | Art. 54 | none |
| Blank / zero / bad salary | "–" and message | contract | same |

Python commands are pasted in the test file header.

## Mismatches and fixes
None.

## Not verified / limits
- The GRSIA website (grsia.gov.qa) redirected to daman.gov.qa and failed to load, so no GRSIA page was opened. The 7% / 14% rates and the QAR 100,000 cap come from ISSA, law-firm and payroll summaries that agree with each other.
- The GTA site does not state the salary exemption in plain words; the law text (Art. 2) was read in KPMG's compilation, not on gta.gov.qa itself.
- The QAR 6,000 housing limit is left to the user (the "basic + social + housing" box); the engine does not split pay into parts.
- GCC nationals: rates differ by home country and were not sourced one by one; the user enters their home scheme rate and no cap is applied.
- The gratuity uses basic / 30 per day (convention from the two guide pages, not stated in the law). Whether a given Qatari gets the Labour Law gratuity or pension-law benefits is flagged in a note, not calculated.
- No independent take-home calculator for Qatari nationals was opened; contribution cases are python computations of the published rates.
