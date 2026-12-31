# Verification: va-mortgage-calculator

Checked 2026-12-31. Test file: `tests/va-mortgage-calculator.test.mjs` (15 cases, all PASS).

## Sources opened (2026-12-31)
- VA.gov, VA funding fee and loan closing costs https://www.va.gov/housing-assistance/home-loans/funding-fee-and-closing-costs/ : rates "effective April 7, 2023" (still the page's current table on 31 Dec 2026) and the exemption list.
- VA.gov, VA-backed purchase loan https://www.va.gov/housing-assistance/home-loans/loan-types/purchase-loan/ : no down payment if the price is not above the appraised value; no PMI or MIP.
- Calculator.net VA Mortgage Calculator https://www.calculator.net/va-mortgage-calculator.html : default page and two query-string runs.

## Cases (expected vs engine)
| Case | Expected | Source | Engine |
| --- | --- | --- | --- |
| Every fee-table row incl. 4.99% / 5% / 9.99% / 10% boundaries | 2.15/3.3/1.5/1.25/0.5/1/0.5% | VA | same |
| $400,000, 5% down, 6%, 30 y | fee $5,700; loan $385,700; P&I $2,312.47; total $832,487.90; interest $446,787.90 | CN | same |
| $650,000, 10% down, 5.5%, 15 y | fee $7,312.50; loan $592,312.50; P&I $4,839.69; total $871,143.74; interest $278,831.24 | CN | same |
| $500,000, 0% down | fee $10,750; loan $510,750 | CN default | same |
| $400,000, 0% down, first use | P&I $2,449.76; monthly $2,941.43 | PY | same |
| Later use | fee $13,200; P&I $2,477.34 | VA, PY | same |
| $28,000 down (7%) | 1.5%, fee $5,580; P&I $2,263.78 | VA, PY | same |
| Exempt | no fee; P&I $2,398.20 | VA, PY | same |
| Fee paid at closing, $300,000 5.75% | P&I $1,750.72 | PY | same |
| Cash-out later use $350,000 | fee $11,550; P&I $2,285.24 | VA, PY | same |
| IRRRL $280,000 | fee $1,400; P&I $1,553.90 | VA, PY | same |
| Manufactured $120,000 20 y | fee $1,200; P&I $976.38 | VA, PY | same |
| $1.5m, 10% down | fee $16,875; P&I $8,639.58 | PY | same |
| 0% rate | P&I $1,418.75 | PY | same |
| Blank / zero | messages | contract | ok |

## Mismatches and fixes
- Calculator.net's default page P&I ($3,502.59 on $510,750) implies a rate of about 7.303%, which its page text does not show, so only its fee and loan amount were used from the default; the two query runs match to the cent.

## Not verified
- VA entitlement and county loan limits for borrowers without full entitlement are not modelled.
- The funding fee rates are set by law and VA says they apply from 7 April 2023; no later change was found on va.gov as of 31 Dec 2026.
- For refinances the engine treats the main box as the new loan amount and adds no property tax.
