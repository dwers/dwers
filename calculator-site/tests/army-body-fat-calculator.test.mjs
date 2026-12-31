// Tests for engines/army-body-fat-calculator.js. Run: node tests/army-body-fat-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [FAQ] Army ABCP FAQ https://www.army.mil/e2/downloads/rv7/tyf/ABCP_FAQ.pdf : WHtR = waist at navel / height, kept to
//        three decimals with later digits dropped; ".549 is a passing score; .550 is a failing score".
//  [AR]  AR 600-9 Table B-2 https://desmond-doss.tricare.mil/Portals/109/ARN43120-AR_600-9-001-WEB-3.pdf : max body fat
//        men 20/22/24/26%, women 30/32/34/36% for ages 17-20, 21-27, 28-39, 40+; final result to nearest whole percent.
//  [DA]  DA Form 5500 (Jun 2023): abdomen rounded down to nearest 0.5 in, weight to nearest pound.
//  [LA]  Legion Athletics https://legionathletics.com/army-body-fat-calculator : man, abdomen 35 in, 210 lb -> 17.48% (17%);
//        woman, abdomen 30 in, 165 lb -> 26.475% (26%).
//  [PY]  python3, e.g. python3 -c "print(-26.97-0.12*181+1.99*34.5)" -> 19.965 ; python3 -c "import math;print(math.floor(34/69*1000)/1000)" -> 0.492
// Tolerance: 1e-6 (exact formulas).
import assert from 'node:assert/strict';
import { calculate } from '../engines/army-body-fat-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const L = (r, id) => r.lines.find((l) => l.id === id);
const c = (o) => calculate({ units: 'imperial', sex: 'male', age: 25, height: 5, heightIn: 9, waist: 34, weight: 180, ...o });

t('LA man abdomen 35 in, 210 lb -> 17.48%, 17%', () => { const r = c({ waist: 35, weight: 210 }); near(r.bodyFatRaw, 17.48, 1e-6, 'raw'); assert.equal(r.bodyFat, 17); });
t('LA woman abdomen 30 in, 165 lb -> 26.475%, 26%', () => { const r = c({ sex: 'female', waist: 30, weight: 165 }); near(r.bodyFatRaw, 26.475, 1e-6, 'raw'); assert.equal(r.bodyFat, 26); });
t('FAQ 0.549 passes, 0.550 fails: 70 in tall, waist 38.4 -> 0.548 meets; 38.5 -> 0.550 does not; 38.49 -> 0.549 meets', () => {
  assert.equal(c({ height: 70, heightIn: '', waist: 38.4 }).meets, true); near(c({ height: 70, heightIn: '', waist: 38.4 }).whtr, 0.548, 1e-9, 'r');
  const r = c({ height: 70, heightIn: '', waist: 38.5 }); near(r.whtr, 0.55, 1e-9, 'r'); assert.equal(r.meets, false); assert.match(L(r, 'standard').text, /Does not meet/);
  near(c({ height: 70, heightIn: '', waist: 38.49 }).whtr, 0.549, 1e-9, 'trunc'); assert.equal(L(r, 'maxWaist').text, '38.49 in');
});
t('PY 5 ft 9 in, waist 34 -> 0.492 (digits dropped, not rounded)', () => near(c({}).whtr, 0.492, 1e-9, 'r'));
t('FAQ metric: 90 cm waist, 180 cm tall -> 0.500 meets', () => { const r = calculate({ units: 'metric', sex: 'male', age: 30, height: 180, heightIn: '', waist: 90, weight: 80 }); near(r.whtr, 0.5, 1e-9, 'r'); assert.equal(r.meets, true); });
t('DA+PY rounding: abdomen 34.7 -> 34.5 in, 180.6 lb -> 181 lb -> 19.965% -> 20%', () => { const r = c({ waist: 34.7, weight: 180.6 }); near(r.bodyFatRaw, 19.965, 1e-6, 'raw'); assert.equal(r.bodyFat, 20); assert.equal(L(r, 'measured').text, 'Abdomen 34.5 in, weight 181 lb'); });
t('AR max body fat by age and sex', () => {
  for (const [age, sex, mx] of [[17, 'male', 20], [20, 'male', 20], [21, 'male', 22], [27, 'male', 22], [28, 'male', 24], [39, 'male', 24], [40, 'male', 26], [60, 'male', 26], [19, 'female', 30], [25, 'female', 32], [35, 'female', 34], [45, 'female', 36]]) assert.equal(c({ age, sex }).maxBodyFat, mx, `${sex} ${age}`);
});
t('PY+AR woman 28, abdomen 33.2 -> 33 in, 140 lb -> 30.66% -> 31%, within 34%', () => { const r = c({ sex: 'female', age: 28, waist: 33.2, weight: 140 }); assert.equal(r.bodyFat, 31); assert.equal(L(r, 'formerResult').text, 'Within the limit'); });
t('PY very large man 50 in, 300 lb -> 36.53% -> 37%, 15 points over the 22% limit at 25', () => { const r = c({ waist: 50, weight: 300 }); assert.equal(r.bodyFat, 37); assert.equal(L(r, 'formerResult').text, '15 points over'); });
t('Unit switch: 86.36 cm and 81.6466 kg = 34 in and 180 lb -> 19.09% -> 19%', () => { const r = calculate({ units: 'metric', sex: 'male', age: 25, height: 175.26, heightIn: '', waist: 86.36, weight: 81.6466266 }); near(r.bodyFatRaw, 19.09, 1e-6, 'raw'); near(r.whtr, c({}).whtr, 1e-9, 'same ratio'); });
t('Blank and zero inputs give a dash and a message, never throw', () => {
  for (const o of [{ waist: '' }, { waist: 0 }, { weight: '' }, { height: 0 }, { age: '' }]) { const r = c(o); assert.equal(r.headline.display.text, '–'); assert.match(r.summary, /Enter your/); }
  assert.doesNotThrow(() => calculate({}));
});
t('Notes say the tape test was replaced, and not medical advice', () => { const n = c({}).notes.join(' '); assert.match(n, /2026-13/); assert.match(n, /not medical advice/); });

console.log(`${pass} passed`);
