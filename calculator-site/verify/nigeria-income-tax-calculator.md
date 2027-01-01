# Verification: nigeria-income-tax-calculator

Checked 2026-12-31. Test file: `tests/nigeria-income-tax-calculator.test.mjs` (17 cases, all PASS). Year: 2027 year of assessment (calendar year), Nigeria Tax Act 2025, in force from 1 January 2026.

## Sources opened (2026-12-31)
- Nigeria Tax Act 2025, published Act text (copy hosted by Africa Check): https://africacheck.org/sites/default/files/media/documents/2025-07/NIGERIA-TAX-ACT-2025.pdf — s.30(2)(a) eligible deductions (NHF, NHIS, Pension Reform Act contributions, interest on owner-occupied housing loans, life insurance / annuity premiums, rent relief 20% of rent up to N500,000); s.58 Fourth Schedule rates apply to individuals other than those earning the Minimum Wage. The Fourth Schedule table itself was not in the readable text of this copy.
- KPMG Nigeria, The Nigeria Tax Act 2025: https://assets.kpmg.com/content/dam/kpmg/ng/pdf/2025/06/The%20Nigeria%20Tax%20Act%20(NTA),%202025.pdf — Fourth Schedule table (0% first 800k; 15% next 2.2m; 18% next 9m; 21% next 13m; 23% next 25m; 25% above 50m); CRA removed.
- PwC Tax Summaries, Nigeria individual — taxes on personal income and significant developments (reviewed 29 May 2026): same bands effective 1 January 2026; CRA removed; rent relief; minimum-wage earners (N70,000) not liable.
- PenCom FAQ: https://www.pencom.gov.ng/wp-content/uploads/2020/06/FREQUENTLY-ASK-QUESTION-2020-ENGLISH-MAIN-VISUAL.pdf — 8% employee, 10% employer of monthly emoluments (not less than basic + housing + transport).
- Nairametrics 22 Jul 2026: PenCom proposal to raise the employer share only; no decision taken, employee rate still 8%.
- FMBN, National Housing Fund Act s.4(1): https://fmbn.gov.ng/documents/National_Housing_Fund_Act.pdf — 2.5% of basic monthly salary.
- ThisDay 16 Oct 2026: minimum wage N70,000, review due 1 June 2027.
- Legit.ng 29 Dec 2026: Finance Bill 2027 proposes raising the 0% band to N1.2 million; not in force until passed.
- Legit.ng take-home guide (independent worked examples, used for tests).

## Cases (expected vs engine)
| Case | Expected | Source | Engine |
| --- | --- | --- | --- |
| 150k/month, BHT 90%, basic 60%, NHF, NHIS 5% | PAYE ~9,868/month; pension 10,800; NHF 2,250; NHIS 4,500; take-home ~122,582 | LG | 9,867.50; same; 122,582.50 |
| 350k/month same split | ~38,129/month | LG | 38,129 |
| 500k/month same split | chargeable 5,298,000; PAYE 743,640; take-home 379,530/month | LG worked example | same |
| 1.5m/month same split | ~230,645/month | LG | 230,645 |
| 0 | 0 | PY | 0 |
| 840,000, no pension | 0 (minimum wage exempt) | s.58 / PY | 0 |
| 870,000, no pension | 10,500 | PY | 10,500 |
| 1.2m, 3m, 12m, 25m, 60m, 500m (8% pension) | 45,600; 294,000; 1,777,200; 4,260,000; 11,730,000; 112,930,000 | PY | same |
| 10m + rent 3m (relief capped 500k) | 1,356,000 | PY | same |
| 10m + rent 1m (relief 200k) | 1,410,000 | PY | same |
| 10m + insurance 100k + mortgage interest 300k | 1,374,000 | PY | same |
| Blank salary | friendly message, no throw | — | ok |

PY = separate python3 computation of the bands (command pasted in the test file).

## Mismatches and fixes
None in the figures. FAQ wording on the zero-tax point was corrected to N72,460 a month (800,000 / 0.92 / 12).

## Not verified / limits
- We could not open an official Nigeria Revenue Service (or FIRS) web copy of the Act; the bands come from the Act as summarised by KPMG and PwC (both agree), the deductions from the published Act text.
- The Finance Bill 2027 (0% band to N1.2 million) was only a proposal on 29 Dec 2026. If it is passed, the first band must be updated.
- NHIS rates are not fixed by the engine: users enter the percentage their employer deducts (none by default).
- The minimum-wage exemption is applied when gross pay is no more than N840,000 a year; how NRS applies it to people slightly above the minimum wage is not stated in what we read.
- Benefits in kind, state levies, and employer levies (NSITF, ITF) are not included.
