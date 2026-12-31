// Tests for engines/area-calculator.js. Run: node tests/area-calculator.test.mjs
// Sources (opened 2026-12-31): MathWorld Trapezoid, Parallelogram, Triangle, Circle, Ellipse, Circular Sector, Regular Polygon;
// NIST Handbook 44 (2026) Appendix C https://www.nist.gov/document/2026-nist-handbook-44-appendix-c :
// 1 ft = 0.3048 m, 1 yd = 0.9144 m, 1 mi = 1609.344 m, 1 acre = 43,560 ft² = 4046.8564224 m² (all exact).
// Expected values: python3 math / fractions, command in each comment; MathWorld's square-mile fact: 1 mi² = 640 acres
// (43,560 × 5280² / 43,560 / ... checked with fractions below).
// Tolerance 1e-9 relative; display strings exact.
import assert from 'node:assert/strict';
import { calculate, areaOf } from '../engines/area-calculator.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const near = (a, b, msg) => assert.ok(Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b)), `${msg}: got ${a}, expected ${b}`);
const D = (o) => ({ a: 0, b: 0, c: 0, n: 6, angle: 90, ...o });
const calc = (o) => calculate({ shape: 'rectangle', unit: 'm', ...D(o) });
const txt = (r, id) => (r.lines.find((l) => l.id === id) || {}).text;

// python3 -c "from fractions import Fraction as F;print(float(180*F('0.3048')**2))" -> 16.7225472
t('rectangle 12 ft × 15 ft = 180 ft² = 16.7225472 m²', () => { const r = calc({ a: 12, b: 15, unit: 'ft' }); assert.equal(r.headline.display.text, '180 ft²'); assert.equal(txt(r, 'm2'), '16.722547 m²'); assert.equal(txt(r, 'perimeter'), '54 ft'); });
// python3 -c "from fractions import Fraction as F;print(float(1/F('0.3048')**2), float(1/F('4046.8564224')))" -> 10.763910416709722 0.0002471053814671653
t('square 1 m = 10.763910 ft²', () => { const r = calc({ shape: 'square', a: 1 }); assert.equal(txt(r, 'ft2'), '10.76391 ft²'); assert.equal(txt(r, 'acre'), '0.000247105 acres'); });
// python3 -c "print(10*6/2, (8+5)/2*4, 7*3)" -> 30.0 26.0 21
t('triangle base 10 height 6 = 30', () => near(areaOf('triangle', D({ a: 10, b: 6 })).area, 30, 'area'));
t('trapezoid bases 8 and 5, height 4 = 26', () => near(areaOf('trapezoid', D({ a: 8, c: 5, b: 4 })).area, 26, 'area'));
t('parallelogram base 7 height 3 = 21', () => near(areaOf('parallelogram', D({ a: 7, b: 3 })).area, 21, 'area'));
// python3 -c "import math;print(math.pi*9, math.pi*5*3)" -> 28.274333882308138 47.12388980384689
t('circle radius 3', () => near(areaOf('circle', D({ a: 3 })).area, 28.274333882308138, 'area'));
t('ellipse semi-axes 5 and 3', () => near(areaOf('ellipse', D({ a: 5, b: 3 })).area, 47.12388980384689, 'area'));
// python3 -c "import math;print(0.5*100*math.pi/2, 2*10+10*math.pi/2)" -> 78.53981633974483 35.70796326794897
t('sector radius 10, 90°', () => { const x = areaOf('sector', D({ a: 10, angle: 90 })); near(x.area, 78.53981633974483, 'area'); near(x.per, 35.70796326794897, 'perimeter'); });
// MathWorld hexagon area (3√3/2)a²; python3 -c "import math;print(3*math.sqrt(3)/2*4)" -> 10.392304845413264
t('regular hexagon side 2', () => near(areaOf('polygon', D({ n: 6, a: 2 })).area, 10.392304845413264, 'area'));
// python3 -c "import math;print(5/(4*math.tan(math.pi/5)))" -> 1.720477400588967
t('regular pentagon side 1', () => near(areaOf('polygon', D({ n: 5, a: 1 })).area, 1.720477400588967, 'area'));
// python3 -c "from fractions import Fraction as F;print(float(F('1609.344')**2/F('4046.8564224')))" -> 640.0
t('square 1 mile = 640 acres', () => assert.equal(txt(calc({ shape: 'square', a: 1, unit: 'mi' }), 'acre'), '640 acres'));
// python3 -c "from fractions import Fraction as F;print(float(5000*F('0.9144')**2/F('4046.8564224')))" -> 1.0330578512396693
t('100 yd × 50 yd = 1.033058 acres', () => assert.equal(txt(calc({ a: 100, b: 50, unit: 'yd' }), 'acre'), '1.033058 acres'));
// very large: 1e6 km square = 1e12 km² = 1e18 m² (python3 -c "print(1e12*1e6)")
t('very large square 1e6 km', () => { const r = calc({ shape: 'square', a: 1e6, unit: 'km' }); near(r.headline.amount, 1e12, 'km²'); assert.equal(txt(r, 'm2'), '1 × 10^18 m²'); });
t('missing, zero and invalid inputs give friendly messages', () => {
  assert.match(calc({ a: 5 }).summary, /enter the length in box a, the width in box b/);
  assert.match(calc({ shape: 'trapezoid', a: 5, b: 2 }).summary, /top base in box c/);
  assert.match(calc({ shape: 'polygon', a: 1, n: 2.5 }).summary, /whole number of sides/);
  assert.match(calc({ shape: 'sector', a: 1, angle: 400 }).summary, /at most 360/);
  assert.match(calc({ shape: 'sector', a: 1, angle: 0 }).summary, /angle/);
  assert.equal(calc({}).headline.display.text, '–');
  calc({ a: 'x', b: null, shape: 'nope', unit: 'parsec' });
});
t('unused box gets a note', () => assert.match(calc({ shape: 'square', a: 2, b: 3 }).notes[0], /Box b is not used/));

console.log(`${pass} passed`);
