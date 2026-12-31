# Verification: depreciation-calculator

Checked 2026-12-31. Test file: `tests/depreciation-calculator.test.mjs` (14 cases, all PASS).

## Sources opened (2026-12-31)
- IRS Publication 946 https://www.irs.gov/publications/p946 and the 2025 PDF https://www.irs.gov/pub/irs-prior/p946--2025.pdf : opened, but the fetch tool only returned the first 120,000 characters (chapters 1-2), so Appendix A Table A-1 itself could not be read from irs.gov.
- IRS Publication 946 (1996 edition, mirror) https://stuff.mit.edu/afs/net/dev/reference/taxes/1996/federal/publications/p946.pdf : worked examples quoting Table A-1 3-year rates 33.33% and 44.45% ($5,000 -> $1,666.50 and $2,222.50) and 14.81%.
- Cengage, Income Tax Fundamentals, Table 8.2 (IRS MACRS half-year table reproduced) https://cxp.cengage.com/contentservice/assets/T=1618167328102/whitf38h/images/ch08/tables_8-2_8-3_8-5.html : all percentages for 3, 5, 7, 10, 15 and 20-year property. These are the values in the engine.
- Iowa State University CALT https://www.calt.iastate.edu/taxplace-article/using-percentage-tables-calculate-depreciation : $200,000 5-year property, year 3 = 19.20% = $38,400.
- CSUN Depreciation https://www.csun.edu/~hfact004/Depreciation.html : SL, units, SYD and DDB worked examples ($50,000 cost, $5,000 salvage, 10 years, 100,000 units). Its SYD year 6 figure (3,273) is a typo on that page (45,000 x 5/55 = 4,091); not used.
- OpenStax Principles of Accounting 11.3 https://openstax.org/books/principles-financial-accounting/pages/11-3-explain-and-apply-depreciation-methods-to-allocate-capitalized-costs : Kenzie press example (SL, units, DDB with salvage floor).

## Cases (expected vs engine)
| Case | Expected | Engine |
| --- | --- | --- |
| CSUN SL 50,000/5,000/10 | 4,500 a year, book 5,000 | 4,500; 5,000 |
| CSUN units 6,000/9,000/12,000 | 0.45/unit; 2,700, 4,050, 5,400; 12,150 | same |
| CSUN SYD | 8,182, 7,364, -, 5,727, 4,909 (whole dollars) | 8,181.82, 7,363.64, 5,727.27, 4,909.09 |
| CSUN DDB no switch | 10,000, 8,000, 6,400, 5,120, 4,096, 3,276(.80) | same |
| OSX SL 58,000/10,000/5 | 9,600; book 10,000 | same |
| OSX DDB (with and without switch) | 23,200, 13,920, 8,352, 2,528, 0 | same |
| OSX units 960,000 pages | 9,000, 10,000, 10,500, 9,500, 9,000 | same |
| CALT MACRS 5-yr $200,000 | year 3 $38,400; year 1 $40,000 (20%) | same |
| P946 MACRS 3-yr $5,000 | $1,666.50, $2,222.50; salvage ignored | same |
| CEN Table A-1 spot values and column sums | 14.29, 3.28, 2.95, 2.231; each sums to 100 (+/-0.01) | same |
| PY 150% DB switch 10,000/0/5 | 3,000, 2,100, 1,633.33 x3 | same |
| PY 200% DB switch 50,000/5,000/10 | year 8 2,097.15, years 9-10 1,694.30 | same |
| Zero/blank cost, salvage over cost, missing units, blank life | dash and message | same |
| $1 trillion SL; life 80 capped to 50; GBP/INR formatting | 1e11; 50 rows; £4,500.00; ₹50,000.00 | same |

Python checks: `python3 -c "def dbsl(c,s,n,f): ..."` (declining balance with switch, independent loop) and a separate recomputation of the MACRS half-year table (200%/150% DB switching to SL), which matched every Table A-1 value to rounding (e.g. 7-year 14.286, 24.490, 17.493 ...).

## Mismatches and fixes
- Blank useful life first gave a 1-year schedule; changed to a dash with "Enter the useful life in years."

## Not verified
- Table A-1 could not be read directly on irs.gov (fetch cut off before Appendix A); values come from the Cengage reproduction, cross-checked against IRS-quoted rates (1996 Pub 946, Iowa State CALT) and a python recomputation.
- No mid-quarter convention, bonus depreciation, section 179, ADS or real-property (27.5/39-year) tables. Book methods assume whole years (no partial first year).
- The "no switch" declining-balance option forces the final year down to salvage value, following the CSUN note that the final year is "forced"; some textbooks instead leave the remainder.
