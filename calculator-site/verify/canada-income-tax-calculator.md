# Verification: Canada Income Tax and Take-Home Pay Calculator 2027

Engine: `engines/canada-income-tax-calculator.js` · Tests: `tests/canada-income-tax-calculator.test.mjs` (143 passed, 0 failed, run 2026-12-31 with Node 22).

What it computes: annual tax **liability** (as the T1 return works it out) for a single employee with employment income only, plus CPP/QPP, CPP2/QPP2, EI and QPIP. It is not payroll withholding; the two differ slightly (payroll rounds per pay period and leaves out return-only credits such as the Ontario Low-Income Workers Tax Credit).

## Sources opened (all read 2026-12-30/31)
| Source | URL | Used for |
| --- | --- | --- |
| CRA T4127 Payroll Deductions Formulas, 124th ed., Jan 1 2027 (Tables 8.1-8.8, formulas) | https://www.canada.ca/en/revenue-agency/services/forms-publications/payroll/t4127-payroll-deductions-formulas/t4127-jan/t4127-jan-payroll-deductions-formulas-computer-programs.html | 2027 federal and provincial brackets, BPAs, BPAF/BPAMB formulas, CEA, CPP/QPP/EI/QPIP rates and maxima, Ontario surtax/OHP/reduction, BC reduction, 16.5% abatement, CPP base fraction 4.75/5.75 |
| CRA T4127 landing page (lists the 124th edition, update notes: BC reduction upper limit $44,952; NL BPA $15,495) | https://www.canada.ca/en/revenue-agency/services/forms-publications/payroll/t4127-payroll-deductions-formulas/t4127-jan.html | edition check |
| CRA indexation page for 2027 | https://www.canada.ca/en/revenue-agency/services/tax/individuals/frequently-asked-questions-individuals/adjustment-personal-income-tax-benefit-amounts.html | cross-check of brackets, BPA $16,879/$15,214, CEA $1,540 |
| CRA T4127 122nd ed., Jan 1 2026 | https://www.canada.ca/en/revenue-agency/services/forms-publications/payroll/payroll-deductions-t4127-payroll-deductions-formulas/t4127-jan-122nd-edition-effective-january-1-2026/t4127-jan-payroll-deductions-formulas-computer-programs.html | 2026 brackets, BPAs, CEA $1,501, Ontario surtax $5,818/$7,446, reduction $300 |
| CRA T4127 123rd ed., Jul 1 2026 | https://www.canada.ca/en/revenue-agency/services/forms-publications/payroll/payroll-deductions-t4127-payroll-deductions-formulas/t4127-jul-123rd-edition-effective-july-1-2026/t4127-jul-payroll-deductions-formulas.html | 2026 full-year values: BC lowest rate 5.60%, BC reduction $690, NL BPA $13,094, PEI 20% over $200,000 |
| CRA T4032ON, Jan 1 2027, general information (worked examples) | https://www.canada.ca/en/revenue-agency/services/forms-publications/payroll/t4032-payroll-deductions-tables/t4032on-jan/t4032on-january-general-information.html | official test case |
| CRA T4032QC, Jan 1 2027, general information (worked examples) | https://www.canada.ca/en/revenue-agency/services/forms-publications/payroll/t4032-payroll-deductions-tables/t4032qc-jan/t4032qc-january-general-information.html | official test case |
| ESDC: 2027 EI premium rate | https://www.canada.ca/en/employment-social-development/news/2026/09/canada-employment-insurance-commission-confirms-2027-employment-insurance-premium-rate.html | EI 1.64% / 1.29% QC, MIE $70,800 |
| ESDC: 2026 EI premium rate | https://www.canada.ca/en/employment-social-development/news/2025/09/canada-employment-insurance-commission-sets-the-2026-employment-insurance-premium-rate.html | EI 1.63% / 1.30% QC, MIE $68,900 |
| ESDC: CPP figures 2026 | https://www.canada.ca/en/employment-social-development/programs/pensions/pension/statistics/2026-quarterly-july-september.html | YMPE $74,600, YAMPE $85,000, 5.95%, maxima |
| Revenu Québec: Principal changes for 2027 | https://www.revenuquebec.ca/en/businesses/source-deductions-and-employer-contributions/employers-principal-changes-for-2027/ | QC brackets 14/19/24/25.75% at $56,055/$112,105/$136,410, BPA $19,549, QPP 6.30% (5.30+1), QPP2, QPIP 0.43% to $106,000, deduction for workers max $1,495 |
| Revenu Québec: Principaux changements 2026 | https://www.revenuquebec.ca/fr/entreprises/retenues-a-la-source-et-cotisations-de-lemployeur/employeur-principaux-changements-2027/employeur-principaux-changements-2026/ | 2026 QC brackets, BPA $18,952, QPP, QPIP $103,000, workers $1,450 |
| Revenu Québec: Reducing remuneration subject to source deductions | https://www.revenuquebec.ca/en/businesses/source-deductions-and-employer-contributions/calculating-source-deductions-and-contributions/source-deductions-of-quebec-income-tax/reducing-the-remuneration-subject-to-source-deductions/ | 6% deduction for workers; enhanced QPP deducted, base QPP not |
| Finances Québec: Paramètres du régime d'imposition 2027 | https://cdn-contenu.quebec.ca/cdn-contenu/adm/min/finances/publications-adm/parametres/AUTFR_RegimeImpot2027.pdf | cross-check of QC thresholds, BPA, workers deduction |
| Ontario: Low-Income Workers Tax Credit | https://www.ontario.ca/page/low-income-workers-tax-credit | min($875, 5.05% of employment income) less 5% of net income over $32,500 (2022 onward) |
| Independent: CareerBeacon income tax calculator 2027 and 2026 | https://www.careerbeacon.com/en/income-tax-calculator/2027/on?salary=55000 (and the same pattern per province/salary) | independent comparison; results are in the page text |

