# Verification: commission-calculator

Checked 2026-12-31. Test file: `tests/commission-calculator.test.mjs` (10 cases, all PASS).

## Sources opened (2026-12-31)
- Calculator.net Commission Calculator https://www.calculator.net/commission-calculator.html : worked examples in page text (commission only, base plus commission, tiered) and the marginal tiered formula "(t1) x c1 + (t2 - t1) x c2 + ... + (sales price - tn-1) x cn".
- Salary.com, How to administer tiered commission https://www.salary.com/resources/how-to/administer-tiered-commission : marginal plan "5% on the first $50,000, 10% on the next $50,000, and 12% on anything above that" (no total given on the page).
- Salesforce, Tiered commission structures https://www.salesforce.com/blog/tiered-commission-structures/ : shows that many plans instead pay one rate on the whole deal or switch all later deals to a higher rate; used only for the assumption/FAQ wording, not for tests.

## Cases (expected vs engine)
| Case | Expected | Engine |
| --- | --- | --- |
| CN $500,000 x 3% | $15,000 | 15,000 |
| CN $500 + $25,000 x 1.5% | $875 | 875 |
| CN $500 + $50,000 x 1.5% | $1,250 | 1,250 |
| CN $500 + $91,000 x 1.5% | $1,865 | 1,865 |
| CN tiered $27,000 (3% / 5% / 10% at 20k / 25k) | $1,050 = 600 + 250 + 200 | same, per-tier rows match |
| SAL/PY 5/10/12% at 50k/100k, $200,000 | $19,500 | 19,500 |
| PY 4 tiers, $1,234,567, base $4,000 | commission $81,765.36; total $85,765.36; yearly x12 | same |
| PY $15,000 inside tier 1 | $450 | 450 |
| Zero sales + $3,000 base; blank/negative sales; decreasing limits | $3,000; dash; dash | same |
| No limits; quarterly x4; $9 trillion at 1%; EUR | $400; $400; 9e10; €50.00 | same |

Python: `python3 -c "def tier(s,lims,rates): ..."` printed 1050.0 19500.0 81765.36 450.0.

## Mismatches and fixes
None.

## Not verified
- Tiers are marginal (bracket-style) only. "Retroactive" plans that pay the higher rate on all sales once a level is passed, caps, draws and clawbacks are not modelled; the assumptions say so.
