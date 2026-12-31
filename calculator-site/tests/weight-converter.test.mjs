// Tests for engines/weight-converter.js. Run: node tests/weight-converter.test.mjs
// Sources (opened 2026-12-31):
//  [HB44] NIST Handbook 44 (2026) Appendix C https://www.nist.gov/document/2026-nist-handbook-44-appendix-c :
//         avoirdupois pound = 453.592 37 g (exactly); metric carat = 200 mg (exactly); short ton = 2 000 lb; long ton = 2 240 lb.
//  [UK]   Weights and Measures Act 1985 Sch. 1 https://www.legislation.gov.uk/ukpga/1985/72/schedule/1 :
//         stone = 14 pounds; ton = 2240 pounds; ounce troy = 0.031 103 476 8 kg; carat (metric) = 1/5 gram.
//  [PY]   python3 exact fractions, one-line command in the comment.
// Tolerance: relative 1e-12 on the numeric amount; display text compared exactly.
import assert from 'node:assert/strict';
import { calculate } from '../engines/weight-converter.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const calc = (o) => calculate({ value: 1, from: 'kg', to: 'lb', sig: '8', ...o });
const rel = (a, b, msg) => assert.ok(Math.abs(a - b) <= 1e-12 * Math.max(1, Math.abs(b)), `${msg}: got ${a}, expected ${b}`);
const c = (name, o, amount, text) => t(name, () => { const r = calc(o); rel(r.headline.amount, amount, 'amount'); if (text) assert.equal(r.headline.display.text, text); });

// [PY] python3 -c "from fractions import Fraction as F; print(float(1/F('0.45359237')))" -> 2.2046226218487757
c('PY 1 kg = 2.2046226 lb', {}, 2.2046226218487757, '2.2046226 lb');
c('HB44 1 lb = 453.59237 g exactly', { from: 'lb', to: 'g' }, 453.59237, '453.59237 g');
c('UK 1 stone = 14 lb', { from: 'st', to: 'lb' }, 14, '14 lb');
// [PY] python3 -c "from fractions import Fraction as F; print(float(14*F('0.45359237')))" -> 6.35029318
c('UK/PY 1 stone = 6.35029318 kg', { from: 'st', to: 'kg' }, 6.35029318, '6.3502932 kg');
// [PY] python3 -c "from fractions import Fraction as F; print(float(16/F('0.45359237')))" -> 35.27396194958041
c('PY 1 kg = 35.273962 oz', { to: 'oz' }, 35.27396194958041, '35.273962 oz');
// [PY] python3 -c "from fractions import Fraction as F; print(float(F('0.0311034768')/(F('0.45359237')/16)))" -> 1.0971428571428572
c('UK/PY 1 troy oz = 1.0971429 oz', { from: 'ozt', to: 'oz' }, 1.0971428571428572, '1.0971429 oz');
c('HB44 5 carats = 1 g', { value: 5, from: 'ct', to: 'g' }, 1, '1 g');
// [PY] python3 -c "from fractions import Fraction as F; print(float(2000*F('0.45359237')/(2240*F('0.45359237'))))" -> 0.8928571428571429
c('HB44 1 US ton = 0.89285714 UK ton', { from: 'ton_us', to: 'ton_uk' }, 0.8928571428571429, '0.89285714 UK ton');
c('HB44 1 UK ton = 1.0160469088 t', { from: 'ton_uk', to: 't', sig: '12' }, 1.0160469088, '1.0160469088 t');
// [PY] python3 -c "from fractions import Fraction as F; print(float(10**6*1000/(2000*F('0.45359237'))))" -> 1102311.310924388
c('PY very large: 1,000,000 t = 1,102,311.3 US tons', { value: 1e6, from: 't', to: 'ton_us' }, 1102311.310924388, '1,102,311.3 US ton');
c('PY tiny: 1 mg = 0.000035273962 oz', { from: 'mg', to: 'oz' }, 3.527396194958041e-5, '0.000035273962 oz');
c('zero converts to 0', { value: 0 }, 0, '0 lb');
c('0.1 + float noise: 0.3 kg = 300 g', { value: 0.3, to: 'g' }, 300, '300 g');
t('blank input gives a friendly message', () => { const r = calc({ value: '' }); assert.equal(r.headline.display.text, '–'); assert.match(r.summary, /Enter the weight/); });
t('negative input gives a friendly message', () => { const r = calc({ value: -1 }); assert.equal(r.headline.display.text, '–'); });
t('all 10 other units listed', () => assert.equal(calc({}).lines.length, 10));

console.log(`${pass} passed`);
