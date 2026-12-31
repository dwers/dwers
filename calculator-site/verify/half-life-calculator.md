# Verification: half-life-calculator

Checked 2026-12-31. Test file: `tests/half-life-calculator.test.mjs` (11 cases, all PASS).

## Sources opened (2026-12-31)
- OpenStax College Physics 2e, 31.5 Half-Life and Activity https://openstax.org/books/college-physics-2e/pages/31-5-half-life-and-activity : N = N0 e^(−λt); λ = ln 2 / t½ ≈ 0.693 / t½; carbon-14 t½ = 5730 y; Example 31.4: 92% left gives t ≈ 690 y with λ ≈ 1.21 × 10⁻⁴ y⁻¹.
- HyperPhysics, Radioactive Half-Life https://hyperphysics.gsu.edu/hbase/Nuclear/halfli2.html : average lifetime is the reciprocal of the decay constant; half-life is 0.693 × the average lifetime; free neutron half-life about 10.3 min, λ = .067/min, lifetime 14.8 min (890 s).
- Calculator.net, Half-Life Calculator https://www.calculator.net/half-life-calculator.html : a fossil with 25% of its carbon-14 is 11,460 years old.

## Cases
| Case | Expected (source) | Engine |
| --- | --- | --- |
| 92% left, T 5730 y → t | ≈ 690 y (OpenStax); 689.2859592024884 (python) | 689.28596 y |
| C-14 decay constant | ≈ 1.21 × 10⁻⁴ /y (OpenStax); 0.00012096809433855938 (python) | 0.00012096809 per year |
| 25% left → t | 11,460 y (Calculator.net) | 11,460 |
| neutron T 10.3 min | λ .067/min, τ 14.8 min (HyperPhysics); 0.0672958, 14.8597589 (python) | same |
| 100 after 10 y, T 5730 y | 99.87910504256693 (python) | same |
| 500 after 30 d, T 8.02 d | 37.40439537892886 (python) | same |
| N0 from 10 left, 24 h, T 6 h | 160 (python) | 160 |
| T from 80→20 in 12 d; 100→70 in 3 h | 6 d; 5.830074629624196 h (python) | same |
| unit switch: 100→99, T 5730 y, t in days | 30,345.895672436873 d (python, 365.25-day year) | same |
| 5000 half-lives from 100 | 7.0798112610 × 10⁻¹⁵⁰⁴ (python decimal) | 7.0798113 × 10⁻¹⁵⁰⁴ |
| t = 0, blanks, T = 0, N0 = 0, N > N0, t = 0 for T, t < 0, overflow N0 | 100 / messages | same |

## Mismatches and fixes
- The first build used a non-existent Math.LOG10_2 constant, giving NaN for tiny amounts; replaced with Math.log10(2).
- One test expectation (7.0794578 × 10⁻¹⁵⁰⁴) was a hand conversion error; recomputed with python decimal (7.0798113 × 10⁻¹⁵⁰⁴), which the engine matched.

## Not verified / choices
- A year is 365.25 days when time and half-life units differ (Julian year); no source page was used for that convention.
- Growth (N > N0) and negative times are refused with a message rather than solved.
