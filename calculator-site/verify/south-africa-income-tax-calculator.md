# Verification: south-africa-income-tax-calculator

Checked 2026-12-31 / 2027-01-01. Test file: `tests/south-africa-income-tax-calculator.test.mjs` (16 cases, all PASS). Tax year: SARS 2027 tax year, 1 March 2026 to 28 February 2027 (in force on 1 January 2027).

## Sources opened
- SARS Rates of tax for individuals https://www.sars.gov.za/tax-rates/income-tax/rates-of-tax-for-individuals/ : 2027 table (18% to R245 100; 44 118 + 26%; 79 998 + 31% above 383 100; 125 599 + 36% above 530 200; 185 215 + 39% above 695 800; 259 783 + 41% above 887 000; 666 339 + 45% above 1 878 600); rebates R17 820 / R9 765 / R3 249; thresholds R99 000 / R153 250 / R171 300.
- SARS Medical tax credit rates https://www.sars.gov.za/tax-rates/medical-tax-credit-rates/ : 2027 R376 main member, R752 with first dependant, R254 each additional dependant (per month).
- SARS Budget 2026 tax guide https://www.sars.gov.za/wp-content/uploads/Docs/Budget/Budget2026/Budget-tax-guide-2026-web-version.pdf : same table; retirement deduction 27.5% of the greater of remuneration or taxable income, capped at R430 000; UIF 1% + 1%.
- SARS Guide for Employers iro Employees' Tax 2027 https://www.sars.gov.za/wp-content/uploads/Ops/Guides/PAYE-GEN-01-G21-Guide-for-Employers-iro-Employees-Tax-for-2027-External-Guide.pdf : confirms R376/R376/R254, R430 000 cap, UIF ceiling R17 712 a month.
- SARS Monthly tax deduction tables 2027 https://www.sars.gov.za/wp-content/uploads/Docs/PAYE/Tables/tables2026/PAYE-GEN-01-G01-A03-Monthly-Tax-Deduction-Tables-2027-External-Annexure.pdf : official monthly PAYE rows used as test expectations.
- SARS UIF pages https://www.sars.gov.za/types-of-tax/unemployment-insurance-fund/ and https://www.sars.gov.za/latest-news/unemployment-insurance-fund-ceiling-earnings/ : 1% each, R17 712 a month ceiling since 1 June 2021, maximum R177.12; exclusions (under 24 hours a month, national/provincial government).

## Cases (expected vs engine)
| Case | Expected | Source | Engine |
| --- | --- | --- | --- |
| R119 748 a year | R311 / 0 / 0 a month | SARS monthly table | 311.22 / 0 / 0 |
| R240 444 | R2 122 / R1 308 / R1 037 | SARS table | 2 121.66 / 1 307.91 / 1 037.16 |
| R300 240 | R3 386 / R2 572 / R2 302 | SARS table | within R0.50 |
| R479 628 | R7 675 / R6 861 / R6 591 | SARS table | within R0.50 |
| R720 624 | R14 756 / R13 943 / R13 672 | SARS table | within R0.50 |
| R2 712 936 | R85 331 / R84 517 / R84 246 | SARS table | within R0.50 |
| R300 000 a month | R118 595 (above-table formula) | SARS table | 118 595.75 |
| Thresholds 99 000 / 153 250 / 171 300 | tax 0 | SARS rates | 0 |
| R420 000 | tax 73 617; UIF 2 125.44; net 344 257.56 | python | same |
| R300 000, 2 on medical aid | net 266 326.56 | python | same |
| R600 000, 4 on medical aid, R30 000 retirement | tax 106 987; net 460 887.56 | python | same |
| R1 000 000, R400 000 retirement | taxable 725 000; tax 178 783 | python | same |
| R6 000 000, 3 on aid, R2 000 000 retirement | tax 2 297 577; net 1 700 297.56 | python | same |
| R120 000, 2 on aid | tax 0 (credit unused), net 118 800 | python | same |
| R50 000, UIF off / on | 50 000 / 49 500 | SARS UIF | same |
| Blank / zero salary | "–" and message | contract | same |

Python one-liner is in the test file header.

## Mismatches and fixes
None. (The SARS employer guide's own worked examples, e.g. tax of R16 156 on R188 571, do not match its 2027 table when worked by hand, so they were not used as tests; the official monthly deduction tables were used instead.)

## Not verified / limits
- The additional medical expenses tax credit (section 6B: extra credit for people 65 and over or with a disability, based on fees and out-of-pocket costs) is not included.
- The UIF ceiling of R17 712 a month dates from 1 June 2021; no later change was found on SARS pages (the UIF page was modified in August 2026 and still shows it).
- The retirement deduction uses salary as both remuneration and taxable income; other income, carried-forward excess contributions and employer fringe benefits are not modelled.
- Annual tax is worked out on the yearly figure; real monthly PAYE rounds each month to whole rands, so payslips can differ by a few rand a year.
