# Verification: confidence-interval-calculator

Checked 2026-12-31. Test file: `tests/confidence-interval-calculator.test.mjs` (11 cases, all PASS).

## Sources opened (2026-12-31)
- NIST/SEMATECH e-Handbook 1.3.5.2 Confidence Limits for the Mean https://www.itl.nist.gov/div898/handbook/eda/section3/eda352.htm : Ȳ ± t(1−α/2, N−1)·s/√N; worked example N = 195, Ȳ = 9.261460, s = 0.022789, t = 1.9723 → (9.258242, 9.264679).
- NIST/SEMATECH e-Handbook 7.2.4.1 Confidence intervals for a proportion https://itl.nist.gov/div898/handbook/prc/section2/prc241.htm : normal-approximation (Wald) formula and Wilson formula; one-sided example n = 200, p̂ = 0.13, z = 1.645 → lower limit 0.09577; the page explains why Wilson is preferred (Agresti and Coull, never an impossible limit).
- NIST/SEMATECH e-Handbook 1.3.6.7.2 t table https://itl.nist.gov/div898/handbook/eda/section3/eda3672.htm : rows for ν = 1, 2, 5, 10, 20, 30, 100, ∞.
- NIST/SEMATECH e-Handbook 1.3.6.7.1 normal critical values https://itl.nist.gov/div898/handbook/eda/section3/eda3671.htm.
- GSL specfunc/beta_inc.c https://accserv.lepp.cornell.edu/svn/packages/gsl/specfunc/beta_inc.c : continued-fraction coefficients, prefactor and the x < (a+1)/(a+b+2) switch used for the t distribution's incomplete beta.

## Cases (expected vs engine)
| Case | Expected | Source | Engine |
| --- | --- | --- | --- |
| n 195, 9.261460, 0.022789, 95% t | (9.258242, 9.264679), t 1.9723 | NIST example | (9.2582413, 9.2646787), t 1.9722675 (NIST rounded t to 4 decimals) |
| t at 80% df30, 90% df5, 95% df10, 98% df20, 99% df100, 99% df1 | 1.310, 2.015, 2.228, 2.528, 2.626, 63.657 | NIST t table | all within 0.0005 |
| t at 95% df1, df2 | 12.7062047, 4.3026527 | python3 closed forms (tan; √(2q²/(1−q²))) | match 1e-11 |
| t at 95% df1000 | 1.9623390808 | python3 A&S 26.7.4 series + bisection | match 1e-10 |
| n 2e7 t mode | z value with note | design choice | 1.959963985 + note |
| z: n 30, 50, σ 10, 95% | 46.4216117 to 53.5783883 | python3 NormalDist | match |
| 26/200 at 90% | Wilson lo 0.09577 (NIST); Wilson hi 0.1741042; Wald 0.0908850-0.1691150 | NIST + python3 | match |
| 26/200 at 95% (Wald first) | Wald 0.0833916-0.1766084; Wilson 0.0902820-0.1836635 | python3 | match |
| 0/20 at 95%; 4/20 at 99% | Wilson 0-0.1611252; Wald lo −0.0303892, Wilson 0.0615611-0.4879022 | python3 | match, notes shown |
| 500,000/1,000,000 at 98% | Wald lo 0.4988368261; Wilson 0.4988368292-0.5011631708 | python3 | match |
| SD 0 | zero-width interval + note | definition | match |
| blank n, x > n, n = 1 for t, n = 2.5 | friendly messages | contract | match |

## Mismatches and fixes
- While testing, the first version of the t quantile at df 1000 was off by 2.4e-6 (the log of the beta function lost digits for large arguments). Fixed by computing log B(a, b) with Stirling corrections (as R's lbeta does) and using log1p for logs near zero; df 1000 now matches the independent Python value to 1e-10.
- Above 10 million degrees of freedom the t routine still loses accuracy, so the engine switches to z there (difference under 2.4e-7) and says so.

## Not verified
- None outstanding. Inputs are counts and a summary mean/SD; the calculator does not take raw data.
