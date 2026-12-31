# Verification: mortgage-payoff-calculator

Checked 2026-12-31. Test file: `tests/mortgage-payoff-calculator.test.mjs` (11 cases, all PASS). New engine.

## Sources opened (2026-12-31)
- Wolfram MathWorld, Mortgage https://mathworld.wolfram.com/Mortgage.html : monthly payment = B x i x (1+i)^n / ((1+i)^n - 1), i = yearly rate / 12.
- Calculator.net Mortgage Payoff Calculator https://www.calculator.net/mortgage-payoff-calculator : example in page text: balance $372,217.43, payment $2,398.20, 25 years left, $500 extra a month -> 17 years 3 months, 7 years 9 months saved, remaining interest $347,243.20 -> $224,937.00, saving $122,306. Article: $1,000 one-time on a $200,000, 30-year, 5% loan -> 4 months sooner, $3,420 saved.
- CFPB, What is a prepayment penalty? https://www.consumerfinance.gov/ask-cfpb/what-is-a-prepayment-penalty-en-1957 : penalties usually apply only to paying off all or a large part at once.

## Cases (expected vs engine)
| Case | Expected | Engine | From |
| --- | --- | --- | --- |
| $372,217.43, 6%, 25 y, +$500/month | $2,398.20; 207 months; 7 y 9 m saved; interest $347,243.20 -> $224,937.00 | same (saved $122,306.21) | Calculator.net |
| $200,000, 5%, 30 y, $1,000 once at payment 1 | 4 months sooner, $3,420 saved | 356 months, $3,420.18 | Calculator.net, python3 |
| $250,000, 6%, 30 y, +$100/month | 54 months sooner, $51,572.44 | same | python3 |
| $300,000, 6.5%, 30 y, +$5,000/year | 228 months, interest $224,630.58 | same | python3 |
| $250,000, 4%, 20 y, $200/month + $2,000/year + $10,000 at payment 24 | 168 months, $75,082.61, Dec 2040 | same | python3 |
| $120,000, 0%, 10 y, +$200 | $1,000 payment, 100 months, $0 | same | python3 |
| $50m, 7%, 30 y, +$100,000 | payment $332,651.25, 193 months, interest $33,406,625.21 | same | python3 |
| Target 2040 from Jan 2027 (168 payments), $250,000, 6%, 25 y | extra $592.34, interest $120,119.09 | same | MathWorld formula pmt(B,i,168) - pmt(B,i,300) in python3 |
| Target 2040 with $2,000/year extra too | $430.20 | $430.20 | python3 bisection on the simulation |
| Target end-2030 from Jul 2027 (42 payments); target past loan end | $5,003.30; $0 | same | python3 |
| blank balance/rate/term, no start date, past target year, no extras, one-time after end, 80-year term | friendly messages and notes | same | rule |

The FAQ figures ($100 extra on $250,000 at 6% over 30 years saves 4 y 6 m and about $51,600; one extra payment a year saves 3 y 5 m at 3%, 5 y 3 m at 6%, 6 y 11 m at 8%) were checked with the same python3 simulation.

## Mismatches and fixes
- Float residue left a balance of a fraction of a cent after the target month, adding a 169th month. Fixed by treating a residue under 1e-9 + balance x 1e-10 as paid off.

## Not verified
- Calculator.net's yearly-extra timing was not shown; this engine pays a yearly extra with every 12th payment (stated in assumptions).
- The regular payment is computed from balance, rate and time left; a lender's own payment may differ by cents.
