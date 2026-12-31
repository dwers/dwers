# Verification: scientific-calculator

Checked 2026-12-31. Test file: `tests/scientific-calculator.test.mjs` (64 cases, all PASS).

## Sources opened (2026-12-31)
- Wolfram MathWorld, Precedence https://mathworld.wolfram.com/Precedence.html : order is brackets, factorial, powers, multiply/divide, add/subtract; unary minus comes after the power, so -4^2 = -16 and (-4)^2 = 16.
- Wolfram MathWorld, Power Tower https://mathworld.wolfram.com/PowerTower.html : powers are grouped from the right, a^b^c = a^(b^c).
- Wolfram MathWorld, Factorial https://mathworld.wolfram.com/Factorial.html : n! = n(n-1)…1, 0! = 1, 4! = 24, 5! = 120.
- NIST DLMF §4.17 https://dlmf.nist.gov/4.17 : Table 4.17.1 exact values (sin π/6 = 1/2, tan π/4 = 1, sin π = 0, cos π/2 = 0).

## How the parser works
Hand-written tokenizer and recursive-descent parser; no eval, no Function. Input capped at 500 characters, nesting at 100 levels, worked steps at 60 rows.

## Cases (expected vs engine)
All expected values come from Python 3's `math` module (command in each test comment) or from the source examples above. The engine matched every one at 1e-9 relative; displayed strings matched exactly.

| Group | Examples (expected) | Source |
| --- | --- | --- |
| Order of operations | 2(3+4)^2 = 98; -4^2 = -16; (-4)^2 = 16; 2^3^2 = 512 | Python, MathWorld |
| Float noise | 0.1+0.2 shows 0.3; 1-0.9-0.1 shows 0 | Python round(...,12) |
| Trig, degrees | sin(180) shows 0; cos(90) shows 0; sin(30) = 0.5; tan(45) = 1; asin(0.5) = 30; atan(1) = 45 | DLMF, Python |
| Trig, radians | sin(pi) shows 0; tan(pi/4) = 1; asin(0.5) = 0.5235987755982989 | DLMF, Python |
| Factorial | 0! = 1; 4! = 24; 5!/(2!3!) = 10; 20! = 2432902008176640000; 170! shows 7.25741561531 × 10^306 | MathWorld, Python |
| Implicit × | 2pi = 2π = 6.283185307179586; 3(4+1) = 15; 1/2pi = 1.5707963267948966; pie = 8.539734222673566 | Python |
| Percent | 200 × 15% = 30; 50% = 0.5 | Python |
| Logs, exp | log(1000) = 3; ln(e^2) = 2; log2(8) = 3; log25 = 1.3979400086720377; exp(1) = 2.718281828459045 | Python |
| Hyperbolic | sinh(1) = 1.1752011936438014; cosh(0) = 1; tanh(0.5) = 0.46211715726000974 | Python |
| Roots, rounding | sqrt(2)/2; cbrt(-27) = -3; abs(-7.5); round(±2.5) = ±3; floor(-2.5) = -3; ceil(-2.5) = -2 | Python |
| Read-back and steps | "2 × π", "3 × (4 + 1)", "−(2^2)", "2^(3^2)"; steps 4 + 1 = 5, 3 × 5 = 15 | by definition |
| Errors (friendly text, no throw) | empty, 1/0, sqrt(-4), tan(90), unknown name, trailing operator, 3.5!, 171!, stray ")", ln(0), asin(2), 10^400, 501 characters, 150 nested brackets, alert(1) | n/a |

## Mismatches and fixes
None in the values. One display fix: negative numbers in exponent form now use a proper minus sign.

## Not verified / choices
- Implicit multiplication is treated as ordinary ×, worked left to right (1/2pi = π/2). Some calculators bind it tighter. The page shows the expression as read so the reader can check.
- x% is always x/100. The "add 10%" shortcut some pocket calculators use (200 + 10% = 220) is not used.
- Factorial is for whole numbers 0 to 170 only. There is no gamma function for fractions.
- Exact zero at whole multiples of π/2 in radians mode is applied only within 8 units in the last place, so tiny true values such as sin(1e-13) are kept.
