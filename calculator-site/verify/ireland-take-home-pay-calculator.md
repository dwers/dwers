# Verification: ireland-take-home-pay-calculator

Checked 2026-12-31 / 2027-01-01. Tax year 2027 (Budget 2027, in force 1 January 2027). Test file: `tests/ireland-take-home-pay-calculator.test.mjs` (18 cases, all PASS). `node tests/check-engine.mjs ireland-take-home-pay-calculator` -> ok.

## Sources opened
- Revenue, Joint assessment (2027): married band EUR 55,500 increased by the lower of EUR 37,500 or the smaller income; example Mary 58,200 + John 38,200 -> tax before credits 19,960, credits 6,375 (married 4,250 + employee 2,125).
- Revenue, Marginal relief (2027 example Jim): credits 6,865 = married 4,250 + employee 2,125 + age 490; exemption limit 36,000 + 575 + 575; tax 340.
- Revenue, Employee tax credit: EUR 2,125 for 2027, capped at 20% of PAYE income under EUR 10,625, not transferable.
- Revenue, Single Person Child Carer Credit: EUR 1,900 and extra band EUR 4,000 (2025 onwards).
- Revenue, Rent Tax Credit how much (2027): 20% of rent, max EUR 1,150 (EUR 2,300 jointly assessed).
- Revenue, Calculating your USC (2027): exemption limit EUR 13,000; examples 319.82 / 1,016.82 / 819.82 (medical card, under 70) / 2,014.62.
- Revenue, Reduced rates of USC (0.5% / 2%, income limit EUR 60,000, 70+ or full medical card).
- Revenue, Employer Notice 15 December 2026: 2% USC band to EUR 30,300; PRSI employee 4.35% -> 4.50% from 1 October 2027; employer 11.40% -> 11.55%, reduced employer rate 9.15% -> 9.30% up to EUR 600 a week; EUR 352 weekly exemption.
- Revenue, Budget 2026 summary: 2026 bands and credits; USC bands 12,012 / 70,044; reduced USC for full medical card holders under 70 in 2026 and 2027.
- Revenue, Tax rates bands and reliefs chart (2022-2026 only; no 2027 column yet), pension tax relief limits (15%-40% by age, EUR 115,000), TDM 15-01-26 (65+ exemption limits 18,000 / 36,000, +575 / +830 per child).
- Department of Finance, Budget 2027 Tax Policy Changes summary: standard rate cut-off +EUR 2,500; personal, employee, earned income credits +EUR 125; home carer +EUR 100; 2% USC ceiling +EUR 1,600; rent credit +EUR 150 / +EUR 300.
- DSP PRSI advance notice January 2027 (Class A table, PRSI credit EUR 12 tapering by one-sixth over EUR 352.01 to nil at EUR 424, worked example EUR 377/week); DSP PRSI 2026 user guide (Class J for State Pension (Contributory) or age 70+).
- gov.ie MyFutureFund contribution examples and Q&A: employee 1.5%, employer 1.5%, State 0.5% (EUR 1 per EUR 3), pay cap EUR 80,000, no tax relief on employee contributions.
- Independent: Grant Thornton "How Budget 2027 affects you and your family"; Chartered Accountants Ireland Budget 2027 income tax measures (EUR 766 gain at EUR 50,000); KPMG Budget 2027 tax rates and credits; EY Budget calculator 2027 assumptions (composite PRSI 4.3875% for 2027, the same 9/12 + 3/12 blend used here).

## Cases (expected vs engine)
| Case | Expected (source) | Engine |
| --- | --- | --- |
| Single 50,000 | tax 6,450; USC 1,016.82; PRSI 2,193.75; net 40,339 (GT) | 6,450; 1,016.82; 2,193.75; 40,339.43 |
| Single 50,000 tax+USC | 8,232.82 - 766 = 7,466.82 (CAI, 2026 from Revenue) | 7,466.82 |
| Single parent 55,000, rent credit | tax 4,600; USC 1,167; PRSI 2,413; net 46,820 (GT) | 4,600; 1,166.82; 2,413.13; 46,820.06 |
| Married two incomes 50k + 50k, rent | couple tax 10,600; couple net 82,979 (GT) | 10,600; 2 x 41,489.43 |
| Married two incomes 130k + 70k | couple tax 52,900 (GT); share 34,385, USC 6,414.62, net 83,496.63 (PY) | same |
| Married two incomes 58,200 + 38,200 | tax before credits 19,960 (Revenue) | 19,960 |
| Jim, married one income, 65-69, 2 children, 38,000 | credits 6,865, tax 340 (Revenue); net 35,335.93 (PY) | same |
| USC 25k / 50k medical card / 75k age 75 | 319.82 / 819.82 / 2,014.62 (Revenue) | same |
| PRSI EUR 377/week | 8.57/week at 4.35% (DSP); yearly 452.71 (PY) | 8.56 (unrounded 8.5645); 452.71 |
| PRSI 20,000 / EUR 352 a week | 536.08 / 0 (PY) | same |
| Single 60,000, 40-49, 10% pension | tax 8,050, relief 2,400, net 42,000.68 (PY) | same |
| Under 30, 40,000, 20% pension | relief capped at 15%, net 26,978.18 (PY) | same |
| Single 250,000 | net 136,566.63; marginal 52.3875% (PY) | same |
| Married one income 70,000 + home carer | tax 8,475; net 56,836.93 (PY) | same |
| Age 70+, single 40,000 | tax 3,505; USC 619.82; PRSI 0; net 35,875.18 (PY) | same |
| 12,000 | net 12,000 (PY) | same |
| Auto-enrolment 45,000 | 675; net 36,733.81 (PY) | same |
| Employer PRSI 50k / 25k | 5,718.75 / 2,296.88 (PY) | same |
| Blank / zero / text salary | friendly message, no throw | ok |

PY = separate python3 computation of the official 2027 figures (command pattern in the test file header).

## Mismatches and fixes
None. (The DSP worked example rounds the weekly credit to 7.83; the engine keeps full precision, a difference under EUR 0.01 a week.)

## Could not verify / assumptions
- Revenue's main "Tax rates, bands and reliefs" chart did not yet show a 2027 column, and the Department of Finance full tax policy document and the Budget speech could not be opened. The 2027 figures were confirmed from other revenue.ie pages that already use 2027 (joint assessment, marginal relief, employee credit, rent credit, USC examples, Employer Notice) plus the gov.ie Budget 2027 Tax Policy Changes summary. The single band 46,500 and single parent band 50,500 are the 2026 Revenue figures plus the official EUR 2,500 increase (also stated by CAI, KPMG and Grant Thornton). The personal credit 2,125 is 2,000 + 125 (gov.ie) and matches KPMG/GT.
- PRSI: yearly figures blend 4.35% (9 months) and 4.5% (3 months) of weekly pay = salary / 52. Real payroll is per pay period and there are 53 Fridays in 2027, so weekly-paid payslips can differ slightly. The October 2027 employer Class J rate (1.00%) is 0.85% + the 0.15% rise stated by DSP, not read from a table.
- Married, two incomes: the joint bill is shared in proportion to taxable income; real Revenue allocation of credits and band between spouses is flexible. The spouse is assumed to be an employee (gets their own employee credit) with no pension contributions.
- Not included: earned income credit (self-employed), dependent relative, incapacitated child, blind person and medical expenses credits, BIK, salary sacrifice schemes, and the tapered home carer credit where the carer spouse has income.
