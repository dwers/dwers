# Verification: lease-calculator

Checked 2026-12-31. Test file: `tests/lease-calculator.test.mjs` (10 cases, all PASS).

## Sources opened (2026-12-31)
- Federal Reserve, Keys to Vehicle Leasing, sample lease form explanation https://www.federalreserve.gov/pubs/leasing/formce/description.htm (gross/adjusted cap cost, residual, depreciation, rent charge, base monthly payment).
- Federal Reserve, Keys to Vehicle Leasing FAQ https://www.federalreserve.gov/pubs/Leasing/resource/faq.htm (most lessors use a money factor; rent charge is based on cap cost, residual and term; cap cost reduction).
- Calculator.net Lease Calculator https://www.calculator.net/lease-calculator.html (finance-method sample result).
- Calculator.net Auto Lease Calculator https://www.calculator.net/auto-lease-calculator.html (money-factor worked example; APR = MF x 2,400).

## Cases (expected vs engine)
| Case | Expected | Source | Engine |
| --- | --- | --- | --- |
| $20,000 / $8,000 / 6% / 36, finance | $405.06; total $14,582.28; interest $2,582.28 | CN | same |
| Same, in advance | $403.05 | PY | 403.05 |
| $37,000 / $25,000 / MF 0.0025 / 36, MF method | dep $333.33 + rent $155.00 = $488.33; 6% | CNA | same |
| Same with 6% rate | $488.33 | CNA | same |
| Fed sample $18,800 / $12,350 / 48 | $244.69; depreciation $6,450; rent $5,295; total $11,745 | FED | same |
| MF 0.003, finance, $30,000 / $15,000 / 36 | $554.53 | PY | same |
| $40,000, $5,000 down, residual 55%, 4.8%, 48 | $386.20 | PY | same |
| 0% | $333.33, no interest | PY | same |
| £2.5m / £0.5m / 7.25% / 60 | £42,859.56; interest £571,573.36 | PY | same |
| Blank / zero / down >= price | friendly messages | contract | ok |

## Mismatches and fixes
None. (The Fed sample does not state its money factor; it was backed out of the disclosed $5,295 rent charge, so that case checks the depreciation-plus-rent arithmetic, not a rate conversion.)

## Not verified
- The Fed sample's $12.25 monthly tax rate is not stated, so tax is not part of this calculator (the auto lease calculator handles US sales tax).
- The money factor x 2,400 rule is a market convention (Calculator.net); the Federal Reserve pages say no lease rate disclosure is required and do not give the conversion.
