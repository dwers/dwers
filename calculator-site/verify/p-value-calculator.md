# Verification: p-value-calculator

Checked 2026-12-31. Test file: `tests/p-value-calculator.test.mjs` (11 cases, all PASS).

## Sources opened (2026-12-31)
- NIST/SEMATECH e-Handbook 1.3.6.7.1 normal table https://itl.nist.gov/div898/handbook/eda/section3/eda3671.htm
- NIST/SEMATECH e-Handbook 1.3.6.7.2 t critical values https://itl.nist.gov/div898/handbook/eda/section3/eda3672.htm (df 1, 2, 5, 10, 20, 30, 100, ∞)
- NIST/SEMATECH e-Handbook 1.3.6.7.3 F upper critical values https://itl.nist.gov/div898/handbook/eda/section3/eda3673.htm ("one-sided F tests at α = 0.05, 0.10 and 0.01")
- NIST/SEMATECH e-Handbook 1.3.6.7.4 chi-square critical values https://itl.nist.gov/div898/handbook/eda/section3/eda3674.htm
- DLMF 8.17 https://dlmf.nist.gov/8.17 (definition and symmetry I_x(a,b) = 1 − I_{1−x}(b,a); the stored page text was cut off before the continued fraction 8.17.22, so the coefficients were taken from GSL instead)
- GSL specfunc/beta_inc.c https://accserv.lepp.cornell.edu/svn/packages/gsl/specfunc/beta_inc.c (continued-fraction coefficients, log prefactor, switch at x < (a+1)/(a+b+2))
- DLMF 8.7 https://dlmf.nist.gov/8.7 and 8.9 https://dlmf.nist.gov/8.9 (series and continued fraction for the incomplete gamma function)
- DLMF 5.11 https://dlmf.nist.gov/5.11 (Stirling series used for log-gamma)

## Building-block checks (python3, independent formulas)
Before the tests, the incomplete beta/gamma routines were compared at 24 points with Abramowitz and Stegun closed forms for t (26.7.3/26.7.4), the Poisson/erfc sums for chi-square and the d1 = 2 closed form for F: worst relative difference 6e-14, except t = 10 with df 25 (7e-8), where the Python closed form itself loses digits to cancellation; numerical integration of the t density in Python agreed with the engine to 5e-15 there. log-gamma matched math.lgamma to 3e-15 at 13 points.

## Cases (expected vs engine)
| Case | Expected | Source | Result |
| --- | --- | --- | --- |
| z 1.96 two-tailed; −3.2 left; 9 right | 0.04999579029644; 6.871379379158e-4; 1.128588405954e-19 | python3 erfc | match 1e-12 |
| t critical values 2.228 (df10, two), 3.365 (df5, 0.01), 63.657 (df1, 0.005) | p crosses α within ±0.0005 | NIST t table | bracketed |
| t df3 2 right; df5 −1.2 left; df2 3 right; df4 1.5 two | 0.0696629842794; 0.141945528353; 0.0477329831334; 0.208 | python3 closed forms | match 1e-12 |
| t df1 at 1e8; df25 at 10 | 3.183098861838e-9; 1.60320546045e-10 | python3 atan; Simpson integration | match 1e-9 |
| chi-square 3.841 (df1), 23.209 (df10), 124.342 (df100) | p crosses α | NIST chi-square table | bracketed |
| chi-square 18.307/10; 100/50; 500/10; 0.5/3 (and left) | 0.0500005890914; 3.45493138298e-5; 4.4147360999e-101; 0.918891411655 | python3 Poisson/erfc sums | match |
| F 3.326 & 5.636 (5,10); 161.448 (1,1); 1.927 (10,100) | p crosses α | NIST F table | bracketed |
| F(2,10) at 3; F(1,3) at 4 | 0.0953674316406; 2 × 0.0696629842794 | python3 closed form; F = t² identity | match |
| zero statistics | 1, 0.5, 1, 1 | definitions | match |
| auto tail and significance lines | right for χ², two for t; "Yes" at 5% for χ² 3.9 | design | match |
| missing df, df2 0, negative χ², df 1e8, blank | friendly messages | contract | match |

## Mismatches and fixes
- Found during the confidence-interval work and fixed here too: log B(a, b) lost digits for large degrees of freedom. It now uses Stirling corrections (the arrangement R's lbeta uses) and log1p for logs of numbers near 1; the incomplete gamma prefactor was rearranged the same way for large a. At df 10^7 the t tail now agrees with the asymptotic expansion Q(t) + φ(t)(t³ + t)/(4ν) to 4e-10 relative.

## Not verified / limits
- Degrees of freedom are capped at 10,000,000 (accuracy above that was not confirmed). p-values below about 1e-308 show as 0 with a note.
- Two-tailed chi-square and F p-values use the "double the smaller tail" convention; other conventions exist for asymmetric distributions.
