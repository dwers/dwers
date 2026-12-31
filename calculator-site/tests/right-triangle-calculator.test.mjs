// Tests for engines/right-triangle-calculator.js. Run: node tests/right-triangle-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [MW]  MathWorld Right Triangle https://mathworld.wolfram.com/RightTriangle.html : a²+b²=c², area ab/2, r=(a+b-c)/2, R=c/2.
//  [MWP] MathWorld Pythagorean Theorem https://mathworld.wolfram.com/PythagoreanTheorem.html : the 3:4:5 triangle.
//  [DLMF] NIST DLMF Table 4.17.1 https://dlmf.nist.gov/4.17 : sin 30° = 1/2, so a 30° angle opposite a = 7 gives c = 14.
//  [PY]  python3 math, command in each comment.
// Tolerance 1e-9.
import assert from 'node:assert/strict';
import { calculate, solveRight } from '../engines/right-triangle-calculator.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const near = (a, b, msg) => assert.ok(Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b)), `${msg}: got ${a}, expected ${b}`);
const S = (o) => { const r = solveRight({ a: 0, b: 0, c: 0, A: 0, B: 0, area: 0, ...o }); assert.ok(r.ok, r.error); return r; };
const calc = (o) => calculate({ unit: 'none', a: 0, b: 0, c: 0, A: 0, B: 0, area: 0, ...o });

// [MWP][MW] 3-4-5: c = 5, area 6, r = 1, R = 2.5, height ab/c = 2.4 ; [PY] math.degrees(math.atan2(3,4)) = 36.86989764584402
t('legs 3 and 4', () => { const r = S({ a: 3, b: 4 }); near(r.c, 5, 'c'); near(r.A, 36.86989764584402, 'A'); near(r.area, 6, 'area'); near(r.r, 1, 'r'); near(r.R, 2.5, 'R'); near(r.h, 2.4, 'h'); near(r.per, 12, 'perimeter'); });
// [PY] math.sqrt(13**2-5**2) = 12.0
t('leg 5 and hypotenuse 13', () => near(S({ a: 5, c: 13 }).b, 12, 'b'));
t('leg b 12 and hypotenuse 13', () => near(S({ b: 12, c: 13 }).a, 5, 'a'));
// [DLMF] sin 30° = 1/2 -> c = 7/0.5 = 14 ; [PY] 7/math.tan(math.radians(30)) = 12.124355652982143
t('leg a 7 with angle A 30°', () => { const r = S({ a: 7, A: 30 }); near(r.c, 14, 'c'); near(r.b, 12.124355652982143, 'b'); near(r.B, 60, 'B'); });
// [PY] 10*math.tan(math.radians(30)), 10/math.cos(math.radians(30)) -> 5.773502691896257 11.547005383792515
t('leg b 10 with angle B 60°', () => { const r = S({ b: 10, B: 60 }); near(r.a, 5.773502691896257, 'a'); near(r.c, 11.547005383792515, 'c'); });
// [PY] 10*sin(40°), 10*cos(40°) -> 6.4278760968653925 7.66044443118978
t('hypotenuse 10 with angle A 40°', () => { const r = S({ c: 10, A: 40 }); near(r.a, 6.4278760968653925, 'a'); near(r.b, 7.66044443118978, 'b'); });
// [PY] b = 2*24/6 = 8, c = 10
t('area 24 with leg 6', () => { const r = S({ area: 24, a: 6 }); near(r.b, 8, 'b'); near(r.c, 10, 'c'); });
// [PY] (sqrt(25+24)+sqrt(25-24))/2, (sqrt(49)-1)/2 -> 4.0 3.0
t('area 6 with hypotenuse 5', () => { const r = S({ area: 6, c: 5 }); near(r.a, 4, 'a'); near(r.b, 3, 'b'); });
// [PY] a=math.sqrt(2*50*math.tan(math.radians(35))) -> 8.367840451452869, b=100/a=11.950514661478454, c=14.58888462135411
t('area 50 with angle A 35°', () => { const r = S({ area: 50, A: 35 }); near(r.a, 8.367840451452869, 'a'); near(r.b, 11.950514661478454, 'b'); near(r.c, 14.58888462135411, 'c'); });
// [PY] math.hypot(1e6, 2e6) = 2236067.9774997896 (very large)
t('very large legs', () => near(S({ a: 1e6, b: 2e6 }).c, 2236067.9774997896, 'c'));
t('display with unit', () => { const r = calc({ a: 3, b: 4, unit: 'ft' }); assert.equal(r.headline.display.text, '5 ft'); assert.equal(r.lines.find((l) => l.id === 'area').text, '6 ft²'); });
t('friendly errors', () => {
  assert.match(calc({}).summary, /Enter any two/);
  assert.match(calc({ a: 3 }).summary, /one more/);
  assert.match(calc({ a: 3, b: 4, c: 5 }).summary, /only two/);
  assert.match(calc({ A: 30, B: 60 }).summary, /Two angles/);
  assert.match(calc({ a: 5, c: 4 }).summary, /longer than leg a/);
  assert.match(calc({ c: 5, area: 7 }).summary, /c²\/4/);
  assert.match(calc({ a: 3, A: 95 }).summary, /less than 90/);
  calc({ a: 'x', b: null, c: undefined });
});

console.log(`${pass} passed`);
