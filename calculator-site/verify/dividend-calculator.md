# Verification: dividend-calculator

Checked 2026-12-31. Test file: `tests/dividend-calculator.test.mjs` (9 cases, all PASS).

## Sources opened (2026-12-31)
- Fidelity Learning Center, Dividend yield https://www.fidelity.com/learning-center/trading-investing/dividend-yield : yield = annual dividends per share / share price; $1 on $25 = 4%; quarterly $3.04 on $100 = 3.04% (trailing) and $0.77 x 4 = 3.08% (forward).
- SEC Investor.gov glossary pages for dividend yield and DRIPs (https://www.investor.gov/introduction-investing/investing-basics/glossary/dividend-yield and .../dividend-reinvestment-plans-drips) were opened but returned no definition text (content loads by script), so they are not cited in META.

## Cases (expected vs engine)
| Case | Expected | Engine |
| --- | --- | --- |
| FID $1 / $25 share, $10,000 | 4%; $400/yr; $100/quarter; 400 shares | same |
| FID $3.04 and $3.08 on $100 | 3.04%; 3.08% | same |
| PY $10,000, 4% quarterly, 3% growth, 20 yrs, reinvested | $40,036.34 | 40,036.34 |
| PY same, paid out | shares $18,061.11 + cash $10,948.93 = $29,010.05 | same |
| PY $5,000, 5% yearly, 0% growth, +$1,000/yr, 15% tax, 10 yrs | $19,727.30; $15,000 + $4,037.50 | same |
| PY monthly 6%, 1 year | $10,616.78 | same |
| Zero yield | no dividends; both equal | same |
| Blank/zero investment, blank years; 100 years | dash; capped at 60 rows | same |
| $1 billion; EUR/INR | 4.0036e9; €400.00; ₹400.00 | same |

Python checks (closed forms and separate loops) are pasted in the test file header.

## Mismatches and fixes
- One test first used a rounded constant for the $1 billion case; replaced by the full python value (engine unchanged).

## Not verified
- No official reinvestment worked example was found; the reinvestment projection is checked against independent python closed forms of the stated model (constant yield on price, dividends at period end, additions at year end).
- Dividend cuts or rises separate from the share price, fees and tax on selling are not modelled.
