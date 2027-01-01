# Verification: bahrain-salary-calculator

Checked 2026-12-31 / 2027-01-01. Test file: `tests/bahrain-salary-calculator.test.mjs` (12 cases, all PASS). Year: 2027 (no personal tax year; rules in force on 1 January 2027).

## Sources opened
- Law No. 14 of 2022 amending the Social Insurance Law (Legislation and Legal Opinion Commission, lloc.gov.bh) https://www.lloc.gov.bh/FullEn/K1422.docx : Art. 33 as amended: employer 17% of wages, insured 7% of monthly wage; Art. 4 transitional: insured 6% then 7% the following year; employer 11% rising 1 point a year to 17%.
- GPSSA report of the SIO announcement (June 2022) https://www.gpssa.gov.ae/pages/en/media-center/news/kingdom-bahrain-announces-increase-contribution-rate-insured-individuals : government employer 17% from May 2022, employee 7% from January 2023; private employer rising each January to 2028.
- Oracle HCM 24B release note https://docs.oracle.com/en/cloud/saas/readiness/hcm/24b/payr-24b/24B-payroll-wn-f33023.htm : private-sector Bahraini employer 13% (2024), 14% (2025), 15% (2026), **16% (1 Jan 2027)**, 17% (2028); employee 7%.
- News of Bahrain (SIO legal affairs, Aug 2025) https://www.newsofbahrain.com/en/article/bahrain-to-gradually-raise-employer-insurance-contributions-wk_post-118098 : employer contributions 17% (2025), 18% (2026), 20% (2028); employee fixed at 7%. These totals include the 3% work injury rate (14+3, 15+3, 17+3), which agrees with Oracle's pension-only figures.
- ISSA Bahrain profile (policies as of 1 Jan 2024) https://www.issa.int/sites/default/files/documents/2025-10/The%20Kingdom%20of%20Bahrain_0.pdf : pension insured 7%, max BHD 4,000, citizens only; work injury employer 3%, max 4,000; unemployment 1% + 1%, any nationality, max 4,000 (private), employer share for private sector paid by the Labour Fund.
- PwC Tax Summaries https://taxsummaries.pwc.com/bahrain/individual/other-taxes : 26% for locals (18% employer, 8% employee), 4% for expats (3% employer, 1% employee); GCC nationals follow home-country rules. https://taxsummaries.pwc.com/bahrain/individual/taxes-on-personal-income : "There is no personal income tax (PIT) regime in Bahrain."
- Lockton https://global.lockton.com/us/en/news-insights/bahrain-introduces-social-insurance-pension-reforms : salary up to BHD 4,000 a month.
- EY (22 Dec 2026) https://taxnews.ey.com/news/2026-2735-bahrain-introduces-monthly-wage-based-social-insurance-contributions-effective-1-january-2027 : Ministerial Resolution No. 41 of 2026, contributions on each month's actual wage from 1 January 2027.
- AAP Tax Law https://www.aaptaxlaw.com/bahrain/social-insurance-sio.html : expats 1% unemployment (employee), 3% injury (employer), end-of-service via SIO from 1 March 2024 at 4.2% / 8.4% employer.
- sio.gov.bh was opened but its page text carried no rates.

## Cases (expected vs engine)
| Case | Expected | Source | Engine |
| --- | --- | --- | --- |
| Expat 12,000 | 11,880; employer 864 | PwC + AAP + python | same |
| Expat 120,000 | 119,520 (cap) | ISSA + python | same |
| Expat, 5 years | employer 1,368 (8.4% EOS) | AAP + python | same |
| Bahraini private 12,000 | 11,040; employer 2,280 | PwC 8% + Oracle 16% + python | same |
| Bahraini 4,800 | 4,416 | python | same |
| Bahraini 30,000 | 27,600 | python | same |
| Bahraini 48,000 (cap) | 44,160 | python | same |
| Bahraini 120,000 | 116,160 | python | same |
| Bahraini government 30,000 | 27,600; employer 5,100 | Law 14/2022 + python | same |
| SIO wage 1,500 on 30,000 | 28,560 | python | same |
| GCC national 11% on 30,000 | 26,700 | python | same |
| Blank / zero / bad salary | "–" and message | contract | same |

## Mismatches and fixes
None.

## Not verified / limits
- No SIO page with the rate table could be read; the 2027 employer rate (16%) comes from the law's schedule plus Oracle and SIO-quoted press, which agree.
- The BHD 4,000 ceiling comes from ISSA and Lockton, not an SIO page. Whether the end-of-service contribution for expats uses the same ceiling was not confirmed; the engine uses the full wage for that employer-only info line.
- Government-sector work injury and any employer unemployment share are not included in the employer cost (only pension for government). Employer unemployment (1%) is left out for both groups, as PwC's employer totals leave it out.
- No minimum insurable wage was found or applied.
- GCC nationals: the user enters the home rate; no cap applied.
- No independent take-home calculator was opened; PwC's 8% / 1% headline employee rates match the engine below the cap.
