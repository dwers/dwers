// Tests for engines/bmi-calculator.js. Run: node tests/bmi-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [CDC] CDC Adult BMI Categories https://www.cdc.gov/bmi/adult-calculator/bmi-categories.html : for 5 ft 9 in,
//        124 lb or less underweight; 125-168 lb healthy; 169-202 overweight; 203-236 class 1; 237-270 class 2; 271+ class 3.
//  [CN]  Calculator.net BMI Calculator https://www.calculator.net/bmi-calculator.html : 5 ft 10 in, 160 lb -> BMI 23.0,
//        BMI Prime 0.92, healthy weight from 128.9 lb.
//  [PY]  python3 with BMI = kg / m², 1 lb = 0.45359237 kg, 1 in = 2.54 cm, e.g.
//        python3 -c "print(70/1.75**2)"  -> 22.857 ; python3 -c "print(24.9*(70*2.54/100)**2/0.45359237)" -> 173.539
// Tolerance: 0.01 BMI, 0.05 kg/lb (exact formula, display rounding only).
import assert from 'node:assert/strict';
import { calculate } from '../engines/bmi-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const L = (r, id) => r.lines.find((l) => l.id === id);
const imp = (ft, inch, lb) => calculate({ units: 'imperial', height: ft, heightIn: inch, weight: lb });
const met = (cm, kg) => calculate({ units: 'metric', height: cm, heightIn: '', weight: kg });

t('CN 5 ft 10 in, 160 lb -> BMI 23.0, Prime 0.92, healthy from 128.9 lb', () => {
  const r = imp(5, 10, 160); near(r.headline.amount, 22.957, 0.01, 'bmi'); assert.equal(L(r, 'prime').text, '0.92');
  near(L(r, 'healthyLow').amount, 128.93, 0.05, 'low'); near(L(r, 'healthyHigh').amount, 173.54, 0.05, 'high (PY 24.9 x h²)');
  assert.equal(L(r, 'category').text, 'Healthy weight');
});
t('CDC 5 ft 9 in weight table: every boundary lands in the CDC category', () => {
  const exp = [[124, 'Underweight'], [125, 'Healthy weight'], [168, 'Healthy weight'], [169, 'Overweight'], [202, 'Overweight'], [203, 'Obesity class 1'], [236, 'Obesity class 1'], [237, 'Obesity class 2'], [270, 'Obesity class 2'], [271, 'Obesity class 3 (severe)']];
  for (const [lb, cat] of exp) assert.equal(L(imp(5, 9, lb), 'category').text, cat, `${lb} lb`);
});
t('PY metric 175 cm, 70 kg -> 22.86', () => { const r = met(175, 70); near(r.headline.amount, 22.857, 0.01, 'bmi'); assert.equal(r.headline.display.unit, 'kg/m²'); });
t('PY underweight 180 cm, 50 kg -> 15.43, gain 9.9 kg', () => { const r = met(180, 50); near(r.headline.amount, 15.432, 0.01, 'bmi'); assert.equal(L(r, 'gap').text, 'Gain 9.9 kg to reach BMI 18.5'); });
t('PY obesity 165 cm, 150 kg -> 55.10, range 50.4-67.8 kg, lose 82.2 kg', () => {
  const r = met(165, 150); near(r.headline.amount, 55.096, 0.01, 'bmi'); assert.equal(L(r, 'range').text, '50.4 – 67.8 kg'); assert.equal(L(r, 'gap').text, 'Lose 82.2 kg to reach BMI 24.9'); assert.equal(L(r, 'category').text, 'Obesity class 3 (severe)');
});
t('Unit switch: 69 in total typed in the feet box = 5 ft 9 in', () => { near(imp(69, 0, 169).headline.amount, imp(5, 9, 169).headline.amount, 1e-9, 'same'); });
t('Metres typed in the cm box are read as metres', () => near(met(1.75, 70).headline.amount, 22.857, 0.01, 'bmi'));
t('Very large 200 cm, 400 kg -> 100.0 with a check-units note', () => { const r = met(200, 400); near(r.headline.amount, 100, 1e-9, 'bmi'); assert.ok(r.notes.some((n) => /check the numbers/.test(n))); });
t('Blank and zero inputs give a dash and a message, never throw', () => {
  for (const v of [{}, { units: 'metric', height: '', weight: '' }, { units: 'metric', height: 0, weight: 70 }, { units: 'imperial', height: 5, heightIn: 9, weight: 0 }, { height: 'abc', weight: 70 }]) {
    const r = calculate(v); assert.equal(r.headline.display.text, '–'); assert.ok(/Enter your/.test(r.summary));
  }
});
t('Result names the formula and says it is not medical advice', () => assert.ok(met(175, 70).notes.some((n) => /not medical advice/.test(n) && /BMI = weight/.test(n))));

console.log(`${pass} passed`);
