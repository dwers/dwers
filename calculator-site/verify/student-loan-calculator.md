# Verification: student-loan-calculator (US)

Checked 2026-12-31. Test file: `tests/student-loan-calculator.test.mjs` (14 cases, all PASS).

## Sources opened (2026-12-31)
- 34 CFR 685.208 (Cornell LII) https://www.law.cornell.edu/cfr/text/34/685.208 : Standard plan for borrowers with no Direct Loan made on or after July 1, 2026: fixed payments over up to 10 years, at least $50 a month; Tiered Standard plan (loans on or after July 1, 2026): under $25,000 10 years, $25,000 to under $50,000 15 years, $50,000 to under $100,000 20 years, $100,000 or more 25 years, at least $50 a month.
- U.S. Department of Education RISE final rule fact sheet https://www.ed.gov/media/document/rise-final-rule-fact-sheet-113947.pdf : same tiers, $50 minimum, applies to borrowers who receive a Direct Loan on or after July 1, 2026.
- MOHELA (FSA servicer) repayment options https://mohela.studentaid.gov/DL/ResourceCenter/RepaymentPlans.aspx : standard plan is 10 years with fixed payments.
- Federal Student Aid Loan Simulator output, as published by Bradley University (rev. 11/7/25) https://www.bradley.edu/wp-content/uploads/Sample-Loan-Repayment-Schedule-11-25.pdf : $27,000 at 6.39%, Standard 120 months, $305/month, $36,608 total.
- MIT SFS sample repayments (standard 10-year) https://sfs.mit.edu/how-to-pay/loan-repayment/sample-repayments.
- studentaid.gov pages (Standard plan, help center, Loan Simulator) need JavaScript and returned no text, so no example was read from them directly.

## Cases (expected vs engine)
| Case | Expected | Engine |
| --- | --- | --- |
| FSA (Bradley): $27,000, 6.39%, Standard | $305/month, $36,608 total, 120 payments | 305.0705; 36,608.47; 120 |
| MIT $5,000 4.45% | $51.70 | 51.6988 |
| MIT $10,000 6% | $111.02 | 111.0205 |
| MIT $20,000 7% | $232.22 | 232.2170 |
| MIT $25,000 5% | $265.16 | 265.1638 |
| MIT $30,000 6% | $333.06 | 333.0615 |
| MIT $15,000 4.45% | $155.10 | 155.0963 |
| MIT $30,000 7% | $348.33 | 348.3254 |
| REG tier boundaries | 24,999 -> 10y; 25,000 -> 15; 49,999 -> 15; 50,000 -> 20; 99,999 -> 20; 100,000 -> 25 | same |
| Tiered $40,000 6.5% | 15 years; $348.4429; interest $22,719.73 (Python) | same |
| Tiered $150,000 7.5% | 25 years; $1,108.4868; interest $182,546.03 (Python) | same |
| $50 minimum: $3,000 at 5% | formula $31.82 < $50, so $50/month, 70 payments, interest $459.39 (Python), last payment October 2032 | same |
| $30,000 6.5% + $100 extra | $340.6439; 86 payments; interest $7,530.29; saved $3,346.98 and 34 months; last payment February 2034 (Jan 2027 start) | same |
| Custom 20y $60,000 at 8% | $501.8640 | same |

## Mismatches and fixes
None.

## Not verified
- Income-driven plans (RAP, IBR, ICR, PAYE), graduated and extended plans, forgiveness, capitalized interest at entry to repayment and interest subsidies are not modelled, as the page says.
- The FSA figure was read from a school's copy of Loan Simulator output, rounded to whole dollars, not from studentaid.gov itself (its pages need JavaScript).
- The 2026-27 federal loan interest rates were not looked up; the rate field has a neutral 6.5% hint and users enter their own rate.
