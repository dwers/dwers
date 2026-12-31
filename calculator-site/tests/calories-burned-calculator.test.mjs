// Tests for engines/calories-burned-calculator.js. Run: node tests/calories-burned-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [COMP] 2024 Adult Compendium pages: running https://pacompendium.com/running/ (12050 = 9.3, 12120 = 14.8),
//         walking https://pacompendium.com/walking/ (17200 = 4.8), conditioning https://pacompendium.com/conditioning-exercise
//         (02150 yoga = 2.3, 02068 rope = 11.0, 02050 weights vigorous = 6.0), home https://pacompendium.com/home-activities (05030 = 3.3),
//         bicycling https://pacompendium.com/bicycling (01009 = 8.5, estimated), sports https://pacompendium.com/sports (15265 golf = 4.3).
//  [PAPER] 1 MET ~ 1.0 kcal/kg/h, https://pmc.ncbi.nlm.nih.gov/articles/PMC10818145/  -> kcal = MET x kg x h
//  [PY] python3 -c "print(9.3*70*0.5, 8.3*70*0.5, 4.8*70*1, 2.3*55*1.5, 14.8*0.45359237*200*(45/60), 11.0*90*(20/60), 6.0*120*1440/60, 3.3*80*(10/60), 8.5*75*1, 4.3*68*4)"
//       -> 325.5 290.5 336.0 189.75 1006.9750614 330.0 17280.0 44.0 637.5 1169.6
// Tolerance 0.001 kcal.
import assert from 'node:assert/strict';
import { calculate, ACTIVITIES } from '../engines/calories-burned-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const calc = (o) => calculate({ weight: 70, units: 'metric', activity: 'walk-brisk', minutes: 30, ...o });
const c = (name, o, kcal) => t(name, () => near(calc(o).headline.amount, kcal, 0.001, 'kcal'));

c('Running 6 mph (9.3) 70 kg 30 min -> 325.5 kcal', { activity: 'run-6' }, 325.5);
t('Net of resting for that case (8.3 x 70 x 0.5) -> 290.5', () => near(line(calc({ activity: 'run-6' }), 'net'), 290.5, 0.001, 'net'));
c('Brisk walk (4.8) 70 kg 60 min -> 336', { minutes: 60 }, 336);
c('Hatha yoga (2.3) 55 kg 90 min -> 189.75', { activity: 'yoga', weight: 55, minutes: 90 }, 189.75);
c('Imperial: running 10 mph (14.8) 200 lb 45 min -> 1006.98', { activity: 'run-10', units: 'imperial', weight: 200, minutes: 45 }, 1006.9750614);
c('Rope skipping (11.0) 90 kg 20 min -> 330', { activity: 'rope', weight: 90, minutes: 20 }, 330);
c('Very large: weights vigorous (6.0) 120 kg 24 h -> 17,280', { activity: 'weights-vigorous', weight: 120, minutes: 1440 }, 17280);
t('Over 24 h is capped with a note', () => { const r = calc({ activity: 'weights-vigorous', weight: 120, minutes: 5000 }); near(r.headline.amount, 17280, 0.001, 'kcal'); assert.ok(r.notes.some((n) => /capped at 24 hours/.test(n))); });
c('House cleaning (3.3) 80 kg 10 min -> 44', { activity: 'cleaning', weight: 80, minutes: 10 }, 44);
c('Mountain biking (8.5, estimated) 75 kg 60 min -> 637.5', { activity: 'cycle-mountain', weight: 75, minutes: 60 }, 637.5);
t('Estimated-value note for mountain biking', () => assert.ok(calc({ activity: 'cycle-mountain' }).notes.some((n) => /01009/.test(n))));
c('Golf walking carrying clubs (4.3) 68 kg 4 h -> 1169.6', { activity: 'golf', weight: 68, minutes: 240 }, 1169.6);
t('Zero / blank weight or minutes -> friendly message', () => {
  for (const o of [{ weight: 0 }, { weight: '' }, { minutes: 0 }, { minutes: '' }]) assert.equal(calc(o).headline.display.text, '–');
});
t('About 30+ activities, unique ids, MET values as read from the Compendium pages', () => {
  assert.ok(ACTIVITIES.length >= 30); assert.equal(new Set(ACTIVITIES.map((a) => a[0])).size, ACTIVITIES.length);
  const m = Object.fromEntries(ACTIVITIES.map((a) => [a[1], a[2]]));
  assert.deepEqual([m['17152'], m['17190'], m['12020'], m['12090'], m['01030'], m['02048'], m['18230'], m['15055'], m['03031'], m['08195']], [2.8, 3.8, 7.5, 12.0, 8.0, 5.0, 9.8, 7.5, 9.8, 5.3]);
});

console.log(`${pass} passed`);
