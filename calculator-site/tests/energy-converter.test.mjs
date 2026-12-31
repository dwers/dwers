// Tests for engines/energy-converter.js. Run: node tests/energy-converter.test.mjs
// Sources (opened 2026-12-31):
//  [SP811] NIST SP 811 Appendix B.8/B.9 https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8 :
//          calorie th 4.184 J (exact); kilocalorie IT 4.1868 E+03 J; watt hour 3.6 E+03 J (exact); BtuIT 1.055 056 E+03 J;
//          therm (U.S.) 1.054 804 E+08 J (exact); therm (EC) 1.055 06 E+08 J (exact); electronvolt 1.602 177 E-19 J;
//          foot pound-force 1.355 818 J.
//  [FN]    SP 811 footnotes https://www.nist.gov/pml/special-publication-811/nist-guide-si-footnotes :
//          "the exact conversion factor for the International Table Btu is 1.055 055 852 62 kJ"; pound-force 4.448 221 615 260 5 N exact.
//  [CODATA] https://physics.nist.gov/cuu/Constants/Table/allascii.txt : electron volt-joule relationship 1.602 176 634 e-19 J (exact).
//  [PY]    python3 exact fractions, one-line command in the comment.
// Tolerance: relative 1e-12 on exact factors; 1e-6 where the SP 811 table value is rounded to 7 figures.
import assert from 'node:assert/strict';
import { calculate } from '../engines/energy-converter.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const calc = (o) => calculate({ value: 1, from: 'kcal', to: 'kJ', sig: '8', ...o });
const rel = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol * Math.max(1e-300, Math.abs(b)), `${msg}: got ${a}, expected ${b}`);
const c = (name, o, amount, text, tol = 1e-12) => t(name, () => { const r = calc(o); rel(r.headline.amount, amount, tol, 'amount'); if (text) assert.equal(r.headline.display.text, text); });

c('SP811 1 kcal = 4.184 kJ', {}, 4.184, '4.184 kJ');
c('SP811 1 cal = 4.184 J', { from: 'cal', to: 'J' }, 4.184, '4.184 J');
c('SP811 1 Wh = 3,600 J', { from: 'Wh', to: 'J' }, 3600, '3,600 J');
c('SP811 1 kWh = 3,600,000 J', { from: 'kWh', to: 'J' }, 3.6e6, '3,600,000 J');
c('FN 1 Btu = 1.0550559 kJ (exact 1.05505585262)', { from: 'Btu', to: 'kJ' }, 1.05505585262, '1.0550559 kJ');
c('SP811 1 US therm = 105,480,400 J', { from: 'thm', to: 'J', sig: '10' }, 105480400, '105,480,400 J');
c('CODATA 1 eV = 1.6021766 × 10^-19 J', { from: 'eV', to: 'J' }, 1.602176634e-19, '1.6021766 × 10^-19 J');
c('SP811 1 ft·lbf = 1.355818 J (table, 7 figures)', { from: 'ftlbf', to: 'J' }, 1.355818, null, 1e-6);
// [PY] python3 -c "from fractions import Fraction as F; print(float(3600000/F('1055.05585262')))" -> 3412.141633127942
c('PY 1 kWh = 3,412.1416 Btu', { from: 'kWh', to: 'Btu' }, 3412.141633127942, '3,412.1416 Btu');
// [PY] python3 -c "print(105480400/3600000)" -> 29.30011111111111
c('PY 1 US therm = 29.300111 kWh', { from: 'thm', to: 'kWh' }, 29.30011111111111, '29.300111 kWh');
// [PY] python3 -c "print(2000*4184/1000)" -> 8368.0
c('PY 2,000 food Calories = 8,368 kJ', { value: 2000 }, 8368, '8,368 kJ');
// [PY] python3 -c "from fractions import Fraction as F; print(float(F(4184)/F('1055.05585262')))" -> 3.9656668313909194
c('PY 1 kcal = 3.9656668 Btu', { to: 'Btu' }, 3.9656668313909194, '3.9656668 Btu');
// [PY] python3 -c "from fractions import Fraction as F; print(float(1/F('1.602176634e-19')))" -> 6.241509074460762e+18
c('PY 1 J = 6.2415091 × 10^18 eV', { from: 'J', to: 'eV' }, 6.241509074460762e18, '6.2415091 × 10^18 eV');
// [PY] python3 -c "from fractions import Fraction as F; print(float(F(10**15)*3600000/F('1.054804e8')))" -> 34129563407040.55
c('PY very large 10^15 kWh = 34,129,563,000,000 therms', { value: 1e15, from: 'kWh', to: 'thm' }, 34129563407040.55, '34,129,563,000,000 thm');
c('zero converts to 0', { value: 0 }, 0, '0 kJ');
t('blank input gives a friendly message', () => { const r = calc({ value: '' }); assert.equal(r.headline.display.text, '–'); assert.match(r.summary, /Enter the energy/); });
t('all 9 other units listed', () => assert.equal(calc({}).lines.length, 9));

console.log(`${pass} passed`);
