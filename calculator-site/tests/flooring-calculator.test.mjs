// Tests for engines/flooring-calculator.js. Run: node tests/flooring-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [LL]   LL Flooring https://llflooring.com/b/education/flooring-basics/how-measure-and-calculate-square-footage-room :
//         12 x 10 ft = 120 sq ft; 10% waste -> 132 sq ft; 5% -> 126; 15% -> 138.
//  [INCH] Inch Calculator https://www.inchcalculator.com/flooring-calculator/ : 20% for herringbone -> 120 x 1.2 = 144; boxes rounded up.
//  [NIST] NIST HB 44 (2027) Appendix C https://www.nist.gov/document/2027-hb-44-appendix-c : 1 sq ft = 0.09290304 sq m.
//  [PY]   Exact python3 fractions, e.g. python3 -c "import math;print(132/22.5, math.ceil(132/22.5), 6*22.5*3.49)" -> 5.8667 6 471.15
// Tolerance: 1e-9 (exact arithmetic); money $0.005.
import assert from 'node:assert/strict';
import { calculate } from '../engines/flooring-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const calc = (o) => calculate({ units: 'ft', length: 12, width: 10, extra: '', waste: 10, coverage: '', price: '', priceUnit: 'area', currency: 'USD', ...o });

t('LL 12 x 10 ft, 10% waste -> 120 sq ft, 132 to buy', () => { const r = calc({}); near(line(r, 'area'), 120, 1e-9, 'area'); near(r.headline.amount, 132, 1e-9, 'buy'); });
t('LL waste 5% -> 126, 15% -> 138; INCH 20% -> 144', () => {
  near(calc({ waste: 5 }).headline.amount, 126, 1e-9, '5%'); near(calc({ waste: 15 }).headline.amount, 138, 1e-9, '15%'); near(calc({ waste: 20 }).headline.amount, 144, 1e-9, '20%');
});
t('PY boxes: 132 sq ft / 22.5 per box -> 6 boxes; $3.49 per sq ft on 135 sq ft -> $471.15', () => {
  const r = calc({ coverage: 22.5, price: 3.49 }); near(r.headline.amount, 6, 0, 'boxes'); near(line(r, 'cost'), 471.15, 0.005, 'cost'); near(line(r, 'spare'), 3, 1e-9, 'spare');
});
t('PY metric: 5 x 4 m, 10% -> 22 sq m; 2.13 sq m boxes -> 11 boxes; $45 a box -> $495', () => {
  const r = calc({ units: 'm', length: 5, width: 4, coverage: 2.13, price: 45, priceUnit: 'box' });
  near(line(r, 'withWaste'), 22, 1e-9, 'area'); near(r.headline.amount, 11, 0, 'boxes'); near(line(r, 'cost'), 495, 0.005, 'cost');
});
t('PY exact box boundary: 10 x 10 ft, 10% = 110 sq ft / 22 -> exactly 5 boxes (float noise not rounded up)', () => near(calc({ length: 10, width: 10, coverage: 22 }).headline.amount, 5, 0, 'boxes'));
t('PY metric with extra area: 3.6 x 2.7 m + 1.5 sq m, 12% -> 12.5664 sq m, buy 12.6; NIST 135.2636 sq ft', () => {
  const r = calc({ units: 'm', length: 3.6, width: 2.7, extra: 1.5, waste: 12 });
  near(line(r, 'withWaste'), 12.5664, 1e-9, 'with waste'); near(r.headline.amount, 12.6, 1e-9, 'buy'); near(line(r, 'imperialArea'), 135.26360386, 1e-6, 'sq ft');
});
t('Zero waste: 12 x 10 ft -> 120 sq ft', () => near(calc({ waste: 0 }).headline.amount, 120, 1e-9, 'buy'));
t('PY very large: 1,000 x 1,000 ft, 15%, 23.75 sq ft boxes -> 48,422 boxes', () => near(calc({ length: 1000, width: 1000, waste: 15, coverage: 23.75 }).headline.amount, 48422, 0, 'boxes'));
t('Too large area is refused with a units hint', () => assert.ok(calc({ length: 100000, width: 100000 }).summary.includes('Check the units')));
t('Price per box without coverage gives a note and no cost', () => { const r = calc({ price: 50, priceUnit: 'box' }); assert.ok(r.notes.some((n) => n.includes('coverage per box'))); assert.ok(Number.isNaN(line(r, 'cost'))); });
t('Blank and bad inputs give messages, never throw', () => {
  assert.equal(calc({ length: '' }).headline.display.text, '–');
  assert.ok(calc({ width: '' }).summary.includes('width'));
  assert.ok(calc({ length: 0 }).summary.includes('zero'));
  assert.ok(calc({ length: -3 }).summary.includes('positive'));
  assert.equal(calc({ length: 'abc' }).headline.display.text, '–');
});

console.log(`${pass} passed`);
