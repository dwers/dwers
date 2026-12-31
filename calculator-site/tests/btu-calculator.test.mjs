// Tests for engines/btu-calculator.js. Run: node tests/btu-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [ES]   ENERGY STAR Room Air Conditioners https://www.energystar.gov/products/room_air_conditioners : chart rows
//         100 up to 150 sq ft = 5,000; 150 up to 250 = 6,000; 250 up to 300 = 7,000; 300 up to 350 = 8,000; 450 up to 550 = 12,000;
//         2,000 up to 2,500 = 34,000 BTU/h; shaded -10%, sunny +10%, 600 BTU/h per person over two, kitchen +4,000 BTU/h.
//  [NIST] HB 44 Appendix C https://www.nist.gov/document/2027-hb-44-appendix-c (1 sq ft = 0.09290304 sq m) and SP 811 Appendix B
//         https://www.nist.gov/node/777661 (1 Btu/h = 0.2930711 W).
//  [PY]   python3 -c "print(5*4/0.09290304, 8000*0.9+1200, 12000*0.2930711/1000, 7000*1.1+600*3+4000)"
//         -> 215.278208334 8400.0 3.5168532 13500.0
// Tolerance: exact BTU/h; 1e-6 for areas and kW.
import assert from 'node:assert/strict';
import { calculate } from '../engines/btu-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const calc = (o) => calculate({ units: 'ft', length: 15, width: 18, sun: 'normal', people: 2, kitchen: false, ...o });

t('ES 15 x 18 ft = 270 sq ft -> 7,000 BTU/h', () => assert.equal(calc({}).headline.amount, 7000));
t('ES band edge: exactly 150 sq ft -> 6,000 (150 up to 250 band)', () => assert.equal(calc({ length: 12, width: 12.5 }).headline.amount, 6000));
t('ES + PY metric 5 x 4 m = 215.278 sq ft -> 6,000 BTU/h', () => { const r = calc({ units: 'm', length: 5, width: 4 }); near(line(r, 'area'), 215.2782083, 1e-6, 'sq ft'); assert.equal(r.headline.amount, 6000); });
t('ES metric on a band edge despite float noise: 1.8288 x 12.7 m = 250 sq ft -> 7,000', () => assert.equal(calc({ units: 'm', length: 1.8288, width: 12.7 }).headline.amount, 7000));
t('ES very sunny 500 sq ft: 12,000 + 10% -> 13,200', () => assert.equal(calc({ length: 20, width: 25, sun: 'sunny' }).headline.amount, 13200));
t('ES + PY shaded 300 sq ft with 4 people: 8,000 - 10% + 1,200 -> 8,400', () => assert.equal(calc({ length: 15, width: 20, sun: 'shaded', people: 4 }).headline.amount, 8400));
t('ES kitchen 120 sq ft: 5,000 + 4,000 -> 9,000', () => assert.equal(calc({ length: 10, width: 12, kitchen: true }).headline.amount, 9000));
t('ES + PY all adjustments 270 sq ft sunny, 5 people, kitchen -> 13,500', () => assert.equal(calc({ sun: 'sunny', people: 5, kitchen: true }).headline.amount, 13500));
t('ES very large: 50 x 50 ft = 2,500 sq ft -> 34,000; 2,501 sq ft is beyond the chart', () => {
  assert.equal(calc({ length: 50, width: 50 }).headline.amount, 34000);
  const r = calc({ length: 41, width: 61 }); assert.equal(r.headline.display.text, '–'); assert.ok(r.summary.includes('beyond'));
});
t('ES under 100 sq ft -> smallest size 5,000 with a note', () => { const r = calc({ length: 5, width: 5 }); assert.equal(r.headline.amount, 5000); assert.ok(r.notes[0].includes('under 100')); });
t('NIST + PY 12,000 BTU/h -> 3.5168532 kW', () => near(line(calc({ length: 20, width: 25 }), 'kw'), 3.5168532, 1e-6, 'kW'));
t('Zero people and 1 person add nothing; 2.5 people rounds up to 3 (+600)', () => {
  assert.equal(calc({ people: 0 }).headline.amount, 7000); assert.equal(calc({ people: 1 }).headline.amount, 7000); assert.equal(calc({ people: 2.5 }).headline.amount, 7600);
});
t('Blank and bad inputs give messages, never throw', () => {
  assert.equal(calc({ length: '' }).headline.display.text, '–');
  assert.ok(calc({ width: '' }).summary.includes('width'));
  assert.ok(calc({ length: 0 }).summary.includes('more than zero'));
  assert.equal(calc({ width: 'x' }).headline.display.text, '–');
});

console.log(`${pass} passed`);
