// Tests for engines/fuel-economy-converter.js. Run: node tests/fuel-economy-converter.test.mjs
// Sources (opened 2026-12-31):
//  [IC]   Inch Calculator mpg (US) to L/100 km https://www.inchcalculator.com/convert/mile-per-gallon-to-liter-per-hundred-kilometers/ :
//         "liters per 100 kilometers = 235.2145 / miles per gallon (US)"; table: 1 mpg 235.21; 10 mpg 23.52; 25 mpg 9.4086; 30 mpg 7.8405; 40 mpg 5.8804.
//  [HB44] mile = 1.609 344 km; US gallon = 231 in³ = 3.785411784 L.  [UK] UK gallon = 4.54609 dm³.
//  [PY]   python3 exact fractions, one-line command in the comment.
// Tolerance: exact-formula checks relative 1e-12; checks against Inch Calculator's rounded table within its last shown digit.
import assert from 'node:assert/strict';
import { calculate } from '../engines/fuel-economy-converter.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const calc = (o) => calculate({ value: 30, from: 'mpg_us', to: 'l100', sig: '4', ...o });
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const c = (name, o, amount, tol, text) => t(name, () => { const r = calc(o); near(r.headline.amount, amount, tol, 'amount'); if (text) assert.equal(r.headline.display.text, text); });

c('IC 30 mpg (US) = 7.8405 L/100 km', {}, 7.8405, 0.00005, '7.84 L/100 km');
c('IC 10 mpg (US) = 23.52 L/100 km', { value: 10 }, 23.52, 0.005, '23.52 L/100 km');
c('IC 25 mpg (US) = 9.4086 L/100 km', { value: 25 }, 9.4086, 0.00005);
c('IC 40 mpg (US) = 5.8804 L/100 km', { value: 40 }, 5.8804, 0.00005);
// [PY] python3 -c "from fractions import Fraction as F; print(float(100*F('3.785411784')/F('1.609344')))" -> 235.21458333333334 (IC: 235.21)
c('PY/IC 1 mpg (US) = 235.2146 L/100 km', { value: 1, sig: '8' }, 235.21458333333334, 1e-10, '235.21458 L/100 km');
// [PY] python3 -c "from fractions import Fraction as F; print(float(100*F('4.54609')/F('1.609344')/50))" -> 5.649618726636443
c('PY 50 mpg (UK) = 5.650 L/100 km', { value: 50, from: 'mpg_uk' }, 5.649618726636443, 1e-12, '5.65 L/100 km');
// [PY] python3 -c "from fractions import Fraction as F; print(float(30*F('4.54609')/F('3.785411784')))" -> 36.028497765145644
c('PY 30 mpg (US) = 36.03 mpg (UK)', { to: 'mpg_uk' }, 36.028497765145644, 1e-12, '36.03 mpg (UK)');
// [PY] python3 -c "print(100/15)" -> 6.666666666666667
c('PY 15 km/L = 6.667 L/100 km', { value: 15, from: 'kml' }, 6.666666666666667, 1e-12, '6.667 L/100 km');
// [PY] python3 -c "from fractions import Fraction as F; print(float(100*F('3.785411784')/F('1.609344')/10))" -> 23.521458333333334
c('PY inverse: 10 L/100 km = 23.52 mpg (US)', { value: 10, from: 'l100', to: 'mpg_us' }, 23.521458333333334, 1e-10, '23.52 mpg (US)');
c('PY 10 L/100 km = 10 km/L', { value: 10, from: 'l100', to: 'kml' }, 10, 1e-12, '10 km/L');
// [PY] python3 -c "from fractions import Fraction as F; print(float(100*F('3.785411784')/F('1.609344')/10**9))" -> 2.3521458333333333e-07
c('PY very large 1e9 mpg (US) = 2.352 × 10^-7 L/100 km', { value: 1e9 }, 2.3521458333333333e-07, 1e-18, '2.352 × 10^-7 L/100 km');
t('0 mpg to L/100 km: not defined, no Infinity', () => { const r = calc({ value: 0 }); assert.equal(r.headline.display.text, 'Not defined'); assert.equal(r.headline.amount, 0); assert.ok(!/Infinity|NaN/.test(JSON.stringify(r))); assert.match(r.notes.join(' '), /no finite value/); });
t('0 L/100 km to mpg: not defined', () => { const r = calc({ value: 0, from: 'l100', to: 'mpg_us' }); assert.equal(r.headline.display.text, 'Not defined'); assert.ok(!/Infinity/.test(JSON.stringify(r))); });
c('0 mpg (US) = 0 mpg (UK) (same direction, zero is fine)', { value: 0, to: 'mpg_uk' }, 0, 0, '0 mpg (UK)');
t('blank input gives a friendly message', () => { const r = calc({ value: '' }); assert.equal(r.headline.display.text, '–'); assert.match(r.summary, /Enter the fuel economy/); });
t('common values table: 20 mpg (US) row = 11.76 L/100 km (IC 11.76)', () => { const r = calc({}); assert.deepEqual(r.table.rows.find((x) => x[0] === '20').slice(0, 2), ['20', '11.76']); });

console.log(`${pass} passed`);
