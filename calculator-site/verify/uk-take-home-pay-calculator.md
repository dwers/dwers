# Verification: uk-take-home-pay-calculator (UK, 2026/27)

Checked 2026-12-31. Test file: `tests/uk-take-home-pay-calculator.test.mjs` — **41 tests, all PASS** (`node tests/uk-take-home-pay-calculator.test.mjs`).

## Official sources opened (all read 2026-12-30/31)
| Source | What it confirmed |
|---|---|
| https://www.gov.uk/guidance/rates-and-thresholds-for-employers-2026-to-2027 | PA £12,570; rUK bands 20% to £37,700, 40% to £125,140, 45% above; Scottish bands on taxable pay 19% to £3,967, 20% to £16,956, 21% to £31,092, 42% to £62,430, 45% to £125,140, 48% above; NI PT £12,570, UEL £50,270, ST £5,000; employee 8%/2%, employer 15%; category C employee Nil (employer still 15%); student loan thresholds P1 £26,900, P2 £29,385, P4 £33,795, P5 £25,000, PG £21,000; 9%/6% |
| https://www.gov.uk/income-tax-rates | Current tax year 6 Apr 2026–5 Apr 2027; PA falls £1 for every £2 of adjusted net income over £100,000 |
| https://www.gov.scot/publications/scottish-income-tax-rates-and-bands/pages/2026-to-2027/ | Scottish bands in total-income terms (£12,571–16,537 / –29,526 / –43,662 / –75,000 / –125,140 / over) — consistent with HMRC taxable-pay bands above |
| https://www.gov.scot/publications/scottish-income-tax-technical-factsheet/ | Table 2: Scottish take-home vs rest of UK at 17 incomes (used as official test values) |
| https://www.gov.uk/repaying-your-student-loan/what-you-pay | Thresholds, rates, monthly worked examples, Plan 1+2 and PG+Plan 2 combination rules |
| https://www.gov.uk/tax-on-your-private-pension/pension-tax-relief | Relief at source adds 20% (also for 19% Scottish starter-rate taxpayers and non-taxpayers); extra relief 20%/25% (rUK) and 1%/22%/25%/28% (Scotland) |
| https://www.gov.uk/tax-codes/what-your-tax-code-means, https://www.gov.uk/tax-codes/k-in-your-tax-code | L/M/N/T/0T/BR/D0/D1/NT, S and C prefixes, SD0–SD3, emergency W1/M1/X; K code: no more than half of pre-tax pay |
| https://www.gov.uk/tax-national-insurance-after-state-pension-age/stopping-paying-national-insurance | No employee NI after State Pension age |

## Independent calculator: listentotaxman.com (2026/27, England, no pension/loan)
Result pages read via WebFetch: `https://www.listentotaxman.com/<salary>?yr=2026&ingr=&time=1&age=0&add=0&pension=&plan=&region=0&nopay=0&vw=yr`.
LTT uses the PAYE-table allowance of **£12,579** for 1257L (code ×10 + 9); the engine uses the statutory £12,570 (what HMRC charges at year end). This explains the £1.80 (basic) / £3.60 (higher) tax difference; tolerance £4.05. NI and employer NI match to the penny.

| Salary | Income tax LTT / engine | NI LTT / engine | Take-home LTT / engine | Employer NI LTT / engine |
|---|---|---|---|---|
| £15,000 | 484.20 / 486.00 | 194.40 / 194.40 | 14321.40 / 14319.60 | 1500 / 1500.00 |
| £30,000 | 3484.20 / 3486.00 | 1394.40 / 1394.40 | 25121.40 / 25119.60 | 3750 / 3750.00 |
| £45,000 | 6484.20 / 6486.00 | 2594.40 / 2594.40 | 35921.40 / 35919.60 | 6000 / 6000.00 |
| £60,000 | 11428.40 / 11432.00 | 3210.60 / 3210.60 | 45361.00 / 45357.40 | 8250 / 8250.00 |
| £100,000 | 27428.40 / 27432.00 | 4010.60 / 4010.60 | 68561.00 / 68557.40 | 14250 / 14250.00 |
| £110,000 | 33428.40 / 33432.00 | 4210.60 / 4210.60 | 72361.00 / 72357.40 | 15750 / 15750.00 |
| £125,140 | 42512.40 / 42516.00 | 4513.40 / 4513.40 | 78114.20 / 78110.60 | 18021 / 18021.00 |
| £150,000 | 53703.00 / 53703.00 | 5010.60 / 5010.60 | 91286.40 / 91286.40 | 21750 / 21750.00 |

