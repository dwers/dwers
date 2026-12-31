# Verification: circle-calculator

Checked 2026-12-31. Test file: `tests/circle-calculator.test.mjs` (11 cases, all PASS).

## Sources opened (2026-12-31)
- Wolfram MathWorld, Circle https://mathworld.wolfram.com/Circle.html : C = πd = 2πr, A = πr².
- Wolfram MathWorld, Circular Sector https://mathworld.wolfram.com/CircularSector.html : arc s = rθ, area = ½r²θ, chord = 2r sin(θ/2).
- Segment area ½r²(θ − sin θ) is the sector minus the isosceles triangle ½r² sin θ (the triangle area formula from MathWorld Triangle, ½ab sin C).

## Cases (expected from Python 3 math, commands in the test file)
| Given | Expected | Engine |
| --- | --- | --- |
| r = 5 | C 31.41592653589793 (10π), A 78.53981633974483 (25π), d 10 | match |
| d = 10 | r 5 | match |
| C = 31.4159 | r 4.999995776680675 | match |
| A = 50 | r 3.989422804014327 (shows 3.989423) | match |
| r = 10, 60° | arc 10.471975511965976, sector 52.35987755982988, chord 10, segment 9.058607370607952 | match (displayed to 6 decimals) |
| r = 2, 1 rad | arc 2, sector 2, chord 1.917702154416812, segment 0.317058030384207 | match |
| r = 5, 180° | sector 39.269908169872416, chord 10 | match |
| r = 10^6 | A 3141592653589.793 | match |
| Angle 0 / 400° | no arc lines / note about a full turn | as designed |
| Value 0, blank, negative, text | friendly "above 0" message | as designed |

## Mismatches and fixes
None.

## Not verified
Nothing outstanding. The exact π forms are shown only when the radius or diameter was typed in, because a radius worked out from the circumference or area is usually not exact.
