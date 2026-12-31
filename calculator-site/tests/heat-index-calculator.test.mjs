// Tests for engines/heat-index-calculator.js. Run: node tests/heat-index-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [WPC]  https://www.wpc.ncep.noaa.gov/html/heatindex_equation.shtml : simple formula, Rothfusz regression, adjustments.
//  [AMA]  https://www.weather.gov/ama/heatindex : 100 °F/55% -> 124 °F; 100 °F/15% -> 96 °F; levels 80-90, 90-103, 103-124, 125+; regression error ±1.3 °F.
//  [TSA]  https://www.weather.gov/tsa/heatindex : NWS heat index chart (whole °F).
//  [PY]   python3 /tmp/hi_check.py, the WPC steps typed out separately:
//         s=0.5*(T+61+(T-68)*1.2+RH*0.094); if s<80: s else R(T,RH) +/- adjustment (R = the 9-term Rothfusz polynomial).
// Chart cells: engine within ±1.3 °F (the NWS-stated regression error); python values: 1e-9.
import assert from 'node:assert/strict';
import { calculate } from '../engines/heat-index-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => r.lines.find((l) => l.id === id) || { amount: NaN };
const F = (T, RH) => calculate({ temp: T, rh: RH, units: 'F' });
const C = (T, RH) => calculate({ temp: T, rh: RH, units: 'C' });

t('AMA 100 °F, 55% -> 124 °F (Danger)', () => { const r = F(100, 55); assert.equal(Math.round(r.headline.amount), 124); assert.equal(line(r, 'level').text, 'Danger'); });
t('AMA 100 °F, 15% -> 96 °F', () => assert.equal(Math.round(F(100, 15).headline.amount), 96));
t('TSA chart cells within ±1.3 °F: 110/40 136, 104/55 137, 96/75 132, 90/90 122, 86/70 95, 80/40 80, 84/60 88, 92/65 108', () => {
  for (const [T, RH, e] of [[110, 40, 136], [104, 55, 137], [96, 75, 132], [90, 90, 122], [86, 70, 95], [80, 40, 80], [84, 60, 88], [92, 65, 108]]) near(F(T, RH).headline.amount, e, 1.3, `${T}/${RH}`);
});
// [PY] 90 F 50% -> 94.59694120000007 (Rothfusz, no adjustment)
t('PY 90 °F, 50% -> 94.5969 °F, Extreme caution', () => { const r = F(90, 50); near(r.headline.amount, 94.59694120000007, 1e-9, 'HI'); assert.equal(line(r, 'level').text, 'Extreme caution'); });
// [PY] simple branch: 70 F 50% -> s = 69.05
t('PY 70 °F, 50% uses the simple formula -> 69.05 °F', () => { const r = F(70, 50); near(r.headline.amount, 69.05, 1e-9, 'HI'); assert.match(line(r, 'method').text, /Simple/); });
// [PY] high-humidity adjustment: 82 F 95% -> 92.9721666 + 1.0 = 93.9721666399998
t('PY 82 °F, 95% adds the humid adjustment -> 93.9722 °F', () => near(F(82, 95).headline.amount, 93.9721666399998, 1e-9, 'HI'));
// [PY] low-humidity adjustment: 105 F 5% -> 98.15461150 - 2*sqrt(7/17) = 96.87123360416055
t('PY 105 °F, 5% subtracts the dry adjustment -> 96.8712 °F', () => near(F(105, 5).headline.amount, 96.87123360416055, 1e-9, 'HI'));
// [PY] Celsius: 35 C 60% -> 45.05017127777784 C; 30 C 70% -> 35.03801755555546 C
t('PY 35 °C, 60% -> 45.050 °C; 30 °C, 70% -> 35.038 °C (unit switch)', () => { near(C(35, 60).headline.amount, 45.05017127777784, 1e-9, '35C'); near(C(30, 70).headline.amount, 35.03801755555546, 1e-9, '30C'); });
// [PY] zero: 0 C 50% -> -2.638888888888887 C (simple formula), with a warm-weather note
t('PY 0 °C, 50% -> -2.639 °C with a note; 0% humidity accepted', () => { const r = C(0, 50); near(r.headline.amount, -2.638888888888887, 1e-9, '0C'); assert.ok(r.notes.some((n) => /warm weather/.test(n))); assert.ok(Number.isFinite(F(95, 0).headline.amount)); });
t('AMA levels: 85 °F/50% Caution; 120 °F/80% beyond chart flagged and Extreme danger', () => {
  assert.equal(line(F(85, 50), 'level').text, 'Caution');
  const r = F(120, 80); assert.equal(line(r, 'level').text, 'Extreme danger'); assert.ok(r.notes.some((n) => /beyond the NWS heat index chart/.test(n)));
});
t('Blank, humidity over 100 and silly temperatures give a message, no throw', () => {
  for (const o of [{ temp: '', rh: 50 }, { temp: 90, rh: '' }, { temp: 90, rh: 120 }, { temp: 90, rh: -5 }, { temp: 500, rh: 50 }]) { const r = calculate({ units: 'F', ...o }); assert.equal(r.headline.display.text, '–'); }
});

console.log(`${pass} passed`);
