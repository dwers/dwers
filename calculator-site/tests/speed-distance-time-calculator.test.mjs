// Tests for engines/speed-distance-time-calculator.js. Run: node tests/speed-distance-time-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [NIST] SP 811 B.8 https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8 :
//         mph = 0.44704 m/s (exact), mph = 1.609344 km/h (exact), km/h = 0.2777778 m/s, knot = 0.5144444 m/s, ft/s = 0.3048 m/s (exact).
//  [PY]   python3 one-liners, commands in comments.
// Tolerance: 1e-9 relative (exact formulas); NIST's printed digits for its rounded factors.
import assert from 'node:assert/strict';
import { calculate } from '../engines/speed-distance-time-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const rel = (a, b, msg) => near(a, b, 1e-9 * Math.max(1, Math.abs(b)), msg);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => { const l = r.lines.find((x) => x.id === id) || { amount: NaN }; return l.text ?? l.amount; };
const base = { mode: 'time', distance: '', distUnit: 'km', speed: '', speedUnit: 'kmh', hours: '', minutes: '', seconds: '' };
const calc = (o) => calculate({ ...base, ...o });

// python3 -c "print(150/100*3600)" -> 5400.0
t('PY time: 150 km at 100 km/h -> 5,400 s = 1:30:00', () => { const r = calc({ distance: 150, speed: 100 }); rel(r.headline.amount, 5400, 's'); assert.equal(r.headline.display.text, '1:30:00'); });
// python3 -c "print(120/2.25, 120/2.25*1.609344)" -> 53.333333333333336 85.83168
t('PY speed: 120 miles in 2 h 15 min -> 53.333 mph, 85.83168 km/h', () => { const r = calc({ mode: 'speed', distance: 120, distUnit: 'mi', hours: 2, minutes: 15, speedUnit: 'mph' }); rel(r.headline.amount, 53.333333333333336, 'mph'); rel(line(r, 'kmh'), 85.83168, 'kmh'); });
t('NIST 1 mph = 0.44704 m/s and 1.609344 km/h; 1 knot = 0.5144444 m/s', () => {
  const r = calc({ mode: 'speed', distance: 1, distUnit: 'mi', hours: 1, speedUnit: 'mph' }); rel(line(r, 'ms'), 0.44704, 'm/s'); rel(line(r, 'kmh'), 1.609344, 'km/h');
  near(line(calc({ mode: 'speed', distance: 1, distUnit: 'nmi', hours: 1 }), 'ms'), 0.5144444, 0.00000005, 'knot');
});
// python3 -c "print(90/3.6)" -> 25.0
t('PY 90 km/h = 25 m/s (distance mode, 1 s)', () => rel(line(calc({ mode: 'distance', speed: 90, seconds: 1, distUnit: 'm' }), 'ms'), 25, 'm/s'));
// python3 -c "print(60*0.75, 60*0.75*1.609344)" -> 45.0 72.42048
t('PY distance: 60 mph for 45 min -> 45 miles = 72.42048 km', () => { const r = calc({ mode: 'distance', speed: 60, speedUnit: 'mph', minutes: 45, distUnit: 'mi' }); rel(r.headline.amount, 45, 'mi'); rel(line(r, 'km'), 72.42048, 'km'); });
// python3 -c "print(100/9.58, 100/9.58*3.6, 100/9.58/0.44704)" -> 10.438413361169102 37.578288100208766 23.35006567906474
t('PY speed: 100 m in 9.58 s -> 10.4384 m/s, 37.5783 km/h, 23.3501 mph (decimal seconds)', () => {
  const r = calc({ mode: 'speed', distance: 100, distUnit: 'm', seconds: 9.58, speedUnit: 'ms' }); rel(r.headline.amount, 10.438413361169102, 'm/s'); rel(line(r, 'kmh'), 37.578288100208766, 'kmh'); rel(line(r, 'mph'), 23.35006567906474, 'mph');
});
// python3 -c "print(42.195/12*3600)" -> 12658.5 (marathon at 12 km/h -> 3:30:59 after rounding 12658.5 to 12659 s)
t('PY time: 42.195 km at 12 km/h -> 12,658.5 s', () => rel(calc({ distance: 42.195, speed: 12 }).headline.amount, 12658.5, 's'));
// python3 -c "print(10*3, 30*1.852)" -> 30 55.56 (knots and nautical miles)
t('PY distance: 10 knots for 3 h -> 30 nautical miles = 55.56 km', () => { const r = calc({ mode: 'distance', speed: 10, speedUnit: 'kn', hours: 3, distUnit: 'nmi' }); rel(r.headline.amount, 30, 'nmi'); rel(line(r, 'km'), 55.56, 'km'); });
// python3 -c "print(5000/20)" -> 250.0 (feet and ft/s)
t('PY time: 5,000 ft at 20 ft/s -> 250 s = 0:04:10', () => { const r = calc({ distance: 5000, distUnit: 'ft', speed: 20, speedUnit: 'fts' }); rel(r.headline.amount, 250, 's'); assert.equal(r.headline.display.text, '0:04:10'); });
// python3 -c "print(1.496e8/1e6)" -> 149.6 h (very large distance)
t('PY very large: 149.6 million km at 1 million km/h -> 149.6 h, shown with days', () => { const r = calc({ distance: 1.496e8, speed: 1e6 }); rel(line(r, 'hours'), 149.6, 'h'); assert.match(r.headline.display.text, /^6 d /); });
t('Zero distance -> 0 s; blank, zero speed, negative and faster-than-light give a message', () => {
  assert.equal(calc({ distance: 0, speed: 50 }).headline.amount, 0);
  for (const o of [{}, { distance: 10 }, { distance: 10, speed: 0 }, { distance: -1, speed: 5 }, { mode: 'speed', distance: 10 }, { mode: 'distance', speed: 1e9, speedUnit: 'ms', hours: 1 }]) { const r = calc(o); assert.equal(r.headline.display.text, '–'); assert.ok(r.summary.length > 5); }
});

console.log(`${pass} passed`);
