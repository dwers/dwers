# Verification: uae-salary-calculator

Checked 2026-12-31 / 2027-01-01. Test file: `tests/uae-salary-calculator.test.mjs` (16 cases, all PASS). Year: 2027 (no tax year; rules in force on 1 January 2027).

## Sources opened
- u.ae Taxation https://u.ae/en/information-and-services/finance-and-investment/taxation : "The UAE does not levy income tax on individuals." (confirms 0% income tax on salaries)
- Ministry of Finance https://mof.gov.ae/en/news/ministry-of-finance-announces-issuance-of-uae-cabinet-decision-on-treatment-of-natural-persons-undertaking-a-business-or-business-activity/ : personal income from employment is outside Corporate Tax. (tax.gov.ae was not opened; u.ae and mof.gov.ae were enough.)
- GPSSA, features of Federal Law 57 of 2023 https://www.gpssa.gov.ae/pages/en/media-center/news/gpssa-reviews-most-prominent-features-federal-law-no-57-2023 : 11% insured, 15% employer, 2.5% government support for private salaries below AED 20,000, caps AED 70,000 private / AED 100,000 government; not for Emiratis employed before 31 Oct 2023.
- GPSSA FAQ https://gpssa.gov.ae/pages/en/help/faq and https://gpssa.gov.ae/pages/en/help/faq/what-distribution-contributions-due-insured-individuals : 1999 law 5% insured, 12.5% + 2.5% private, 15% government; private CAS AED 1,000 to 50,000, government max AED 300,000.
- Zawya (WAM report of GPSSA guidance) https://www.zawya.com/en/legal/regulations/uae-gpssa-explains-rules-for-calculating-contributions-following-applicable-law-f3015kwe : Law 57/2023 private CAS minimum AED 3,000, maximum AED 70,000; 1999 law applies to Emiratis employed before 31 Oct 2023.
- WTW https://www.wtwco.com/en-ca/insights/2024/01/united-arab-emirates-changes-to-social-security-for-new-members : confirms prior joiners keep 5% and Abu Dhabi employees are outside GPSSA.
- GPSSA GCC overview https://www.gpssa.gov.ae/pages/en/services/gcc-overview : GCC nationals stay in their home scheme (rates listed, but caps in home currencies are not all given, and Saudi figures there do not reflect the 2024 Saudi law).
- Abu Dhabi Pension Fund Guide for Entities https://www.pension.gov.ae/Publications/Guide%20for%20Entities.pdf : from 1 Dec 2023 new members 11% / employer 15%, in-service members 5%, pensionable salary cap AED 150,000.
- Abu Dhabi Media Office https://www.mediaoffice.abudhabi/en/government-affairs/abu-dhabi-pension-fund-amends-retirement-law-and-introduces-new-benefits/ : 11% new, 15% employer, cap AED 100,000 (conflicts with the Fund's own guide; the guide was used).
- UAE Government portal, end-of-service benefits https://beta.government.ae/information-and-services/jobs/end-of-service-benefits-for-employees-in-the-private-sector : Article 51 of Decree-Law 33/2021: 21 days per year for first five years, 30 days per later year, basic salary only, none under one year, pro rata part years, cap two years' wage.
- Khaleej Times gratuity calculator https://www.khaleejtimes.com/uae/jobs/gratuity-calculator : daily wage = basic / 30; examples 8,000 x 4 years = 22,400 and 12,000 x 8 years = 78,000.

## Cases (expected vs engine)
| Case | Expected | Source | Engine |
| --- | --- | --- | --- |
| Expat 180,000 | 180,000 | u.ae (no tax), no contribution | 180,000 |
| Expat 5,000,000 | 5,000,000 | same | 5,000,000 |
| National private new 120,000 | net 106,800; employer 15,000; gov 3,000 | GPSSA57 + python | same |
| National private new 300,000 | net 267,000; employer 45,000 | python | same |
| National private new 1,200,000 | net 1,107,600 (cap 70,000) | python | same |
| National private new 24,000 | net 20,040 (min 3,000) | Zawya + python | same |
| National private old 720,000 | net 690,000 (5%, cap 50,000) | FAQ + python | same |
| National government new 1,500,000 | net 1,368,000 (cap 100,000) | python | same |
| National government old 1,500,000 | net 1,425,000 | python | same |
| National Abu Dhabi new 2,400,000 | net 2,202,000 (cap 150,000) | ADPF + python | same |
| Contribution salary 15,000 on 240,000 | net 220,200 | python | same |
| Gratuity 8,000 x 4 years | 22,400 | Khaleej Times | 22,400 |
| Gratuity 12,000 x 8 years | 78,000 | Khaleej Times | 78,000 |
| Gratuity 10,000 x 30 years | 240,000 (cap) | python | 240,000 |
| Gratuity 0.5 years | none | gov portal | none |
| Blank / zero salary | "–" and message | contract | same |

Python: `python3 -c "c=lambda cs,r,mn,mx: min(max(cs,mn),mx)*r*12; print(120000-c(10000,.11,3000,70000))"` (same lambda for each case).

## Mismatches and fixes
None.

## Not verified / limits
- GCC nationals: only "UAE national" and "Expat / non-GCC" are offered. GPSSA lists home-scheme rates but not every cap in a usable form, and its Saudi line predates the 2024 Saudi law, so GCC rates were left out.
- Abu Dhabi Pension Fund cap: the Fund's guide says AED 150,000; a media-office report says AED 100,000 for new entrants. The guide figure is used. The guide's employer share for in-service members is worded unclearly; 15% is shown (info only).
- Whether the contribution salary minimum works as a floor on contributions (as used here) or only as an eligibility rule is not spelled out on the pages opened.
- Gratuity daily wage divisor (30) is the common convention from Khaleej Times, not stated in the law text read. Whether nationals in the private sector get the Labour Law gratuity or pension-law benefits is flagged in a note, not calculated.
- No independent take-home calculator page for UAE nationals was opened; contribution cases are python computations of the official rates.
