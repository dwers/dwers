# Verification: net-worth-calculator

Checked 2026-12-31. Test file: `tests/net-worth-calculator.test.mjs` (8 cases, all PASS).

## Sources opened (2026-12-31)
- NMSU Extension Guide G-230, How to Calculate Your Net Worth https://pubs.nmsu.edu/_g/G230/index.html : asset groups (cash and savings, investments, retirement, non-income assets such as home, autos, collectibles), liability groups (mortgages, installment debts, credit cards, other loans, taxes not withheld); value assets at "what you could receive if you sold them today". Worked example: assets $210,000, liabilities $124,000, net worth $86,000.
- Colorado State University Extension, Net worth statements https://extension.colostate.edu/resource/net-worth-statements : "Your net worth is the difference between your assets (what you own) minus your debts (what you owe)." Also quotes a Millionaire Next Door rule of thumb, which the calculator does not use.
- Investor.gov glossary entry on assets, liabilities and net worth was opened, but its text did not load, so it is not listed as a source.

## Cases (expected vs engine)
| Case | Expected | Engine | From |
| --- | --- | --- | --- |
| NMSU example | assets 210,000; debts 124,000; net 86,000; 59.0476% | same | NMSU G-230 |
| Defaults | 468,000 − 275,000 = 193,000; equity 110,000; liquid 35,000; 58.7607% | same | python3 |
| Student-loan case | 10,000 − 55,000 = −45,000 (550%), note shown | same | python3 |
| Very large | 20,000,000 − 2,575,000 = 17,425,000 (12.875%) | same | python3 |
| Zero assets, $5,000 card debt | −5,000, no ratio line | same | python3 |
| INR | ₹25,500,000 − ₹15,000,000 = ₹10,500,000 | same | python3 |
| Negative home equity | 201,000 − 230,000 = −29,000; equity −30,000; note | same | python3 |
| Blank / all zero / text "12,500" / negative entry | friendly message; 12,500 read; negative treated as 0 | same | contract |

## Mismatches and fixes
None.

## Not verified
- Debts as a share of assets is plain arithmetic (debts ÷ assets); no source gives a guideline value for it, so the calculator gives none.
- Values entered are the visitor's own estimates; the calculator cannot check market values.
