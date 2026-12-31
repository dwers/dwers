# Verification: scientific-notation-calculator

Checked 2026-12-31. Test file: `tests/scientific-notation-calculator.test.mjs` (17 cases, all PASS). Exact string comparison.

## Sources opened (2026-12-31)
- Calculator.net Scientific Notation Calculator https://www.calculator.net/scientific-notation-calculator.html : definitions of scientific,
  E and engineering notation; 5, 700, 1,000,000, 0.0004212, −5,000,000,000 conversions; 1.234 × 10⁸ → 123.4 × 10⁶; exact chain examples
  1.432×10² + 800×10⁻¹ − 0.001×10⁵ = 1.232×10² and the product 1.1456×10⁶. (Its division example prints 1.79×10⁻² and then 1.79×10⁻³;
  the correct value 143.2/8000 = 0.0179 = 1.79×10⁻²; not used as a test.)
- Wikipedia, Engineering notation https://en.wikipedia.org/wiki/Engineering_notation : exponent a multiple of 3, coefficient 1–1000;
  531×10³ for 5.31×10⁵; 12.5×10⁻⁹ = 1.25×10⁻⁸.
- LibreTexts Chemistry (Tro) 2.04 https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Map:_Introductory_Chemistry_(Tro)/02:_Measurement_and_Problem_Solving/2.04:_Significant_Figures_in_Calculations :
  ×/÷ keep the fewest significant figures; +/− keep the least precise decimal place; round 5 and up upward.

## Cases (expected vs engine)
| Case | Expected (source) | Engine |
| --- | --- | --- |
| 5, 700, 1,000,000 | 5 × 10⁰, 7 × 10², 1 × 10⁶ (CN) | same |
| 0.0004212 | 4.212 × 10⁻⁴, 4.212E-4 (CN) | same |
| −5,000,000,000 | −5 × 10⁹, −5E9 (CN) | same |
| 1.234 × 10⁸ engineering | 123.4 × 10⁶ (CN) | same |
| 5.31e5 / 12.5e-9 | 531 × 10³; 1.25 × 10⁻⁸ (WP) | same |
| 6.02E23 decimal; 1.200e3 | 602000000000000000000000; 1.200 × 10³ | same |
| 23.096 × 90.300 | 2.0856 × 10³, exact 2085.5688 (LT; Python decimal prec 5) | same |
| 125 × 9.000 | 1.13 × 10³ (LT; Python) | same |
| 13.77 + 908.226 | 922.00 (LT; Python quantize) | 922.00 / 9.2200 × 10² |
| 1,027 + 611 + 363.06 | 2.001 × 10³ (LT; done in two steps, Python) | same |
| exact chain | 1.232 × 10² and 1.1456 × 10⁶ (CN; Python) | same |
| 1.432 × 10² ÷ 8.00 × 10¹ | 1.79 (Python prec 3) | 1.79 × 10⁰ |
| 3.00e8 ÷ 6.67e-11 | 4.50E+18 (Python) | 4.50 × 10¹⁸ |
| 6.02e23 × 1.5 | 9.0E+23 (Python prec 2) | 9.0 × 10²³ |
| −4.5e-5 × 2.0e3 | −9.0 × 10⁻² (Python) | same |
| blank, "abc", ÷ 0, missing B | friendly message | message |

## Mismatches and fixes
- Engineering form could hide significant figures (e.g. 900 × 10²¹ for 9.0 × 10²³); it now adds "(2 significant figures)" when the trailing zeros are placeholders.

## Not verified
- Only two numbers per calculation; LibreTexts' three-term sum was checked in two steps.
- Trailing zeros in a whole number without a decimal point (1200) are counted as not significant; textbooks treat them as ambiguous. Stated in the assumptions and a note on the page.
- Some textbooks round ties to even for significant figures; this engine uses half up (away from zero), as LibreTexts does.
