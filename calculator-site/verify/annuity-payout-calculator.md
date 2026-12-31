# Verification: annuity-payout-calculator

Checked 2026-12-31. Test file: `tests/annuity-payout-calculator.test.mjs` (11 cases, all PASS).

## Sources opened (2026-12-31)
- SEC Investor.gov, Annuities https://www.investor.gov/introduction-investing/investing-basics/investment-products/insurance-products/annuities : payout phase, fees, surrender charges, tax on withdrawals (wording and assumptions only).
- Calculator.net Annuity Payout Calculator https://www.calculator.net/annuity-payout-calculator.html : default "fixed length" result read from page text: $500,000 over 10 years monthly -> $5,511.20 a month, total of 120 payments $661,344.16, interest $161,344.16, year-1 interest $28,200.44. The page text did not show the rate field; python3 shows only 6% a year converted to an equivalent monthly rate with month-end payments gives $5,511.20 (6% nominal gives $5,551.03), so that is the basis matched. The "fixed payment" tab results were not in the page text.

## Cases (expected vs engine)
| Case | Expected | Source | Engine |
| --- | --- | --- | --- |
| $500,000, 6% effective, 10y monthly end | 5,511.20; total 661,344.16; growth 161,344.16; yr-1 growth 28,200.44 | CN page | same |
| same over 20y | 3,536.46 | python3 | 3,536.46 |
| $100,000, 4%, yearly at start, 15y | 8,648.18 | python3 | 8,648.18 |
| $120,000, 0%, 10y monthly | 1,000 | arithmetic | 1,000 |
| $100m, 8% nominal quarterly, 25y | 2,320,274.35 | python3 | same |
| how long: $300,000, 5% nominal, $2,000 month end | 235.889 periods -> 236 payouts, last 1,778.60, 19 years 8 months | python3 log formula + closed-form remaining balance | same |
| same, start of month | 234.232 periods -> 235 payouts, last 463.97 | python3 | same |
| $500,000, 6% nominal, $2,000/month | lasts indefinitely (growth 2,500/month) | arithmetic | same |
| $10,000, 0%, $3,000 a year | 4 payouts, last 1,000 | arithmetic | same |
| blank / zero inputs | friendly messages | contract | yes |
| GBP currency | £ shown | — | yes |

## Mismatches and fixes
- First draft of the FAQ and guide quoted $3,527 (20 years) and $2,936 (30 years); python3 gives $3,536.46 and $2,946.85, so the text was corrected to $3,536 and $2,947.

## Not verified
- The Calculator.net rate setting is inferred (not shown in page text); see above.
- Lifetime (life-contingent) annuity pricing is not modelled; the calculator is a fixed-term drawdown.
