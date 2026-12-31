// Tests for engines/pressure-converter.js. Run: node tests/pressure-converter.test.mjs
// Sources (opened 2026-12-31):
//  [SP811] NIST SP 811 Appendix B.8/B.9 https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8 :
//          atmosphere standard 1.013 25 E+05 Pa (exact); bar 1.0 E+05 (exact); millibar 1.0 E+02 (exact); psi 6.894 757 E+03 Pa;
//          mmHg conventional 1.333 224 E+02 Pa; inHg conventional 3.386 389 E+03 Pa; torr 1.333 224 E+02 Pa.
//  [WIKI]  https://en.wikipedia.org/wiki/MmHg : mmHg = 13595.1 kg/m³ x 9.80665 m/s² = 133.322387415 Pa precisely; torr ≈ 133.322368421 Pa.
//  [PY]    python3 exact fractions, one-line command in the comment.
// Tolerance: relative 1e-12 on exact factors; 1e-6 where the SP 811 value is a 7-figure rounding.
import assert from 'node:assert/strict';
import { calculate } from '../engines/pressure-converter.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const calc = (o) => calculate({ value: 1, from: 'psi', to: 'bar', sig: '8', ...o });
const rel = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${msg}: got ${a}, expected ${b}`);
const c = (name, o, amount, text, tol = 1e-12) => t(name, () => { const r = calc(o); rel(r.headline.amount, amount, tol, 'amount'); if (text) assert.equal(r.headline.display.text, text); });

c('SP811 1 psi = 6,894.757 Pa (table)', { to: 'Pa' }, 6894.757, '6,894.7573 Pa', 1e-6);
// [PY] python3 -c "from fractions import Fraction as F; print(float(F(100000)/(F('0.45359237')*F('9.80665')/F('0.0254')**2)))" -> 14.50377377302092
c('PY 1 bar = 14.503774 psi', { from: 'bar', to: 'psi' }, 14.50377377302092, '14.503774 psi');
// [PY] python3 -c "from fractions import Fraction as F; print(float(F(101325)/(F('0.45359237')*F('9.80665')/F('0.0254')**2)))" -> 14.695948775513449
c('PY 1 atm = 14.695949 psi', { from: 'atm', to: 'psi' }, 14.695948775513449, '14.695949 psi');
c('SP811 1 atm = 1.01325 bar', { from: 'atm', to: 'bar' }, 1.01325, '1.01325 bar');
c('SP811 1 atm = 760 torr', { from: 'atm', to: 'torr' }, 760, '760 Torr');
c('SP811 1 bar = 1,000 mbar', { from: 'bar', to: 'mbar' }, 1000, '1,000 mbar');
c('WIKI 1 mmHg = 133.322387415 Pa', { from: 'mmHg', to: 'Pa', sig: '12' }, 133.322387415, '133.322387415 Pa');
c('SP811 1 inHg = 3,386.389 Pa (table)', { from: 'inHg', to: 'Pa' }, 3386.389, null, 1e-6);
// [PY] python3 -c "from fractions import Fraction as F; print(float(F(101325)/(F('13595.1')*F('9.80665')/1000*F('25.4'))))" -> 29.921255579748475
c('PY 1 atm = 29.921256 inHg', { from: 'atm', to: 'inHg' }, 29.921255579748475, '29.921256 inHg');
// [PY] python3 -c "from fractions import Fraction as F; print(float(F(101325)/(F('13595.1')*F('9.80665')/1000)))" -> 759.9998917256113
c('PY 1 atm = 759.99989 mmHg (torr vs mmHg)', { from: 'atm', to: 'mmHg' }, 759.9998917256113, '759.99989 mmHg');
// [PY] python3 -c "from fractions import Fraction as F; print(float(32*F('0.45359237')*F('9.80665')/F('0.0254')**2/100000))" -> 2.2063223338138758
c('PY 32 psi = 2.2063223 bar', { value: 32 }, 2.2063223338138758, '2.2063223 bar');
// [PY] python3 -c "from fractions import Fraction as F; print(float(120*F('13595.1')*F('9.80665')/10**6))" -> 15.9986864898
c('PY 120 mmHg = 15.998686 kPa', { value: 120, from: 'mmHg', to: 'kPa' }, 15.9986864898, '15.998686 kPa');
// [PY] python3 -c "from fractions import Fraction as F; print(float(10**12/(F('0.45359237')*F('9.80665')/F('0.0254')**2)))" -> 145037737.7302092
c('PY very large 1,000,000 MPa = 145,037,740 psi', { value: 1e6, from: 'MPa', to: 'psi' }, 145037737.7302092, '145,037,740 psi');
c('zero converts to 0', { value: 0 }, 0, '0 bar');
t('gauge pressure note for psi/bar', () => assert.match(calc({}).notes.join(' '), /gauge pressure/));
t('blank input gives a friendly message', () => { const r = calc({ value: '' }); assert.equal(r.headline.display.text, '–'); assert.match(r.summary, /Enter the pressure/); });
t('all 9 other units listed', () => assert.equal(calc({}).lines.length, 9));

console.log(`${pass} passed`);
