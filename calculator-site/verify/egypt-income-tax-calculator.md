# Verification: egypt-income-tax-calculator

Checked 2026-12-31. Test file: `tests/egypt-income-tax-calculator.test.mjs` (15 cases, all PASS). Year: calendar 2027.

## Sources opened (2026-12-31)
- Deloitte Middle East, "Amendment to tax brackets and annual personal exemption" (Law No. 7 of 2024, issued 21 Feb 2024, for employees from March 2024): personal exemption EGP 20,000; full bracket table including the special tables for net income 600k–700k, 700k–800k, 800k–900k, 900k–1.2m and above 1.2m.
- PwC Tax Summaries, Egypt taxes on personal income (reviewed 17 Aug 2026): same brackets (0% to 40,000 ... 27.5% above 1.2m) and EGP 20,000 exemption.
- PwC Tax Summaries, Egypt other taxes: employee social insurance 11% and employer 18.75% (2026); insurable wage 2,700–16,700 (2026) and 3,200–19,300 (2027); Martyrs' Fund 0.05% of gross monthly salary.
- NOSI news 22 Dec 2026 (nosi.gov.eg): from 1 Jan 2027 insurable wage 3,200–19,300; old-age, disability and death rate rises 1 point to 22% (12.5% employer, 9.5% employee).
- Almaal, Egypt social insurance rates 2027: employee share becomes 11.5% (9.5% + 1% reward + 1% sickness); worked example 10,000 -> 1,150; maximum 2,219.50; minimum 368.
- ETA payroll system FAQs v4 (May 2026, eta.gov.eg): rates per Article 8 of Law 91/2005 (table not reproduced); employee social insurance is an exemption; insurance premiums capped at the lower of 15% of net income and EGP 10,000; personal exemption +50% for qualifying disabled employees; Martyrs' Fund EGP 5 per EGP 10,000.
- EY / PwC on the 2026 tax facilitation package (Laws 148–155 of 2026, in force 29 July 2026): no change to salary brackets or exemption reported.
- Masrawy 2 Aug 2026 and Almaal payroll tax 2026: independent worked examples (used as tests).

## Cases (expected vs engine)
| Case | Expected | Source | Engine |
| --- | --- | --- | --- |
| Net salary 100,000 (no SI) | tax 5,750 | MAS | 5,750 |
| Taxable 300,000 | tax 52,250 | ALM | 52,250 |
| SI on 10,000 / cap / floor | 1,150 / 2,219.50 / 368 a month | ALM | same |
| Bracket tax on 600k, 650k, 750k, 850k, 1m, 1.2m, 1.5m | 124,750; 141,250; 169,000; 197,500; 240,000; 290,000; 382,500 | DEL table via PY | same |
| 0 | 0 | PY | 0 |
| 30,000 (SI floor) | tax 0, SI 4,416 | PY | same |
| 120,000 | 6,990 | PY | same |
| 240,000 (SI ceiling) | 28,423.20 | PY | same |
| 700,000 | 142,091.50 | PY | same |
| 5,000,000 | 1,332,175.65 | PY | same |
| 240,000 + 50,000 premiums | 26,423.20 | PY | same |
| 240,000 disabled | 26,423.20 | PY | same |
| 600,000 with 10,000 insurable wage | 116,300 | PY | same |
| Martyrs' Fund on 240,000 | 120 | ETA rate | 120 |

PY = separate python3 computation (script pasted in the test file).

## Mismatches and fixes
- The task brief said employee social insurance is 11%; NOSI's 22 Dec 2026 notice raises the employee pension share from 9% to 9.5% from 1 January 2027, so the engine uses 11.5% and says so.
- My first python check wrongly started the reduced tables at the old bracket boundary; corrected to start from the first pound, which matches Deloitte's table (e.g. 600k–700k: 10% on the first 55,000).

## Not verified / limits
- No official ETA page with the bracket table or a worked example could be read; the table comes from Deloitte and PwC, and the ETA FAQ only cites Article 8.
- The 11.5% total depends on the 1% reward and 1% sickness branches being unchanged (Almaal; NOSI names only the pension branch change).
- Employer cost uses 19.25% (lower work-injury risk); it is 19.75% in higher-risk work. Treatment of the minimum insurable wage for part-time or irregular workers is simplified (the minimum is always applied for insured employees).
- Exempt allowances, the annualisation method for partial years and rounding by employers are not modelled. The Martyrs' Fund is taken on gross pay (ETA says "basic payments"), and not deducted before tax.
