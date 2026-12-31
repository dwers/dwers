// Tests for engines/mulch-calculator.js. Run: node tests/mulch-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [SC]   Scotts Nature Scapes Colour Enhanced Mulch https://scottsmiraclegro.com/en-ca/scotts-nature-scapes-colour-enhanced-mulch.html :
//         a 2 cu ft bag covers 12 sq ft at 2 in, 8 sq ft at 3 in, 6 sq ft at 4 in.
//  [NIST] 1 cu yd = 27 cu ft; 1 cu ft = 0.028316846592 m3 https://www.nist.gov/document/2026-nist-handbook-44-appendix-c
//  [PY]   python3 with up = lambda x: max(0, math.ceil(x - 1e-9)), F = 0.028316846592; commands in comments.
// Tolerance: 1e-6 on volumes; bag counts exact.
import assert from 'node:assert/strict';
import { calculate } from '../engines/mulch-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const base = { units: 'imperial', shape: 'rect', length: 10, width: 12, depth: 3, waste: 0, price: '', priceUnit: 'bag', currency: 'USD' };
const calc = (o) => calculate({ ...base, ...o });

t('SC: one 2 cu ft bag covers 12 sq ft at 2 in, 8 sq ft at 3 in, 6 sq ft at 4 in', () => {
  for (const [w, d] of [[12, 2], [8, 3], [6, 4]]) { const r = calc({ length: 1, width: w, depth: d }); near(line(r, 'ft3'), 2, 1e-9, `${w} sq ft at ${d} in`); assert.equal(line(r, 'bags'), 1); }
});
// [PY] v=10*12*3/12 -> 30 cu ft, 1.1111 cu yd, 0.849505 m3, 15 bags
t('10 x 12 ft bed, 3 in deep -> 1.111 cu yd, 0.8495 m3, 15 bags', () => {
  const r = calc({}); near(r.headline.amount, 1.1111111, 1e-6, 'yd3'); near(line(r, 'm3'), 0.84950540, 1e-6, 'm3'); assert.equal(line(r, 'bags'), 15);
});
// [PY] 4*3*0.075 = 0.9 m3 = 31.7832 cu ft -> 16 bags
t('Unit switch: 4 x 3 m bed, 7.5 cm deep -> 0.9 m3, 16 bags', () => {
  const r = calc({ units: 'metric', length: 4, width: 3, depth: 7.5 }); near(r.headline.amount, 0.9, 1e-9, 'm3'); near(line(r, 'ft3'), 31.7832, 1e-4, 'ft3'); assert.equal(line(r, 'bags'), 16);
});
// [PY] math.pi*4**2*2/12 = 8.37758 cu ft -> 5 bags
t('Round bed 8 ft across, 2 in deep -> 8.378 cu ft, 5 bags', () => { const r = calc({ shape: 'circle', length: 8, width: '', depth: 2 }); near(line(r, 'ft3'), 8.3775804, 1e-6, 'ft3'); assert.equal(line(r, 'bags'), 5); });
// [PY] up(27/2) = 14
t('One cubic yard (9 x 9 ft at 4 in) -> 14 bags', () => { const r = calc({ length: 9, width: 9, depth: 4 }); near(r.headline.amount, 1, 1e-9, 'yd3'); assert.equal(line(r, 'bags'), 14); });
// [PY] 20*30*4/12*1.1/27 = 8.148 cu yd x $38 = 309.63
t('20 x 30 ft, 4 in, 10% extra, $38 per cubic yard -> 8.148 cu yd, $309.63', () => {
  const r = calc({ length: 20, width: 30, depth: 4, waste: 10, price: 38, priceUnit: 'yd3' }); near(r.headline.amount, 8.1481481, 1e-6, 'yd3'); near(line(r, 'cost'), 309.6296296, 1e-6, 'cost');
});
// [PY] 5*2*0.05*1.1 = 0.55 m3 x 60 = 33; bags up(0.55/F/2) = 10
t('5 x 2 m, 5 cm, 10% extra, €60 per cubic metre -> 0.55 m3, €33, 10 bags', () => {
  const r = calc({ units: 'metric', length: 5, width: 2, depth: 5, waste: 10, price: 60, priceUnit: 'm3', currency: 'EUR' });
  near(r.headline.amount, 0.55, 1e-9, 'm3'); near(line(r, 'cost'), 33, 1e-9, 'cost'); assert.equal(line(r, 'bags'), 10);
});
t('Price per bag: 15 bags at $4.98 -> $74.70', () => near(line(calc({ price: 4.98 }), 'cost'), 74.7, 1e-9, 'cost')); // [PY] 15*4.98
// [PY] 1000*1000*3/12/27 = 9259.26
t('Very large: 1,000 x 1,000 ft at 3 in -> 9,259.26 cu yd; over 1e9 cu ft gives a message', () => {
  near(calc({ length: 1000, width: 1000 }).headline.amount, 9259.259259, 1e-5, 'big'); assert.match(calc({ length: 1e6, width: 1e6 }).summary, /Check the units/);
});
t('Zero depth gives 0 and 0 bags', () => { const r = calc({ depth: 0 }); assert.equal(r.headline.amount, 0); assert.equal(line(r, 'bags'), 0); });
t('Blank or bad input gives a friendly message, never throws', () => {
  assert.equal(calc({ length: '' }).headline.display.text, '–'); assert.match(calc({ width: '' }).summary, /width/);
  assert.match(calc({ depth: '' }).summary, /depth/); assert.match(calc({ depth: -2 }).summary, /positive/);
});

console.log(`${pass} passed`);
