# Verification: permutation-combination-calculator

Checked 2026-12-31. Test file: `tests/permutation-combination-calculator.test.mjs` (9 cases, all PASS).

## Sources opened (2026-12-31)
- OpenStax Precalculus 11.5 Counting Principles https://openstax.org/books/precalculus/pages/11-5-counting-principles : P(n,r) = n!/(n−r)!, C(n,r) = n!/(r!(n−r)!); P(12,9) = 79,833,600; 9 swimmers' top three = 504; P(4,3) = 24; C(4,3) = 4; C(5,2) = C(5,3) = 10.
- OpenStax Contemporary Mathematics 7.3 Combinations https://openstax.org/books/contemporary-mathematics/pages/7-3-combinations : 8C3 = 56, 12C5 = 792, 15C9 = 5,005, 52C2 = 1,326, 21C6 = 54,264, 28C8 = 3,108,105, and "38C5 = 501,492".
- Math is Fun, Combinations and Permutations https://www.mathsisfun.com/combinatorics/combinations-permutations.html : the four formulas, including (r + n − 1)!/(r!(n − 1)!) for combinations with repetition; 10³ = 1,000; 16P3 = 3,360; 16C3 = 16C13 = 560; 5 flavours, 3 scoops = 35; 16! = 20,922,789,888,000.

## Cases (all exact strings)
| Case | Expected | Source | Engine |
| --- | --- | --- | --- |
| 8C3, 12C5, 15C9, 52C2, 21C6, 28C8 | 56, 792, 5,005, 1,326, 54,264, 3,108,105 | OpenStax CM | match |
| 38C5 | 501,942 | python3 math.comb | 501,942 (see mismatch below) |
| P(12,9), P(9,3), P(4,3), C(4,3), C(5,2), C(5,3) | 79,833,600; 504; 24; 4; 10; 10 | OpenStax PC | match |
| 10³; 16P3; 16C3; 16C13; 5 multichoose 3; 16P16 | 1,000; 3,360; 560; 560; 35; 20,922,789,888,000 | Math is Fun | match |
| C(100,50), C(49,6), C(52,5), C(60,30) | 30-digit value; 13,983,816; 2,598,960; 118,264,581,564,861,424 | python3 | match (beyond 2^53, so BigInt matters) |
| C(1e9,2); (1e9)² | 499,999,999,500,000,000; 10^18 | python3 | match |
| P(1000,500) | 1,434 digits, starts 3297886364 | python3 | 3.297886364 × 10^1,433, "1,434 digits" |
| C(66000,33000); C(200000,100000) | 19,866 digits starting 2964014141(90); 60,204 digits starting 17805628 | python3 | 2.964014142 × 10^19,865 (exact); ≈ 1.78056 × 10^60,203 (approximate) |
| C(0,0); C(3,5), P(3,5), 3 multichoose 5, 3⁵ | 1; 0, 0, 21, 243 | definitions / python3 | match + note |
| 5.5, −1, 2e9, blank r | friendly messages | contract | match |

## Mismatches and fixes
- OpenStax Contemporary Mathematics prints 38C5 = 501,492 (checked twice in the page text). Python's math.comb(38, 5) gives 501,942, and 38·37·36·35·34/120 = 501,942, so the textbook has a transposed-digit typo. The test uses 501,942.
- My first test wrongly expected P(1000, 500) to be written out in full; the engine deliberately shows only the digit count above 1,000 digits. The test was corrected.

## Not verified / limits
- Answers over 20,000 digits are not computed exactly; their size comes from a log-gamma estimate (shown with "≈"). For n near 10^9 only 4 significant figures of that estimate are shown, as its accuracy is about 5e-6.
- n and r are capped at 1,000,000,000.
