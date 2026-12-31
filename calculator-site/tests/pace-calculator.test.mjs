// Tests for engines/pace-calculator.js. Run: node tests/pace-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [WA]   World Athletics https://worldathletics.org/disciplines/road/marathon : marathon 26 miles 385 yards (42.195 km).
//  [NIST] https://nist.gov/document/appendb-09-hb44-finalpdf : 1 mile = 1760 yd x 0.9144 m = 1.609344 km.
//  [PY] python3 -c "MI=1.609344
//       def clk(s): t=int(s+0.5); h,t=divmod(t,3600); m,s=divmod(t,60); return f'{h}:{m:02}:{s:02}' if h else f'{m}:{s:02}'
//       print(clk(1500/5), clk(1500/5*MI), 5/(1500/3600)); print(clk(300*42.195)); print(clk(7200/21.0975), clk(7200/21.0975*MI))
//       print(clk(480/MI*42.195)); print(clk(390), clk(390/MI)); print(clk(3840/8), clk(3840/(8*MI)), 8*MI/(3840/3600))
//       print(clk(12600/42.195*MI)); print(clk(43200/100), 100/12)"
//   -> 5:00 8:03 12.0 | 3:30:59 | 5:41 9:09 | 3:29:45 | 6:30 4:02 | 8:00 4:58 12.07008 | 8:01 | 7:12 8.3333
// Times compared as displayed strings (nearest second).
import assert from 'node:assert/strict';
import { calculate } from '../engines/pace-calculator.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const L = (r, id) => r.lines.find((l) => l.id === id) || {};
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b}`);
const calc = (o) => calculate({ race: '5k', distance: '', distUnit: 'km', mode: 'pace', hours: '', minutes: '', seconds: '', paceMin: '', paceSec: '', paceUnit: 'km', ...o });

t('5K in 25:00 -> 5:00 /km, 8:03 /mile, 12 km/h', () => { const r = calc({ minutes: 25 }); assert.equal(r.headline.display.text, '5:00 /km'); assert.equal(L(r, 'pace_mi').text, '8:03 /mile'); near(L(r, 'kmh').amount, 12, 1e-9, 'kmh'); });
t('10K in 50:00 -> 5:00 /km; 10 split rows, last 50:00', () => { const r = calc({ race: '10k', minutes: 50 }); assert.equal(L(r, 'pace_km').text, '5:00 /km'); assert.equal(r.table.rows.length, 10); assert.equal(r.table.rows[9][1], '50:00'); });
t('Marathon at 5:00 /km -> 3:30:59; 43 split rows incl. finish', () => { const r = calc({ race: 'marathon', mode: 'time', paceMin: 5 }); assert.equal(r.headline.display.text, '3:30:59'); assert.equal(r.table.rows.length, 43); assert.equal(r.table.rows[42][1], '3:30:59'); });
t('Half marathon in 2:00:00 -> 5:41 /km, 9:09 /mile', () => { const r = calc({ race: 'half', hours: 2 }); assert.equal(L(r, 'pace_km').text, '5:41 /km'); assert.equal(L(r, 'pace_mi').text, '9:09 /mile'); });
t('Marathon at 8:00 /mile -> 3:29:45 (pace unit switch)', () => assert.equal(calc({ race: 'marathon', mode: 'time', paceMin: 8, paceUnit: 'mi' }).headline.display.text, '3:29:45'));
t('1 mile in 6:30 -> 6:30 /mile, 4:02 /km', () => { const r = calc({ race: 'mile', minutes: 6, seconds: 30, paceUnit: 'mi' }); assert.equal(r.headline.display.text, '6:30 /mile'); assert.equal(L(r, 'pace_km').text, '4:02 /km'); });
t('Custom 8 miles in 1:04:00 -> 8:00 /mile, 4:58 /km, 12.07 km/h', () => { const r = calc({ race: 'custom', distance: 8, distUnit: 'mi', hours: 1, minutes: 4, paceUnit: 'mi' }); assert.equal(r.headline.display.text, '8:00 /mile'); assert.equal(L(r, 'pace_km').text, '4:58 /km'); near(L(r, 'kmh').amount, 12.07008, 1e-5, 'kmh'); assert.equal(r.table.rows.length, 8); });
t('Marathon in 3:30:00, per mile -> 8:01 /mile', () => assert.equal(calc({ race: 'marathon', hours: 3, minutes: 30, paceUnit: 'mi' }).headline.display.text, '8:01 /mile'));
t('Very large: custom 100 km in 12 h -> 7:12 /km, 8.33 km/h; 5,000 km splits stepped', () => {
  const r = calc({ race: 'custom', distance: 100, hours: 12 }); assert.equal(r.headline.display.text, '7:12 /km'); near(L(r, 'kmh').amount, 8.333333, 1e-6, 'kmh'); assert.ok(r.table.rows.length <= 60);
  const r2 = calc({ race: 'custom', distance: 5000, hours: 900 }); assert.ok(r2.table.rows.length <= 60); assert.ok(r2.notes.some((n) => /Splits shown every/.test(n)));
});
t('Zero / blank time, pace and custom distance -> friendly message', () => {
  assert.equal(calc({}).headline.display.text, '–'); assert.match(calc({}).summary, /Enter your time/);
  assert.match(calc({ mode: 'time' }).summary, /Enter your pace/);
  assert.match(calc({ race: 'custom', minutes: 30 }).summary, /custom distance/);
  assert.equal(calc({ minutes: 0, seconds: 0 }).headline.display.text, '–');
});

console.log(`${pass} passed`);
