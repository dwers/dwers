// Tests for engines/triangle-calculator.js. Run: node tests/triangle-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [LUM] Lumen Learning Precalculus, Non-right Triangles: Law of Sines (textbook worked examples, answers to 1 decimal)
//        https://courses.lumenlearning.com/pdx-precalculus/chapter/non-right-triangles-law-of-sines/
//  [MW]  MathWorld Triangle / Inradius / Law of Sines: r = area/s, R = abc/(4 area), area = sqrt(s(s-a)(s-b)(s-c)).
//  [PY]  Full-precision values from python3 math (command shown); the textbook figures are rounded versions of these.
// Tolerance: 1e-9 against Python values; textbook values checked to their printed rounding.
import assert from 'node:assert/strict';
import { calculate, solve } from '../engines/triangle-calculator.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b}`);
const S = (o) => solve({ a: 0, b: 0, c: 0, A: 0, B: 0, C: 0, ...o });
const calc = (o) => calculate({ case: 'auto', a: 0, b: 0, c: 0, A: 0, B: 0, C: 0, unit: 'none', ...o });

// [LUM] Example 1 (AAS): A=50, C=30, a=10 -> B=100, b≈12.9, c≈6.5
// [PY] python3 -c "import math;k=10/math.sin(math.radians(50));print(k*math.sin(math.radians(100)),k*math.sin(math.radians(30)))"
//      -> 12.855752193730787 6.527036446661392
t('LUM ex1 AAS', () => { const r = S({ A: 50, C: 30, a: 10 }); assert.equal(r.case, 'AAS'); const x = r.sols[0]; near(x.A[1], 100, 1e-9, 'B'); near(x.s[1], 12.855752193730787, 1e-9, 'b'); near(x.s[2], 6.527036446661392, 1e-9, 'c'); near(x.s[1], 12.9, 0.05, 'book b'); });
// [LUM] Example 2 (SSA, two triangles): a=6, b=8, A=35 -> B≈49.9, C≈95.1, c≈10.4 and B≈130.1, C≈14.9, c≈2.7
// [PY] sB=8*sin(35°)/6; B1=asin(sB); c=6 sin(C)/sin(35°) -> c1=10.41904674200633, c2=2.687385966617538
t('LUM ex2 SSA ambiguous: two triangles', () => {
  const r = S({ a: 6, b: 8, A: 35 }); assert.equal(r.case, 'SSA'); assert.equal(r.sols.length, 2);
  near(r.sols[0].A[1], 49.886408420687474, 1e-9, 'B1'); near(r.sols[0].s[2], 10.41904674200633, 1e-9, 'c1');
  near(r.sols[1].A[1], 130.11359157931253, 1e-9, 'B2'); near(r.sols[1].A[2], 14.886408420687474, 1e-9, 'C2'); near(r.sols[1].s[2], 2.687385966617538, 1e-9, 'c2');
  near(r.sols[1].s[2], 2.7, 0.05, 'book c2'); near(r.sols[0].s[2], 10.4, 0.05, 'book c1');
});
// [LUM] Example 3 (SSA, one triangle): b=9, c=12, C=85 -> A≈46.7, a≈8.8, B≈48.3
// [PY] -> A=46.65624126114088 B=48.34375873885912 a=8.760320816904574
t('LUM ex3 SSA one triangle', () => { const r = S({ b: 9, c: 12, C: 85 }); assert.equal(r.sols.length, 1); near(r.sols[0].A[0], 46.65624126114088, 1e-9, 'A'); near(r.sols[0].A[1], 48.34375873885912, 1e-9, 'B'); near(r.sols[0].s[0], 8.760320816904574, 1e-9, 'a'); });
// [LUM] Example 4: side 4 opposite 50°, other side 10 -> sin = 1.915, no triangle
t('LUM ex4 SSA no triangle', () => { const r = calc({ a: 4, A: 50, b: 10 }); assert.equal(r.headline.display.text, '–'); assert.match(r.summary, /No triangle/); assert.match(r.summary, /1\.915/); });
// [LUM] Example 5: a=90, b=52, C=102 -> area ≈ 2289 ; [PY] 0.5*90*52*sin(102°) = 2288.8653857171053
t('LUM ex5 SAS area', () => { const r = S({ a: 90, b: 52, C: 102 }); assert.equal(r.case, 'SAS'); near(r.sols[0].area, 2288.8653857171053, 1e-8, 'area'); });
// [LUM] Example 7 (SAS): a=10, c=12, B=30 -> b≈6.013, A≈56.3, C≈93.7
// [PY] b=sqrt(100+144-240cos30°)=6.012811579596913, A=56.25908951995873, C=93.74091048004126
t('LUM ex7 SAS', () => { const x = S({ a: 10, c: 12, B: 30 }).sols[0]; near(x.s[1], 6.012811579596913, 1e-9, 'b'); near(x.A[0], 56.25908951995873, 1e-9, 'A'); near(x.A[2], 93.74091048004126, 1e-9, 'C'); });
// [LUM] Example 8 (SSS): 20, 25, 18 -> A≈52.4 ; [PY] acos((25²+18²-20²)/(2·25·18)) = 52.41049703514314
t('LUM ex8 SSS', () => { const r = S({ a: 20, b: 25, c: 18 }); assert.equal(r.case, 'SSS'); near(r.sols[0].A[0], 52.41049703514314, 1e-9, 'A'); });
// [LUM] Example 11 (Heron): 10, 15, 7 -> area ≈ 29.4 ; [PY] sqrt(16*6*1*9) = 29.393876913398138
t('LUM ex11 Heron area', () => near(S({ a: 10, b: 15, c: 7 }).sols[0].area, 29.393876913398138, 1e-9, 'area'));
// [LUM] Try It SSA: A=80, a=120, b=121 -> c≈35.2 and c'≈6.8 ; [PY] 35.170531500889254, 6.852327494507886
t('LUM try-it SSA two triangles', () => { const r = S({ A: 80, a: 120, b: 121 }); assert.equal(r.sols.length, 2); near(r.sols[0].s[2], 35.170531500889254, 1e-9, 'c1'); near(r.sols[1].s[2], 6.852327494507886, 1e-9, 'c2'); });
// [MW] 3-4-5 right triangle: area 6, s = 6, r = 1, R = 5/2, heights 2·6/3=4, 2·6/4=3, 2·6/5=2.4 (python3 -c "print(6/6, 3*4*5/(4*6), 12/3, 12/4, 12/5)")
t('MW 3-4-5: area, r, R, heights, type', () => {
  const x = S({ a: 3, b: 4, c: 5 }).sols[0]; near(x.area, 6, 1e-12, 'area'); near(x.r, 1, 1e-12, 'r'); near(x.R, 2.5, 1e-12, 'R'); near(x.per, 12, 1e-12, 'perimeter');
  near(x.h[0], 4, 1e-12, 'ha'); near(x.h[1], 3, 1e-12, 'hb'); near(x.h[2], 2.4, 1e-12, 'hc'); near(x.A[2], 90, 1e-9, 'C');
  const r = calc({ a: 3, b: 4, c: 5, unit: 'cm' }); assert.equal(r.headline.display.text, '6 cm²'); assert.equal(r.lines.find((l) => l.id === 'type').text, 'scalene, right');
});
// ASA: A=45, B=45, c=10 -> isosceles right; [PY] a = 10 sin45/sin90 = 7.0710678118654755
t('ASA isosceles right', () => { const r = S({ A: 45, B: 45, c: 10 }); assert.equal(r.case, 'ASA'); near(r.sols[0].s[0], 7.0710678118654755, 1e-9, 'a'); });
// Very large equilateral: side 1e6 -> area sqrt(3)/4·1e12 = 433012701892.2193 [PY]
t('very large equilateral', () => { const x = S({ a: 1e6, b: 1e6, c: 1e6 }).sols[0]; near(x.area, 433012701892.2193, 1e-3, 'area'); near(x.A[0], 60, 1e-9, 'A'); });
t('chosen case differs: note, still solved', () => { const r = calc({ case: 'SAS', a: 6, b: 8, A: 35 }); assert.match(r.notes.join(' '), /SSA case/); assert.match(r.summary, /Two triangles/); });
t('errors: triangle inequality, angles too big, three angles, too many, blank, zero', () => {
  assert.match(calc({ a: 1, b: 2, c: 3 }).summary, /must add up to more/);
  assert.match(calc({ A: 100, B: 90, c: 3 }).summary, /less than 180/);
  assert.match(calc({ A: 60, B: 60, C: 60 }).summary, /side/);
  assert.match(calc({ a: 3, b: 4, c: 5, A: 30 }).summary, /more than three/);
  assert.match(calc({}).summary, /Enter three values/);
  assert.match(calc({ a: 0, b: '', c: 5 }).summary, /one more value or two/);
  assert.match(calc({ a: 3, A: 120, b: 5 }).summary, /No triangle/);
  calc({ a: 'x', b: undefined, c: null, A: NaN });
});

console.log(`${pass} passed`);
