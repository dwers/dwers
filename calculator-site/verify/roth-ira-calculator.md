# Verification: roth-ira-calculator

Checked 2026-12-31. Test file: `tests/roth-ira-calculator.test.mjs` (11 cases, all PASS).

## Sources opened (2026-12-31)
- IRS Notice 2026-66 https://www.irs.gov/pub/irs-drop/n-26-66.pdf : IRA limit $7,500 (2026 and 2027), catch-up $1,100; Roth AGI phase-outs 2027: MFJ $250,000-$260,000, single/HoH $158,000-$173,000, MFS $0-$10,000; 2026: $242,000-$252,000, $153,000-$168,000, $0-$10,000.
- IRS IR-2026-136 and IR-2025-111 (same figures; 2025 comparison: single $150,000-$165,000, MFJ $236,000-$246,000).
- IRS Pub 590-A 2026 draft https://www.irs.gov/pub/irs-dft/p590a--dft.pdf : confirms 2026 single/HoH/MFS-living-apart phase-out starts at $153,000, ends at $168,000; MFJ ends at $252,000. Worksheet 2-2 itself was beyond the part of the document the fetch tool could read.
- IRS "Amount of Roth IRA contributions that you can make for 2024" https://www.irs.gov/node/4193 : filing status groups (MFS who lived with spouse uses $0-$10,000; MFS who did not live with spouse uses the single range).
- IRS Retirement topics, IRA contribution limits https://www.irs.gov/node/3911 : 2026 limit $7,500 ($8,600 at 50+) or taxable compensation if less; excess contributions taxed 6% a year.
- Worksheet 2-2 lines as quoted (2019 version) with a worked example: https://marottaonmoney.com/how-to-calculate-your-roth-contribution-phase-out-and-what-to-do-with-it/ (divisor $10,000 MFJ/MFS, $15,000 others; round the result up to the nearest $10; if less than $200, enter $200).
- Calculator.net Roth IRA calculator https://www.calculator.net/roth-ira-calculator.html (sample result in page text) and Investment Calculator (independent growth check).

## Cases (expected vs engine)
| Case | Expected | Engine |
| --- | --- | --- |
| $30,000 + $7,500/yr at year end, 6%, 30 to 65 | $1,066,343; age-30 row $39,300 (CNR sample) | $1,066,343.45; $39,300 |
| $5,000 + $7,000/yr at start, 7%, 20 yrs | $326,404.66 (CNV) | $326,404.66 |
| Full limits | $7,500 / $8,600 at 50+ (IRS) | same |
| Top of ranges | $0 at 2027 $173,000 / $260,000, 2026 $168,000 / $252,000, MFS $10,000 (IRS) | $0 |
| Worksheet example (2019 MFJ $196,000) | $4,200 | $4,200 |
| 2027 single $165,000 | $4,000 (hand) | $4,000 |
| 2026 single $160,123 | 3,938.50 rounded up to $3,940 (hand) | $3,940 |
| 2027 single $172,800 | $100 -> $200 minimum (hand) | $200 |
| 2026 MFJ, age 55, $251,500 | 8,600 x 0.05 = $430 (hand) | $430 |
| MFS lived with spouse $5,000 / lived apart $100,000 | $3,750 / $7,500 | same |
| Compensation $3,000 | $3,000 (IRS: limit or compensation if less) | $3,000 |

## Mismatches
- Calculator.net's sample shows total interest $781,343 next to a $1,066,343 balance and $292,500 total principal, which do not add up (1,066,343 - 292,500 = 773,843). The engine's balance matches; its growth figure is $773,843 (balance - start - contributions).

## Not verified
- The worksheet lines were taken from a quoted copy, not from the IRS publication page itself (the fetch tool could not reach that part of Pub 590-A). The engine uses the unrounded fraction ("rounded to at least three places" allows this).
- Future years keep the chosen year's limits and ranges and the MAGI you enter; real limits are indexed.
