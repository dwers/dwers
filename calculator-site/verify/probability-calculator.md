# Verification: probability-calculator

Checked 2026-12-31. Test file: `tests/probability-calculator.test.mjs` (9 cases, all PASS).

## Sources opened (2026-12-31)
- OpenStax Introductory Statistics 3.3 Two Basic Rules of Probability https://openstax.org/books/introductory-statistics/pages/3-3-two-basic-rules-of-probability : multiplication rule P(A AND B) = P(B)P(A|B), reducing to P(A)P(B) for independent events; addition rule P(A OR B) = P(A) + P(B) − P(A AND B); complement used in Example 3.19 (P(B) = 0.143 → P(B′) = 0.857). The page's worked examples are all for dependent or mutually exclusive events, so none could be used directly as an independent-events test.
- NIST/SEMATECH e-Handbook 1.3.6.6.18 Binomial Distribution https://itl.nist.gov/div898/handbook/eda/section3/eda366i.htm : independent trials with fixed p; P(0 successes) = (1 − p)ⁿ, so at least one = 1 − (1 − p)ⁿ.

## Cases (expected from python3 fractions/math; engine matches to 1e-12 relative)
| Case | Expected |
| --- | --- |
| P(A) 0.6, P(B) 0.35 | and 0.21, or 0.74, exactly one 0.53, neither 0.26, not A 0.4, not B 0.65 |
| P(B) 0.143 | not B 0.857 (OpenStax) |
| 50%, 25% entered as percentages, headline "or" | or 0.625 shown as 62.5%, and 0.125 |
| 1/6 over 4 trials | at least one 0.5177469136, all four 0.0007716049 |
| 1/36 over 24 trials | 0.4914038761 |
| 1% over 100 and 300 trials | 0.6339676587, 0.9509591059 |
| 1e-6 over 1e6 trials; 1e-12 over 3 trials | 0.6321207428; 2.999999999997e-12 (log1p/expm1 keep precision) |
| P(A) 0; P(A) 1 | and 0, or = P(B); at least once = 1 |
| 1.5 as decimal, 2.5 trials, blank, "at least" with no trials | friendly messages / note |

## Mismatches and fixes
None.

## Not verified
- The calculator assumes independence and does not test it; the page says so in the assumptions and FAQ. Dependent events (conditional probability) are out of scope.
