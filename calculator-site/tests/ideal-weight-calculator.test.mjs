// Tests for engines/ideal-weight-calculator.js. Run: node tests/ideal-weight-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [CN]  Calculator.net Ideal Weight https://www.calculator.net/ideal-weight-calculator.html default result (a man 5 ft 10 in,
//        which reproduces every figure): Robinson 156.5 lb, Miller 155.0 lb, Devine 160.9 lb, Hamwi 165.3 lb (its rounded
//        48 kg + 2.7 kg form), healthy BMI range starting 128.9 lb.
//  [IHJ] Indian Heart Journal 2014 Table 5 https://pmc.ncbi.nlm.nih.gov/articles/PMC4297876/table/tbl5 : Hamwi rule,
//        men 106 lb + 6 lb per inch over 5 ft, women 100 lb + 5 lb per inch -> man 5 ft 10 in = 166 lb.
//  [PAI] Pai & Paloucek 2000 (link in META): Devine, Robinson, Miller coefficients; below 5 ft subtract per inch.
//  [PY]  python3, e.g. python3 -c "d=165/2.54-60;print(49+1.7*d, 45.5+2.3*d)" -> 57.433 56.909
// Tolerance: 0.05 lb/kg against page values shown to 0.1; 0.001 against Python.
import assert from 'node:assert/strict';
import { calculate } from '../engines/ideal-weight-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const L = (r, id) => r.lines.find((l) => l.id === id);
const c = (o) => calculate({ units: 'metric', sex: 'male', height: 170, heightIn: '', ...o });
const man510 = () => c({ units: 'imperial', height: 5, heightIn: 10 });

t('CN man 5 ft 10 in: Robinson 156.5, Miller 155.0, Devine 160.9 lb', () => { const r = man510(); near(L(r, 'robinson').amount, 156.5, 0.05, 'rob'); near(L(r, 'miller').amount, 155.0, 0.05, 'mil'); near(L(r, 'devine').amount, 160.9, 0.05, 'dev'); });
t('IHJ Hamwi man 5 ft 10 in = 166 lb (CN rounded kg form gives 165.3)', () => near(L(man510(), 'hamwi').amount, 166, 1e-9, 'hamwi'));
t('CN healthy BMI range for 5 ft 10 in starts at 128.9 lb; top at 24.9 = 173.5 lb (PY)', () => assert.equal(L(man510(), 'bmiRange').text, '128.9 – 173.5 lb'));
t('PY man 5 ft 10 in metric output: 71.0 / 70.3 / 73.0 / 75.30 kg; headline 70.3 – 75.3 kg', () => {
  const r = c({ height: 177.8 }); near(L(r, 'robinson').amount, 71, 1e-9, 'rob'); near(L(r, 'miller').amount, 70.3, 1e-9, 'mil'); near(L(r, 'devine').amount, 73, 1e-9, 'dev'); near(L(r, 'hamwi').amount, 75.2963, 0.001, 'ham');
  assert.equal(r.headline.display.text, '70.3 – 75.3 kg');
});
t('PY woman 165 cm: Robinson 57.433, Miller 59.846, Devine 56.909, Hamwi 56.610 kg; BMI 50.4 – 67.8 kg', () => {
  const r = c({ sex: 'female', height: 165 }); near(L(r, 'robinson').amount, 57.4331, 0.001, 'rob'); near(L(r, 'miller').amount, 59.8465, 0.001, 'mil'); near(L(r, 'devine').amount, 56.9094, 0.001, 'dev'); near(L(r, 'hamwi').amount, 56.6098, 0.001, 'ham');
  assert.equal(L(r, 'bmiRange').text, '50.4 – 67.8 kg');
});
t('PAI below 5 ft: woman 4 ft 10 in subtracts per inch: Robinson 45.6, Miller 50.38, Devine 40.9 kg, with a note', () => {
  const r = c({ sex: 'female', units: 'imperial', height: 4, heightIn: 10 }); near(L(r, 'robinson').amount * 0.45359237, 45.6, 0.001, 'rob'); near(L(r, 'miller').amount * 0.45359237, 50.38, 0.001, 'mil'); near(L(r, 'devine').amount * 0.45359237, 40.9, 0.001, 'dev');
  assert.ok(r.notes.some((n) => /5 ft/.test(n)));
});
t('PY tall man 200 cm: Robinson 87.606, Miller 82.624, Devine 93.102, Hamwi 99.083 kg', () => { const r = c({ height: 200 }); near(L(r, 'robinson').amount, 87.6063, 0.001, 'r'); near(L(r, 'miller').amount, 82.6236, 0.001, 'm'); near(L(r, 'devine').amount, 93.1024, 0.001, 'd'); near(L(r, 'hamwi').amount, 99.0831, 0.001, 'h'); });
t('Unit switch: 70 typed in the feet box = 5 ft 10 in', () => near(c({ units: 'imperial', height: 70 }).headline.amount, man510().headline.amount, 1e-9, 'same'));
t('Blank and zero height give a dash and a message, never throw', () => { for (const o of [{ height: '' }, { height: 0 }, { height: 'x' }]) { const r = c(o); assert.equal(r.headline.display.text, '–'); assert.match(r.summary, /Enter your height/); } assert.doesNotThrow(() => calculate({})); });
t('Notes name the formulas and say not medical advice', () => assert.ok(c({}).notes.some((n) => /not medical advice/.test(n) && /Devine/.test(n))));

console.log(`${pass} passed`);
