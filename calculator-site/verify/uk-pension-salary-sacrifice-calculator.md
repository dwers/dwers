# Verification: uk-pension-salary-sacrifice-calculator (UK, 2026/27)

Checked 2026-12-31. Test file: `tests/uk-pension-salary-sacrifice-calculator.test.mjs` — **12 tests, all PASS**.
The engine imports `computeTakeHome` from `engines/uk-take-home-pay-calculator.js` (verified separately, see that note).

## Sources opened
- https://www.gov.uk/guidance/rates-and-thresholds-for-employers-2026-to-2027 (read 2026-12-30): NI 8%/2%, PT £12,570, UEL £50,270, employer 15% over £5,000, student loan thresholds, NMW £12.71.
- https://www.gov.uk/income-tax-rates (read 2026-12-30): bands, £100,000 taper.
- https://www.gov.uk/tax-on-your-private-pension/pension-tax-relief (read 2026-12-30): relief at source 20% top-up, also for non-taxpayers (up to 80% of earnings) and Scottish 19% taxpayers.
- https://www.gov.uk/government/publications/changes-to-salary-sacrifice-for-pensions-from-april-2029/... (read 2026-12-28): from April 2029 only the first £2,000 of sacrificed contributions is NI-free; income tax relief unchanged; nothing changes for 2026/27.
- Independent calculator: listentotaxman.com 2026/27 result pages at the full and the post-sacrifice salary (URL pattern in the test file).

## Method of the independent check
Salary sacrifice take-home at salary S with contribution C equals an ordinary take-home at S − C, so LTT results at £38,000, £57,000 and £104,500 give the "with sacrifice" side; the net pay side uses LTT tax at S − C and LTT NI at S. Differences of two LTT figures are exact (LTT's £12,579 PAYE allowance cancels).

| Case | Expected | Engine | Source |
|---|---|---|---|
| £40,000, 5% vs net pay: extra take-home | 2,194.40 − 2,034.40 = £160.00 | £160.00 | LTT NI |
| … employer NI saved | 5,250 − 4,950 = £300 | £300.00 | LTT |
| … take-home with sacrifice | £30,881.40 (±4.05) | £30,879.60 | LTT £38,000 |
| £60,000, 5% vs net pay | 3,210.60 − 3,150.60 = £60; employer £450 | £60.00; £450.00 | LTT |
| £110,000, 5% vs net pay | 4,210.60 − 4,100.60 = £110; employer £825 | £110.00; £825.00 | LTT |
| £40,000, 5% vs no pension: cost | 32,321.40 − 30,881.40 = £1,440 | £1,440.00 | LTT |
| £60,000, 5% vs no pension | 45,361 − 43,621 = £1,740 | £1,740.00 | LTT |
| £110,000, 5% vs no pension | 72,361 − 70,271 = £2,090; tax relief 33,428.40 − 30,128.40 = £3,300 | £2,090.00; £3,300.00 | LTT |
| £60,000, 5% vs relief at source (higher-rate relief claimed) | £60 (same as net pay) | £60.00 | GOV.UK rules, hand calc |
| Employer passes NI saving, £40,000 | pot £2,300 | £2,300 | hand calc |
| Scotland £40,000, 5% vs net pay | £160 (NI is UK-wide) | £160.00 | HMRC NI rates |
| Plan 2 loan, £40,000, 5% | loan saved 9%×2,000 = £180; total £340 | £180; £340 | GOV.UK student loans |
| Non-taxpayer £12,000, 5% vs RAS | RAS better by 20%×600 = £120 | headline "Less take-home…" £120 | GOV.UK pension tax relief |

## Mismatches found and fixed
- First version showed "Income tax saved" against relief at source as the full 20% (double-counting the relief RAS also gives) and could show negative amounts for low earners. Fixed: against another pension type the tax line is the extra relief only; when relief at source is better (non-taxpayers), the headline switches to "Less take-home pay with salary sacrifice" and all lines stay positive.

## Could NOT be verified
- No independent calculator with readable salary-sacrifice settings was found (listentotaxman's pension URL parameter did not take effect), so the comparison is built from LTT plain-salary results plus GOV.UK rules.
- The calculator does not check the National Minimum Wage floor or contractual effects of a lower salary; these are stated as assumptions.