Shell network to canada.ca was blocked (proxy 403) so the T4127 CSV files could not be downloaded; the HTML edition was read through WebFetch instead. Wealthsimple and talent.com pages returned no results in page text (JavaScript or empty), so they were not used.

## How the engine works (2027)
1. CPP = 5.75% × (min(pay, 76,700) − 3,500); QPP 6.30%. CPP2/QPP2 = 4% × (min(pay, 87,400) − 76,700). Base share (4.75/5.75, QPP 5.30/6.30) is a credit; the rest plus CPP2 is a deduction.
2. EI = 1.64% (QC 1.29%) of pay up to 70,800; QPIP = 0.43% of pay up to 106,000.
3. Net income = pay − RRSP − enhanced CPP/QPP (Quebec provincial also − deduction for workers, 6% up to 1,495).
4. Federal = brackets − 14% × (BPAF + CEA + base CPP + EI + QPIP); BPAF phases from 16,879 to 15,214 between 186,157 and 265,203. Quebec: minus 16.5% abatement.
5. Provincial = brackets − lowest rate × (BPA + base CPP + EI) [+ Yukon CEA at 6.4%; Yukon BPA = BPAF; Manitoba BPA phases out 200k–400k]. BC subtracts its reduction (690 − 3.56% over 25,570). Ontario adds surtax (20% over 5,940, +36% over 7,603), subtracts tax reduction (2 × 306 − tax), subtracts the Low-Income Workers Tax Credit, then adds the Health Premium. Quebec = brackets − 14% × 19,549 (no QPP/EI/QPIP credit on the Quebec return; base QPP is not deducted).

## Every test case: expected vs engine
Tolerances: official worked examples ±$0.50; independent calculator ±$1.00 per tax line, ±$2.00 net pay; statutory maxima and hand calculations ±$0.01.

