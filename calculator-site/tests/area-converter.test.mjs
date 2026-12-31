// Tests for engines/area-converter.js. Run: node tests/area-converter.test.mjs
// Sources (opened 2026-12-31):
//  [HB44] NIST Handbook 44 (2026) Appendix C https://www.nist.gov/document/2026-nist-handbook-44-appendix-c :
//         acre = 43 560 sq ft (exactly) = 4 046.856 422 4 m²; hectare = 10 000 m² (exactly); square mile = 2 589 988.110 336 m².
//  [SP811] NIST SP 811 B.8: square inch 6.4516 E-04 m² (exact); square foot 9.290 304 E-02 m² (exact).
//  [WIKI] Wikipedia Marla (unit) https://en.wikipedia.org/wiki/Marla_(unit) : marla = 30.25 sq yd = 272.25 sq ft; 20 marla = 1 kanal.
//  [ZAM]  Zameen.com https://www.zameen.com/blog/plot-size-conversions-pakistan.html : 1 marla = 225 sq ft;
//         1 kanal (20 marla) = 4500 sq ft = 418.06 sq m = 500 sq yd.
//  [PY]   python3 exact fractions, one-line command in the comment.
// Tolerance: relative 1e-12 on the numeric amount; display text compared exactly.
import assert from 'node:assert/strict';
import { calculate } from '../engines/area-converter.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const calc = (o) => calculate({ value: 1, from: 'm2', to: 'ft2', marla: '272.25', sig: '8', ...o });
const rel = (a, b, msg) => assert.ok(Math.abs(a - b) <= 1e-12 * Math.max(1, Math.abs(b)), `${msg}: got ${a}, expected ${b}`);
const c = (name, o, amount, text) => t(name, () => { const r = calc(o); rel(r.headline.amount, amount, 'amount'); if (text) assert.equal(r.headline.display.text, text); });

// [PY] python3 -c "from fractions import Fraction as F; print(float(1/F('0.09290304')))" -> 10.763910416709722
c('PY 1 m² = 10.763910 sq ft', {}, 10.763910416709722, '10.76391 sq ft');
c('HB44 1 acre = 43,560 sq ft', { from: 'acre', to: 'ft2' }, 43560, '43,560 sq ft');
c('HB44 1 acre = 4,046.8564224 m²', { from: 'acre', to: 'm2', sig: '12' }, 4046.8564224, '4,046.8564224 m²');
// [PY] python3 -c "from fractions import Fraction as F; print(float(10000/(43560*F('0.09290304'))))" -> 2.4710538146716536
c('PY 1 ha = 2.4710538 acres', { from: 'ha', to: 'acre' }, 2.4710538146716536, '2.4710538 acres');
c('HB44 1 sq mi = 640 acres', { from: 'mi2', to: 'acre' }, 640, '640 acres');
c('WIKI 1 kanal = 20 marla', { from: 'kanal', to: 'marla' }, 20, '20 marla');
c('WIKI 1 marla = 272.25 sq ft (standard)', { from: 'marla', to: 'ft2' }, 272.25, '272.25 sq ft');
// [PY] python3 -c "from fractions import Fraction as F; print(float(43560/F('272.25')))" -> 160.0
c('PY 1 acre = 160 standard marla', { from: 'acre', to: 'marla' }, 160, '160 marla');
c('ZAM 1 kanal (225 sq ft marla) = 4,500 sq ft', { from: 'kanal', to: 'ft2', marla: '225' }, 4500, '4,500 sq ft');
// [ZAM] 418.06 sq m; [PY] python3 -c "from fractions import Fraction as F; print(float(4500*F('0.09290304')))" -> 418.06368
c('ZAM/PY 1 kanal (225) = 418.06368 m²', { from: 'kanal', to: 'm2', marla: '225' }, 418.06368, '418.06368 m²');
c('ZAM 1 kanal (225) = 500 sq yd', { from: 'kanal', to: 'yd2', marla: '225' }, 500, '500 sq yd');
// [PY] python3 -c "from fractions import Fraction as F; print(float(10**12/(640*43560*F('0.09290304'))))" -> 386102.15854244586
c('PY very large 10^12 m² = 386,102.16 sq mi', { value: 1e12, to: 'mi2' }, 386102.15854244586, '386,102.16 sq mi');
// [PY] python3 -c "from fractions import Fraction as F; print(float(F('1e-6')/F('0.00064516')))" -> 0.0015500031000062
c('PY 1 mm² = 0.0015500031 sq in', { from: 'mm2', to: 'in2' }, 0.0015500031000062, '0.0015500031 sq in');
c('zero converts to 0', { value: 0 }, 0, '0 sq ft');
t('blank input gives a friendly message', () => { const r = calc({ value: '' }); assert.equal(r.headline.display.text, '–'); assert.match(r.summary, /Enter the area/); });
t('marla note shown and names the size', () => assert.match(calc({ from: 'marla' }).notes.join(' '), /272\.25 sq ft/));
t('all 11 other units listed', () => assert.equal(calc({}).lines.length, 11));

console.log(`${pass} passed`);
