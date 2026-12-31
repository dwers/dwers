// Tests for engines/gfr-calculator.js. Run: node tests/gfr-calculator.test.mjs
// Equation from NKF https://www.kidney.org/professionals/ckd-epi-creatinine-equation-2021 and NIDDK (opened 2026-12-31):
//   eGFR = 142 x min(Scr/k,1)^a x max(Scr/k,1)^-1.200 x 0.9938^Age x 1.012 [female]; k 0.7/0.9; a -0.241/-0.302; umol/L / 88.4.
// Categories from NKF How to classify CKD https://www.kidney.org/how-to-classify-ckd : G1 >=90, G2 60-89, G3a 45-59,
//   G3b 30-44, G4 15-29, G5 <15.
// Expected eGFR from a separate python3 computation:
//   python3 -c "def e(scr,age,fem): k=0.7 if fem else 0.9; a=-0.241 if fem else -0.302; x=scr/k; return 142*min(x,1)**a*max(x,1)**-1.2*0.9938**age*(1.012 if fem else 1)
//   print(e(0.8,50,1))"   (same function for each case; value in each line)
// Tolerance 1e-9.
import assert from 'node:assert/strict';
import { calculate } from '../engines/gfr-calculator.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const near = (a, b, msg) => assert.ok(Math.abs(a - b) <= 1e-9, `${msg}: got ${a}, expected ${b}`);
const L = (r, id) => r.lines.find((l) => l.id === id) || {};
const run = (o) => calculate({ scr: 1, unit: 'mgdl', age: 50, sex: 'female', ...o });
const c = (name, o, egfr, stage) => t(name, () => { const r = run(o); near(r.headline.amount, egfr, 'eGFR'); assert.equal(L(r, 'stage').text.split(':')[0], stage); });

c('woman 50, 0.8 mg/dL -> 89.707 (rounds to 90, G1)', { scr: 0.8 }, 89.70737342385397, 'G1');
c('man 60, 1.5 mg/dL -> 52.967 (G3a)', { scr: 1.5, age: 60, sex: 'male' }, 52.96748952995523, 'G3a');
c('woman 50, 1.0 mg/dL -> 68.633 (G2)', {}, 68.63349665880087, 'G2');
c('man 50, 1.0 mg/dL -> 91.691 (G1, sex switch)', { sex: 'male' }, 91.6914786098333, 'G1');
c('woman 25, 0.5 mg/dL (below k) -> 133.401', { scr: 0.5, age: 25 }, 133.40144188341029, 'G1');
c('woman 40 at k = 0.7 -> 112.054', { scr: 0.7, age: 40 }, 112.05430679879757, 'G1');
c('man 40 at k = 0.9 -> 110.726', { scr: 0.9, age: 40, sex: 'male' }, 110.72559960355491, 'G1');
c('man 65, 150 umol/L (unit switch) -> 44.284 (rounds to 44, G3b)', { scr: 150, unit: 'umol', age: 65, sex: 'male' }, 44.284023185641125, 'G3b');
c('woman 50, 71 umol/L -> 89.283 (G2)', { scr: 71, unit: 'umol' }, 89.28301035218178, 'G2');
c('man 18, 88.4 umol/L = 1.00 mg/dL -> 111.882', { scr: 88.4, unit: 'umol', age: 18, sex: 'male' }, 111.8822570705995, 'G1');
c('woman 45, 1.2 mg/dL -> 56.888 (G3a)', { scr: 1.2, age: 45 }, 56.88839328971158, 'G3a');
c('woman 80, 2.0 mg/dL -> 24.790 (G4)', { scr: 2, age: 80 }, 24.789621903514668, 'G4');
c('man 70, 3.0 mg/dL -> 21.665 (G4)', { scr: 3, age: 70, sex: 'male' }, 21.665230738766848, 'G4');
c('very high creatinine: woman 55, 8.0 mg/dL -> 5.487 (G5)', { scr: 8, age: 55 }, 5.4868501953234725, 'G5');
t('category uses the rounded eGFR (NKF bands are whole numbers)', () => { assert.equal(run({ scr: 0.8 }).headline.display.amount, 90); });
t('blank/zero creatinine, blank age, under 18, over 120 give a message', () => {
  for (const o of [{ scr: '' }, { scr: 0 }, { age: '' }, { age: 17 }, { age: 130 }, { scr: 'x' }]) { const r = run(o); assert.equal(r.headline.display.text, '–'); assert.ok(r.summary.length > 10); }
});
t('unit mix-up hint: 90 entered as mg/dL', () => assert.ok(run({ scr: 90 }).notes.some((n) => /µmol\/L/.test(n))));
t('not medical advice note', () => assert.ok(run({}).notes.some((n) => /not medical advice/.test(n))));

console.log(`${pass} passed`);
