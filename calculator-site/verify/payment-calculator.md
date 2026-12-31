# Verification: payment-calculator

Checked 2026-12-31. Test file: `tests/payment-calculator.test.mjs` (11 cases, all PASS).

## Sources opened (2026-12-31)
- Calculator.net Payment Calculator https://www.calculator.net/payment-calculator.html (fixed term) and `?ctype=fixpay` (fixed payment), plus two query-string runs ($35,000 at 7.5%), results read from page text.
- CFPB: What is amortization and how could it affect my auto loan? https://www.consumerfinance.gov/ask-cfpb/what-is-amortization-and-how-could-it-affect-my-auto-loan-en-771/ (how payments split between interest and principal; longer terms cost more interest).

## Cases (expected vs engine)
| Case | Expected | Source | Engine |
| --- | --- | --- | --- |
| $200,000, 6%, 15 years | $1,687.71; total $303,788.46; interest $103,788.46 | CN | 1,687.71; 303,788.46; 103,788.46 |
| $35,000, 7.5%, 5 years | $701.33; total $42,079.69; interest $7,079.69 | CN | same |
| $200,000, 6%, pay $2,000 | 138.98 payments -> 139 months (11 y 7 m); total $277,951.56 | CN (count), PY (total) | 139; 277,951.56 |
| $35,000, 7.5%, pay $800 | 51.27 payments -> 52 months; last $215.27; total $41,015.27 | CN (count), PY | 52; 215.27; 41,015.27 |
| $200,000, 6%, 30 years | $1,199.10; interest $231,676.38 | PY | same |
| $1,000, 0%, 3 years | $27.78; interest 0 | PY | same |
| $10,000, 0%, pay $300 | 34 payments, last $100 | PY | same |
| $5,000,000, 9%, 30 years (GBP) | £40,231.13; interest £9,483,207.11 | PY | same |
| Pay $900 on $200,000 at 6% | message: never repaid (interest $1,000/month) | formula | message |
| Pay $1,000.01 | 2,309 months -> over 1,200-month cap, message | PY | message |
| Blank / zero inputs | friendly message, no throw | contract | ok |

## Mismatches and fixes
- Fixed-payment totals: Calculator.net shows $277,951.44 and $41,014.78, which are the fractional payment count x the payment. A real final payment also carries that month's interest, so the true totals are $0.12 and $0.49 higher. The engine simulates month by month (true payoff); the tests check the CN totals within $0.50 and the exact values against the Python simulation.

## Not verified
- No official (government) worked example exists for a generic payment calculator; the formula check is Calculator.net plus Python.
