// Tests for engines/protein-calculator.js. Run: node tests/protein-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [NASEM] RDA 0.8 g/kg, https://www.nationalacademies.org/news/report-offers-new-eating-and-physical-activity-targets-to-reduce-chronic-disease-risk
//  [DGA]   1.2-1.6 g/kg/day, https://sandovalextension.nmsu.edu/documents/Dietary-Guidelines-for-Americans-2025-2030.pdf
//  [ISSN]  1.4-2.0 g/kg/day; 2.3-3.1 g/kg/day hypocaloric; 0.25 g/kg per dose, https://pmc.ncbi.nlm.nih.gov/articles/PMC5477153/
//  Expected grams computed with python3:
//  python3 -c "kg=180*0.45359237; print(kg, kg*1.4, kg*2.0, kg*0.25); print(70*1.2,70*1.6,70*0.8,55*0.8,90*2.3,90*3.1,300*1.4,300*2.0,100*2.0*4/2000*100)"
//  -> 81.6466266 114.30527724 163.2932532 20.41165665 / 84 112 56 44 207 279 420 600 40
// Tolerance 0.001 g.
import assert from 'node:assert/strict';
import { calculate } from '../engines/protein-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => r.lines.find((l) => l.id === id) || { amount: NaN };
const calc = (o) => calculate({ weight: 70, units: 'metric', level: 'general', calories: '', ...o });
const c = (name, o, lo, hi) => t(name, () => { const r = calc(o); near(line(r, 'low').amount, lo, 0.001, 'low'); near(line(r, 'high').amount, hi, 0.001, 'high'); near(r.headline.amount, (lo + hi) / 2, 0.001, 'mid'); });

c('NASEM guide example: 70 kg at RDA -> 56 g', { level: 'rda' }, 56, 56);
c('DGA 70 kg at 1.2-1.6 -> 84-112 g', {}, 84, 112);
c('RDA 55 kg -> 44 g', { weight: 55, level: 'rda' }, 44, 44);
c('ISSN imperial 180 lb (81.65 kg) exercising -> 114.31-163.29 g', { weight: 180, units: 'imperial', level: 'exercise' }, 114.30527724, 163.2932532);
c('ISSN 90 kg cutting 2.3-3.1 -> 207-279 g', { weight: 90, level: 'cutting' }, 207, 279);
c('Very large: 300 kg exercising -> 420-600 g', { weight: 300, level: 'exercise' }, 420, 600);
t('Per meal 0.25 g/kg for 180 lb -> 20.41 g', () => near(line(calc({ weight: 180, units: 'imperial' }), 'per_meal').amount, 20.41165665, 0.001, 'meal'));
t('Headline text: RDA single value and DGA range', () => { assert.equal(calc({ level: 'rda' }).headline.display.text, '56 g a day'); assert.equal(calc({}).headline.display.text, '84–112 g a day'); });
t('Calories share: 100 kg at 2.0 g/kg of 2,000 kcal = 40% (over AMDR note)', () => {
  const r = calc({ weight: 100, level: 'exercise', calories: 2000 }); assert.match(line(r, 'share').text, /–40%$/); assert.ok(r.notes.some((n) => /above the 10-35% AMDR/.test(n)));
  assert.equal(calc({}).lines.some((l) => l.id === 'share'), false, 'no share line when calories blank');
});
t('Zero, blank and absurd weight -> friendly message', () => {
  for (const w of [0, '', null]) assert.equal(calc({ weight: w }).headline.display.text, '–');
  assert.match(calc({ weight: 99999 }).summary, /too large/);
});
t('Table has four levels; note names sources and says not medical advice', () => { const r = calc({}); assert.equal(r.table.rows.length, 4); assert.match(r.notes[0], /not medical advice/); });

console.log(`${pass} passed`);
