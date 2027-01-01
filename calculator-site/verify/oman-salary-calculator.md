# Verification: oman-salary-calculator

Checked 2026-12-31 / 2027-01-01. Test file: `tests/oman-salary-calculator.test.mjs` (14 cases, all PASS). Year: 2027 (calendar year; no personal income tax in force).

## Income tax status in 2027
- Oman Tax Authority, PIT Law & Regulations page https://tms.taxoman.gov.om/portal/web/taxportal/personal-income-tax-law-and-regulation : "Royal Decree 56/2025 Issuing the Personal Income Tax". The page itself does not print the start date.
- Oman Tax Authority PIT FAQs https://tms.taxoman.gov.om/portal/web/taxportal//personal-income-tax-faqs : 5% rate; net income = amounts above OMR 42,000 of total income; salaries and wages are taxable and employers withhold when pay exceeds OMR 42,000 a year.
- PwC https://www.pwc.com/m1/en/services/tax/middle-east-tax-news-alerts/2025/oman-introduces-personal-income-tax.html and KPMG Oman https://kpmg.com/om/en/home/insights/2025/07/oman-publishes-the-personal-income-tax-law.html : the law takes effect on 1 January 2028.
- Result: no personal income tax on 2027 salaries. The engine shows 0 tax and, above OMR 42,000, a look-ahead note with 5% of (gross − 42,000) for 2028, before deductions.

## Social protection sources
- SPF scheme pages https://www.spf.gov.om/en (and its old age/disability/death, employment security and sick-leave pages): coverage (old age, job security and sick leave compulsory for Omanis; sick leave for non-Omanis only in categories the Board sets). The SPF pages do NOT show contribution rates.
- ISSA Oman profile https://www.issa.int/sites/default/files/documents/2025-10/Oman.pdf : Royal Decree 52/2023; insured 7.5%, employer 11%, max OMR 3,000; work injury 1% employer (cap 3,000); job security 0.5% + 0.5%, no maximum; maternity 1% employer; sickness 1% employer; citizens only for pension.
- CMS https://cms.law/en/omn/legal-updates/the-new-oman-social-protection-fund-law-key-changes : Art. 68 (11% / 7.5%), Art. 90 (injury 1%), Art. 116 (job security 0.5% / 0.5%), Art. 128 (maternity 1%); savings system for non-Omanis.
- PwC GCC updates 2026 https://www.pwc.com/m1/en/tax/documents/2026/gcc-social-security-employment-updates.pdf : sick leave branch from 19 July 2026: Omani total 21.5% → 22.5%, employer 13.5% → 14.5% (implies employee 8%); non-Omani employer 1% → 2%.
- PwC GCC alert Q1 2026 https://www.pwc.com/m1/en/tax/documents/2026/social-security-alert-gcc-q1-2026.pdf : branch table, OMR 3,000 ceiling on retirement and work injury, base = basic plus fixed allowances, 9% savings for non-Omanis.
- Oman Observer on Royal Decree 60/2025 https://www.omanobserver.om/article/1173396/oman/his-majesty/amendments-made-to-social-protection-law-related-to-expats : savings scheme from 19 July 2027; sick leave from 19 July 2026; non-Omani work injury from 19 July 2028.
- Gratuity: Oman Observer (Ministry circular) https://www.omanobserver.om/article/1194067/oman/labour/labour-ministry-clarifies-end-of-service-gratuity : new law, not less than one basic wage per completed year; old-law contracts 15 days for first three years then one month. AAP Tax Law https://www.aaptaxlaw.com/oman/labour-law-end-of-service-2023.html : Article 61, pro rata part years.

## Expats and the job security fund
Job Security (0.5%) covers Omanis only (SPF page; ISSA "citizens only"). No employee contribution for non-Omanis was found in any source. Their employer pays 1% maternity + 1% sick leave in 2027, and from 19 July 2027 9% of basic into the savings scheme (shown as a note, not deducted).

## Cases (expected vs engine)
| Case | Expected | Source | Engine |
| --- | --- | --- | --- |
| Expat 12,000 | 12,000; employer 240 | PIT + PWC26 | same |
| Expat 500,000 | 500,000 + 2028 note | PIT | same |
| Omani 12,000 | 11,040; employer 1,740 (8% / 14.5%) | ISSA + PWC26 + python | same |
| Omani 4,800 | 4,416 | python | same |
| Omani 24,000 | 22,080 | python | same |
| Omani 36,000 (cap) | 33,120 | python | same |
| Omani 60,000 | 57,000; JS 300; employer 5,820 | python | same |
| Omani 240,000 | 236,100 | python | same |
| Omani wage 2,000 entered on 60,000 | 58,080 | python | same |
| GCC national 7% on 60,000 | 55,800 | python | same |
| Gratuity 500 x 4 years | 2,000 | AAP | 2,000 |
| Gratuity 500 x 8 months | 333.33 | AAP | 333.33 |
| Gratuity 800 x 2.5 years | 2,000 | python | 2,000 |
| Blank / zero / bad salary | "–" and message | contract | same |

## Mismatches and fixes
None.

## Not verified / limits
- SPF does not publish rates on its scheme pages; the law PDF was not opened. Rates rest on ISSA and law-firm summaries of the articles, which agree (7.5% / 11%, 0.5% / 0.5%).
- PwC's Q1 2026 table gives July 2028 as the start of sick-leave insurance for Omanis; PwC's later 2026 update and the Oman Observer give 19 July 2026. The later date is used (employer info line only; it does not change take-home pay).
- Whether an employee pays on a minimum wage when earning less (a rule under the old PASI scheme) was not confirmed for the new law, so no floor is applied.
- Former civil-service fund members with transitional rates are not modelled; the unified 7.5% is used for everyone.
- Gratuity is a simple one-month-per-year estimate; old-law service (15 days a year for the first three years) and the switch to the savings scheme on 19 July 2027 are described in notes, not calculated.
- The 2028 look-ahead ignores deductions and exempt income.