Tapered allowance at £110,000: engine £7,570; LTT £7,579 (= £7,570 + 9). At £150,000 both £0 and tax identical.

Salary sacrifice / net pay checks (also LTT): £40,000 with 5% sacrifice = LTT net at £38,000 (£30,881.40; engine £30,879.60). Net pay 5% at £40,000: tax as LTT £38,000 (£5,084.20) and NI as LTT £40,000 (£2,194.40). £110,000 with 5% sacrifice = LTT net at £104,500 (£70,271; engine £70,267.40).

## Scotland: gov.scot factsheet Table 2 (take-home in Scotland minus rest of UK, rounded to £1)
| Salary | gov.scot | Engine | Engine Scottish income tax |
|---|---|---|---|
| £15,000 | +24 | +24.30 | 461.70 |
| £20,000 | +40 | +39.67 | 1446.33 |
| £25,782 | +40 | +39.67 | 2602.73 |
| £31,136 | +24 | +23.57 | 3689.63 |
| £35,000 | −15 | −15.07 | 4501.07 |
| £40,000 | −65 | −65.07 | 5551.07 |
| £45,000 | −396 | −396.05 | 6882.05 |
| £50,000 | −1,496 | −1,496.05 | 8982.05 |
| £60,000 | −1,750 | −1,750.05 | 13182.05 |
| £80,000 | −2,300 | −2,300.05 | 21732.05 |
| £100,000 | −3,300 | −3,300.05 | 30732.05 |
| £130,000 | −5,331 | −5,331.35 | 50034.35 |
| £800,000 | −25,431 | −25,431.35 | 371634.35 |

All within £1. Hand check £50,000: 19%×3,967 + 20%×12,989 + 21%×14,136 + 42%×6,338 = 753.73 + 2,597.80 + 2,968.56 + 2,661.96 = **£8,982.05** (engine £8,982.05).

## Other test cases (expected from GOV.UK rules, worked by hand)
| Case | Expected | Engine | Source |
|---|---|---|---|
| Plan 1, £2,750/month | £45/month | £45 (549/12 = 45.75, floored) | GOV.UK example |
| Plan 4, £3,000/month | £16/month | £16 | GOV.UK example |
| Plan 1+2, £3,200/month | £86/month | £86 | GOV.UK example |
| PG + Plan 2, £2,500/month | £45 + £4.68 = £49 | £45 + £4.61 = £49 | GOV.UK example (GOV.UK uses rounded monthly threshold £2,448) |
| £60,000, 5% RAS | pay £2,400; tax 20%×40,700 + 40%×6,730 = £10,832 | £10,832 | GOV.UK pension tax relief |
| Scotland £50,000, 5% RAS | £8,982.05 − 22%×2,500 = £8,432.05 | £8,432.05 | GOV.UK (22% extra for Scottish higher rate) |
| Scotland £15,000, 5% RAS | tax unchanged £461.70 | £461.70 | GOV.UK (19% taxpayers still get 20%) |
| £30,000, over SPA | NI £0, employer NI £3,750 | same | GOV.UK SPA page; HMRC category C |
| BR at £40,000 | £8,000 | £8,000 | GOV.UK tax codes |
| 0T at £40,000 | £8,460 | £8,460 | GOV.UK tax codes |
| K100 at £40,000 | £8,860 | £8,860 | GOV.UK tax codes |
| K5000 at £20,000 | capped at £10,000 (half of pay) | £10,000 | GOV.UK K codes |
| S1257L £50,000 / D0 / SD0 / 1100L / NT | 8,982.05 / 16,000 / 8,400 / 3,800 / 0 | same | GOV.UK tax codes |

## Mismatches found and fixed
- None in figures. Design fixes during testing: the tax-code input was changed from free text to a select + number (the contract has no text type); relief-at-source band extension deliberately does **not** widen the Scottish starter band, matching GOV.UK's statement that 19% taxpayers keep 20% relief and claim 1%/22%/25%/28% above that.

## Could NOT be verified
- listentotaxman's region, pension and student-loan URL parameters could not be found (pages rendered the default England, no-pension result), so Scottish, pension and student-loan cases were not checked against an independent calculator; they rely on the gov.scot official table, GOV.UK worked examples and hand calculations above.
- HMRC's own "Estimate your take-home pay" tool needs JavaScript and could not be read.
- The gov.scot pages still label the 2026/27 bands "proposed"; HMRC's employer rates page (final) shows the same bands, so they were treated as final.
- Per-period payroll rounding (weekly/monthly cumulative PAYE, student loan deductions rounded down) is not modelled; annual figures are statutory amounts.
