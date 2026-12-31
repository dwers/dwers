// Tests for engines/tdee-calculator.js. Run: node tests/tdee-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [CN]  Calculator.net BMR Calculator https://www.calculator.net/bmr-calculator.html : male 25, 5 ft 10 in, 160 lb,
//        Mifflin-St Jeor BMR 1,717; daily calories 2,060 (1.2), 2,361 (1.375), 2,661 (1.55), 2,962 (1.725), 3,262 (1.9).
//  [PY]  python3 with the published equations, e.g.
//        python3 -c "print((447.593+9.247*60+3.098*165-4.330*30)*1.55)" -> 2144.709
//        python3 -c "print((370+21.6*80*.85)*1.725)" -> 3171.93
// Tolerance: 0.5 kcal for page values rounded to whole kcal, 0.01 kcal for Python values.
import assert from 'node:assert/strict';
import { calculate } from '../engines/tdee-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const L = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const c = (o) => calculate({ units: 'metric', sex: 'male', age: 30, height: 170, heightIn: '', weight: 70, activity: 'light', formula: 'mifflin', bodyFat: '', ...o });
const cn = (o) => c({ units: 'imperial', age: 25, height: 5, heightIn: 10, weight: 160, ...o });

t('CN BMR 1,717 and all five levels in lines', () => {
  const r = cn({}); near(L(r, 'bmr'), 1717, 0.5, 'bmr');
  for (const [id, kcal] of [['sedentary', 2060], ['light', 2361], ['moderate', 2661], ['very', 2962], ['extra', 3262]]) near(L(r, id), kcal, 0.5, id);
});
t('CN headline follows the chosen level (very active 2,962)', () => near(cn({ activity: 'very' }).headline.amount, 2962, 0.5, 'tdee'));
t('CN table: 5 rows, extra active shows 3,262, chosen row marked', () => { const r = cn({ activity: 'extra' }); assert.equal(r.table.rows.length, 5); assert.equal(r.table.rows[4][3], '3,262'); assert.match(r.table.rows[4][0], /\(you\)/); });
t('PY revised H-B woman 30, 165 cm, 60 kg, moderate -> 2,144.71', () => near(c({ sex: 'female', height: 165, weight: 60, activity: 'moderate', formula: 'harris' }).headline.amount, 2144.709, 0.01, 'tdee'));
t('PY Katch-McArdle 80 kg, 15% fat, very active -> 3,171.93', () => near(c({ weight: 80, bodyFat: 15, formula: 'katch', activity: 'very' }).headline.amount, 3171.93, 0.01, 'tdee'));
t('PY Mifflin woman 40, 5 ft 5 in, 150 lb, sedentary -> 1,621.52', () => near(c({ units: 'imperial', sex: 'female', age: 40, height: 5, heightIn: 5, weight: 150, activity: 'sedentary' }).headline.amount, 1621.516, 0.01, 'tdee'));
t('PY very large man 40, 200 cm, 250 kg, extra: weekly 47,281.5', () => near(L(c({ age: 40, height: 200, weight: 250, activity: 'extra' }), 'weekly'), 47281.5, 0.01, 'weekly'));
t('Unit switch: 177.8 cm / 72.57 kg metric = 5 ft 10 in / 160 lb imperial', () => near(c({ age: 25, height: 177.8, weight: 160 * 0.45359237 }).headline.amount, cn({}).headline.amount, 1e-6, 'same'));
t('Katch without body fat asks for it', () => assert.match(c({ formula: 'katch' }).summary, /body fat/));
t('Blank and zero inputs give a dash and a message, never throw', () => {
  for (const o of [{ weight: '' }, { weight: 0 }, { age: '' }, { height: 0 }]) { const r = c(o); assert.equal(r.headline.display.text, '–'); assert.match(r.summary, /Enter your/); }
  assert.doesNotThrow(() => calculate({}));
});
t('Notes name the formula and say not medical advice', () => assert.ok(c({}).notes.some((n) => /not medical advice/.test(n) && /Mifflin-St Jeor/.test(n))));

console.log(`${pass} passed`);
