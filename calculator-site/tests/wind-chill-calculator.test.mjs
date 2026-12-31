// Tests for engines/wind-chill-calculator.js. Run: node tests/wind-chill-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [NWS]  https://www.weather.gov/safety/cold-wind-chill-chart : 0 °F at 15 mph -> -19 °F; defined only at or below 50 °F and above 3 mph.
//  [CHART] NWS wind chill chart (eff. 11/01/01) https://www.ttuhsc.edu/emergency/documents/NWSWindChillChart.pdf : whole-degree °F table.
//  [EC]   ECCC wind chill fact sheet https://www.canada.ca/content/dam/eccc/migration/main/meteo-weather/80b0f2af-9697-4bee-ab17-d401ebba5b4b/windchill_factsheet_en.pdf :
//         °C/km/h chart and frostbite bands; [MCG] https://jhanley.biostat.mcgill.ca/c609/material/CanadaWindChill.pdf : -20 °C at 20 km/h -> -30.
//  [PY]   python3: f=lambda T,V:35.74+0.6215*T-35.75*V**0.16+0.4275*T*V**0.16 ; c=lambda T,V:13.12+0.6215*T-11.37*V**0.16+0.3965*T*V**0.16
// Chart values are whole degrees: the engine result is rounded before comparing. Python values: tolerance 1e-9.
import assert from 'node:assert/strict';
import { calculate } from '../engines/wind-chill-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => r.lines.find((l) => l.id === id) || { amount: NaN };
const F = (T, V) => calculate({ temp: T, wind: V, units: 'imperial' });
const C = (T, V, units = 'metric') => calculate({ temp: T, wind: V, units });

t('NWS 0 °F, 15 mph -> -19 °F', () => assert.equal(Math.round(F(0, 15).headline.amount), -19));
t('CHART °F cells: -10/30 -> -39, 30/5 -> 25, 40/60 -> 25, -45/60 -> -98, 20/10 -> 9, 5/20 -> -15', () => {
  for (const [T, V, e] of [[-10, 30, -39], [30, 5, 25], [40, 60, 25], [-45, 60, -98], [20, 10, 9], [5, 20, -15]]) assert.equal(Math.round(F(T, V).headline.amount), e, `${T}/${V}`);
});
t('MCG/EC -20 °C, 20 km/h -> -30 °C; EC chart -40/10 -> -51, 0/60 -> -9, -45/60 -> -71, -30/40 -> -48', () => {
  for (const [T, V, e] of [[-20, 20, -30], [-40, 10, -51], [0, 60, -9], [-45, 60, -71], [-30, 40, -48]]) assert.equal(Math.round(C(T, V).headline.amount), e, `${T}/${V}`);
});
// [PY] f(0,15) -> -19.397954107996384 ; c(-10,30) -> -19.52049803338773
t('PY exact values: f(0,15) = -19.39795, c(-10,30) = -19.52050', () => { near(F(0, 15).headline.amount, -19.397954107996384, 1e-9, 'F'); near(C(-10, 30).headline.amount, -19.52049803338773, 1e-9, 'C'); });
// [PY] m/s unit switch: c(-10, 5*3.6) -> -17.44659325560164
t('PY -10 °C, 5 m/s (18 km/h) -> -17.4466 °C', () => near(C(-10, 5, 'metric_ms').headline.amount, -17.44659325560164, 1e-9, 'm/s'));
t('°F/mph and °C/km/h forms agree within 0.1 °F after conversion (0 °F 15 mph vs -17.78 °C 24.14 km/h)', () => near(line(C(-160 / 9, 15 * 1.609344), 'wc_other').amount, -19.398, 0.1, 'cross'));
t('Out of range: 55 °F, 3 mph and 12 °C are not defined', () => {
  for (const r of [F(55, 20), F(20, 3), F(20, 0), C(12, 20)]) assert.equal(r.headline.display.text, 'Not defined');
  assert.notEqual(F(50, 4).headline.display.text, 'Not defined');
});
t('EC frostbite bands: -20 °C/20 km/h (WC -30) high, 10-30 min; -40/10 (WC -51) severe; -45/60 (WC -71) extreme', () => {
  assert.equal(line(C(-20, 20), 'risk').text, 'High'); assert.ok(C(-20, 20).notes.some((n) => /10 to 30 minutes/.test(n)));
  assert.equal(line(C(-40, 10), 'risk').text, 'Severe'); assert.equal(line(C(-45, 60), 'risk').text, 'Extreme');
});
t('NWS FAQ: air above freezing -> no frostbite (35 °F, 30 mph)', () => { const r = F(35, 30); assert.match(line(r, 'risk').text, /None/); });
t('Zero °C is accepted (allowZero) and -0 not shown', () => { const r = C(0, 10); near(r.headline.amount, -3.314650193381196, 1e-9, '0C'); assert.ok(!/-0 /.test(r.summary)); });
t('Blank, negative wind and impossible values give a message, no throw', () => {
  for (const o of [{ temp: '', wind: 10 }, { temp: -5, wind: '' }, { temp: -5, wind: -1 }, { temp: -200, wind: 10 }, { temp: -5, wind: 1e6 }]) { const r = calculate({ units: 'metric', ...o }); assert.equal(r.headline.display.text, '–'); }
});

console.log(`${pass} passed`);
