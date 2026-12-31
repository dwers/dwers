// Tests for engines/roofing-calculator.js. Run: node tests/roofing-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [GAF]  GAF, How many bundles of shingles are in a square
//         https://www.gaf.com/en-us/blog/your-home/how-many-bundles-of-shingles-are-in-a-square---63a47862-f7e1-4e73-abcf-8d09917a8b8d :
//         gable roof of two 40 x 30 ft planes = 2,400 sq ft = 24 squares = 72 bundles; 1,000 sq ft = 10 squares = 30 bundles.
//  [IKO]  IKO, Estimating How Much Roofing Is Required (Table 1)
//         https://www.iko.com/na/wp-content/uploads/sites/8/document-library/Estimating-How-Much-Roofing-Is-Required.pdf :
//         factors 4 = 1.054, 6 = 1.118, 9 = 1.250, 12 = 1.414; example 1,302 sq ft x 1.250 = 1,627.5 sq ft.
//  [ROLL] GAF FeltBuster 10 squares a roll; TAMKO No. 15 felt 4 squares a roll (URLs in META.sources).
//  [PY]   python3 with up = lambda x: max(0, math.ceil(x - 1e-9)); commands in comments.
// Tolerance: 0.0005 on IKO factors (3 decimals printed); 1e-6 on areas; counts exact.
import assert from 'node:assert/strict';
import { calculate } from '../engines/roofing-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const base = { units: 'imperial', length: 40, width: 60, overhang: '', pitch: 0, waste: 0, bundles: '3', roll: 'synthetic', price: '', priceUnit: 'bundle', currency: 'USD' };
const calc = (o) => calculate({ ...base, ...o });

t('GAF: 2,400 sq ft of roof planes, no waste -> 24 squares, 72 bundles (3 synthetic rolls)', () => {
  const r = calc({}); near(line(r, 'roof'), 2400, 1e-9, 'area'); near(line(r, 'squares'), 24, 1e-9, 'squares'); assert.equal(r.headline.amount, 72); assert.equal(line(r, 'rolls'), 3);
});
t('GAF quick reference: 1,000 sq ft -> 10 squares, 30 bundles', () => assert.equal(calc({ length: 25, width: 40 }).headline.amount, 30));
t('IKO pitch factors 4, 6, 9, 12 in 12 -> 1.054, 1.118, 1.250, 1.414', () => {
  for (const [p, f] of [[4, 1.054], [6, 1.118], [9, 1.25], [12, 1.414]]) near(line(calc({ pitch: p }), 'mult'), f, 0.0005, `pitch ${p}`);
});
t('IKO example: 1,302 sq ft at 9 in 12 -> 1,627.5 sq ft', () => near(line(calc({ length: 1302, width: 1, pitch: 9 }), 'roof'), 1627.5, 1e-6, 'IKO area'));
// [PY] f=42*32; r=f*math.sqrt(1.25); w=r*1.1 -> 1502.638, 1652.901, 16.53 sq; up(w/100*3)=50; up(w/1000)=2; up(w/400)=5
t('40 x 30 ft, 12 in overhang, 6/12, 10% -> 1,502.6 sq ft, 50 bundles, 2 synthetic or 5 felt rolls', () => {
  const r = calc({ length: 40, width: 30, overhang: 12, pitch: 6, waste: 10 });
  near(line(r, 'roof'), 1502.6376809, 1e-6, 'roof'); assert.equal(r.headline.amount, 50); assert.equal(line(r, 'rolls'), 2);
  assert.equal(line(calc({ length: 40, width: 30, overhang: 12, pitch: 6, waste: 10, roll: 'felt15' }), 'rolls'), 5);
});
// [PY] f=13*10/0.09290304; r=f*math.sqrt(1+(4/12)**2) -> 1475.0005 sq ft = 137.032 m2; w=r*1.15 -> up(w/100*3)=51, up(w/1000)=2
t('Unit switch: 12 x 9 m, 50 cm overhang, 4/12, 15% -> 137.03 m2, 51 bundles, 2 rolls', () => {
  const r = calc({ units: 'metric', length: 12, width: 9, overhang: 50, pitch: 4, waste: 15 });
  near(line(r, 'roofM2'), 137.032032, 1e-5, 'm2'); assert.equal(r.headline.amount, 51); assert.equal(line(r, 'rolls'), 2);
});
// [PY] r=1500*math.sqrt(1+(8/12)**2) -> 1802.78; b=up(r*1.1/100*4)=80; 80/4*120 = 2400
t('30 x 50 ft, 8/12, 10%, 4 bundles a square at $120 a square -> 80 bundles, $2,400', () => {
  const r = calc({ length: 30, width: 50, pitch: 8, waste: 10, bundles: '4', price: 120, priceUnit: 'square' });
  assert.equal(r.headline.amount, 80); near(line(r, 'cost'), 2400, 1e-9, 'cost');
});
// [PY] 50 bundles * 42.5 = 2125
t('Price per bundle: 50 bundles at C$42.50 -> C$2,125', () => { const r = calc({ length: 40, width: 30, overhang: 12, pitch: 6, waste: 10, price: 42.5, currency: 'CAD' }); near(line(r, 'cost'), 2125, 1e-9, 'cost'); assert.equal(r.currency, 'CAD'); });
// [PY] 25e6*math.sqrt(2) -> 35355339.06; up(.../100*3) = 1060661
t('Very large: 5,000 x 5,000 ft at 12/12 -> 1,060,661 bundles; over 1e8 sq ft gives a message', () => {
  assert.equal(calc({ length: 5000, width: 5000, pitch: 12 }).headline.amount, 1060661);
  assert.match(calc({ length: 1e5, width: 1e5 }).summary, /Check the units/);
});
t('Zero width gives 0 bundles; pitch over 24 gives a message', () => { assert.equal(calc({ width: 0 }).headline.amount, 0); assert.match(calc({ pitch: 30 }).summary, /24 in 12/); });
t('Blank or bad input gives a friendly message, never throws', () => {
  assert.equal(calc({ length: '' }).headline.display.text, '–'); assert.match(calc({ width: '' }).summary, /width/);
  assert.match(calc({ length: -1 }).summary, /positive/); assert.equal(calc({ pitch: '' }).headline.amount, 72);
});

console.log(`${pass} passed`);
