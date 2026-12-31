// Tests for engines/circle-calculator.js. Run: node tests/circle-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [MW-C] MathWorld Circle https://mathworld.wolfram.com/Circle.html : C = πd = 2πr, A = πr².
//  [MW-S] MathWorld Circular Sector https://mathworld.wolfram.com/CircularSector.html : s = rθ, A = ½r²θ, chord = 2r sin(θ/2).
//  [PY]   python3 math, command in each comment.
// Tolerance 1e-9 relative. Lines are display text (rounded to 10 significant digits, up to 6 decimals).
import assert from 'node:assert/strict';
import { calculate, circle } from '../engines/circle-calculator.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const near = (a, b, msg) => assert.ok(Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b)), `${msg}: got ${a}, expected ${b}`);
const calc = (o) => calculate({ value: 5, known: 'r', angle: 90, angleUnit: 'deg', unit: 'none', ...o });
const txt = (r, id) => (r.lines.find((l) => l.id === id) || {}).text;

// [MW-C] python3 -c "import math;print(2*math.pi*5, math.pi*25)" -> 31.41592653589793 78.53981633974483
t('radius 5', () => { const c = circle(5, 'r'); near(c.C, 31.41592653589793, 'C'); near(c.A, 78.53981633974483, 'A'); near(c.d, 10, 'd'); });
t('radius 5 shows exact π forms', () => { const r = calc({ unit: 'cm' }); assert.equal(txt(r, 'C'), '31.415927 cm (10π)'); assert.equal(txt(r, 'A'), '78.539816 cm² (25π)'); assert.equal(r.headline.display.text, '78.539816 cm²'); });
// python3 -c "print(10/2)" -> 5.0
t('diameter 10 -> radius 5', () => near(circle(10, 'd').r, 5, 'r'));
// python3 -c "import math;print(31.4159/(2*math.pi))" -> 4.999995776680675
t('circumference 31.4159 -> radius', () => near(circle(31.4159, 'C').r, 4.999995776680675, 'r'));
// python3 -c "import math;print(math.sqrt(50/math.pi))" -> 3.989422804014327
t('area 50 -> radius 3.989423', () => { near(circle(50, 'A').r, 3.989422804014327, 'r'); assert.equal(calc({ value: 50, known: 'A' }).headline.display.text, '3.989423'); });
// [MW-S] r=10, θ=60°: python3 -c "import math;r=10;th=math.radians(60);print(r*th,0.5*r*r*th,2*r*math.sin(th/2),0.5*r*r*(th-math.sin(th)))"
//        -> 10.471975511965976 52.35987755982988 9.999999999999998 9.058607370607952
t('r 10, 60°: arc, sector, chord, segment', () => { const r = calc({ value: 10, angle: 60 }); assert.equal(txt(r, 'arc'), '10.471976'); assert.equal(txt(r, 'sector'), '52.359878 sq units'); assert.equal(txt(r, 'chord'), '10'); assert.equal(txt(r, 'segment'), '9.058607 sq units'); });
// [MW-S] r=2, θ=1 rad: python3 -c "import math;print(2*1, 0.5*4*1, 4*math.sin(0.5), 2*(1-math.sin(1)))" -> 2 2.0 1.917702154416812 0.317058030384207
t('r 2, 1 radian', () => { const r = calc({ value: 2, angle: 1, angleUnit: 'rad' }); assert.equal(txt(r, 'arc'), '2'); assert.equal(txt(r, 'sector'), '2 sq units'); assert.equal(txt(r, 'chord'), '1.917702'); assert.equal(txt(r, 'segment'), '0.317058 sq units'); });
// python3 -c "import math;print(0.5*25*math.pi, 2*5*math.sin(math.pi/2))" -> 39.269908169872416 10.0 (half circle)
t('half circle 180°', () => { const r = calc({ angle: 180 }); assert.equal(txt(r, 'sector'), '39.269908 sq units'); assert.equal(txt(r, 'chord'), '10'); });
// very large: python3 -c "import math;print(math.pi*(1e6)**2)" -> 3141592653589.793
t('very large radius 1e6', () => near(circle(1e6, 'r').A, 3141592653589.793, 'A'));
t('zero angle hides arc; over a full turn gives a note', () => { assert.equal(txt(calc({ angle: 0 }), 'arc'), undefined); assert.match(calc({ angle: 400 }).notes[0], /full turn/); });
t('zero, blank and bad value give a friendly message', () => { for (const x of [0, '', -3, 'abc']) { const r = calc({ value: x }); assert.equal(r.headline.display.text, '–'); assert.match(r.summary, /above 0/); } });

console.log(`${pass} passed`);
