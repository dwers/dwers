// Tests for engines/length-converter.js. Run: node tests/length-converter.test.mjs
// Sources (opened 2026-12-31):
//  [HB44] NIST Handbook 44 (2026) Appendix C https://www.nist.gov/document/2026-nist-handbook-44-appendix-c :
//         1 inch = 2.54 cm (exactly); 1 mile = 1.609 344 km (exactly) = 5 280 ft; 1 nautical mile = 1 852 m, about 6 076.115 49 ft.
//  [IAU]  Light-year = 9 460 730 472 580 800 m exactly https://en.wikipedia.org/wiki/Light-year
//  [PY]   python3 exact fractions, one-line command in the comment.
// Tolerance: relative 1e-12 on the numeric amount (exact factors, double precision only); display text compared exactly.
import assert from 'node:assert/strict';
import { calculate } from '../engines/length-converter.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const calc = (o) => calculate({ value: 1, from: 'm', to: 'ft', sig: '8', ...o });
const rel = (a, b, msg) => assert.ok(Math.abs(a - b) <= 1e-12 * Math.max(1, Math.abs(b)), `${msg}: got ${a}, expected ${b}`);
const c = (name, o, amount, text) => t(name, () => { const r = calc(o); rel(r.headline.amount, amount, 'amount'); if (text) assert.equal(r.headline.display.text, text); });

// [PY] python3 -c "from fractions import Fraction as F; print(float(1/F('0.3048')))"  -> 3.2808398950131235
c('PY 1 m = 3.2808399 ft', {}, 3.2808398950131235, '3.2808399 ft');
c('HB44 1 inch = 2.54 cm exactly (no float noise)', { from: 'in', to: 'cm' }, 2.54, '2.54 cm');
c('HB44 1 mile = 1.609344 km exactly', { from: 'mi', to: 'km' }, 1.609344, '1.609344 km');
c('HB44 5,280 ft = 1 mile', { value: 5280, from: 'ft', to: 'mi' }, 1, '1 mi');
// [PY] python3 -c "from fractions import Fraction as F; print(float(F(1852)/F('0.3048')))" -> 6076.115485564304 (HB44: about 6 076.115 49 ft)
c('HB44/PY 1 nautical mile = 6,076.1155 ft', { from: 'nmi', to: 'ft' }, 6076.115485564304, '6,076.1155 ft');
c('IAU 1 light year = 9,460,730,472,580.8 km (8 sig. figs)', { from: 'ly', to: 'km' }, 9460730472580.8, '9,460,730,500,000 km');
// [PY] python3 -c "from fractions import Fraction as F; print(float(F(1000)/F('0.9144')))" -> 1093.6132983377079
c('PY 1 km = 1,093.6133 yd', { from: 'km', to: 'yd' }, 1093.6132983377079, '1,093.6133 yd');
// [PY] 25.4 µm = 25.4e-6 / 0.0254 in = 0.001 in
c('PY 25.4 micrometres = 0.001 in', { value: 25.4, from: 'um', to: 'in' }, 0.001, '0.001 in');
c('0.1 m = 10 cm (float noise removed)', { value: 0.1, to: 'cm' }, 10, '10 cm');
c('zero converts to 0', { value: 0 }, 0, '0 ft');
c('4 significant figures: 1 m = 3.281 ft', { sig: '4' }, 3.2808398950131235, '3.281 ft');
c('15 significant figures: 1 m = 3.28083989501312 ft', { sig: '15' }, 3.2808398950131235, '3.28083989501312 ft');
// [PY] python3 -c "print(1/9460730472580800)" -> 1.0570008340246155e-16
c('PY tiny: 1 m = 1.0570008 × 10^-16 ly', { to: 'ly' }, 1.0570008340246155e-16, '1.0570008 × 10^-16 ly');
t('blank input gives a friendly message', () => { const r = calc({ value: '' }); assert.equal(r.headline.display.text, '–'); assert.match(r.summary, /Enter the length/); });
t('negative input gives a friendly message', () => { const r = calc({ value: -3 }); assert.equal(r.headline.display.text, '–'); assert.match(r.summary, /0 or more/); });
t('very large input that overflows gives a message, not Infinity', () => { const r = calc({ value: 1e300, from: 'ly', to: 'mm' }); assert.equal(r.headline.display.text, '–'); assert.match(r.summary, /too large/); assert.ok(!/Infinity|NaN/.test(JSON.stringify(r))); });
t('every other unit is listed (10 lines)', () => { const r = calc({}); assert.equal(r.lines.length, 10); assert.equal(r.lines.find((l) => l.id === 'in').text, '39.370079 in'); });

console.log(`${pass} passed`);
