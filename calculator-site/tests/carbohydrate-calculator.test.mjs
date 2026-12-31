// Tests for engines/carbohydrate-calculator.js. Run: node tests/carbohydrate-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [CC]  Cleveland Clinic https://health.clevelandclinic.org/how-many-carbs-to-eat-to-lose-weight :
//        "if you follow a 2,000-calorie diet, you'd want 225 to 325 grams of carbohydrates".
//  [AMDR] 45-65%, RDA 130 g: https://www.nationalacademies.org/news/report-offers-new-eating-and-physical-activity-targets-to-reduce-chronic-disease-risk
//  [PY] python3 -c "for c in (2000,2500,1800,800,1200,10000): print(c, c*.45/4, c*.65/4, c*.5/4, c*.6/4)"
//       -> 2500 281.25 406.25 312.5 375 | 1800 202.5 292.5 225 270 | 800 90 130 100 120 | 1200 135 195 150 180 | 10000 1125 1625 1250 1500
//       python3 -c "import math; print(math.ceil(130*4/1000*100), 1000*.45/4, 1000*.65/4)" -> 52 112.5 162.5
// Tolerance 0.001 g.
import assert from 'node:assert/strict';
import { calculate } from '../engines/carbohydrate-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => r.lines.find((l) => l.id === id) || { amount: NaN };
const calc = (o) => calculate({ calories: 2000, share: 50, ...o });
const c = (name, o, lo, hi, target) => t(name, () => { const r = calc(o); near(line(r, 'low').amount, lo, 0.001, 'low'); near(line(r, 'high').amount, hi, 0.001, 'high'); near(r.headline.amount, target, 0.001, 'target'); });

c('CC 2,000 kcal -> 225-325 g; 50% -> 250 g', {}, 225, 325, 250);
t('CC range text 225–325 g a day', () => assert.equal(line(calc({}), 'range').text, '225–325 g a day'));
c('PY 2,500 kcal at 60% -> 281.25-406.25, 375 g', { calories: 2500, share: 60 }, 281.25, 406.25, 375);
c('PY 1,800 kcal at 50% -> 202.5-292.5, 225 g', { calories: 1800 }, 202.5, 292.5, 225);
c('PY 1,200 kcal at 60% -> 135-195, 180 g', { calories: 1200, share: 60 }, 135, 195, 180);
c('PY very large 10,000 kcal at 50% -> 1,125-1,625, 1,250 g', { calories: 10000 }, 1125, 1625, 1250);
c('PY share 30% is raised to 45%: 2,000 kcal -> 225 g', { share: 30 }, 225, 325, 225);
t('PY 1,000 kcal at 50% (125 g) is under the 130 g RDA; 52% reaches it', () => { const r = calc({ calories: 1000 }); near(r.headline.amount, 125, 0.001, 't'); assert.ok(r.notes.some((n) => /at least 52%/.test(n))); });
t('PY 800 kcal: 65% = exactly 130 g, no "even 65%" note; 700 kcal gets it', () => {
  const r = calc({ calories: 800 }); near(line(r, 'high').amount, 130, 0.001, 'hi'); assert.ok(!r.notes.some((n) => /Even 65%/.test(n)));
  assert.ok(calc({ calories: 700 }).notes.some((n) => /Even 65%/.test(n)));
});
t('Zero, blank, absurd calories -> friendly message', () => { for (const x of [0, '', undefined]) assert.equal(calc({ calories: x }).headline.display.text, '–'); assert.match(calc({ calories: 50000 }).summary, /20,000/); });
t('Blank share falls back to 50%; note says not medical advice', () => { const r = calc({ share: '' }); near(r.headline.amount, 250, 0.001, 't'); assert.match(r.notes[0], /not medical advice/); });

console.log(`${pass} passed`);
