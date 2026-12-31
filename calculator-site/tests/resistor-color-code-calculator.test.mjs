// Tests for engines/resistor-color-code-calculator.js. Run: node tests/resistor-color-code-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [TE]  TE Connectivity resistor color codes https://www.te.com/en/products/passive-active-electronic-components/resistors/intersection/resistor-color-codes.html
//        3-band brown-black-gold = 1 Ω ±20% (0.8-1.2 Ω); 4-band brown-green-red-gold = 1500 Ω ±5% (±75 Ω);
//        5-band red-violet-black-orange + silver = 270 kΩ, 243-297 kΩ; 6-band 68 MΩ ±5% 250 ppm/°C.
//  [WIKI] https://en.wikipedia.org/wiki/Electronic_color_code : red-violet-green-gold = 27 x 10^5 = 2,700,000 Ω ±5%; IEC 60062:2016 table.
//  [PY]  python3 one-liners using the IEC table digits/multipliers, commands in comments.
// Tolerance: 1e-9 relative.
import assert from 'node:assert/strict';
import { calculate } from '../engines/resistor-color-code-calculator.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const rel = (a, b, msg) => assert.ok(Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b)), `${msg}: got ${a}, expected ${b}`);
const line = (r, id) => r.lines.find((l) => l.id === id) || { amount: NaN };
const base = { bands: '4', b1: 'brown', b2: 'black', b3: 'black', mult: 'red', tol: 'gold', tcr: 'brown' };
const c = (name, o, ohms, lo, hi, extra) => t(name, () => {
  const r = calculate({ ...base, ...o }); rel(r.headline.amount, ohms, 'ohms'); rel(line(r, 'min').amount, lo, 'min'); rel(line(r, 'max').amount, hi, 'max'); if (extra) extra(r);
});

c('TE 3-band brown-black-gold (no tolerance band) -> 1 Ω ±20%, 0.8-1.2 Ω', { b1: 'brown', b2: 'black', mult: 'gold', tol: 'none' }, 1, 0.8, 1.2);
c('TE 4-band brown-green-red-gold -> 1500 Ω ±5% (1425-1575)', { b1: 'brown', b2: 'green', mult: 'red', tol: 'gold' }, 1500, 1425, 1575, (r) => assert.equal(line(r, 'value').text, '1.5 kΩ'));
c('TE 5-band red-violet-black-orange-silver -> 270 kΩ, 243-297 kΩ', { bands: '5', b1: 'red', b2: 'violet', b3: 'black', mult: 'orange', tol: 'silver' }, 270000, 243000, 297000);
// [TE] 68 MΩ ±5% 250 ppm: blue(6) grey(8) black(0) x green(10^5) gold, black TCR. python3 -c "print(680*10**5)" -> 68000000
c('TE 6-band 68 MΩ ±5% 250 ppm/K', { bands: '6', b1: 'blue', b2: 'grey', b3: 'black', mult: 'green', tol: 'gold', tcr: 'black' }, 68e6, 64.6e6, 71.4e6, (r) => { assert.equal(line(r, 'tcr').amount, 250); assert.equal(line(r, 'value').text, '68 MΩ'); });
c('WIKI red-violet-green-gold -> 2.7 MΩ ±5%', { b1: 'red', b2: 'violet', mult: 'green', tol: 'gold' }, 2.7e6, 2.565e6, 2.835e6);
// python3 -c "print(22*0.01, 22*0.01*0.95, 22*0.01*1.05)" -> 0.22 0.209 0.231 (silver multiplier)
c('PY red-red-silver-gold -> 0.22 Ω', { b1: 'red', b2: 'red', mult: 'silver', tol: 'gold' }, 0.22, 0.209, 0.231);
// python3 -c "print(47*0.001)" -> 0.047 (pink multiplier, brown ±1%: 0.04653-0.04747)
c('PY yellow-violet-pink-brown -> 0.047 Ω ±1%', { b1: 'yellow', b2: 'violet', mult: 'pink', tol: 'brown' }, 0.047, 0.04653, 0.04747);
// python3 -c "print(102*10**1, 1020*0.99, 1020*1.01)" -> 1020 1009.8 1030.2
c('PY 5-band brown-black-red-brown-brown -> 1.02 kΩ ±1%', { bands: '5', b1: 'brown', b2: 'black', b3: 'red', mult: 'brown', tol: 'brown' }, 1020, 1009.8, 1030.2);
// python3 -c "print(100*10**2, 10000*100/1e6)" -> 10000 1.0 ; grey tolerance ±0.01% (IEC 2016): 9999-10001
c('PY 6-band brown-black-black-red-grey-brown -> 10 kΩ ±0.01%, 1 Ω per K', { bands: '6', b1: 'brown', b2: 'black', b3: 'black', mult: 'red', tol: 'grey', tcr: 'brown' }, 10000, 9999, 10001, (r) => rel(line(r, 'per_k').amount, 1, 'per K'));
// very large: python3 -c "print(99*10**9)" -> 99000000000
c('PY white-white-white-gold -> 99 GΩ', { b1: 'white', b2: 'white', mult: 'white', tol: 'gold' }, 99e9, 94.05e9, 103.95e9, (r) => assert.equal(line(r, 'value').text, '99 GΩ'));
t('Third band and TCR ignored on a 4-band resistor', () => { const r = calculate({ ...base, b3: 'white', tcr: 'black' }); rel(r.headline.amount, 1000, 'ohms'); assert.ok(!r.lines.some((l) => l.id === 'tcr')); });
t('Zero-ohm and invalid colours give a value or a message, never throw', () => {
  const z = calculate({ ...base, b1: 'black', b2: 'black', mult: 'black' }); assert.equal(z.headline.amount, 0); assert.ok(z.notes.length >= 1);
  for (const o of [{ b1: 'gold' }, { mult: 'none' }, { tol: 'white' }, { bands: '6', tcr: 'gold' }, { b1: '' }]) { const r = calculate({ ...base, ...o }); assert.equal(r.headline.display.text, '–'); }
});

console.log(`${pass} passed`);
