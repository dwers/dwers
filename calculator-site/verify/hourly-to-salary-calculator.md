# Verification: hourly-to-salary-calculator (checked 2026-12-31)

Sources opened:
- OPM fact sheet "Computing hourly rates of pay using the 2,087-hour divisor" (opened 2026-12-31):
  https://www.opm.gov/policy-data-oversight/pay-leave/pay-administration/fact-sheets/computing-hourly-rates-of-pay-using-the-2087-hour-divisor/

| Case | Expected | Engine | Where expected came from |
| --- | --- | --- | --- |
| $89,033 salary, 40 h, 52.175 weeks | $42.66/h, biweekly $3,412.80, 2,087 h | 42.66, 3,412.80, 2,087 | OPM worked example (GS-13 step 1, DC) |
| 40 h x 52 weeks | 2,080 h | 2,080 | OPM (pre-1984 divisor = 52 x 40) |
| $20/h full time | $41,600/yr, $800/wk, $160/day | same | arithmetic of the OPM 2,080-hour year |
| $18/h, 25 h/wk | $23,400 | same | arithmetic |
| $30/h, 2 unpaid weeks | $60,000 | same | arithmetic (50 paid weeks) |
| $52,000 salary | $25/h | same | arithmetic (2,080 h) |
| zero wage; 52 unpaid weeks | 0, no crash | same | edge cases |

No mismatches. Nothing unverified: the calculator is pure arithmetic with no tax rates.
