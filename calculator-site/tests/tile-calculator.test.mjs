// Tests for engines/tile-calculator.js. Run: node tests/tile-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [IC]  Inch Calculator Tile Calculator https://www.inchcalculator.com/tile-calculator/ : backsplash 12 ft x 18 in with
//        4 x 4 in tile: 18 sq ft / 0.111 sq ft = 162 tiles, x 1.1 overage = "178" (178.2; the page rounds to nearest,
//        this calculator rounds up to 179 as a "to buy" amount).
//  [NIST] 1 sq ft = 0.09290304 sq m, 1 in = 2.54 cm https://www.nist.gov/document/2026-nist-handbook-44-appendix-c
//  [PY]  python3 with up = lambda x: max(0, math.ceil(x - 1e-9)) and space per tile = (L + gap) x (W + gap); commands in comments.
// Tolerance: 1e-6 on areas; tile and box counts compared exactly.
import assert from 'node:assert/strict';
import { calculate } from '../engines/tile-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const base = { units: 'imperial', length: 12, width: 1.5, tileL: 4, tileW: 4, gap: '', perBox: '', waste: 10, price: '', priceUnit: 'tile', currency: 'USD' };
const calc = (o) => calculate({ ...base, ...o });

t('IC backsplash 12 ft x 18 in, 4 x 4 in tile: 18 sq ft, 162 tiles, 178.2 -> 179 with 10%', () => {
  const r = calc({}); near(line(r, 'area'), 18, 1e-9, 'area'); assert.equal(line(r, 'exact'), 162); assert.equal(r.headline.amount, 179);
});
// [PY] e=120/((12.125/12)**2) -> 117.5385; up(e)=118; up(e*1.1)=130
t('12 x 10 ft floor, 12 x 12 in tile, 1/8 in gap, 10% -> 118 tiles, buy 130', () => {
  const r = calc({ length: 12, width: 10, tileL: 12, tileW: 12, gap: 0.125 }); assert.equal(line(r, 'exact'), 118); assert.equal(r.headline.amount, 130);
});
// [PY] e=7.5/(0.303**2) -> 81.69; up(e)=82; up(e*1.1)=90; boxes up(90/10)=9
t('Unit switch: 3 x 2.5 m, 30 x 30 cm tile, 3 mm gap, 10%, 10 a box -> 82 / 90 tiles, 9 boxes', () => {
  const r = calc({ units: 'metric', length: 3, width: 2.5, tileL: 30, tileW: 30, gap: 3, perBox: 10 });
  near(line(r, 'area'), 7.5, 1e-9, 'area'); assert.equal(line(r, 'exact'), 82); assert.equal(r.headline.amount, 90); assert.equal(line(r, 'boxes'), 9);
});
// [PY] e=20/(0.602*0.302) -> 110.0086; up(e*1.15)=127; boxes up(127/8)=16; 16*40=640
t('4 x 5 m, 60 x 30 cm tile, 2 mm gap, 15%, 8 a box at €40 a box -> 127 tiles, 16 boxes, €640', () => {
  const r = calc({ units: 'metric', length: 4, width: 5, tileL: 60, tileW: 30, gap: 2, perBox: 8, waste: 15, price: 40, priceUnit: 'box', currency: 'EUR' });
  assert.equal(line(r, 'exact'), 111); assert.equal(r.headline.amount, 127); assert.equal(line(r, 'boxes'), 16); near(line(r, 'cost'), 640, 1e-9, 'cost');
});
// [PY] 132 tiles -> up(132/15)=9 boxes = 135 tiles of 1 sq ft -> 135*3.5 = 472.5
t('Price per sq ft: 12 x 10 ft, 12 x 12 in, no gap, 10%, 15 a box at $3.50/sq ft -> 9 boxes, $472.50', () => {
  const r = calc({ length: 12, width: 10, tileL: 12, tileW: 12, perBox: 15, price: 3.5, priceUnit: 'sqft' });
  assert.equal(r.headline.amount, 132); assert.equal(line(r, 'boxes'), 9); near(line(r, 'cost'), 472.5, 1e-9, 'cost');
});
// [PY] up(117.5385*1.1)*1.25 = 130*1.25 = 162.5
t('Price per tile: 130 tiles at $1.25 -> $162.50', () => near(line(calc({ length: 12, width: 10, tileL: 12, tileW: 12, gap: 0.125, price: 1.25 }), 'cost'), 162.5, 1e-9, 'cost'));
t('Zero waste: tiles to buy equals tiles to cover (162)', () => assert.equal(calc({ waste: 0 }).headline.amount, 162));
// [PY] 1e6/(4/144) = 36,000,000
t('Very large: 1,000 x 1,000 ft of 2 x 2 in mosaic, no waste -> 36,000,000 tiles', () => assert.equal(calc({ length: 1000, width: 1000, tileL: 2, tileW: 2, waste: 0 }).headline.amount, 36000000));
t('Over the 1e9-tile cap gives a message', () => assert.match(calc({ length: 1e6, width: 1e6, tileL: 1, tileW: 1 }).summary, /Check the units/));
t('Zero area gives 0 tiles; zero tile size gives a message', () => { assert.equal(calc({ length: 0 }).headline.amount, 0); assert.match(calc({ tileL: 0 }).summary, /more than zero/); });
t('Blank or bad input gives a friendly message, never throws', () => {
  assert.equal(calc({ length: '' }).headline.display.text, '–'); assert.match(calc({ tileW: '' }).summary, /tile width/);
  assert.match(calc({ width: 'x' }).summary, /positive/); assert.match(calc({ price: 5, priceUnit: 'box' }).notes.join(' '), /tiles per box/);
});

console.log(`${pass} passed`);
