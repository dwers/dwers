# Verification: debt-payoff-calculator

Checked 2026-12-31. Test file: `tests/debt-payoff-calculator.test.mjs` (8 cases, all PASS).

## Sources opened (2026-12-31)
- Calculator.net Debt Payoff Calculator https://www.calculator.net/debt-payoff-calculator.html : its page text describes the rules (avalanche ordering by highest rate; with "fixed total = yes" the money from a paid-off debt goes to the remaining debts and the total stays fixed). Its results need the form (JavaScript) and it has no snowball option, so no numbers could be read from it.
- CFPB: minimum payment on a credit card https://www.consumerfinance.gov/ask-cfpb/what-is-the-minimum-payment-on-a-credit-card-en-36/ (context for the minimums-only comparison).

## Method checked
Each month: interest (balance x APR/12) added to every debt; every debt gets its minimum (or what is left); the rest of the fixed budget (sum of starting minimums + extra) goes to debts in order (avalanche: highest APR, then smaller balance; snowball: smallest starting balance, then higher APR). The minimums-only comparison pays only minimums with no extra and no roll-over.

## Hand check (first months), A = $300 at 12% min $50, B = $1,000 at 24% min $50, extra $100, budget $200
- Avalanche, month 1: A 300 + 3.00 interest - 50 = 253.00; B 1,000 + 20.00 - 50 - 100 = 870.00. Month 2: A 253 + 2.53 - 50 = 205.53; B 870 + 17.40 - 150 = 737.40.
- Snowball, month 1: A 303.00 - 150 = 153.00; B 1,020.00 - 50 = 970.00. Month 2: A 154.53 - 150 = 4.53; B 989.40 - 50 = 939.40. Month 3: A 4.58 paid off (month 3), the other 195.42 goes to B: 958.19 - 195.42 = 762.77.
- Engine: same balances; A paid off in month 3 under snowball; totals 7 months / $94.51 (avalanche) and 8 months / $101.34 (snowball).

## Cases (expected from independent Python `/tmp/debt.py` vs engine)
| Debts (balance, APR, minimum) + extra | Avalanche months, interest, payoff month per debt | Snowball | Minimums only | Engine |
| --- | --- | --- | --- | --- |
| 300/12%/50, 1,000/24%/50 + 100 | 7, 94.51, [7, 7] | 8, 101.34, [3, 8] | 26, 300.84 | same |
| 1,000/10%/50, 3,000/20%/90 + 100 | 20, 607.12, [20, 19] | 20, 681.46, [7, 20] | 50, 1,513.94 | same |
| 5,000/22%/150, 2,500/27%/75, 10,000/8%/200 + 200 | 34, 3,258.43, [22, 11, 34] | same order, same result | 63, 7,175.47 | same |
| five debts (500/25/25, 4,000/19.99/100, 12,000/6.5/250, 800/29.99/40, 20,000/4.5/210) + 300 | 45, 4,207.90, [4, 13, 27, 3, 45] | 45, 4,213.85, [2, 13, 27, 4, 45] | 119, 9,844.05 | same |
| 6,000/18%/180 + 120 | 24, 1,186.96 | same | 47, 2,380.33 | same |
| 40,000/7/800, 15,000/24/450, 60,000/5.5/650 + 1,000 | 45, 15,077.99, [28, 12, 45] | same | 121, 35,582.45 | same |
| 10,000/30%/100, no extra | never paid off: warning | | | warning, no NaN/Infinity |
| Table | payoff month of each debt under both methods | | | same |

## Mismatches and fixes
- None in the maths. The site's client test showed that with only the first balance entered (minimums blank) the page said "not paid off"; changed the result to ask for the monthly payments and show the total owed instead.

## Not verified
- No third-party calculator result could be read for multi-debt payoff (Calculator.net needs its form; others need JavaScript), so expected values rest on the hand check and an independent Python simulation of the same rules.
- Minimums are fixed at the amounts entered; real card minimums fall as the balance falls, which would lengthen the minimums-only comparison.
- Snowball ordering uses starting balances, as most snowball plans do; a plan that re-sorts by current balance each month can differ when a minimum is below a debt's interest.
