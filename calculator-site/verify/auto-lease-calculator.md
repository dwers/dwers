# Verification: auto-lease-calculator

Checked 2026-12-31. Test file: `tests/auto-lease-calculator.test.mjs` (10 cases, all PASS).

## Sources opened (2026-12-31)
- Federal Reserve, Keys to Vehicle Leasing, sample lease form https://www.federalreserve.gov/pubs/leasing/formce/description.htm (gross cap cost, cap cost reduction, adjusted cap cost, residual, depreciation, rent charge, base and total monthly payment).
- Federal Reserve, Keys to Vehicle Leasing FAQ https://www.federalreserve.gov/pubs/Leasing/resource/faq.htm (cap cost reduction = cash down + trade-in + rebate; most lessors use a money factor).
- Federal Reserve, what makes up a monthly payment https://www.federalreserve.gov/Pubs/Leasing/resource/different/payments.htm (in most states a monthly sales/use tax is included in the payment).
- Calculator.net Auto Lease Calculator https://www.calculator.net/auto-lease-calculator.html (worked example; MF = APR / 2,400; depreciation, financing fee and tax steps).

## Cases (expected vs engine)
| Case | Expected | Source | Engine |
| --- | --- | --- | --- |
| $50,000, $8,000 down, $5,000 trade, 50%, 36 m, MF 0.0025, 6% tax | $333.33 + $155.00 + $29.30 = $517.63 | CNA | 517.63 |
| Same with 6% APR | $517.63, MF 0.0025 | CNA | same |
| Fed sample $18,800 / $12,350 / 48 | $244.69; rent $5,295; total $11,745 | FED | same |
| $995 cap fee, $2,000 down, MSRP $45,000 x 58%, MF 0.00175, 7.25%, $500 upfront | $569.68; signing $3,069.68; cost $23,008.33 | PY | same |
| Negative equity $4,000, 6.9% APR, 39 m, 8.875% | $720.05; gross cap $49,000 | PY | same |
| MF 0, $30,000, 62%, 24 m, 6.5% | $505.88 | PY | same |
| $250,000, MSRP $265,000 x 48%, MF 0.0031, $25,000 down, 10.25%, $1,095 fee | $3,478.97; total $166,990.49 | PY | same |
| $40,000, $1,500 down, $1,000 rebate, 0% tax | $549.56; cost $22,284 | PY | same |
| MSRP blank | residual from price | design | ok |
| Blank / zero / reductions >= cap cost | friendly messages | contract | ok |

## Mismatches and fixes
- Removed unverified FAQ claims (named states with different lease tax rules, a typical residual range) because no official page was opened for them.

## Not verified
- State-by-state lease tax rules (some states tax upfront, tax cap cost reductions, or tax the total of payments) are not modelled; the calculator uses tax on each monthly payment only, as the Federal Reserve page describes for most states.
- The Fed sample's monthly tax ($12.25 on $244.69) implies a rate that is not stated, so it was not used as a tax test.
- MF x 2,400 is a market convention from Calculator.net, not an official rule.
