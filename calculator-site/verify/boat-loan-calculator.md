# Verification: boat-loan-calculator

Checked 2026-12-31. Test file: `tests/boat-loan-calculator.test.mjs` (9 cases, all PASS).

## Sources opened (2026-12-31)
- Calculator.net Boat Loan Calculator https://www.calculator.net/boat-loan-calculator.html : default results and one query-string run, read from page text. The page notes it applies the full sales tax to the boat (no trade-in credit or caps).
- CFPB, What is amortization and how could it affect my auto loan? https://www.consumerfinance.gov/ask-cfpb/what-is-amortization-and-how-could-it-affect-my-auto-loan-en-771/

## Cases (expected vs engine)
| Case | Expected | Source | Engine |
| --- | --- | --- | --- |
| $35,000, $7,000 down, 4% tax, $2,600 fees, 7%, 120 m | $325.10; loan $28,000; tax $1,400; upfront $11,000; total $39,012.45; interest $11,012.45; cost $50,012.45 | CN default | same |
| 180 m, 8%, $6,000 down, $4,000 trade, 6% tax | $238.91; loan $25,000; tax $2,100; upfront $10,700; total $43,004.34; interest $18,004.34; cost $57,704.34 | CN query | same |
| Default over 240 m | $217.08; interest $24,100.09 | PY | same |
| $60,000, trade credit, $3,000 owed, financed tax+fees, 8.25%, 180 m | $511.75; loan $52,750; interest $39,364.83 | PY | same |
| 0%, $20,000 over 60 m | $333.33 | PY | same |
| $1.5m, 15% down, 6%, $5,000 fees, 7.5%, 240 m | $10,271.31; cost $2,785,115.17 | PY | same |
| Negative equity / nothing to borrow / blanks | notes and messages | design | ok |

## Mismatches and fixes
- In the CN query run the price and fee values did not register (results show the $35,000 / $2,600 defaults); the test uses the values the page actually used.
- Removed unverified claims about typical boat-loan terms and down payments; the FAQ interest figures were recomputed in Python.

## Not verified
- State boat sales-tax caps and exemptions are not modelled; users choose full price or price minus trade-in and can enter an effective rate.
- No government worked example exists for boat loans.
