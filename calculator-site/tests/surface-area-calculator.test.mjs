// Tests for engines/surface-area-calculator.js. Run: node tests/surface-area-calculator.test.mjs
// Sources (opened 2026-12-31): MathWorld Sphere, Cuboid, Cylinder, Cone, Square Pyramid (S = a(a + √(a² + 4h²))), Capsule
// (S = 2πr(2r + h)); NIST Handbook 44 Appendix C (1 ft = 0.3048 m exactly).
// Expected values: python3 math, command in each comment. Tolerance 1e-9 relative.
import assert from 'node:assert/strict';
import { calculate, surfaceOf } from '../engines/surface-area-calculator.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const near = (a, b, msg) => assert.ok(Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b)), `${msg}: got ${a}, expected ${b}`);
const D = (o) => ({ a: 0, b: 0, h: 0, ...o });
const calc = (o) => calculate({ shape: 'cylinder', unit: 'm', ...D(o) });
const txt = (r, id) => (r.lines.find((l) => l.id === id) || {}).text;

// python3 -c "import math;print(4*math.pi*9)" -> 113.09733552923255
t('sphere r 3', () => near(surfaceOf('sphere', D({ a: 3 })).total, 113.09733552923255, 'S'));
// MathWorld Cuboid with a=b=c: 6a² -> 24
t('cube edge 2 = 24', () => near(surfaceOf('cube', D({ a: 2 })).total, 24, 'S'));
// python3 -c "print(2*(3*4+3*5+4*5))" -> 94
t('box 3 × 4 × 5 = 94', () => near(surfaceOf('box', D({ a: 3, b: 4, h: 5 })).total, 94, 'S'));
// python3 -c "import math;print(2*math.pi*2*5+2*math.pi*4, 2*math.pi*2*5)" -> 87.96459430051421 62.83185307179586
t('cylinder r 2 h 5', () => { const x = surfaceOf('cylinder', D({ a: 2, h: 5 })); near(x.total, 87.96459430051421, 'S'); near(x.lateral, 62.83185307179586, 'side'); });
// python3 -c "import math;print(math.pi*3*5+math.pi*9, math.pi*15)" -> 75.39822368615503 47.12388980384689
t('cone r 3 h 4, slant 5', () => { const x = surfaceOf('cone', D({ a: 3, h: 4 })); near(x.total, 75.39822368615503, 'S'); near(x.lateral, 47.12388980384689, 'side'); near(x.slant, 5, 'slant'); });
// MathWorld square pyramid a=6, h=4: python3 -c "import math;print(6*(6+math.sqrt(36+64)))" -> 96.0
t('square pyramid 6, h 4 = 96 (width left empty)', () => { near(surfaceOf('pyramid', D({ a: 6, h: 4 })).total, 96, 'S'); assert.match(calc({ shape: 'pyramid', a: 6, h: 4 }).notes.join(' '), /square/); });
// python3 -c "import math;print(6*4+6*math.hypot(5,2)+4*math.hypot(5,3))" -> 79.63479642218823
t('rectangular pyramid 6 × 4, h 5', () => near(surfaceOf('pyramid', D({ a: 6, b: 4, h: 5 })).total, 79.63479642218823, 'S'));
// MathWorld capsule: python3 -c "import math;print(2*math.pi*1*(2*1+2))" -> 25.132741228718345
t('capsule r 1, straight part 2', () => near(surfaceOf('capsule', D({ a: 1, h: 2 })).total, 25.132741228718345, 'S'));
// unit switch: python3 -c "import math;print((2*math.pi*1*2)*0.3048**2)" -> 1.1674540318406348 (cylinder r 1 ft h 1 ft = 4π ft²)
t('cylinder r 1 ft h 1 ft in m²', () => { const r = calc({ a: 1, h: 1, unit: 'ft' }); assert.equal(r.headline.display.text, '12.566371 ft²'); assert.equal(txt(r, 'm2'), '1.167454 m²'); });
// very large: python3 -c "import math;print(4*math.pi*6371**2)" -> 510064471.90978825 (Earth-sized sphere, km)
t('very large sphere r 6371 km', () => near(surfaceOf('sphere', D({ a: 6371 })).total, 510064471.90978825, 'S'));
t('missing and blank inputs give friendly messages', () => {
  assert.match(calc({ a: 2 }).summary, /height in box h/);
  assert.match(calc({ shape: 'box', a: 1, b: 2 }).summary, /enter the length in box a and the width in box b and the height in box h/);
  assert.equal(calc({}).headline.display.text, '–');
  calc({ a: 'x', h: null, shape: 'blob', unit: 'zz' });
});
t('unused box note', () => assert.match(calc({ shape: 'sphere', a: 1, h: 3 }).notes[0], /Box h is not used/));

console.log(`${pass} passed`);
