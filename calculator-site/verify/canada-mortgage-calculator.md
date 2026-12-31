# Verification: canada-mortgage-calculator

Checked 2026-12-31. Test file: `tests/canada-mortgage-calculator.test.mjs` (13 cases, all PASS).

## Sources opened (2026-12-31)
- CMHC premium table (homeowner loans): https://www.cmhc-schl.gc.ca/professionals/project-funding-and-mortgage-financing/mortgage-loan-insurance/mortgage-loan-insurance-homeownership-programs/premium-information-for-homeowner-and-small-rental-loans
  (≤65% 0.60%, ≤75% 1.70%, ≤80% 2.40%, ≤85% 2.80%, ≤90% 3.10%, ≤95% 4.00%, 90.01–95% non-traditional 4.50%)
- CMHC consumer page (same table; PST in QC, ON, SK cannot be added to the loan): https://cmhc-schl.gc.ca/en/consumers/home-buying/mortgage-loan-insurance-for-consumers/cmhc-mortgage-loan-insurance-cost
- CMHC notice: 20 basis point surcharge for 30-year amortizations: https://www.cmhc-schl.gc.ca/media-newsroom/notices/2024/cmhc-revises-homeowner-mortgage-loan-insurance-premiums
- Finance Canada, in force 15 Dec 2024: insured price cap $1.5M; 30-year amortizations for all first-time buyers and all new builds: https://www.canada.ca/en/department-finance/news/2024/12/boldest-mortgage-reforms-in-decades-come-into-force-today.html
- FCAC down payment page (minimum down payment rules and official worked examples): https://www.canada.ca/en/financial-consumer-agency/services/mortgages/down-payment.html
- Ratehub CMHC page (independent worked example, 30-year surcharge example): https://ratehub.ca/cmhc-mortgage-insurance
- Calculator.net Canadian Mortgage Calculator (independent, "compounded semi-annually"; adds no insurance): https://www.calculator.net/canadian-mortgage-calculator.html

## Cases (expected vs engine)
| Case | Expected (source) | Engine |
| --- | --- | --- |
| $400k, 5% down, 4%, 25y, monthly | premium 15,200; mortgage 395,200; total cost 643,649 (FCAC) | 15,200; 395,200; 643,649.56 |
| $400k, 10% down | 11,160; 371,160; 625,712 (FCAC) | 11,160; 371,160; 625,712.98 |
| $400k, 20% down | no premium; 320,000; 584,979 (FCAC) | 0; 320,000; 584,979.40 |
| Minimum down | $400k -> $20,000; $600k -> $35,000 (FCAC); 20% at $1.5M+ (FIN) | same |
| $300k, $40k down | premium 3.10% = 8,060; mortgage 268,060 (Ratehub) | same |
| Premium tiers | 95% LTV 30y -> 4.2% (Ratehub); CMHC tiers incl. 4.50% non-traditional | same |
| $800k, $160k down, 5%, 25y (uninsured) | 3,722.27; interest 476,681.57 (CN default) | same |
| $450k uninsured, 4.29%, 30y | 2,214.30; 347,146.85; y1 442,416, y5 408,648, y10 357,520 (CN) | same |
| $500k, 10% down, 30y, 4.29% (premium 3.30% -> 464,850) | 2,287.37; 358,602.69; y1 457,016, y5 422,134, y10 369,318 (CN with price 464,850) | same |
| $600k, $35k down, 25y, 3.99% (premium 4.00% -> 587,600) | 3,087.71; 338,713.05; y10 418,646 (CN) | same |
| Bi-weekly / weekly / semi-monthly / accelerated on 556,740 | closed-form with (1.02145)^(2/k) - 1 (hand) | 1,391.02 / 695.22 / 1,507.04 / 1,508.37 (21.8 years) |
| Variable (monthly compounding) | US-style monthly formula (hand) | match |

## Mismatches and fixes
- None. The FCAC total-cost figures match semi-annual compounding exactly when the engine's unrounded total is cut to whole dollars (FCAC truncates).
- FCAC's page (last modified 2025-10-15) still says insurance is unavailable at "$1 million or more"; Finance Canada's 15 Dec 2024 release raised the cap to $1.5 million, so the engine uses $1.5 million (minimum down 5% on the first $500,000 and 10% on the rest up to $1.5M).

## Not verified
- No independent calculator for bi-weekly, weekly or accelerated payments could be read (Calculator.net's Canadian page has no frequency option by URL; CMHC/FCAC calculators need JavaScript). These use the standard equivalent-rate formula by hand.
- Variable-rate compounding is lender-specific; monthly compounding is an assumption.
- PST on the premium (ON, QC, SK; Ratehub also lists MB) is mentioned but not calculated. Sagen and Canada Guaranty premiums were not checked.
- Whether a 30-year uninsured mortgage is offered is lender-specific; the engine only warns for insured 30-year loans when the buyer is not a first-time buyer/new build.
