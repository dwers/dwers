// Tests for engines/calorie-calculator.js. Run: node tests/calorie-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [CN]  Calculator.net BMR Calculator https://www.calculator.net/bmr-calculator.html : male 25, 5 ft 10 in, 160 lb,
//        Mifflin-St Jeor; daily calories sedentary 2,060, exercise 1-3x/week 2,361, daily/intense 3-4x 2,661,
//        intense 6-7x 2,962, very intense daily 3,262 (factors 1.2, 1.375, 1.55, 1.725, 1.9).
//  [HH]  Harvard Health https://www.health.harvard.edu/staying-healthy/calorie-counting-made-easy : 500-1,000 kcal a day
//        below maintenance for 1-2 lb a week; not below 1,200 (women) / 1,500 (men) without supervision.
//  [PY]  python3 with the same equations, e.g. python3 -c "print((600+6.25*165-150-161)*1.2-0.5*3500/0.45359237/7)" -> 1033.144
// Tolerance: 0.5 kcal for page values rounded to whole kcal, 0.01 kcal for Python values.
import assert from 'node:assert/strict';
import { calculate } from '../engines/calorie-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const L = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const c = (o) => calculate({ units: 'metric', sex: 'male', age: 30, height: 170, heightIn: '', weight: 70, activity: 'light', ...o });
const cn = (activity) => c({ units: 'imperial', age: 25, height: 5, heightIn: 10, weight: 160, activity });

t('CN sedentary 2,060', () => near(cn('sedentary').headline.amount, 2060, 0.5, 'kcal'));
t('CN light 2,361', () => near(cn('light').headline.amount, 2361, 0.5, 'kcal'));
t('CN moderate (1.55) 2,661', () => near(cn('moderate').headline.amount, 2661, 0.5, 'kcal'));
t('CN very active (1.725) 2,962', () => near(cn('very').headline.amount, 2962, 0.5, 'kcal'));
t('CN extra active (1.9) 3,262', () => near(cn('extra').headline.amount, 3262, 0.5, 'kcal'));
t('HH imperial: lose 1 lb a week = maintenance - 500, 2 lb = - 1,000; gain 0.5 lb = + 250', () => {
  const r = cn('light'); near(L(r, 'lose_1'), L(r, 'maintain') - 500, 1e-9, '1 lb'); near(L(r, 'lose_2'), L(r, 'maintain') - 1000, 1e-9, '2 lb'); near(L(r, 'gain_0_5'), L(r, 'maintain') + 250, 1e-9, 'gain');
});
t('PY woman 30, 165 cm, 60 kg, sedentary: 1,584.3; lose 0.5 kg 1,033.1; lose 1 kg 482.0 flagged; gain 0.25 kg 1,859.9', () => {
  const r = c({ sex: 'female', height: 165, weight: 60, activity: 'sedentary' });
  near(r.headline.amount, 1584.3, 0.01, 'maint'); near(L(r, 'lose_0_5'), 1033.144, 0.01, '0.5'); near(L(r, 'lose_1'), 481.989, 0.01, '1'); near(L(r, 'gain_0_25'), 1859.878, 0.01, 'gain');
  assert.ok(r.table.rows.find((x) => x[0].startsWith('Lose 0.5 kg'))[0].endsWith('*'), '1,033 < 1,200 flagged'); assert.ok(r.notes.some((n) => /^\* .*1,200/.test(n)));
});
t('PY man 35, 180 cm, 80 kg, moderate: 2,720.25; lose 1 kg 1,617.9, nothing below 1,500 flagged', () => {
  const r = c({ age: 35, height: 180, weight: 80, activity: 'moderate' }); near(r.headline.amount, 2720.25, 0.01, 'maint'); near(L(r, 'lose_1'), 1617.939, 0.01, '1 kg');
  assert.ok(!r.table.rows.some((x) => x[0].endsWith('*')));
});
t('PY very large man 40, 200 cm, 250 kg, extra: 6,754.5', () => near(c({ age: 40, height: 200, weight: 250, activity: 'extra' }).headline.amount, 6754.5, 0.01, 'maint'));
t('Table has maintain + 3 lose + 3 gain rows', () => assert.equal(c({}).table.rows.length, 7));
t('Blank and zero inputs give a dash and a message, never throw', () => {
  for (const o of [{ weight: '' }, { weight: 0 }, { age: '' }, { height: 0 }]) { const r = c(o); assert.equal(r.headline.display.text, '–'); assert.match(r.summary, /Enter your/); }
  assert.doesNotThrow(() => calculate({}));
});
t('Notes carry the supervision floor, formula and not-medical-advice line', () => { const n = c({}).notes.join(' '); assert.match(n, /1,500/); assert.match(n, /not medical advice/); assert.match(n, /Mifflin-St Jeor/); });

console.log(`${pass} passed`);
