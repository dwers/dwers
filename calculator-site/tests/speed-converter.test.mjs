// Tests for engines/speed-converter.js. Run: node tests/speed-converter.test.mjs
// Sources (opened 2026-12-31):
//  [SP811] NIST SP 811 Appendix B.8 https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8 :
//          mile per hour = 4.4704 E-01 m/s (exact) = 1.609 344 km/h (exact); knot = 5.144 444 E-01 m/s; foot per second = 3.048 E-01 m/s (exact).
//  [ISA]   Sea-level ISA speed of sound: 340.3 m/s at 15 °C (Univ. of Sydney/Cambridge
//          https://www-mdp.eng.cam.ac.uk/web/library/enginfo/aerothermal_dvd_only/aero/atmos/atmos.html); 761 mph
//          (Aerospaceweb https://aerospaceweb.org/question/atmosphere/q0160.shtml); NASA a² = R T gamma,
//          python3 -c "import math; print(math.sqrt(1.4*287.05287*288.15))" -> 340.293988 (engine uses 340.294).
//  [PY]    python3 exact fractions, one-line command in the comment.
// Tolerance: relative 1e-12 on exact factors; Mach checks against the rounded published values use the stated tolerance.
import assert from 'node:assert/strict';
import { calculate } from '../engines/speed-converter.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const calc = (o) => calculate({ value: 100, from: 'kmh', to: 'mph', sig: '8', ...o });
const rel = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${msg}: got ${a}, expected ${b}`);
const c = (name, o, amount, text, tol = 1e-12) => t(name, () => { const r = calc(o); rel(r.headline.amount, amount, tol, 'amount'); if (text) assert.equal(r.headline.display.text, text); });

// [PY] python3 -c "from fractions import Fraction as F; print(float(100/F('3.6')/F('0.44704')))" -> 62.1371192237334
c('PY 100 km/h = 62.137119 mph', {}, 62.1371192237334, '62.137119 mph');
c('SP811 1 mph = 1.609344 km/h', { value: 1, from: 'mph', to: 'kmh' }, 1.609344, '1.609344 km/h');
c('SP811 1 mph = 0.44704 m/s', { value: 1, from: 'mph', to: 'ms' }, 0.44704, '0.44704 m/s');
c('SP811 1 knot = 0.51444444 m/s', { value: 1, from: 'kn', to: 'ms' }, 0.5144444444444445, '0.51444444 m/s');
c('PY 1 knot = 1.852 km/h', { value: 1, from: 'kn', to: 'kmh' }, 1.852, '1.852 km/h');
c('PY 10 m/s = 36 km/h', { value: 10, from: 'ms', to: 'kmh' }, 36, '36 km/h');
// [PY] python3 -c "from fractions import Fraction as F; print(float(60*F('0.44704')/F('0.3048')))" -> 88.0
c('PY 60 mph = 88 ft/s', { value: 60, from: 'mph', to: 'fts' }, 88, '88 ft/s');
c('ISA Mach 1 = 340.3 m/s (published, ±0.01%)', { value: 1, from: 'mach', to: 'ms' }, 340.3, null, 1e-4);
c('ISA Mach 1 = 761 mph (published, ±0.05%)', { value: 1, from: 'mach', to: 'mph' }, 761, null, 5e-4);
// [PY] python3 -c "from fractions import Fraction as F; print(float(F('340.294')*F('3.6')))" -> 1225.0584
c('PY Mach 1 = 1,225.0584 km/h', { value: 1, from: 'mach', to: 'kmh' }, 1225.0584, '1,225.0584 km/h');
// [PY] python3 -c "from fractions import Fraction as F; print(float(F(299792458)/F('340.294')))" -> 880980.7343062175
c('PY very large: light speed 299,792,458 m/s = Mach 880,980.73', { value: 299792458, from: 'ms', to: 'mach' }, 880980.7343062175, '880,980.73 Mach');
c('zero converts to 0', { value: 0 }, 0, '0 mph');
t('blank input gives a friendly message', () => { const r = calc({ value: '' }); assert.equal(r.headline.display.text, '–'); assert.match(r.summary, /Enter the speed/); });
t('Mach note states sea level and 15 °C', () => assert.match(calc({ to: 'mach' }).notes.join(' '), /15 °C/));
t('all 5 other units listed', () => assert.equal(calc({}).lines.length, 5));

console.log(`${pass} passed`);
