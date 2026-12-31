# Verification: budget-calculator

Checked 2026-12-31. Test file: `tests/budget-calculator.test.mjs` (8 cases, all PASS).

## Sources opened (2026-12-31)
- U.S. Bank, What is the 50/30/20 rule? https://www.usbank.com/financial-education/save/50-30-20-rule.html : 50% of after-tax income (take-home pay) to needs, 30% to wants, 20% to savings and debt payment; minimum loan and card payments listed as essentials (needs); extra payments go in the 20%. Example: $80,000 take-home -> $40,000 / $24,000 / $16,000.
- NDSU Extension FE222 (budgeting) https://ndsu.edu/agriculture/sites/default/files/2024-08/fe222h.pdf : "use 50% for needs, 30% for wants and 20% for savings" of monthly net income; needs = groceries, housing, utilities, insurance, car payments; wants = dining out, brand-name clothing, entertainment.
- CFPB, Budgeting: how to create a budget and stick with it https://www.consumerfinance.gov/about-us/blog/budgeting-how-to-create-a-budget-and-stick-with-it : record income, log an average month of spending, note bill dates, then build the budget.
- CFPB Spending tracker https://files.consumerfinance.gov/f/documents/cfpb_spending-tracker_tool_2021-08.pdf : 12 categories (cell phone, debt payment, eating out, education + childcare, entertainment + personal care, groceries, health, helping others, housing + utilities, pets, transport, other). The calculator's 12 categories are adapted from these and grouped into needs / wants / savings.

## Cases (expected vs engine)
| Case | Expected | Engine | From |
| --- | --- | --- | --- |
| $80,000, nothing entered | 40,000 / 24,000 / 16,000; left 80,000 | same | U.S. Bank |
| $4,000 defaults | needs 2,800, wants 550, savings 400, spent 3,750, left 250; needs-over-50% note (70%) | same | python3 |
| $5,000 with needs exactly 50% | needs 2,500, wants 1,000, savings 1,000, left 500, no needs warning | same | python3 |
| $3,000 overspending | needs 3,500, wants 500, savings 0, overspent 1,000 | same | python3 |
| ₹10,000,000 (INR) | needs 5,900,000, wants 2,500,000, savings 1,500,000, left 100,000; ₹ shown | same | python3 |
| Rs250,000 (PKR) | needs 128,000 (51.2%), wants 25,000, savings 50,000, left 47,000 | same | python3 |
| Table | 3 group rows + 11 non-zero categories + total row ($4,000 / $3,750 / $250 / 93.8%) | same | python3 (3750/4000 = 93.75%) |
| 0 / blank income; "4,000" as text | friendly message; text read as 4,000 | same | contract |

## Mismatches and fixes
None.

## Not verified
- The 50/30/20 split is a widely used guideline with no single official definition; which costs count as needs or wants is a judgment. The grouping follows U.S. Bank and NDSU Extension. The CFPB pages do not endorse the 50/30/20 rule; they are cited for the budgeting steps and categories only.
- No independent calculator page with readable results was opened; the arithmetic is plain sums checked in python3.
