// Tests for engines/volume-converter.js. Run: node tests/volume-converter.test.mjs
// Sources (opened 2026-12-31):
//  [HB44] NIST Handbook 44 (2026) Appendix C https://www.nist.gov/document/2026-nist-handbook-44-appendix-c :
//         gallon = 231 cubic inches (exactly); quart = 57.75 in³; pint = 28.875 in³; cup = 8 fl oz; tablespoon = 3 teaspoons;
//         British gallon = 160 British fluid ounces (exactly); US fl oz 29.573 53 ml; quart 946.352 9 ml; pint 473.176 5 ml.
//  [UK]   Weights and Measures Act 1985 Sch. 1 https://www.legislation.gov.uk/ukpga/1985/72/schedule/1 :
//         GALLON = 4.54609 dm³; pint 0.568 261 25 dm³; fluid ounce = 1/20 pint.
//  [SP811] NIST SP 811 B.8: gallon (Imperial) 4.546 09 E-03 m³ (exact); gallon (U.S.) 3.785 412 E-03 m³.
//  [PY]   python3 exact fractions, one-line command in the comment.
// Tolerance: relative 1e-12 on the numeric amount; display text compared exactly.
import assert from 'node:assert/strict';
import { calculate } from '../engines/volume-converter.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const calc = (o) => calculate({ value: 1, from: 'l', to: 'gal_us', sig: '8', ...o });
const rel = (a, b, msg) => assert.ok(Math.abs(a - b) <= 1e-12 * Math.max(1, Math.abs(b)), `${msg}: got ${a}, expected ${b}`);
const c = (name, o, amount, text) => t(name, () => { const r = calc(o); rel(r.headline.amount, amount, 'amount'); if (text) assert.equal(r.headline.display.text, text); });

// [PY] python3 -c "from fractions import Fraction as F; print(float(1/(231*F('0.0254')**3*1000)))" -> 0.2641720523581484
c('PY 1 L = 0.26417205 US gal', {}, 0.2641720523581484, '0.26417205 US gal');
c('HB44/PY 1 US gal = 3.785411784 L', { from: 'gal_us', to: 'l', sig: '10' }, 3.785411784, '3.785411784 L');
c('HB44 1 US gal = 231 cu in', { from: 'gal_us', to: 'in3' }, 231, '231 cu in');
c('HB44 1 US quart = 57.75 cu in', { from: 'qt_us', to: 'in3' }, 57.75, '57.75 cu in');
c('HB44 1 US cup = 8 US fl oz', { from: 'cup_us', to: 'floz_us' }, 8, '8 US fl oz');
c('HB44 1 US tbsp = 3 US tsp', { from: 'tbsp', to: 'tsp' }, 3, '3 US tsp');
// [PY] python3 -c "from fractions import Fraction as F; print(float(231*F('0.0254')**3*1000/16*1000))" -> 236.5882365
c('PY 1 US cup = 236.58824 ml', { from: 'cup_us', to: 'ml' }, 236.5882365, '236.58824 ml');
c('HB44 1 US fl oz = 29.573530 ml (HB44 29.573 53)', { from: 'floz_us', to: 'ml' }, 29.5735295625, '29.57353 ml');
c('HB44 1 UK gal = 160 UK fl oz', { from: 'gal_uk', to: 'floz_uk' }, 160, '160 UK fl oz');
c('UK 1 UK pint = 568.26125 ml', { from: 'pt_uk', to: 'ml' }, 568.26125, '568.26125 ml');
// [PY] python3 -c "from fractions import Fraction as F; g=231*F('0.0254')**3; print(float((F('4.54609')/8)/(g*1000/8)))" -> 1.200949925504855
c('PY 1 UK pint = 1.2009499 US pints', { from: 'pt_uk', to: 'pt_us' }, 1.200949925504855, '1.2009499 US pt');
// [PY] python3 -c "from fractions import Fraction as F; print(float(1/F('0.3048')**3))" -> 35.31466672148859
c('PY 1 m³ = 35.314667 cu ft', { from: 'm3', to: 'ft3' }, 35.31466672148859, '35.314667 cu ft');
// [PY] python3 -c "from fractions import Fraction as F; print(float(10**9*1000/(231*F('0.0254')**3*1000)))" -> 264172052358.1484
c('PY very large 10^9 m³ = 264,172,050,000 US gal', { value: 1e9, from: 'm3' }, 264172052358.1484, '264,172,050,000 US gal');
c('1 cm³ = 1 ml', { from: 'cm3', to: 'ml' }, 1, '1 ml');
c('zero converts to 0', { value: 0 }, 0, '0 US gal');
t('US vs UK warning appears when mixing systems', () => assert.match(calc({ from: 'pt_uk', to: 'pt_us' }).notes.join(' '), /20% bigger/));
t('blank input gives a friendly message', () => { const r = calc({ value: '' }); assert.equal(r.headline.display.text, '–'); assert.match(r.summary, /Enter the volume/); });
t('all 15 other units listed', () => assert.equal(calc({}).lines.length, 15));

console.log(`${pass} passed`);