| Case (source in test file comment) | Expected | Engine | Result |
| --- | --- | --- | --- |
| T4032ON 2027 Ex1 federal tax | 5810.65 | 5810.80 | PASS |
| T4032ON 2027 Ex1 Ontario tax | 3210.67 | 3210.74 | PASS |
| T4032ON 2027 Ex1 Ontario Health Premium | 600 | 600.00 | PASS |
| T4032ON 2027 Ex1 EI credit amount | 1108.64 | 1108.64 | PASS |
| T4032QC 2027 Ex1 basic federal tax | 5753.72 | 5753.87 | PASS |
| T4032QC 2027 Ex1 Quebec abatement | 949.36 | 949.39 | PASS |
| T4032QC 2027 Ex1 federal tax payable | 4804.36 | 4804.48 | PASS |
| T4032QC 2027 Ex1 EI | 872.04 | 872.04 | PASS |
| T4032QC 2027 Ex1 QPIP | 290.68 | 290.68 | PASS |
| 2027 max CPP (T4127 Table 8.3) | 4209 | 4209.00 | PASS |
| 2027 max CPP2 (T4127 Table 8.6) | 428 | 428.00 | PASS |
| 2027 max EI (T4127 Table 8.7 / ESDC) | 1161.12 | 1161.12 | PASS |
| 2027 max QPP (Revenu Québec) | 4611.6 | 4611.60 | PASS |
| 2027 max QPP2 (Revenu Québec) | 428 | 428.00 | PASS |
| 2027 max EI Quebec (ESDC) | 913.32 | 913.32 | PASS |
| 2027 max QPIP (Revenu Québec) | 455.8 | 455.80 | PASS |
| 2026 max CPP (ESDC) | 4230.45 | 4230.45 | PASS |
| 2026 max CPP2 (ESDC) | 416 | 416.00 | PASS |
| 2026 max EI (ESDC) | 1123.07 | 1123.07 | PASS |
| 2026 max QPP (Revenu Québec) | 4479.3 | 4479.30 | PASS |
| 2026 max EI Quebec (ESDC) | 895.7 | 895.70 | PASS |
| 2026 max QPIP (Revenu Québec) | 442.9 | 442.90 | PASS |
| Hand calc ON $40k 2027 federal | 2635.675 | 2635.68 | PASS |
| Hand calc ON $40k 2027 Low-Income Workers Tax Credit | 518.25 | 518.25 | PASS |
| Hand calc ON $40k 2027 Ontario tax | 1142.954625 | 1142.95 | PASS |
| Hand calc ON $30k 2027 Ontario tax after LIWTC | 300 | 300.00 | PASS |
| CareerBeacon ON $30k 2027 Ontario tax before LIWTC (1,043.53 - 300 OHP) | 743.53 | 743.52 | PASS |
| CareerBeacon ON $30k 2027 federal | 1339.14 | 1339.14 | PASS |
| Hand calc BC $30k 2026 BC tax reduction | 541.726 | 541.73 | PASS |
| Hand calc BC $30k 2026 BC tax | 282.496 | 282.50 | PASS |
| CareerBeacon 2027 ON $55000 federal | 4580.49 | 4580.49 | PASS |
| CareerBeacon 2027 ON $55000 provincial | 2512.72 | 2512.73 | PASS |
| CareerBeacon 2027 ON $55000 net pay | 44043.54 | 44043.54 | PASS |
| CareerBeacon 2027 ON $85000 federal | 10075.88 | 10076.02 | PASS |
| CareerBeacon 2027 ON $85000 provincial | 5270.23 | 5270.30 | PASS |
| CareerBeacon 2027 ON $85000 net pay | 63951.77 | 63951.56 | PASS |
| CareerBeacon 2027 ON $120000 federal | 17231.2 | 17231.34 | PASS |
| CareerBeacon 2027 ON $120000 provincial | 9134.3 | 9134.43 | PASS |
| CareerBeacon 2027 ON $120000 net pay | 87836.38 | 87836.11 | PASS |
| CareerBeacon 2027 ON $250000 federal | 53028.45 | 53028.04 | PASS |
| CareerBeacon 2027 ON $250000 provincial | 33908.59 | 33908.72 | PASS |
| CareerBeacon 2027 ON $250000 net pay | 157264.84 | 157265.12 | PASS |
| CareerBeacon 2027 BC $30000 federal | 1339.14 | 1339.14 | PASS |
| CareerBeacon 2027 BC $30000 provincial | 285.29 | 285.30 | PASS |
| CareerBeacon 2027 BC $30000 net pay | 26359.82 | 26359.82 | PASS |
| CareerBeacon 2027 BC $55000 federal | 4580.49 | 4580.49 | PASS |
| CareerBeacon 2027 BC $55000 provincial | 2209.75 | 2210.12 | PASS |
| CareerBeacon 2027 BC $55000 net pay | 44346.51 | 44346.14 | PASS |
| CareerBeacon 2027 BC $85000 federal | 10075.88 | 10076.02 | PASS |
| CareerBeacon 2027 BC $85000 provincial | 4405.24 | 4405.62 | PASS |
| CareerBeacon 2027 BC $85000 net pay | 64816.76 | 64816.24 | PASS |
| CareerBeacon 2027 BC $120000 federal | 17231.2 | 17231.34 | PASS |
| CareerBeacon 2027 BC $120000 provincial | 7657.61 | 7657.50 | PASS |
| CareerBeacon 2027 BC $120000 net pay | 89313.07 | 89313.04 | PASS |
| CareerBeacon 2027 BC $250000 federal | 53028.45 | 53028.04 | PASS |
| CareerBeacon 2027 BC $250000 provincial | 27474.29 | 27474.32 | PASS |
| CareerBeacon 2027 BC $250000 net pay | 163699.14 | 163699.52 | PASS |
| CareerBeacon 2027 AB $30000 federal | 1339.14 | 1339.14 | PASS |
| CareerBeacon 2027 AB $30000 provincial | 380.74 | 380.74 | PASS |
| CareerBeacon 2027 AB $30000 net pay | 26264.37 | 26264.38 | PASS |
| CareerBeacon 2027 AB $55000 federal | 4580.49 | 4580.49 | PASS |
| CareerBeacon 2027 AB $55000 provincial | 2232.94 | 2232.94 | PASS |
| CareerBeacon 2027 AB $55000 net pay | 44323.32 | 44323.32 | PASS |
| CareerBeacon 2027 AB $85000 federal | 10075.88 | 10076.02 | PASS |
| CareerBeacon 2027 AB $85000 provincial | 4916.55 | 4916.07 | PASS |
| CareerBeacon 2027 AB $85000 net pay | 64305.45 | 64305.79 | PASS |
| CareerBeacon 2027 AB $120000 federal | 17231.2 | 17231.34 | PASS |
| CareerBeacon 2027 AB $120000 provincial | 8406.95 | 8406.47 | PASS |
| CareerBeacon 2027 AB $120000 net pay | 88563.73 | 88564.07 | PASS |
| CareerBeacon 2027 AB $250000 federal | 53028.45 | 53028.04 | PASS |
| CareerBeacon 2027 AB $250000 provincial | 23837.15 | 23836.66 | PASS |
| CareerBeacon 2027 AB $250000 net pay | 167336.28 | 167337.18 | PASS |
| CareerBeacon 2027 QC $30000 federal | 1098.33 | 1098.33 | PASS |
| CareerBeacon 2027 QC $30000 provincial | 1216.74 | 1216.74 | PASS |
| CareerBeacon 2027 QC $30000 net pay | 25499.43 | 25499.43 | PASS |
| CareerBeacon 2027 QC $55000 federal | 3786.45 | 3786.45 | PASS |
| CareerBeacon 2027 QC $55000 provincial | 4681.74 | 4681.74 | PASS |
| CareerBeacon 2027 QC $55000 net pay | 42341.31 | 42341.31 | PASS |
| CareerBeacon 2027 QC $85000 federal | 8352.54 | 8352.66 | PASS |
| CareerBeacon 2027 QC $85000 provincial | 10124.93 | 10124.18 | PASS |
| CareerBeacon 2027 QC $85000 net pay | 60300.11 | 60300.74 | PASS |
| CareerBeacon 2027 QC $120000 federal | 14316.68 | 14316.79 | PASS |
| CareerBeacon 2027 QC $120000 provincial | 17017.94 | 17017.94 | PASS |
| CareerBeacon 2027 QC $120000 net pay | 82256.66 | 82256.55 | PASS |
| CareerBeacon 2027 QC $250000 federal | 44207.38 | 44207.03 | PASS |
| CareerBeacon 2027 QC $250000 provincial | 50159.48 | 50159.30 | PASS |
| CareerBeacon 2027 QC $250000 net pay | 149224.42 | 149224.94 | PASS |
| CareerBeacon 2027 NS $30000 federal | 1339.14 | 1339.14 | PASS |
| CareerBeacon 2027 NS $30000 provincial | 1374.25 | 1374.25 | PASS |
| CareerBeacon 2027 NS $30000 net pay | 25270.86 | 25270.86 | PASS |
| CareerBeacon 2027 NS $55000 federal | 4580.49 | 4580.49 | PASS |
| CareerBeacon 2027 NS $55000 provincial | 4789.63 | 4789.50 | PASS |
| CareerBeacon 2027 NS $55000 net pay | 41766.63 | 41766.76 | PASS |
| CareerBeacon 2027 NS $85000 federal | 10075.88 | 10076.02 | PASS |
| CareerBeacon 2027 NS $85000 provincial | 9418.87 | 9419.20 | PASS |
| CareerBeacon 2027 NS $85000 net pay | 59803.13 | 59802.66 | PASS |
| CareerBeacon 2027 NS $120000 federal | 17231.2 | 17231.34 | PASS |
| CareerBeacon 2027 NS $120000 provincial | 15386.74 | 15387.20 | PASS |
| CareerBeacon 2027 NS $120000 net pay | 81583.94 | 81583.34 | PASS |
| CareerBeacon 2027 NS $250000 federal | 53028.45 | 53028.04 | PASS |
| CareerBeacon 2027 NS $250000 provincial | 41155.14 | 41154.76 | PASS |
| CareerBeacon 2027 NS $250000 net pay | 150018.29 | 150019.08 | PASS |
| CareerBeacon 2027 MB $250000 federal | 53028.45 | 53028.04 | PASS |
| CareerBeacon 2027 MB $250000 provincial | 35942.18 | 35942.68 | PASS |
| CareerBeacon 2027 MB $250000 net pay | 155231.25 | 155231.16 | PASS |
| CareerBeacon 2027 NL $55000 federal | 4580.49 | 4580.49 | PASS |
| CareerBeacon 2027 NL $55000 provincial | 3583.96 | 3584.15 | PASS |
| CareerBeacon 2027 NL $55000 net pay | 42972.3 | 42972.12 | PASS |
| CareerBeacon 2027 YT $120000 federal | 17231.2 | 17231.34 | PASS |
| CareerBeacon 2027 YT $120000 provincial | 7658.94 | 7658.80 | PASS |
| CareerBeacon 2027 YT $120000 net pay | 89311.74 | 89311.74 | PASS |
| CareerBeacon 2027 SK $85000 federal | 10075.88 | 10076.02 | PASS |
| CareerBeacon 2027 SK $85000 provincial | 6637.84 | 6637.84 | PASS |
| CareerBeacon 2027 SK $85000 net pay | 62584.16 | 62584.01 | PASS |
| CareerBeacon 2027 PE $250000 federal | 53028.45 | 53028.04 | PASS |
| CareerBeacon 2027 PE $250000 provincial | 39438.38 | 39438.22 | PASS |
| CareerBeacon 2027 PE $250000 net pay | 151735.05 | 151735.62 | PASS |
| CareerBeacon 2027 NB $85000 federal | 10075.88 | 10076.02 | PASS |
| CareerBeacon 2027 NB $85000 provincial | 7527.27 | 7527.39 | PASS |
| CareerBeacon 2027 NB $85000 net pay | 61694.73 | 61694.46 | PASS |
| CareerBeacon 2027 NT $55000 federal | 4580.49 | 4580.49 | PASS |
| CareerBeacon 2027 NT $55000 provincial | 1918.51 | 1918.23 | PASS |
| CareerBeacon 2027 NT $55000 net pay | 44637.75 | 44638.04 | PASS |
| CareerBeacon 2027 NU $85000 federal | 10075.88 | 10076.02 | PASS |
| CareerBeacon 2027 NU $85000 provincial | 3165.2 | 3165.64 | PASS |
| CareerBeacon 2027 NU $85000 net pay | 66056.8 | 66056.22 | PASS |
| CareerBeacon 2026 ON $55000 federal | 4632.08 | 4632.08 | PASS |
| CareerBeacon 2026 ON $55000 provincial | 2545.43 | 2545.89 | PASS |
| CareerBeacon 2026 NS $50000 federal | 3985.14 | 3985.14 | PASS |
| CareerBeacon 2026 NS $50000 provincial | 4173.7 | 4173.41 | PASS |
| CareerBeacon 2026 BC $55000 federal | 4632.08 | 4632.08 | PASS |
| CareerBeacon 2026 BC $55000 provincial | 2204.29 | 2204.66 | PASS |
| CareerBeacon 2026 QC $85000 federal | 8493.97 | 8493.97 | PASS |
| CareerBeacon 2026 QC $85000 provincial | 10290.09 | 10289.84 | PASS |
| CareerBeacon 2026 NL $55000 federal | 4632.08 | 4632.08 | PASS |
| CareerBeacon 2026 NL $55000 provincial | 3870.37 | 3870.04 | PASS |
| CareerBeacon 2026 PE $250000 federal | 53523.68 | 53524.01 | PASS |
| CareerBeacon 2026 PE $250000 provincial | 39444.56 | 39444.40 | PASS |
| Contract: headline = gross - counted lines | 57106.62 | 57106.62 | PASS |
PASS Contract: QC result has QPIP line, marginal rate and summary
| Income-tax-only companion: ON $85k total income tax (CareerBeacon fed + prov) | 15346.109999999999 | 15346.32 | PASS |
PASS Contract: zero income gives zero
PASS Contract: META periods, main input, 13 provinces

