# Verification: apr-calculator

Checked 2026-12-31. Test file: `tests/apr-calculator.test.mjs` (10 cases, all PASS).

## Sources opened (2026-12-31)
- CFPB Regulation Z, Appendix J https://www.consumerfinance.gov/rules-policy/regulations/1026/2026-04-08/j/ : text of the actuarial method (unit-period rules, fractions of a unit-period counted as days/30 for monthly unit-periods, (b)(6) fractional-period rate), section (c) headings. The general equation and most worked examples on this page are images; I could not open the image files (the files.consumerfinance.gov host is blocked from this environment and the web reader failed on them).
- Cornell LII 12 CFR Appendix J to Part 1026 https://www.law.cornell.edu/cfr/text/12/appendix-J_to_part_1026 : gives the text of the multiple-advance Example (ii) (student loan) and the result of an Example (i).
- eCFR https://www.ecfr.gov/current/title-12/chapter-X/part-1026/appendix-Appendix%20J%20to%20Part%201026 : same, examples are Federal Register images.
- Calculator.net APR Calculator https://www.calculator.net/apr-calculator.html (general APR: default case, and one query-string run in which the page kept its $2,500 upfront fee).

## Official example
Appendix J Example (ii), student loan: 8 advances ($1,800 on 9-5-78, 9-5-79, 9-5-80, 9-5-81; $1,000 on 1-5-79, 1-5-80, 1-5-81, 1-5-82), 50 monthly payments of $240 from 7-1-78, zero point at the first payment, advances at 2+4/30, 14+4/30, 26+4/30, 38+4/30, 6+4/30, 18+4/30, 30+4/30, 42+4/30 unit-periods. Published APR: 32.04%. Engine general-equation solver (`solveUnitRate`, discounting each flow by (1 + f i)(1 + i)^t as in (b)(8)): 32.0427%, which rounds to 32.04%. PASS.

## Cases (expected vs engine)
| Case | Expected | Engine |
| --- | --- | --- |
| REGZ-J Example (ii) multiple advances | 32.04% | 32.0427% |
| CN default: $100,000, 10y, 6%, $2,500 upfront | APR 6.563%; payment $1,110.21; total $133,224.60; amount financed $97,500 | 6.56269%; 1,110.2050; 133,224.60; 97,500 |
| CN: $10,000, 3y, 9%, $2,500 upfront | APR 29.905%; payment $318.00; total $11,447.90 | 29.90515%; 317.9973; 11,447.90 |
| HAND $5,000 repaid by 36 x $166.07 | 12.00% (at 1% a month a(36) = 30.1075, x 166.07 = 5,000.0; Python 11.99935%) | 11.99935% |
| HAND $20,000 + $500 fee financed, 8%, 60m | APR 9.05139%; payment 415.6661; finance charge 4,939.96 | same |
| HAND $300,000, 6.5%, 30y, $6,000 points | APR 6.69532%; payment 1,896.2041 | same |
| HAND $1,000, 10%, 12m, $50 fee | 19.80884% | same |
| HAND no fees $15,000, 7.25%, 48m | 7.25% | 7.25000% |
| HAND 0% loan with $1,000 fee, $50,000, 24m | 1.94708% | same |
| Fees equal to the loan | no NaN, warning | same |

HAND values: independent Python bisection of the regular-loan Appendix J equation.

## Mismatches and fixes
- First version bracketed the root between -99% and a high rate; for the multiple-advance example the present-value function has the same sign at both ends, so the solver returned NaN. Fixed by scanning upward from 0% for the first sign change and then bisecting. All cases pass after the fix.
- Calculator.net labels the loan amount "Amount Financed" ($100,000) even with upfront fees; Regulation Z's amount financed is the loan less prepaid finance charges ($97,500). The engine uses the Regulation Z definition; the APR agrees.
- With a payment rounded to the cent, the APR for the $10,000 case would be 29.9058%; Calculator.net (29.905%) and the engine use the unrounded payment.

## Not verified
- The single-advance examples in Appendix J (c)(1)-(c)(5) and Example (i) are printed as images, which I could not read, so they were not checked. Example (i) shows $20,000 and $612.36 in the page's math markup, but I could not reliably rebuild its cash flows from that markup, so I did not use it.
- The calculator assumes a regular first period (first payment one month after the loan starts). Odd first periods, odd final payments, irregular or multiple-advance loans are handled by the exported solver (tested on Example (ii)) but not offered in the form.
- Which fees are finance charges (Reg Z 1026.4) is left to the user.
