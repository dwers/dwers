# Verification: investment-calculator

Checked 2026-12-31. Test file: `tests/investment-calculator.test.mjs` (11 cases, all PASS).

## Sources opened (2026-12-31)
- Calculator.net Investment Calculator https://www.calculator.net/investment-calculator.html (independent, results in page text), all four modes, queried with `?ctype=endamount|contributeamount|returnrate|investlength&ctargetamountv=&cstartingprinciplev=&cyearsv=&cinterestratev=&ccontributeamountv=&cadditionat1=&ciadditionat1=&ccompound=`.
- Investor.gov compound interest calculator (no formula published).

## Cases (expected vs engine)
| Mode | Inputs | Expected (Calculator.net unless noted) | Engine |
| --- | --- | --- | --- |
| End | $10,000 + $100/mo end, 6% annual cmp, 10 yrs | $34,155.82; yr1 $632.65 / $11,832.65 | $34,155.82 |
| End | $50,000 + $6,000/yr end, 8%, 10 yrs | $194,865.62 | $194,865.62 |
| End | $5,000 + $250/mo start, 5.5% quarterly, 25 yrs | $180,222.50; yr1 interest $371.20; yr25 $9,506.84 | $180,222.50 |
| Contribution | target $500,000, $20,000, 7% monthly, 20 yrs, end | $804.77/mo; contributions $193,144.37 | $804.768; $193,144.37 |
| Rate | target $250,000, $15,000, $500/mo start, 15 yrs | 9.456% | 9.456% |
| Rate | target $100,000, $30,000, $2,000/yr end, 12 yrs, monthly cmp | 6.649% | nominal 6.455% (monthly), effective 6.649% |
| Years | target $1,000,000, $50,000, $6,000/yr end, 8% | 27.959 years | 27.959 years |
| Contribution | $100,000 target, 5% monthly, 10 yrs | 100,000 x i / ((1+i)^120 - 1) = $643.99 (hand) | $643.98 ($1 start) |
| Years | $10,000 to $20,000 at 6% | ln 2 / ln 1.06 = 11.896 (hand) | 11.896 |
| End | 0% return, $1,000 + $100/mo x 60 | $7,000 (hand) | $7,000 |

## Mismatches and fixes
- Rate mode with monthly compounding first gave 6.455% against Calculator.net's 6.649%. Investigation: with annual compounding the engine gives 6.649%, and 6.455% compounded monthly equals 6.649% effective, so Calculator.net reports the effective annual rate. Fix: the engine now shows both the nominal rate for the chosen compounding and the equivalent effective annual rate.
- Years mode: Calculator.net prints total contributions $167,745.50 for 27.959 years ($6,000 x 27.9576), while the engine counts $6,000 x 27.9591 = $167,754.66. The years answer matches to 3 decimals; the page's own contribution total is slightly inconsistent with its years figure, so this was left as is.

## Not verified
- The headline is always a money amount (site rule), so in "return rate" and "years" modes the headline shows the target end balance and the solved figure is the first breakdown line and the summary.
- Daily and continuous compounding in this engine are covered by the same growth function verified in compound-interest-calculator, not by a separate investment-calculator case.
