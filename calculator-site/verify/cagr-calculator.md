# Verification: cagr-calculator

Checked 2026-12-31. Test file: `tests/cagr-calculator.test.mjs` (12 cases, all PASS).

## Sources opened (2026-12-31)
- Corporate Finance Institute, What is CAGR? https://corporatefinanceinstitute.com/resources/valuation/what-is-cagr : CAGR = (EV / BV)^(1/n) - 1; $1,000 up 25% then down 25% to $937.50 (about -3% a year).
- Wall Street Prep, CAGR https://www.wallstreetprep.com/knowledge/cagr-compound-annual-growth-rate/ : $20.0m to $32.5m over 5 years = 10.2%; FV = PV x (1 + CAGR)^n, $10m at 3% for 5 years ~ $11.59m.
- Inch Calculator, CAGR Calculator https://www.inchcalculator.com/cagr-calculator/ : Dow 19,881.76 to 36,338.30 over 5 years = 12.8189%, simple growth 16.5544%; $10,000 to $19,500 over 5 years = 14.2897%.
- Microsoft Support, XIRR function https://support.microsoft.com/en-us/excel/xirr-function : dated payments use a 365-day year (the day count used here for dates).

## Cases (expected vs engine)
| Case | Expected | Source | Engine |
| --- | --- | --- | --- |
| 19,881.76 -> 36,338.30, 5 yr | 12.8189%; SAGR 16.5544% | Inch | 12.81892%; 16.55441% |
| 10,000 -> 19,500, 5 yr | 14.2897% | Inch | 14.28966% |
| 20.0m -> 32.5m, 5 yr | 10.2% | WSP | 10.1972% |
| 1,000 -> 937.50, 2 yr | -3.1754163% | CFI data, python | same |
| End value 10m, 3%, 5 yr | 11,592,740.743 | WSP, python | same |
| Dates 2017-01-03 to 2021-12-31 | 1,823 days, 12.8338543% | python | same |
| Dates 2020-02-29 to 2024-03-01, 1,000 -> 1,500 | 1,462 days, 10.6528469% | python | same, dates override years |
| 1e12 -> 5e12, 30 yr; end mode 8% 30 yr | 5.5113064%; 10,062,656,889,073.45 | python | same |
| 1,000 -> 1,100 in 0.5 yr | 21% annualised + note | python | same |
| End mode 1,000 at 7% for 2.5 yr | 1,184.2937687; table to year 2.5 | python | same |
| End value 0 | -100% | formula | -100% |
| Blank, zero, negative, invalid and reversed dates | messages | rule | messages |

## Mismatches and fixes
None.

## Not verified
- No official body publishes a single CAGR day-count rule for dates. Days / 365 follows the spreadsheet XIRR convention; another calculator using 365.25 days would differ slightly (for example 12.8432% instead of 12.8339% for the Dow date case, python3 -c "print((36338.30/19881.76)**(365.25/1823)-1)").
