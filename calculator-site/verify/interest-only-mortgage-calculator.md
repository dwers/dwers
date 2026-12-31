# Verification: interest-only-mortgage-calculator

Checked 2026-12-31. Test file: `tests/interest-only-mortgage-calculator.test.mjs` (10 cases, all PASS). New engine.

## Sources opened (2026-12-31)
- CFPB, What is an interest-only loan? https://www.consumerfinance.gov/ask-cfpb/what-is-an-interest-only-loan-en-101/ : interest only for a set time; afterwards repay all at once, refinance, or pay higher monthly payments; don't count on selling or refinancing.
- Experian, What is an interest-only mortgage? https://www.experian.com/blogs/ask-experian/what-is-interest-only-mortgage/ : $360,000 at 7.5%, 30 years, 10 interest-only: $2,250 a month, then $2,900.14 (nearly 30% more).
- Wolfram MathWorld, Mortgage https://mathworld.wolfram.com/Mortgage.html : payment formula.
- Moneysmart (ASIC) interest-only calculator https://moneysmart.gov.au/home-loans/interest-only-mortgage-calculator : assumptions; suggests testing a 2% rate rise (no worked numbers in page text).

## Cases (expected vs engine)
| Case | Expected | Engine | From |
| --- | --- | --- | --- |
| $360,000, 7.5%, 10 of 30 y | $2,250; $2,900.14; interest $606,032.52 vs $546,182.00 | same | Experian, python3 |
| $300,000, 6%, 10 of 30 y | $1,500; $2,149.29; $395,830.36 vs $347,514.57 | same | python3 |
| yearly balances for that loan | $300,000 at year 10, $291,990.60 at year 11; repayment $251,057.17 at year 10; $0 at end | same | python3 loop |
| $400,000, 5%, 5 of 25 y | $1,666.67; $2,639.82; $333,557.51 vs $301,508.05 | same | python3 |
| whole term IO, $250,000, 6%, 25 y | $1,250; lump sum $250,000; $375,000 vs $233,226.05 | same | python3 |
| rate 7.5% after the IO period | $2,416.78; $460,027.10 | same | python3 |
| 0% rate, $500,000 | $0; $2,083.33; $1,388.89; no interest | same | python3 |
| no IO period; 7.5 of 25 y on $400,000 at 5% | same as repayment; $2,861.82, $350,982.70 | same | python3 |
| $50m, 6.5% | $270,833.33; $372,786.57; $71,968,776.26 vs $63,772,244.23 | same | python3 |
| blank / bad input, IO longer than term, 80-year term | friendly messages, caps | same | rule |

## Mismatches and fixes
- Two expected values in the first draft of the test file (a year-11 balance and the 7.5-year case) were typed in before the python3 run finished and were wrong; they were replaced with the python3 output ($291,990.60, $2,861.82, $350,982.70). The engine was not changed.

## Not verified
- No independent web calculator result beyond Experian's example could be read.
- Lenders may set the payment after the switch differently (for example on a new rate from an adjustable loan); the optional rate-after box covers a single new fixed rate only.
