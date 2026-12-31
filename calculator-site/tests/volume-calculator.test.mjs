// Tests for engines/volume-calculator.js. Run: node tests/volume-calculator.test.mjs
// Sources (opened 2026-12-31): MathWorld Sphere, Cuboid, Cylinder, Cone, Pyramid, Capsule, Conical Frustum, Ellipsoid;
// NIST Handbook 44 (2026) Appendix C: 1 in = 2.54 cm, US gallon = 231 in³, 1 ft³ = 28.316846592 L (exact), litre = 1 dm³;
// UK Weights and Measures Act 1985 Sch. 1: gallon = 4.54609 dm³.
// Expected values: python3 math / fractions, command in each comment. Tolerance 1e-9 relative; display strings exact.
import assert from 'node:assert/strict';
import { calculate, volumeOf } from '../engines/volume-calculator.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const near = (a, b, msg) => assert.ok(Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b)), `${msg}: got ${a}, expected ${b}`);
const D = (o) => ({ a: 0, b: 0, c: 0, h: 0, ...o });
const calc = (o) => calculate({ shape: 'cylinder', unit: 'm', ...D(o) });
const txt = (r, id) => (r.lines.find((l) => l.id === id) || {}).text;

// python3 -c "import math;print(4/3*math.pi*27)" -> 113.09733552923254
t('sphere r 3', () => near(volumeOf('sphere', D({ a: 3 })), 113.09733552923254, 'V'));
t('cube 2 = 8, box 3×4×5 = 60', () => { near(volumeOf('cube', D({ a: 2 })), 8, 'cube'); near(volumeOf('box', D({ a: 3, b: 4, h: 5 })), 60, 'box'); });
// python3 -c "import math;print(math.pi*4*1.2*1000)" -> 15079.644737231007 L (shown to 10 significant digits) ; US gal: /3.785411784 -> 3983.6206990660667
t('cylinder pool r 2 m, depth 1.2 m: litres and US gallons', () => { const r = calc({ a: 2, h: 1.2 }); assert.equal(txt(r, 'litres'), '15,079.64474 L'); assert.equal(txt(r, 'usgal'), '3,983.620699 US gal'); });
// python3 -c "import math;print(math.pi*9*4/3)" -> 37.69911184307752
t('cone r 3 h 4', () => near(volumeOf('cone', D({ a: 3, h: 4 })), 37.69911184307752, 'V'));
// python3 -c "print(6*6*4/3, 6*4*5/3)" -> 48.0 40.0
t('pyramid square 6, h 4 = 48; rectangle 6×4, h 5 = 40', () => { near(volumeOf('pyramid', D({ a: 6, h: 4 })), 48, 'square'); near(volumeOf('pyramid', D({ a: 6, b: 4, h: 5 })), 40, 'rect'); });
// MathWorld capsule: python3 -c "import math;print(math.pi*(4/3+2))" -> 10.471975511965976
t('capsule r 1, straight 2', () => near(volumeOf('capsule', D({ a: 1, h: 2 })), 10.471975511965976, 'V'));
// MathWorld frustum: python3 -c "import math;print(math.pi*4*(9+6+4)/3)" -> 79.58701389094142
t('frustum R 3, r 2, h 4', () => near(volumeOf('frustum', D({ a: 3, b: 2, h: 4 })), 79.58701389094142, 'V'));
// MathWorld ellipsoid: python3 -c "import math;print(4/3*math.pi*6)" -> 25.132741228718345
t('ellipsoid 1, 2, 3', () => near(volumeOf('ellipsoid', D({ a: 1, b: 2, c: 3 })), 25.132741228718345, 'V'));
// NIST: 1 ft³ = 28.316846592 L exactly
t('cube 1 ft = 28.316846592 L', () => assert.equal(txt(calc({ shape: 'cube', a: 1, unit: 'ft' }), 'litres'), '28.316847 L'));
// python3 -c "from fractions import Fraction as F;print(float(231*F('0.0254')**3*1000), float(1/F('4.54609e-3')))" -> 3.785411784 219.96924829908778
t('1 m³ = 1,000 L = 219.969248 UK gal', () => { const r = calc({ shape: 'cube', a: 1 }); assert.equal(txt(r, 'litres'), '1,000 L'); assert.equal(txt(r, 'ukgal'), '219.969248 UK gal'); });
// python3 -c "from fractions import Fraction as F;print(float(F('0.0254')**3*1e6))" -> 16.387064 mL in a cubic inch
t('cube 1 in = 16.387064 mL', () => assert.equal(txt(calc({ shape: 'cube', a: 1, unit: 'in' }), 'ml'), '16.387064 mL'));
// very large: 1 km cube = 1e9 m³ = 1e12 L
t('very large cube 1 km', () => assert.equal(txt(calc({ shape: 'cube', a: 1, unit: 'km' }), 'litres'), '1,000,000,000,000 L'));
t('missing, zero and blank inputs give friendly messages', () => {
  assert.match(calc({ a: 2 }).summary, /height in box h/);
  assert.match(calc({ shape: 'ellipsoid', a: 1, b: 2 }).summary, /semi-axis c in box c/);
  assert.equal(calc({}).headline.display.text, '–');
  calc({ a: 'x', h: null, shape: 'blob', unit: 'zz' });
});

console.log(`${pass} passed`);
