// Tests for engines/macro-calculator.js. Run: node tests/macro-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [MSJ] Mifflin-St Jeor equations, PubMed 2305711 https://pubmed.ncbi.nlm.nih.gov/2305711/ :
//        men 10W + 6.25H - 5A + 5, women 10W + 6.25H - 5A - 161.
//  [FAO] PAL 1.40 / 1.53 / 1.76 / 2.25, https://www.fao.org/3/y5686e/y5686e07.htm
//  [ML]  -500 kcal a day to lose weight, https://medlineplus.gov/ency/patientinstructions/000892.htm
//  [CFR] 4/4/9 kcal per gram, https://www.law.cornell.edu/cfr/text/21/101.9
//  Expected values worked in python3 with this one-liner (output pasted next to each case):
//  python3 -c "def m(kg,cm,age,male,pal,adj,p,c,f):
//    r=10*kg+6.25*cm-5*age+(5 if male else -161); t=r*pal+adj; return r,t,t*p/400,t*c/400,t*f/900"
// Tolerance: 0.01 (exact formula, no rounding steps).
import assert from 'node:assert/strict';
import { calculate } from '../engines/macro-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const calc = (o) => calculate({ weight: 70, units: 'metric', height: 170, age: 35, sex: 'female', activity: 'light', goal: 'maintain', preset: 'balanced', ...o });
const c = (name, o, [ree, kcal, p, cb, f]) => t(name, () => {
  const r = calc(o);
  near(line(r, 'ree'), ree, 0.01, 'ree'); near(r.headline.amount, kcal, 0.01, 'kcal');
  near(line(r, 'protein'), p, 0.01, 'protein'); near(line(r, 'carbs'), cb, 0.01, 'carbs'); near(line(r, 'fat'), f, 0.01, 'fat');
});

// m(80,180,30,1,1.53,0,20,50,30) -> (1780.0, 2723.4, 136.17, 340.425, 90.78)
c('Man 80 kg 180 cm 30 y, light, maintain, balanced', { weight: 80, height: 180, age: 30, sex: 'male' }, [1780, 2723.4, 136.17, 340.425, 90.78]);
// m(60,165,40,0,1.4,-500,20,60,20) -> (1270.25, 1278.35, 63.9175, 191.7525, 28.4078)
c('Woman 60 kg 165 cm 40 y, PAL 1.40, lose, low-fat', { weight: 60, height: 165, age: 40, activity: 'low', goal: 'lose', preset: 'lowfat' }, [1270.25, 1278.35, 63.9175, 191.7525, 28.4078]);
// imperial: m(200*0.45359237,70*2.54,50,1,1.76,500,25,45,30) -> (1773.4347, 3621.2451, 226.3278, 407.3901, 120.7082)
c('Imperial man 200 lb 70 in 50 y, active, gain, low-carb', { units: 'imperial', weight: 200, height: 70, age: 50, sex: 'male', activity: 'active', goal: 'gain', preset: 'lowcarb' }, [1773.4347, 3621.2451, 226.3278, 407.3901, 120.7082]);
// m(70,170,35,0,2.25,0,35,45,20) -> (1426.5, 3209.625, 280.8422, 361.0828, 71.325)
c('Woman 70 kg 170 cm 35 y, vigorous, high-protein', { activity: 'vigorous', preset: 'highprotein' }, [1426.5, 3209.625, 280.8422, 361.0828, 71.325]);
// very large: m(150,190,25,1,2.25,500,20,50,30) -> (2567.5, 6276.875, 313.8438, 784.6094, 209.2292)
c('Very large: man 150 kg 190 cm 25 y, vigorous, gain', { weight: 150, height: 190, age: 25, sex: 'male', activity: 'vigorous', goal: 'gain' }, [2567.5, 6276.875, 313.8438, 784.6094, 209.2292]);
// m(55,160,78,0,1.53,-500,25,45,30) -> (999.0, 1028.47, 64.2794, 115.7029, 34.2823)
c('Woman 55 kg 160 cm 78 y, lose, low-carb ', { weight: 55, height: 160, age: 78, goal: 'lose', preset: 'lowcarb' }, [999, 1028.47, 64.2794, 115.7029, 34.2823]);
// python3 -c "r=10*50+6.25*155-5*70-161; print(r, r*1.4-500)" -> 957.75 840.85 (target below resting energy)
t('Below-REE warning: woman 50 kg 155 cm 70 y, PAL 1.40, lose -> 840.85 kcal < 957.75', () => { const r = calc({ weight: 50, height: 155, age: 70, activity: 'low', goal: 'lose' }); near(r.headline.amount, 840.85, 0.01, 'kcal'); assert.ok(r.notes.some((n) => /below your resting energy/.test(n))); assert.ok(!calc({}).notes.some((n) => /below your resting/.test(n))); });
t('Zero / blank weight gives a friendly message, no throw', () => {
  for (const w of [0, '', undefined]) { const r = calc({ weight: w }); assert.equal(r.headline.display.text, '–'); assert.match(r.summary, /Enter your weight/); }
});
t('Blank height and age give friendly messages', () => { assert.match(calc({ height: '' }).summary, /height/); assert.match(calc({ age: '' }).summary, /age/); });
t('Table lists all four presets; medical note present', () => { const r = calc({}); assert.equal(r.table.rows.length, 4); assert.ok(r.notes[0].includes('not medical advice') && r.notes[0].includes('Mifflin-St Jeor')); });
t('Absurd inputs refused politely', () => assert.match(calc({ weight: 5000 }).summary, /too large/));

console.log(`${pass} passed`);
