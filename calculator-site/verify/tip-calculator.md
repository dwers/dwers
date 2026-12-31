# Verification: tip-calculator

Checked 2026-12-31. Test file: `tests/tip-calculator.test.mjs` (12 cases, all PASS).

## Sources opened (2026-12-31)
- Calculator.net Tip Calculator https://www.calculator.net/tip-calculator.html : same inputs (price, tip %, number of people). Its results only appear after the form runs, so no numbers could be read from the page text; it is cited as a layout reference only.
- There is no official body for tip arithmetic; the formula (tip = bill x rate) is plain percentage arithmetic, checked with python3.

## Cases (expected vs engine)
| Case | Expected (python3) | Engine |
| --- | --- | --- |
| $80 at 18% | tip 14.40, total 94.40 | same |
| $80 at 18%, 4 people | 23.60 each | same |
| $46.50 at 20% | tip 9.30, total 55.80 | same |
| $92.37 at 15%, 3 people, round up | share 36, total 108, tip 15.63 | same |
| $100 at 0% | tip 0, total 100 | same |
| $1,234,567.89 at 20%, 7 people | tip 246,913.578; total 1,481,481.468; share 211,640.209714 | same |
| $54.20 at 18%, 2 people, round up | share 32, total 64, tip 9.80 | same |
| £60 at 22.5%, 5 people | tip 13.50, total 73.50, share 14.70 | same |
| Table $80 / 4 people | shares 22.00, 23.00, 23.60, 24.00, 25.00 | same |
| Blank bill / zero bill | dash + message | same |
| Blank tip and people | 0% and 1 person | same |
| PKR / INR | formatted, no throw | same |

The python3 command is in the test file header.

## Mismatches and fixes
None.

## Not verified
- No independent calculator page showed numbers in its text; all expected values are python3 arithmetic of the plain formula.
- Round-up goes to the next whole currency unit (not to 0.05 or 0.25); that is a design choice, stated in the assumptions.
