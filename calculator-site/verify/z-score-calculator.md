# Verification: z-score-calculator

Checked 2026-12-31. Test file: `tests/z-score-calculator.test.mjs` (11 cases, all PASS).

## Sources opened (2026-12-31)
- NIST/SEMATECH e-Handbook 1.3.6.6.1 Normal Distribution https://itl.nist.gov/div898/handbook/eda/section3/eda3661.htm : pdf; says the CDF and percent point function have no closed form and are computed numerically.
- NIST/SEMATECH e-Handbook 1.3.6.7.1 Standard Normal CDF table https://itl.nist.gov/div898/handbook/eda/section3/eda3671.htm : table of area 0 to z; worked examples (≤ 1.53 → 0.93699; ≤ −1.53 → 0.06301; −1 to 0.5 → 0.5328); critical values ±1.282, ±1.645, ±1.960, ±2.326, ±2.576, ±3.090.
- DLMF 7.6 https://dlmf.nist.gov/7.6 : eq. 7.6.2, the positive-term series for erf (used for |x| < 1.5).
- DLMF 7.9 https://dlmf.nist.gov/7.9 : eq. 7.9.1, continued fraction for erfc (used for x ≥ 1.5, Lentz evaluation).

## Implementation check (not a test of the engine's outputs, a check of the building blocks)
erfc compared with python3 math.erfc at 13 points from 0 to 26: worst relative error 1e-15 after moving the series/continued-fraction switch from 2.5 to 1.5 (at 2.5 the series had 1e-12). Inverse normal compared with statistics.NormalDist.inv_cdf at 12 points from 1e-300 to 0.999: worst 2e-14 relative.

## Cases (expected vs engine)
| Case | Expected | Source | Engine |
| --- | --- | --- | --- |
| P(Z ≤ 1.53) | 0.93699 | NIST example | 0.9369916 |
| P(Z ≤ −1.53) | 0.06301 | NIST example | 0.0630084 |
| P(−1 < Z < 0.5), both orders | 0.5328 | NIST example | 0.5328072 |
| z for 97.5, 95, 0.1 percent | 1.960, 1.645, −3.090 | NIST critical values | 1.9599640, 1.6448536, −3.0902323 |
| x 85, μ 70, σ 10 | z 1.5; 0.9331927987; 0.0668072013 | python3 erfc | match 1e-12 |
| two-tailed z −2.5; central 1.96 | 0.0124193307; 0.9500042097 | python3 erfc | match |
| P(Z > 8); P(Z > 30) | 6.2209606e-16; 4.9067139e-198 | python3 erfc | match (NormalDist.cdf itself gives 6.106e-16 at −8, so erfc was used) |
| between 2 and 3 | 0.0214002339 | python3 erfc | match |
| 97.5th of N(100,15); 99.9999th | 129.3994598; 4.7534243 | NormalDist.inv_cdf | match |
| z 0; 50th pct; x = mean | 0.5/0.5; 0; 0 | definition | match |
| SD 0, percentile 100, blank | friendly message | contract | message |

## Mismatches and fixes
None in the tests. Switch point of the erfc series moved to 1.5 for accuracy (see above).

## Not verified
- Beyond |z| ≈ 37.5 the smaller tail underflows to 0 in double precision; the engine shows 0 with a note.
