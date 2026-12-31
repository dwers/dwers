// Tests for engines/healthy-weight-calculator.js. Run: node tests/healthy-weight-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [CDC] CDC Adult BMI Categories https://www.cdc.gov/bmi/adult-calculator/bmi-categories.html : at 5 ft 9 in, healthy
//        weight is 125 to 168 lb (whole pounds, BMI shown to one decimal).
//  [CN]  Calculator.net BMI https://www.calculator.net/bmi-calculator.html : 5 ft 10 in -> healthy from 128.9 lb.
//  [PY]  python3 with weight = BMI x m², e.g. python3 -c "m=1.75;print(18.5*m*m, 24.9*m*m)" -> 56.656 76.256
// Tolerance: 0.5 lb against CDC whole pounds, 0.05 against Calculator.net, 0.001 against Python.
import assert from 'node:assert/strict';
import { calculate } from '../engines/healthy-weight-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const L = (r, id) => r.lines.find((l) => l.id === id);
const c = (o) => calculate({ units: 'metric', height: 170, heightIn: '', weight: '', ...o });

t('CDC 5 ft 9 in: 125 to 168 lb (PY 125.28 – 168.62)', () => { const r = c({ units: 'imperial', height: 5, heightIn: 9 }); near(L(r, 'low').amount, 125, 0.5, 'low'); near(L(r, 'high').amount, 168, 0.65, 'high'); near(L(r, 'high').amount, 168.616, 0.001, 'high PY'); });
t('CN 5 ft 10 in: lowest healthy weight 128.9 lb', () => near(L(c({ units: 'imperial', height: 5, heightIn: 10 }), 'low').amount, 128.93, 0.05, 'low'));
t('PY 175 cm: 56.66 – 76.26 kg, headline text', () => { const r = c({ height: 175 }); near(L(r, 'low').amount, 56.65625, 0.001, 'low'); near(L(r, 'high').amount, 76.25625, 0.001, 'high'); assert.equal(r.headline.display.text, '56.7 – 76.3 kg'); });
t('PY 170 cm: 53.465 – 71.961 kg; imperial 117.87 – 158.65 lb', () => { const r = c({}); near(L(r, 'low').amount, 53.465, 0.001, 'low'); near(L(r, 'high').amount, 71.961, 0.001, 'high'); const ri = c({ units: 'imperial', height: 170 / 2.54 }); near(L(ri, 'low').amount, 117.8701, 0.001, 'lb low'); near(L(ri, 'high').amount, 158.6468, 0.001, 'lb high'); });
t('PY 5 ft 9 in, 200 lb: BMI 29.53, 31.38 lb above', () => { const r = c({ units: 'imperial', height: 5, heightIn: 9, weight: 200 }); near(L(r, 'bmi').amount, 29.5345, 0.001, 'bmi'); assert.equal(L(r, 'distance').label, 'Above the range by'); near(L(r, 'distance').amount, 31.3838, 0.001, 'above'); });
t('PY 5 ft 9 in, 110 lb: 15.28 lb below', () => { const r = c({ units: 'imperial', height: 5, heightIn: 9, weight: 110 }); assert.equal(L(r, 'distance').label, 'Below the range by'); near(L(r, 'distance').amount, 15.2771, 0.001, 'below'); });
t('PY 160 cm, 80 kg: BMI 31.25, 16.256 kg above', () => { const r = c({ height: 160, weight: 80 }); near(L(r, 'bmi').amount, 31.25, 1e-9, 'bmi'); near(L(r, 'distance').amount, 16.256, 0.001, 'above'); });
t('Within the range: 170 cm, 65 kg', () => assert.equal(L(c({ weight: 65 }), 'distance').text, 'Within the healthy range'));
t('PY very tall 210 cm, 200 kg: top 109.809 kg, 90.191 kg above', () => { const r = c({ height: 210, weight: 200 }); near(L(r, 'high').amount, 109.809, 0.001, 'high'); near(L(r, 'distance').amount, 90.191, 0.001, 'above'); });
t('Weight blank or zero: range only, no distance line', () => { for (const weight of ['', 0]) { const r = c({ weight }); assert.ok(!L(r, 'distance')); assert.ok(!L(r, 'bmi')); } });
t('Blank and zero height give a dash and a message, never throw', () => { for (const o of [{ height: '' }, { height: 0 }]) { const r = c(o); assert.equal(r.headline.display.text, '–'); assert.match(r.summary, /Enter your height/); } assert.doesNotThrow(() => calculate({})); });
t('Notes name the formula and say not medical advice', () => assert.ok(c({}).notes.some((n) => /not medical advice/.test(n) && /BMI x height/.test(n))));

console.log(`${pass} passed`);
