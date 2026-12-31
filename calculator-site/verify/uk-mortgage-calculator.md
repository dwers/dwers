# Verification: uk-mortgage-calculator

Checked 2026-12-31. Test file: `tests/uk-mortgage-calculator.test.mjs` (10 cases, all PASS).

## Sources opened (2026-12-31)
- MoneyHelper mortgage calculators page (repayment vs interest-only definitions; no formula published): https://www.moneyhelper.org.uk/en/homes/buying-a-home/mortgage-calculator
- Mojo Mortgages (independent UK broker), monthly repayment table for £100,000 (whole pounds): https://mojomortgages.com/mortgage-guides/how-much-will-my-mortgage-cost
- Calculator.net Mortgage Calculator (independent, same monthly amortization): https://www.calculator.net/mortgage-calculator.html?chouseprice=300000&cdownpayment=10&cdownpaymentunit=p&cloanterm=25&cinterestrate=4.5&x=Calculate

## Cases (expected vs engine)
| Case | Expected (source) | Engine |
| --- | --- | --- |
| £100k 5% 25y | £585 (Mojo) | 584.59 |
| £100k 4% 30y | £477 (Mojo) | 477.42 |
| £100k 7% 15y | £899 (Mojo) | 898.83 |
| £100k 2% 35y | £331 (Mojo) | 331.26 |
| £100k 1% 20y | £460 (Mojo) | 459.89 |
| £100k 6% 20y | £716 (Mojo) | 716.43 |
| Interest-only £100k at 6% / 3% | £500 / £250 (Mojo) | 500.00 / 250.00 |
| £300k, 10% deposit, 4.5%, 25y | £1,500.75; interest £180,224.31; balances y1 264,019, y5 237,216, y10 196,178 (CN) | 1,500.75; 180,224.31; same |
| Interest-only £270k, 4.5%, 25y | £1,012.50/month, £303,750 interest, £270,000 still owed (hand) | same |
| £320k, 6.5%, 30y | £2,022.62; £408,142.36 (CN) | same |

## Mismatches and fixes
- None. Mojo's tables for larger loans (e.g. £250,000+) are scaled from rounded figures and rounded to £5, so only the £100,000 table (exact to the pound) was used.

## Not verified
- UK lenders often charge interest daily or apply payments annually on older products; the engine uses monthly interest (rate/12), which is what MoneyHelper-style and broker calculators show. Real lender figures can differ by a few pounds.
- No official (FCA/MoneyHelper) worked example with figures was found; MoneyHelper's calculator needs JavaScript.
