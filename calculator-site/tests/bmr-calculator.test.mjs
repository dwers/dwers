// Tests for engines/bmr-calculator.js. Run: node tests/bmr-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [CN]  Calculator.net BMR Calculator https://www.calculator.net/bmr-calculator.html : default (male, 25, 5 ft 10 in,
//        160 lb, Mifflin-St Jeor) -> BMR 1,717 Calories/day.
//  [GRX] GlobalRPh revised Harris-Benedict page https://globalrph.com/medcalcs/harris-benedict-equation-updated-basal-metabolic-rate/
//        gives the coefficients only (no worked example); the two H-B values below were worked in python3:
//        python3 -c "print(447.593+9.247*60+3.098*165-4.330*30)" -> 1383.683 ; python3 -c "print(88.362+13.397*80+4.799*180-5.677*35)" -> 1825.247
//  [PY]  python3 with the published equations, e.g.
//        python3 -c "print(600+6.25*165-150-161)" -> 1320.25 ; python3 -c "print(370+21.6*80*0.85)" -> 1838.8
// Tolerance: 0.5 kcal (equations are exact; page values rounded to whole or 0.1 kcal).
import assert from 'node:assert/strict';
import { calculate } from '../engines/bmr-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const L = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const c = (o) => calculate({ units: 'metric', sex: 'male', age: 30, height: 170, heightIn: '', weight: 70, formula: 'mifflin', bodyFat: '', ...o });

t('CN male 25, 5 ft 10 in, 160 lb, Mifflin -> 1,717', () => near(c({ units: 'imperial', age: 25, height: 5, heightIn: 10, weight: 160 }).headline.amount, 1717, 0.5, 'bmr'));
t('GRX+PY revised H-B woman 30, 165 cm, 60 kg -> 1,383.7', () => near(c({ sex: 'female', age: 30, height: 165, weight: 60, formula: 'harris' }).headline.amount, 1383.683, 0.1, 'bmr'));
t('GRX+PY revised H-B man 35, 180 cm, 80 kg -> 1,825.2', () => near(c({ age: 35, height: 180, weight: 80, formula: 'harris' }).headline.amount, 1825.247, 0.1, 'bmr'));
t('PY Mifflin woman 30, 165 cm, 60 kg -> 1,320.25 (and H-B line 1,383.7)', () => { const r = c({ sex: 'female', height: 165, weight: 60 }); near(r.headline.amount, 1320.25, 0.01, 'bmr'); near(L(r, 'harris'), 1383.683, 0.01, 'hb line'); });
t('PY Katch-McArdle 80 kg, 15% fat -> 1,838.8, lean 68 kg', () => { const r = c({ weight: 80, formula: 'katch', bodyFat: 15 }); near(r.headline.amount, 1838.8, 0.01, 'bmr'); near(L(r, 'lean'), 68, 1e-9, 'lean'); });
t('PY Katch-McArdle imperial 200 lb, 25% fat -> 1,839.6 (age/height not needed)', () => near(c({ units: 'imperial', weight: 200, formula: 'katch', bodyFat: 25, height: '', age: '' }).headline.amount, 1839.639, 0.01, 'bmr'));
t('PY revised H-B imperial woman 50, 5 ft 4 in, 140 lb -> 1,321.9', () => near(c({ units: 'imperial', sex: 'female', age: 50, height: 5, heightIn: 4, weight: 140, formula: 'harris' }).headline.amount, 1321.915, 0.01, 'bmr'));
t('PY very large man 40, 200 cm, 250 kg -> 3,555', () => near(c({ age: 40, height: 200, weight: 250 }).headline.amount, 3555, 0.01, 'bmr'));
t('Katch-McArdle without body fat asks for it', () => { const r = c({ formula: 'katch' }); assert.equal(r.headline.display.text, '–'); assert.match(r.summary, /body fat/); });
t('Blank and zero inputs give a dash and a message, never throw', () => {
  for (const o of [{ weight: '' }, { weight: 0 }, { height: '' }, { age: 0 }, { weight: 'x' }]) { const r = c(o); assert.equal(r.headline.display.text, '–'); assert.match(r.summary, /Enter your/); }
  assert.doesNotThrow(() => calculate({}));
});
t('Notes name the formula and say not medical advice', () => assert.ok(c({}).notes.some((n) => /not medical advice/.test(n) && /Mifflin-St Jeor/.test(n))));

console.log(`${pass} passed`);
