# Verification: balance-transfer-calculator

Checked 2026-12-31. Test file: `tests/balance-transfer-calculator.test.mjs` (9 cases, all PASS). New engine.

## Sources opened (2026-12-31)
- CFPB, What is a balance transfer? https://www.consumerfinance.gov/ask-cfpb/what-is-a-balance-transfer-en-1861/ : promotional rate lasts a limited time; fee is a percentage or a fixed amount, whichever is more; purchases lose the grace period; 60+ days late can raise the rate on all balances.
- Experian, What is a balance transfer fee? https://www.experian.com/blogs/ask-experian/what-is-a-balance-transfer-fee/ : $5,000 x 3% = $150, x 5% = $250; $5,000 at 20% paying $300 takes just under 21 months and about $900 of interest; fees typically 3%-5% with a $5-$10 minimum.
- The Motley Fool https://www.fool.com/money/credit-cards/articles/5000-in-debt-heres-how-much-to-pay-monthly-with-a-0-intro-apr-card : $5,000 + 5% = $5,250; $437 / $292 / $250 a month for 12 / 18 / 21 months.

## Cases (expected vs engine)
| Case | Expected | Engine | From |
| --- | --- | --- | --- |
| $5,000 at 20%, $300/month, 3% fee, 0% 21 months | stay: 20 payments, ~$900 (python3 $906.81); fee $150; transfer 18 months, $0 interest; saves $756.81 | same | Experian, python3 |
| 5% fee; clear in 12/18/21 months | $250; $437.50 / $291.67 / $250.00 | same | Experian, Fool |
| Default $5,000, 22%, 3%, 0% 18 m then 24%, $250 | transfer 21 m, $24.69; stay 26 m, $1,285.72; saves $1,111.04; $650 left at intro end | same | python3 |
| $10,000, 5%, 0% 15 m then 21%, $400; stay 24% | $4,500 left; 28 m, $555.84; stay $4,001.13 | same | python3 |
| $100 at 3% with $5 minimum | fee $5 | same | CFPB rule |
| $8,000 + 2%, 1.9% for 12 m, blank payment | $687.02/month, $84.22 interest; stay at 19% $912.82 | same | python3 |
| no intro months, 24% vs 22% | transfer costs $350.50 more | same | python3 |
| $1,000,000, 0% 21 m, $50,000/month; stay 25% | $0 interest; stay $307,082.57 | same | python3 |
| blank, zero, payment below interest | friendly messages / note | same | rule |

python3: month by month, interest = balance x yearly rate / 1200, payment = min(p, balance + interest).

## Mismatches and fixes
None.

## Not verified
- Card issuers charge interest daily on the average daily balance; this calculator uses a monthly rate (stated in assumptions), so real interest can differ slightly.
- Deferred-interest promotions and minimum-payment rules of a specific card are not modelled.