## Mismatches found and what was done
- **Ontario $30,000 (2027): CareerBeacon $1,043.53 vs engine $300.00.** CareerBeacon (like payroll withholding) leaves out the Ontario Low-Income Workers Tax Credit, which is claimed on the return. Its figure minus the $300 Health Premium equals the engine's pre-credit Ontario tax ($743.53), so the rest of the Ontario calculation agrees. Kept the credit (official formula from ontario.ca), and verified it by hand at $40,000. Not a bug.
- **British Columbia $30,000 (2026): CareerBeacon $417.07 vs engine $282.50.** CareerBeacon's 2026 BC figures at $55,000 match the engine (5.60% rate), so the gap is the BC tax reduction: CareerBeacon appears to use a different basic reduction than the $690 full-year amount CRA gives for 2026 in the July 2026 T4127 (it was $575 from January to June). The engine follows CRA's full-year value; the hand calculation is in the tests. Not changed. 2027 BC $30,000 matches CareerBeacon to the cent ($285.29 vs $285.30).
- All other independent comparisons agree within $0.75 per line (CareerBeacon rounds intermediate credits). The T4032 worked examples agree within $0.16 (CRA annualizes weekly CPP/EI that are rounded to the cent).
- No engine changes were needed after comparison.

## Not verified / not included (plain statement)
- T4032 per-pay-period table rows were not checked; only the T4032 worked examples (which show full-year tax) were used. The second T4032 examples (CPP already maxed mid-year) are payroll-only situations and cannot be reproduced as an annual figure.
- No Revenu Québec worked example of **Quebec provincial** tax was found; Quebec provincial tax is checked by hand-applied official parameters and by CareerBeacon (5 incomes, all within $0.75).
- Low-income tax reductions or credits on the return in Manitoba, New Brunswick, Newfoundland and Labrador, Nova Scotia, PEI, Saskatchewan, Northwest Territories and Yukon are **not modelled**; at low incomes (roughly under $30k–$50k depending on province) real tax there can be lower. The engine shows a note under $50,000 for those provinces.
- Age 65+ amounts were **not built**: provincial 2027 age amounts are only in the TD1 worksheet PDFs, which could not be read, so the optional checkbox was left out rather than giving federal-only figures.
- Spouse/dependant, disability, tuition, medical, donation, pension-income, Alberta supplemental and federal "top-up" credits; refundable benefits (Canada Workers Benefit, GST/HST credit, Quebec solidarity credit, Ontario Trillium); multiple employers; self-employment; non-employment income.
- Some 2027 measures (e.g. the base CPP rate cut to 4.75% and federal changes) were announced but not yet law when CRA published the January 2027 formulas; CRA's own figures are used and the page says so.
- 2026 independent checks cover 6 cases only (ON, NS, BC, QC, NL, PE); 2026 Alberta could not be fetched (site error).
