# Verification: root-calculator

Checked 2026-12-31. Test file: `tests/root-calculator.test.mjs` (16 cases, all PASS).

## Sources opened (2026-12-31)
- Wolfram MathWorld, nth Root https://mathworld.wolfram.com/nthRoot.html : r is an nth root of z when z = rⁿ; the principal root uses the argument in (−π, π]; for odd n and real z, "the unique real root" may be chosen instead (Wolfram's Surd).
- Wikipedia, Nth root https://en.wikipedia.org/wiki/Nth_root : "For odd values of n, every negative number x has a real negative nth root"; −2 has a real 5th root but no real 6th root.

## Cases (expected from python3 standard library; command in each test comment)
| Case | Expected | Engine |
| --- | --- | --- |
| √64 | 8, other root −8 | 8, −8 |
| √72 | 8.48528137423857; 72 = 6² × 2 → 6√2 | 8.48528137424, 6√2 |
| ∛(−27) | −3 | −3 (exact) |
| ⁵√3125 | 5 | 5 |
| ∜0.0016 | 0.2 | 0.2 (exact) |
| ∛(27/64) | 3/4 | 0.75, fraction 3/4 |
| ⁷√10 | 1.3894954943731377 | 1.38949549437 |
| ∛54 | 3.77976314968462 = 3∛2 | 3.77976314968, 3∛2 |
| ∛(−100) | −4.641588833612778, no simpler form | same |
| √(−4) | Python principal value 2j | not real; 2i |
| ∜(−16) | Python (1.41421356237+1.41421356237j) | 1.41421356237 + 1.41421356237i |
| √(10⁴⁰) | math.isqrt → 10²⁰ | 100000000000000000000 |
| 10,000th root of 2 | 1.0000693171203765 | 1.00006931712 |
| 900th root of 7⁹⁰⁰ (761 digits) | 7 | 7 |
| √123456789012345678901234567890 | isqrt → 351364182882014.42… | 351364182882014 |
| 0, blank, "abc", n = 0, n = 2.5, blank n | 0 / messages / blank n = square root | same |

## Mismatches and fixes
- First draft showed big irrational roots to 12 figures padded with zeros (351364182882000), which looked exact. Roots of 10¹¹ or more now show 15 significant figures.

## Not verified / choices
- For a negative number with even n the engine shows the principal complex root (MathWorld's convention), not all n complex roots.
- Whole numbers over 5,000 digits are not checked for an exact root; the simplified radical is only worked out up to 10¹².
