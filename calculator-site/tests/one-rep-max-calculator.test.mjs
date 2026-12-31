// Tests for engines/one-rep-max-calculator.js. Run: node tests/one-rep-max-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [M08] Mayhew et al. 2008 Table 2 https://www.unm.edu/~rrobergs/478PredictionAccuracy.pdf : Brzycki RepWt/(1.0278-0.0278 RTF),
//        Lander RepWt/(1.013-0.0267123 RTF), Lombardi RTF^0.1 x RepWt, Mayhew RepWt/(0.522+0.419e^-0.055RTF),
//        O'Connor 0.025(RepWt x RTF)+RepWt, Wathen RepWt/(0.488+0.538e^-0.075RTF).
//  [R06] Reynolds et al. 2006 Table 5 https://www.unm.edu/~rrobergs/478RMStrengthPrediction.pdf : Epley (0.033 x reps x rep wt) + rep wt.
//  [CN]  https://www.calculator.net/one-rep-max-calculator.html : Epley w(1+r/30), Brzycki w x 36/(37-r), Lombardi w x r^0.10.
//  [PY]  python3 -c "from math import exp
//        def f(w,r): e=[w*(1+r/30), w*36/(37-r), w*r**0.1, 100*w/(52.2+41.9*exp(-0.055*r)), w*(1+0.025*r), 100*w/(48.8+53.8*exp(-0.075*r)), 100*w/(101.3-2.67123*r)]; return e, sum(e)/7"
//   100 5  -> [116.666667, 112.5, 117.461894, 119.01068, 112.5, 116.582505, 113.708918] avg 115.490095
//   225 10 -> [300.0, 300.0, 283.258218, 294.602115, 281.25, 303.180074, 301.658316] avg 294.849818
//   60 3   -> [66.0, 63.529412, 66.96739, 68.394193, 64.5, 65.387846, 64.318119] avg 65.58528
//   500 8  -> [633.333333, 620.689655, 615.572207, 631.431716, 600.0, 638.357095, 625.546102] avg 623.561444
//   135 15 -> [202.5, 220.909091, 176.987622, 191.320982, 185.625, 203.723453, 220.474576] avg 200.220103
//   80 2   -> [85.333333, 82.285714, 85.741877, 89.150943, 84.0, 84.116591, 83.370207] avg 84.856952
// Tolerance 0.0001.
import assert from 'node:assert/strict';
import { calculate } from '../engines/one-rep-max-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const IDS = ['epley', 'brzycki', 'lombardi', 'mayhew', 'oconner', 'wathen', 'lander'];
const calc = (o) => calculate({ weight: 100, reps: 5, unit: 'kg', ...o });
const c = (name, o, vals, avg) => t(name, () => {
  const r = calc(o);
  IDS.forEach((id, i) => near(r.lines.find((l) => l.id === id).amount, vals[i], 0.0001, id));
  near(r.headline.amount, avg, 0.0001, 'avg');
});

c('100 kg x 5', {}, [116.666667, 112.5, 117.461894, 119.01068, 112.5, 116.582505, 113.708918], 115.490095);
c('225 lb x 10 (unit switch)', { weight: 225, reps: 10, unit: 'lb' }, [300, 300, 283.258218, 294.602115, 281.25, 303.180074, 301.658316], 294.849818);
c('60 kg x 3', { weight: 60, reps: 3 }, [66, 63.529412, 66.96739, 68.394193, 64.5, 65.387846, 64.318119], 65.58528);
c('Very large 500 lb x 8', { weight: 500, reps: 8, unit: 'lb' }, [633.333333, 620.689655, 615.572207, 631.431716, 600, 638.357095, 625.546102], 623.561444);
c('135 lb x 15 (high reps)', { weight: 135, reps: 15, unit: 'lb' }, [202.5, 220.909091, 176.987622, 191.320982, 185.625, 203.723453, 220.474576], 200.220103);
c('80 kg x 2', { weight: 80, reps: 2 }, [85.333333, 82.285714, 85.741877, 89.150943, 84, 84.116591, 83.370207], 84.856952);
t('1 rep -> 1RM equals weight for all formulas', () => { const r = calc({ weight: 140, reps: 1 }); for (const id of IDS) assert.equal(r.lines.find((l) => l.id === id).amount, 140); assert.equal(r.headline.amount, 140); });
t('High-rep note above 10; unit shown', () => { const r = calc({ weight: 135, reps: 15, unit: 'lb' }); assert.ok(r.notes.some((n) => /Above 10 reps/.test(n))); assert.equal(r.headline.display.unit, 'lb'); });
t('Percentage table: 11 rows, 90% of 115.490095 = 103.9 kg', () => { const r = calc({}); assert.equal(r.table.rows.length, 11); assert.equal(r.table.rows[2][1], '103.9 kg'); });
t('Zero / blank weight or reps, and 31+ reps -> friendly message', () => {
  for (const o of [{ weight: 0 }, { weight: '' }, { reps: 0 }, { reps: '' }, { reps: 31 }, { reps: 40 }]) assert.equal(calc(o).headline.display.text, '–');
});

console.log(`${pass} passed`);
