# Verification: estate-tax-calculator

Checked 2026-12-31. Test file: `tests/estate-tax-calculator.test.mjs` (10 cases, all PASS). Engine and tests were started by an earlier helper; every source was re-opened and every figure re-checked; the python3 check is now written out in full in the test file, and the restored exclusion amount was added to the list of things not covered.

## Sources opened (2026-12-31)
- IRS IR-2026-133 (5 Nov 2026) https://www.irs.gov/newsroom/irs-releases-tax-inflation-adjustments-for-tax-year-2027-taxpayers-continue-to-benefit-from-the-working-families-tax-cuts : "Estates of decedents who die during 2027 have a basic exclusion amount of $15,480,000"; cites Rev. Proc. 2026-35.
- IRS Rev. Proc. 2026-35, sec. 3.44 https://www.irs.gov/pub/irs-drop/rp-26-35.pdf : "For calendar year 2027, the basic exclusion amount under § 2010(c)(3) is $15,480,000."
- IRS Instructions for Form 706 (07/2026) https://www.irs.gov/instructions/i706 : Table A unified rate schedule (all 12 rows match the engine), 2026 basic exclusion $15,000,000 and basic credit $5,945,800.
- 26 USC 2001 (Cornell LII) https://www.law.cornell.edu/uscode/text/26/2001 : 2001(b) computation; top bracket $345,800 + 40% over $1,000,000.
- 26 USC 2010 (Cornell LII) https://www.law.cornell.edu/uscode/text/26/2010 : (c)(2) applicable exclusion = basic + DSUE; (c)(3)(A) $15,000,000 (Pub. L. 119-21); (c)(4) DSUE = lesser of basic exclusion and unused exclusion.
- IRS Estate tax page https://www.irs.gov/businesses/small-businesses-self-employed/estate-tax : deductions; filing threshold $15,000,000 (2026) and $15,480,000 (2027).

The 2027 figure is confirmed by the IRS (not a projection).

## Cases (expected vs engine)
| Case | Expected | Engine | From |
| --- | --- | --- | --- |
| Basic exclusion 2027 / 2026 | $15,480,000 / $15,000,000 | same | Rev. Proc. 2026-35, i706 |
| Credit on $15,000,000 / $15,480,000 | $5,945,800 / $6,137,800 | same | i706 / python3 |
| Bracket bases and $5,000, $15,000, $123,456 | $1,800, $155,800, $345,800; $900, $2,800, $30,836.80 | same | 2001(c) / python3 |
| $20m estate, 2027 | $1,808,000 | same | python3 |
| $20m estate, 2026 | $2,000,000 | same | python3 |
| $40m with $15m DSUE; DSUE $20m capped | $3,808,000; exclusion $30,960,000 | same | python3, 2010(c)(4) |
| $10m + $8m gifts; $20m with $300k gift tax payable | $1,008,000; $1,508,000 | same | python3 |
| $30m less debts, spouse, charity, state tax | taxable $21.5m, tax $2,408,000 | same | python3 |
| $5m with spouse; all to spouse; DSUE capped | $0, portable $10,480,000; $0; $15,480,000 | same | python3 |
| blank, zero, deductions > gross, $5bn | dash, $0, taxable $0, 40% x ($5bn - $15.48m) | same | rule / python3 |

## Mismatches and fixes
None.

## Not verified
- No independent online estate tax calculator was read; results rest on the statute, the IRS tables and python3.
- Gift tax payable is taken as entered, not recomputed at date-of-death rates.
- Restored exclusion amount, foreign death tax and prior transfer credits, GST tax and state estate taxes are not included.
