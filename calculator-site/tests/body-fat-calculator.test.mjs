// Tests for engines/body-fat-calculator.js. Run: node tests/body-fat-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [LT]  LibreTexts, The U.S. Navy body fat estimation formula (worked example): man, abdomen 31 in, neck 17 in,
//        height 70 in -> about 6.1% body fat.
//        https://med.libretexts.org/Courses/Irvine_Valley_College/Physiology_Labs_at_Home/03%3A_Anthropometrics/3.02%3A_Part_B-_Circumference_Measures/3.2.04%3A_Part_B4-_The_U.S._Navy_body_fat_estimation_formula
//  [CN]  Calculator.net Body Fat https://www.calculator.net/body-fat-calculator.html default result: Navy 15.3%, Fitness,
//        fat mass 23.2 lb, lean 128.8 lb, BMI method 15.4%. The page text did not list its inputs; male, 25, 152 lb,
//        5 ft 10.5 in, neck 16 in, waist 34 in reproduce all four numbers (python check below).
//  [PY]  python3 with the published equations, e.g.
//        python3 -c "import math;L=math.log10;print(163.205*L(30+40-13.5)-97.684*L(64)-78.387)" -> 31.121
// Tolerance: 0.05 percentage points / 0.05 lb against page values rounded to 0.1; 0.001 against Python.
import assert from 'node:assert/strict';
import { calculate, aceCategory } from '../engines/body-fat-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const L = (r, id) => r.lines.find((l) => l.id === id);
const c = (o) => calculate({ units: 'metric', sex: 'male', height: 178, heightIn: '', neck: 38, waist: 85, hip: '', weight: 75, age: '', ...o });

t('LT man 31 in waist, 17 in neck, 70 in tall -> 6.1%', () => near(c({ units: 'imperial', height: 70, waist: 31, neck: 17, weight: 160 }).headline.amount, 6.106, 0.005, 'bf'));
t('CN default: 15.3% Fitness, fat 23.2 lb, lean 128.8 lb, BMI method 15.4%', () => {
  const r = c({ units: 'imperial', height: 5, heightIn: 10.5, neck: 16, waist: 34, weight: 152, age: 25 });
  near(r.headline.amount, 15.3, 0.05, 'navy'); assert.equal(L(r, 'category').text, 'Fitness');
  near(L(r, 'fatMass').amount, 23.2, 0.05, 'fat'); near(L(r, 'leanMass').amount, 128.8, 0.05, 'lean'); near(L(r, 'bmiMethod').amount, 15.4, 0.05, 'deurenberg');
});
t('PY metric man 178 cm, neck 38, waist 85, 75 kg, 30 -> 16.49%, Deurenberg 19.11%', () => {
  const r = c({ age: 30 }); near(r.headline.amount, 16.4907, 0.001, 'navy'); near(L(r, 'bmiMethod').amount, 19.1055, 0.001, 'bmi est'); assert.equal(L(r, 'category').text, 'Fitness');
});
t('PY metric woman 165 cm, waist 75, hip 100, neck 33, 60 kg, 40 -> 29.74% Average, fat 17.84 kg, Deurenberg 30.25%', () => {
  const r = c({ sex: 'female', height: 165, waist: 75, hip: 100, neck: 33, weight: 60, age: 40 });
  near(r.headline.amount, 29.7394, 0.001, 'navy'); near(L(r, 'fatMass').amount, 17.8436, 0.001, 'fat'); near(L(r, 'bmiMethod').amount, 30.2463, 0.001, 'bmi est'); assert.equal(L(r, 'category').text, 'Average');
});
t('PY imperial woman 5 ft 4 in, waist 30, hip 40, neck 13.5 -> 31.12% Average', () => {
  const r = c({ units: 'imperial', sex: 'female', height: 5, heightIn: 4, waist: 30, hip: 40, neck: 13.5, weight: 150 }); near(r.headline.amount, 31.1212, 0.001, 'navy'); assert.equal(L(r, 'category').text, 'Average');
});
t('Unit switch: metric cm give the same Navy % as the same lengths in inches', () => near(c({ height: 70 * 2.54, waist: 31 * 2.54, neck: 17 * 2.54 }).headline.amount, 6.106, 0.005, 'bf'));
t('PY large waist man 50 in, neck 17, 70 in -> 38.13% Obese', () => { const r = c({ units: 'imperial', height: 70, waist: 50, neck: 17, weight: 260 }); near(r.headline.amount, 38.1349, 0.001, 'bf'); assert.equal(L(r, 'category').text, 'Obese'); });
t('ACE bands (calculator.net/ACE table): man 5.5% essential, 13.9 athletes; woman 24.9 fitness, 32 obese', () => {
  assert.equal(aceCategory(5.5, true), 'Essential fat'); assert.equal(aceCategory(13.9, true), 'Athletes'); assert.equal(aceCategory(24.9, false), 'Fitness'); assert.equal(aceCategory(32, false), 'Obese'); assert.equal(aceCategory(1.5, true), 'Below essential fat');
});
t('Woman without hip, and neck larger than waist, give a message', () => {
  assert.match(c({ sex: 'female' }).summary, /hip/); assert.match(c({ waist: 30, neck: 38 }).summary, /larger than your neck/);
});
t('Blank and zero inputs give a dash and a message, never throw', () => {
  for (const o of [{ waist: '' }, { waist: 0 }, { neck: '' }, { height: 0 }, { weight: '' }]) { const r = c(o); assert.equal(r.headline.display.text, '–'); assert.match(r.summary, /Enter your/); }
  assert.doesNotThrow(() => calculate({}));
});
t('Notes name the formulas and say not medical advice', () => assert.ok(c({}).notes.some((n) => /not medical advice/.test(n) && /US Navy/.test(n) && /Deurenberg/.test(n))));

console.log(`${pass} passed`);
