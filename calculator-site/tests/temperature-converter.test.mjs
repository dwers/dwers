// Tests for engines/temperature-converter.js. Run: node tests/temperature-converter.test.mjs
// Sources (opened 2026-12-31):
//  [SP811] NIST SP 811 Appendix B.9, Temperature https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b9 :
//          T/K = t/°C + 273.15; t/°C = (t/°F − 32)/1.8; T/K = (t/°F + 459.67)/1.8; T/K = (T/°R)/1.8.
//  [PY]    python3 exact fractions applying those formulas, one-line command in the comment.
// Tolerance: 1e-9 degrees on the numeric amount (exact formulas); display text compared exactly.
import assert from 'node:assert/strict';
import { calculate } from '../engines/temperature-converter.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const calc = (o) => calculate({ value: 20, from: 'C', to: 'F', dec: '2', ...o });
const c = (name, o, amount, text) => t(name, () => { const r = calc(o); assert.ok(Math.abs(r.headline.amount - amount) <= 1e-9 * Math.max(1, Math.abs(amount)), `got ${r.headline.amount}, expected ${amount}`); if (text) assert.equal(r.headline.display.text, text); });

// [PY] python3 -c "from fractions import Fraction as F; print(float(37*F('1.8')+32))" -> 98.6
c('PY 37 °C = 98.6 °F', { value: 37 }, 98.6, '98.6 °F');
c('SP811 -40 °C = -40 °F (scales cross)', { value: -40 }, -40, '−40 °F');
c('SP811 0 °C = 273.15 K (zero input)', { value: 0, to: 'K' }, 273.15, '273.15 K');
// [PY] python3 -c "from fractions import Fraction as F; print(float((451-32)/F('1.8')))" -> 232.77777777777777
c('PY 451 °F = 232.78 °C', { value: 451, from: 'F', to: 'C' }, 232.77777777777777, '232.78 °C');
// [PY] python3 -c "from fractions import Fraction as F; print(float((0+F('459.67'))/F('1.8')))" -> 255.37222222222223
c('PY 0 °F = 255.37 K', { value: 0, from: 'F', to: 'K' }, 255.37222222222223, '255.37 K');
// [PY] python3 -c "from fractions import Fraction as F; print(float((1000+F('273.15'))*F('1.8')))" -> 2291.67
c('PY 1000 °C = 2,291.67 °R', { value: 1000, to: 'R' }, 2291.67, '2,291.67 °R');
// [PY] python3 -c "from fractions import Fraction as F; print(float(F('491.67')/F('1.8')-F('273.15')))" -> 0.0
c('PY 491.67 °R = 0 °C (water freezes)', { value: 491.67, from: 'R', to: 'C' }, 0, '0 °C');
c('SP811 0 K = -459.67 °F (absolute zero, no warning)', { value: 0, from: 'K', to: 'F' }, -459.67, '−459.67 °F');
c('PY -10 °C = 14 °F (negative input)', { value: -10 }, 14, '14 °F');
// [PY] python3 -c "from fractions import Fraction as F; print(float(F(10**9)*F('1.8')+32))" -> 1800000032.0
c('PY very large 1e9 °C = 1,800,000,032 °F', { value: 1e9 }, 1800000032, '1,800,000,032 °F');
c('whole degrees option: 37.5 °C = 100 °F (99.5 rounds to 100)', { value: 37.5, dec: '0' }, 99.5, '100 °F');
t('below absolute zero: -300 °C is converted but warned', () => {
  const r = calc({ value: -300 }); // [PY] -300*1.8+32 = -508
  assert.ok(Math.abs(r.headline.amount + 508) < 1e-9); assert.match(r.notes[0], /below absolute zero/); assert.match(r.headline.label, /below absolute zero/);
});
t('exactly absolute zero (-273.15 °C) gives no warning', () => assert.ok(!/Warning/.test(calc({ value: -273.15, to: 'K' }).notes.join(' '))));
t('blank input gives a friendly message', () => { const r = calc({ value: '' }); assert.equal(r.headline.display.text, '–'); assert.match(r.summary, /Enter the temperature/); });
t('difference note: 1 °C change = 1.8 °F change', () => assert.match(calc({}).notes.join(' '), /1 °C is a change of 1\.8 °F/));
t('other scales listed (3 lines)', () => { const r = calc({ value: 100 }); assert.equal(r.lines.length, 3); assert.equal(r.lines.find((l) => l.id === 'K').text, '373.15 K'); });

console.log(`${pass} passed`);
