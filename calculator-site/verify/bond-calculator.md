# Verification: bond-calculator

Checked 2026-12-31. Test file: `tests/bond-calculator.test.mjs` (14 cases, all PASS).

## Sources opened (2026-12-31)
- Calculator.net Bond Calculator https://www.calculator.net/bond-calculator.html : price = PV of coupons + PV of face; $1,000, 5% semiannual, 10 years, 6% yield = $925.61.
- FINRA, Understanding bond yield and return https://www.finra.org/investors/insights/bond-yields-and-returns : current yield = coupon / market price ($45 / $1,030 = 4.37%); YTM is the discount rate that equates cash flows with price.
- Microsoft Support, DURATION https://support.microsoft.com/en-us/office/duration-function-b254ea57-eadc-4602-a86a-c8e369334038 : 8%, 9%, semiannual, 2018-07-01 to 2048-01-01 = 10.9191453.
- Microsoft Support, MDURATION https://support.microsoft.com/en-us/Excel/functions/mduration-function : 8%, 9%, semiannual, 2008-01-01 to 2016-01-01 = 5.736.
- Google Docs Editors Help, MDURATION https://support.google.com/docs/answer/3093178 : MDURATION = DURATION / (1 + yield / frequency).
- NYU Stern (Ian Giddy), Duration https://pages.stern.nyu.edu/~igiddy/duration.htm : par bond at 7.5%, Macaulay 4.26, modified 4.106; actual prices 110.94 (5%) and 90.35 (10%).

Both Microsoft examples settle on a coupon date, so they match a coupon-date valuation exactly.

## Cases (expected vs engine)
| Case | Expected | Source | Engine |
| --- | --- | --- | --- |
| 1,000, 5% semi, 10 yr, 6% | 925.61 | Calculator.net | 925.6126 |
| YTM from 925.61 | 6.0000370% | python | same |
| 4.5% coupon at 1,030 | current yield 4.37%; YTM 4.1307408% | FINRA; python | 4.3689%; same |
| 8%, 9%, 29.5 yr semi | Macaulay 10.9191453 | Microsoft DURATION | 10.9191453 |
| 8%, 9%, 8 yr semi | modified 5.736 | Microsoft MDURATION | 5.73567 |
| Par 7.5%, 5 yr semi | 100; 4.26; 4.106 | Giddy | 100; 4.2604; 4.1064 |
| Same at 5% / 10% | 110.94 / 90.35 | Giddy | 110.9401 / 90.3478 |
| Zero coupon 5%, 10 yr | 613.9132535; Macaulay 10 | python | same |
| Zero coupon YTM at 500 | 7.1773463% | python (2^(1/10) - 1) | same |
| 1bn, 4.25% quarterly, 30 yr, 4.75% | 920,266,938.9956; 16.5205947; 16.3267149 | python | same |
| 6% monthly at 6%, 30 yr | 1,000; Macaulay 13.9687977 | python | same |
| Negative yield -0.5% | 1,154.2088596 | python | same |
| 10.3 yr semi (21 payments) | 922.9248793 + note | python | same |
| Blanks, zero, negative coupon, too-high price, 500 years | messages | rule | messages |

Python: /tmp/scratch/bond.py, an independent script (price by direct sum, YTM by bisection).

## Mismatches and fixes
- Summary wording "paying 5% twice a year" could be misread; now "a 5% coupon paid twice a year".

## Not verified / limits
- Only coupon-date valuation: no accrued interest, clean/dirty split, day counts or settlement dates between coupons.
- Yield from price is searched between -50% and 1,000% per period.
