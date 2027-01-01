# Verification: kuwait-salary-calculator

Checked 2026-12-31 / 2027-01-01. Test file: `tests/kuwait-salary-calculator.test.mjs` (19 cases, all PASS). Year: 2027 (no personal tax year; rules in force on 1 January 2027).

## Sources opened
- PIFSS brief guide to the Social Insurance Law, 2023 edition (Arabic PDF on pifss.gov.kw) https://www.pifss.gov.kw/Lists/BriefLegislationGuideList/Attachments/1/%d8%af%d9%84%d9%8a%d9%84%20%d8%a7%d9%84%d8%aa%d8%a7%d9%94%d9%85%d9%8a%d9%86%d8%a7%d8%aa-%20%d8%b9%d8%b1%d8%a8%d9%8a%2010.pdf , linked from http://www.pifss.gov.kw/sites/Ar/pages/pensionsocialsecuritysector/brieflegislationguide.aspx . Monthly contribution table (same % for government and private/oil; base differs):
  - Basic insurance: employee 5%, employer 10%, max KWD 1,500, min KWD 230 (private/oil).
  - Supplementary insurance: 5% / 10%, max KWD 1,250 (the part above 1,500 up to 2,750).
  - Pension increase: 2.5% / 1%, max KWD 2,750.
  - Financial remuneration: 2.5% / none, max KWD 1,500; stops after 18 years counted from 1 Jan 2015.
  - Unemployment: 0.5% / 0.5%, max KWD 2,750, private and oil sectors only.
  - Government base includes social and children's allowances.
- ISSA Kuwait profile (policies as of 1 Jan 2024) https://www.issa.int/sites/default/files/documents/2025-10/Kuwait_0.pdf : same bands (230–1,500; 1,501–2,750), remuneration 2.5% up to 1,500, unemployment 0.5%, benefits limited to citizens.
- Oracle HCM Kuwait https://docs.oracle.com/en/cloud/saas/human-resources/faakw/social-insurance-calculation-for-kuwait.html : private 10.5% / 11.5%, government 10% / 11%.
- Al Tamimi https://www.tamimi.com/law-update-articles/introduction-of-unemployment-insurance-law-in-kuwait : unemployment insurance covers Kuwaitis in private and oil sectors, 0.5% each, up to KWD 2,750.
- PwC personal income https://taxsummaries.pwc.com/kuwait/individual/taxes-on-personal-income : "There is no personal income tax (PIT) imposed on individuals in Kuwait." PwC other taxes https://taxsummaries.pwc.com/Kuwait/Individual/Other-taxes : no social security for expatriates.
- KPMG Kuwait Tax Guide 2026 https://assets.kpmg.com/content/dam/kpmgsites/kw/pdf/insights/2026/kuwait-tax-guide-2026-web.pdf.coredownload.inline.pdf : "income earned by employees is not taxable in Kuwait"; employee 10.5%, employer 11.5%, ceiling KWD 2,750.
- Indemnity: Teamed https://www.teamed.global/gulf-employment-law/kuwait-end-of-service-indemnity (Art. 51: 15 days per year for 5 years, then one month per year, 18-month cap; Art. 53 resignation shares); Commoner Law https://commoner-law.com/kuwait/tools/end-of-service-indemnity-calculator (divisor 26, example); AAP Tax Law https://www.aaptaxlaw.com/kuwait/end-of-service-indemnity-calculator.html (example); kuwait.it.com https://kuwait.it.com/en/indemnity-calculation-after-5-years/ (5-year example); Arab Times https://www.arabtimesonline.com/news/calculation-of-indemnity-as-per-article-67-of-the-kuwait-labor-law (26-day month); Pakistan BEOE copy of the explanatory memorandum https://beoe.gov.pk/files/legal-framework/labor-laws/Kuwait-Labour-Codes-and-Employment-Acts-of-2010.pdf (summary of Arts. 51–53).

## Cases (expected vs engine)
| Case | Expected | Source | Engine |
| --- | --- | --- | --- |
| Expat 18,000 | 18,000 | KPMG/PwC | 18,000 |
| Expat 1,000,000 | 1,000,000 | same | same |
| Kuwaiti private 12,000 | net 10,740; employer 1,380 (10.5% / 11.5%) | KPMG + PIFSS + python | same |
| Kuwaiti private 18,000 | net 16,110; employer 2,070 | python | same |
| Kuwaiti private 2,400 (below 230 min) | 2,130 | python | same |
| Kuwaiti private 24,000 | 21,630; supplementary 300 | python | same |
| Kuwaiti private 33,000 | 29,910 | python | same |
| Kuwaiti private 120,000 | 116,910 (capped) | python | same |
| Kuwaiti government 24,000 | 21,750; employer 2,640 | PIFSS/Oracle + python | same |
| Kuwaiti government 60,000 | 57,075 | python | same |
| Contribution salary 1,000 on 24,000 | 22,740 | python | same |
| GCC national 7% on 24,000 | 22,320 | python | same |
| Indemnity 1,196 x 5 years | 3,450 | kuwait.it.com | 3,450 |
| Indemnity 800 x 7 years | 3,907.69 | Commoner Law | 3,907.69 |
| Indemnity 600 x 7 years, resigned | 1,953.85 | AAP Tax Law | 1,953.85 |
| Indemnity 1,000 x 30 years | 18,000 (cap) | python | 18,000 |
| Indemnity 500 x 4 years, resigned | 576.92 | python | 576.92 |
| Resigned under 3 years | 0 | Art. 53 | 0 |
| Blank / zero / bad salary | "–" and message | contract | same |

## Mismatches and fixes
None in the numbers. Check-engine flagged the description as over 160 characters; shortened.

## Not verified / limits
- The PIFSS guide is the 2023 edition; no later PIFSS rate table was found. No change in force on 1 January 2027 was found, but PIFSS did not publish a "2027" page.
- No ministry page states "no personal income tax" in plain words; PwC and KPMG (2026) were used.
- The government sector has no stated KWD 230 minimum in the guide, so none is applied there.
- GCC nationals: the user enters their home scheme rate; home-scheme caps are not applied.
- The indemnity's 26-day divisor is common practice drawn from Article 67, not printed in Article 51; some employers use 30, which gives less. Part years after year five are pro rata by fraction of a year. Whether any minimum service applies when the employer ends the contract was not confirmed; the engine pays pro rata from day one and the user should check. Unused leave and misconduct forfeiture are not included. The statute text itself was not opened (only summaries and the explanatory memorandum).
- No independent take-home calculator for Kuwaiti nationals was opened; KPMG's 10.5% / 11.5% headline rates match the engine for salaries up to KWD 1,500.
