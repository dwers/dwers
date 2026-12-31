# Verification: retirement-calculator

Checked 2026-12-31. Test file: `tests/retirement-calculator.test.mjs` (10 cases, all PASS).

## Model (stated on the page)
Yearly steps. Saving at the end of each year until retirement, growing by the "yearly increase in your saving". From retirement, withdrawals at the start of each year until the "plan until" age, equal to (income wanted - other income) in today's money raised by inflation every year from today. One return before and one after retirement. No tax or fees. Shortfall = present value of the withdrawals at retirement - projected savings; extra saving = level end-of-year amount from now to retirement that grows to the shortfall.

## Sources opened (2026-12-31)
- Calculator.net Investment Calculator (independent): $50,000 + $10,000/yr at year end, 6% annual, 32 years -> $1,231,567.11.
- Calculator.net Present Value Calculator default: PV of $100/period, 10 periods, 6%, end -> $736.01 (annuity due = x 1.06).
- Calculator.net Retirement Calculator https://www.calculator.net/retirement-calculator.html : opened, but its inputs and results need JavaScript, so it could not be used.

## Cases (expected vs engine)
Hand values below come from closed-form formulas computed separately from the engine's year-by-year loop.
| Case | Expected | Engine |
| --- | --- | --- |
| Default (35 to 67 to 90, $50,000, $10,000 +2%/yr, 6% / 4%, 2.5% inflation, want $60,000, other $20,000): savings | 50,000 x 1.06^32 + 10,000 x (1.06^32 - 1.02^32)/0.04 = $1,464,880.86 | $1,464,880.86 |
| Default: first withdrawal / needed | 40,000 x 1.025^32 = $88,150.28; W(1-q^23)/(1-q), q = 1.025/1.04 -> $1,736,049.30 | same |
| Default: shortfall / extra saving | $271,168.44; x 0.06/(1.06^32 - 1) = $2,983.49 a year | same |
| Default: income the savings support | S / factor / 1.025^32 + 20,000 = $53,752.06 (today's money) | same |
| No saving growth, no inflation: savings | $1,231,567.11 (CNV) | $1,231,567.11 |
| Same: needed / surplus | 40,000 x annuity-due factor (23 yrs, 4%) = $618,044.61; surplus $613,522.50 | same |
| $100/yr for 10 yrs at 6%, start of year | $736.01 x 1.06 = $780.17 (CNPV) | $780.17 |
| $1,000,000 at 65, $60,000/yr, 4%, no inflation | 26 full withdrawals, runs out at 91 (hand) | 91 |
| Zero returns: $200,000 saved, $20,000 x 12 yrs needed | $240,000 needed, extra $4,000/yr, runs out at 65 | same |

## Mismatches
- One FAQ figure was corrected ($213,000 to $211,000 for $10,000 a year over 25 years at 4% return and 2.5% inflation; exact $211,158).

## Not verified
- No independent retirement calculator with the same model could be read (all common ones need JavaScript), so the full plan is checked by closed-form hand calculation, with the saving phase and the annuity factor checked against Calculator.net.
- Real-world sequence-of-returns risk, taxes and fees are not modelled (stated on the page).
