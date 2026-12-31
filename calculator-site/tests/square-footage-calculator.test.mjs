// Tests for engines/square-footage-calculator.js. Run: node tests/square-footage-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [NIST] NIST Handbook 44 (2026) Appendix C https://www.nist.gov/document/2026-nist-handbook-44-appendix-c :
//         1 sq ft = 0.092 903 04 sq m (exactly); 1 sq yd = 9 sq ft (exactly).
//  [PY]   Areas worked separately in python3 (standard library math only); each command is in the comment.
// Tolerance: 1e-6 (exact formulas, no rounding steps except the rounded-up "to buy" amount, compared exactly).
import assert from 'node:assert/strict';
import { calculate } from '../engines/square-footage-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const base = { units: 'imperial', shape1: 'rect', a1: 12, b1: 10, shape2: 'none', shape3: 'none', shape4: 'none', shape5: 'none', waste: 0, price: '', priceUnit: 'sqft', currency: 'USD' };
const calc = (o) => calculate({ ...base, ...o });

// [NIST][PY] python3 -c "print(120*0.09290304, 120/9)" -> 11.1483648 13.3333
t('12 x 10 ft rectangle = 120 sq ft = 11.1483648 sq m = 13.333 sq yd', () => {
  const r = calc({}); near(r.headline.amount, 120, 1e-9, 'head'); near(line(r, 'sqm'), 11.1483648, 1e-9, 'sqm'); near(line(r, 'sqyd'), 13.3333333, 1e-6, 'sqyd'); assert.equal(line(r, 'buy'), 120);
});
// [NIST][PY] python3 -c "print(20/0.09290304, 20/0.09290304/9)" -> 215.278208334 23.919800926
t('Unit switch: 4 x 5 m = 20 sq m = 215.2782 sq ft = 23.9198 sq yd', () => {
  const r = calc({ units: 'metric', a1: 4, b1: 5 }); near(r.headline.amount, 20, 1e-9, 'head sqm'); near(line(r, 'sqft'), 215.2782083, 1e-6, 'sqft'); near(line(r, 'sqyd'), 23.9198009, 1e-6, 'sqyd');
});
// [PY] python3 -c "import math; print(math.pi*25)" -> 78.5398163397
t('Circle 10 ft across = 78.5398 sq ft', () => near(calc({ shape1: 'circle', a1: 10, b1: '' }).headline.amount, 78.53981634, 1e-6, 'circle'));
// [PY] python3 -c "print(6*4/2, 12/0.09290304)" -> 12.0 129.166925
t('Triangle base 6 m, height 4 m = 12 sq m = 129.1669 sq ft', () => {
  const r = calc({ units: 'metric', shape1: 'triangle', a1: 6, b1: 4 }); near(r.headline.amount, 12, 1e-9, 'tri'); near(line(r, 'sqft'), 129.166925, 1e-5, 'sqft');
});
// [PY] python3 -c "import math; s=12*15+math.pi*16+30; print(s, s*1.1, math.ceil(s*1.1))" -> 260.2654825 286.2920307 287
t('Three shapes (12x15 rect + 8 ft circle + 10x6 triangle) with 10% waste -> buy 287 sq ft', () => {
  const r = calc({ a1: 12, b1: 15, shape2: 'circle', a2: 8, b2: '', shape3: 'triangle', a3: 10, b3: 6, waste: 10 });
  near(line(r, 'sqft'), 260.2654825, 1e-6, 'sum'); near(line(r, 'withWaste'), 286.2920307, 1e-6, 'with waste'); assert.equal(line(r, 'buy'), 287); assert.equal(r.table.rows.length, 3);
});
// [PY] python3 -c "import math; print(300*1.1/9, math.ceil(300*1.1/9)*30)" -> 36.67 1110
t('Carpet: 20 x 15 ft + 10% waste priced at $30 per sq yd -> 37 sq yd, $1,110', () => {
  const r = calc({ a1: 20, b1: 15, waste: 10, price: 30, priceUnit: 'sqyd' }); assert.equal(line(r, 'buy'), 37); near(line(r, 'cost'), 1110, 1e-9, 'cost');
});
// [PY] python3 -c "import math; print(math.ceil(20*1.15)*20)" -> 460
t('4 x 5 m + 15% waste at €20 per sq m -> 23 sq m, €460', () => {
  const r = calc({ units: 'metric', a1: 4, b1: 5, waste: 15, price: 20, priceUnit: 'sqm', currency: 'EUR' }); assert.equal(line(r, 'buy'), 23); near(line(r, 'cost'), 460, 1e-9, 'cost'); assert.equal(r.currency, 'EUR');
});
// [NIST][PY] python3 -c "import math; print(math.ceil(120*0.09290304)*25)" -> 300
t('Feet input priced per square metre: 12 x 10 ft at 25 per sq m -> 12 sq m to buy, 300', () => {
  const r = calc({ price: 25, priceUnit: 'sqm', currency: 'INR' }); assert.equal(line(r, 'buy'), 12); near(line(r, 'cost'), 300, 1e-9, 'cost');
});
// [PY] python3 -c "print(1e6*1e6*0.09290304)" -> 92903040000.0
t('Very large: 1,000,000 x 1,000,000 ft = 1e12 sq ft = 9.290304e10 sq m', () => near(line(calc({ a1: 1e6, b1: 1e6 }), 'sqm'), 92903040000, 1, 'big'));
t('Over the size cap gives a message, not a throw', () => { const r = calc({ a1: 1e9 }); assert.equal(r.headline.display.text, '–'); assert.match(r.summary, /larger/); });
t('Zero: 0 x 10 ft = 0 sq ft', () => assert.equal(calc({ a1: 0 }).headline.amount, 0));
t('Blank main input asks for the size', () => { const r = calc({ a1: '', b1: '' }); assert.equal(r.headline.display.text, '–'); assert.match(r.summary, /Enter the size/); });
t('Missing width gives a friendly message', () => { const r = calc({ b1: '' }); assert.equal(r.headline.display.text, '–'); assert.match(r.summary, /width/); });
t('Negative and text input do not throw', () => { assert.match(calc({ a1: -3 }).summary, /positive/); assert.match(calc({ a1: 'abc' }).summary, /positive/); });

console.log(`${pass} passed`);
