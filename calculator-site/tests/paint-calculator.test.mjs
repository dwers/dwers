// Tests for engines/paint-calculator.js. Run: node tests/paint-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [SW]   Sherwin-Williams Emerald Interior Latex Matte PDS https://sherwin-williams.com/document/PDS/en/035777358153 : 350-400 sq ft/gal.
//  [BM]   Benjamin Moore Regal Select N550 https://www.benjaminmoore.com/en-us/product/regal-select-waterborne-interior-paint-satin-pearl-1-gallon/N550 : 400-450 sq ft/gal.
//  [BMCA] Benjamin Moore Regal Select F549 (Canada) https://www.benjaminmoore.com/en-ca/product/regal-select-waterborne-interior-paint-eggshell-3-79-l/F549 : 37-42 m2 per 3.79 L.
//  [BEHR] Behr https://www.behr.com/how-to/exterior/how-much-exterior-paint-to-buy : average door 20 sq ft, average window 15 sq ft.
//  [NIST] 1 sq ft = 0.09290304 m2; 1 US gal = 3.785411784 L.
//  [PY]   python3 with up = lambda x: max(0, math.ceil(x - 1e-9)), S = 0.09290304, G = 3.785411784; commands in comments.
// Tolerance: 1e-6 on areas and amounts; amounts to buy exact.
import assert from 'node:assert/strict';
import { calculate } from '../engines/paint-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const base = { units: 'imperial', perimeter: 48, height: 8, doors: 1, windows: 1, doorArea: '', windowArea: '', coats: 2, coverage: 'sw', customCoverage: '', waste: 0, price: '', currency: 'USD' };
const calc = (o) => calculate({ ...base, ...o });

// [PY] p=48*8-35=349; t=698; 698/350=1.99429 -> 2 gal
t('12 x 12 ft room, 8 ft walls, 1 door + 1 window, 2 coats at 350 sq ft/gal -> 349 sq ft, 1.994 gal, buy 2', () => {
  const r = calc({}); near(line(r, 'paintable'), 349, 1e-9, 'area'); near(line(r, 'gallons'), 1.9942857, 1e-6, 'gal'); assert.equal(r.headline.amount, 2);
});
// [PY] 698*1.5/400 = 2.6175 -> 3
t('Same room, 3 coats of Benjamin Moore at 400 sq ft/gal -> 2.6175 gal, buy 3', () => {
  const r = calc({ coats: 3, coverage: 'bm' }); near(line(r, 'gallons'), 2.6175, 1e-9, 'gal'); assert.equal(r.headline.amount, 3);
});
// [PY] w=33.6/S; p=w-35 -> 30.3484 m2; g=p*2/350 -> 1.86667 gal = 7.06612 L -> 8 L
t('Unit switch: 14 m of wall x 2.4 m, typical door and window, 2 coats at 350 sq ft/gal -> 7.07 L, buy 8 L', () => {
  const r = calc({ units: 'metric', perimeter: 14, height: 2.4 });
  near(line(r, 'paintable'), 30.3483936, 1e-6, 'm2'); near(line(r, 'litres'), 7.0661176, 1e-6, 'L'); assert.equal(r.headline.amount, 8); assert.equal(line(r, 'galBuy'), 2);
});
// [PY] L = 30.3483936*2/(37/3.79) = 6.2173 -> 7
t('Metric with Benjamin Moore Canada 37 m2 per 3.79 L -> 6.217 L, buy 7', () => {
  const r = calc({ units: 'metric', perimeter: 14, height: 2.4, coverage: 'bmca' }); near(line(r, 'litres'), 6.2173196, 1e-6, 'L'); assert.equal(r.headline.amount, 7);
});
// [PY] L = 30.3483936*2*1.1/12 = 5.5639 -> 6 L, x 8 = 48
t('Own coverage 12 m2/L, 10% extra, £8 a litre -> 6 L, £48', () => {
  const r = calc({ units: 'metric', perimeter: 14, height: 2.4, coverage: 'custom', customCoverage: 12, waste: 10, price: 8, currency: 'GBP' });
  near(line(r, 'litres'), 5.56387216, 1e-6, 'L'); assert.equal(r.headline.amount, 6); near(line(r, 'cost'), 48, 1e-9, 'cost');
});
// [PY] p=60*9-2*21-3*12=462; 924/300=3.08 -> 4 gal; 4*45.99=183.96
t('Own sizes: 60 ft x 9 ft, 2 doors of 21 sq ft, 3 windows of 12 sq ft, 300 sq ft/gal at $45.99 -> 4 gal, $183.96', () => {
  const r = calc({ perimeter: 60, height: 9, doors: 2, windows: 3, doorArea: 21, windowArea: 12, coverage: 'custom', customCoverage: 300, price: 45.99 });
  near(line(r, 'paintable'), 462, 1e-9, 'area'); assert.equal(r.headline.amount, 4); near(line(r, 'cost'), 183.96, 1e-9, 'cost');
});
// [PY] 1e6*2/350 = 5714.29 -> 5715
t('Very large: 100,000 ft of wall x 10 ft, no openings -> 5,715 gal; over 1e8 sq ft gives a message', () => {
  assert.equal(calc({ perimeter: 100000, height: 10, doors: 0, windows: 0 }).headline.amount, 5715);
  assert.match(calc({ perimeter: 1e7, height: 100 }).summary, /Check the units/);
});
t('Openings larger than the wall -> zero to paint with a note', () => { const r = calc({ perimeter: 4, height: 8, doors: 3 }); assert.equal(r.headline.amount, 0); assert.ok(r.notes.length > 0); });
t('Zero height gives 0 gallons', () => assert.equal(calc({ height: 0, doors: 0, windows: 0 }).headline.amount, 0));
t('Blank or bad input gives a friendly message, never throws', () => {
  assert.equal(calc({ perimeter: '' }).headline.display.text, '–'); assert.match(calc({ height: '' }).summary, /height/);
  assert.match(calc({ perimeter: -5 }).summary, /positive/);
  const r = calc({ coverage: 'custom', customCoverage: '' }); assert.equal(r.headline.amount, 2); assert.match(r.notes.join(' '), /own coverage/);
  assert.equal(calc({ doors: '', windows: '' }).headline.amount, 3); // [PY] 384*2/350 = 2.19 -> 3
});

console.log(`${pass} passed`);
