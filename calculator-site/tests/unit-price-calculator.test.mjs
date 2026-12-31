// Tests for engines/unit-price-calculator.js. Run: node tests/unit-price-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [NIST] Handbook 44 App. C: oz = 28.349523125 g, lb = 453.59237 g, US gallon = 3785.411784 ml (fl oz = 1/128 gal = 29.5735295625 ml;
//         SP 811 B.8 gives 29.57353 ml). SP 1181: unit prices under 1.00 to a tenth of a cent, otherwise to the cent.
//  [PY]   python3 -c "OZ=28.349523125; LB=453.59237; FL=3785.411784/128
//         print(4.99/24, 3.49/16, (1-(4.99/24)/(3.49/16))*100, 3.49-4.99/24*16)
//         print(2.5/500*1000, 4.5, 8.99/(2*LB)*1000); print(1.99/1.5, 0.89/(12*FL)*1000, 0.79/0.5)
//         print(11.99/24, 16.49/36, (11.99/24)/(16.49/36)*100-100); print(450/750*100); print(FL)"
//         -> 0.2079167 0.218125 4.6800382 0.1633333 ; 5.0 4.5 9.9097787 ; 1.3266667 2.5078734 1.58 ;
//            0.4995833 0.4580556 9.0661007 ; 60.0 ; 29.5735295625
// Tolerance: 1e-9.
import assert from 'node:assert/strict';
import { calculate } from '../engines/unit-price-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN });
const blank = () => { const o = { per: 'auto', currency: 'USD' }; for (let k = 1; k <= 4; k++) { o[`price${k}`] = ''; o[`size${k}`] = ''; o[`unit${k}`] = 'oz'; } return o; };
const up = (list, extra = {}) => { const o = blank(); list.forEach(([p, s, u], i) => { o[`price${i + 1}`] = p; o[`size${i + 1}`] = s; o[`unit${i + 1}`] = u; }); return calculate({ ...o, ...extra }); };

t('PY guide example: 16 oz $3.49 vs 24 oz $4.99 -> item 2 best at $0.208/oz, 4.68% cheaper, saves $0.163', () => {
  const r = up([[3.49, 16, 'oz'], [4.99, 24, 'oz']]);
  near(r.headline.amount, 4.99 / 24, 1e-12, 'best'); assert.equal(r.headline.label, 'Best value: item 2'); assert.equal(r.headline.display.text, '$0.208 per oz');
  near(line(r, 'unitPrice1').amount, 0.218125, 1e-12, 'item1'); assert.match(r.summary, /4\.7% cheaper/); near(line(r, 'saving').amount, 0.16333333333333355, 1e-9, 'saving');
});
t('PY mixed weight units per kg: 500 g £2.50, 1 kg £4.50, 2 lb £8.99 -> 1 kg best', () => {
  const r = up([[2.5, 500, 'g'], [4.5, 1, 'kg'], [8.99, 2, 'lb']], { per: 'kg', currency: 'GBP' });
  near(r.headline.amount, 4.5, 1e-9, 'best'); near(line(r, 'unitPrice1').amount, 5, 1e-9, 'g'); near(line(r, 'unitPrice3').amount, 9.909778685210247, 1e-9, 'lb'); assert.equal(r.headline.label, 'Best value: item 2');
});
t('PY volume per litre: 1.5 L 1.99, 12 fl oz 0.89, 500 ml 0.79 -> 1.5 L best at 1.3267/L', () => {
  const r = up([[1.99, 1.5, 'l'], [0.89, 12, 'floz'], [0.79, 500, 'ml']]);
  near(r.headline.amount, 1.3266666666666667, 1e-9, 'best'); near(line(r, 'unitPrice2').amount, 2.507873350386689, 1e-9, 'floz'); near(line(r, 'unitPrice3').amount, 1.58, 1e-9, 'ml');
  assert.equal(r.headline.display.text, '$1.33 per L');
});
t('PY count: 24 for $11.99 vs 36 for $16.49 -> 36-pack best, 24-pack 9.1% more', () => {
  const r = up([[11.99, 24, 'count'], [16.49, 36, 'count']]); near(r.headline.amount, 16.49 / 36, 1e-12, 'best'); assert.deepEqual(r.table.rows[1].slice(2), ['$0.500', '9.1% more']);
});
t('PY INR per 100 g auto: 750 g for ₹450 -> ₹60 per 100 g', () => { const r = up([[450, 750, 'g']], { currency: 'INR' }); near(r.headline.amount, 60, 1e-9, 'per100'); assert.match(r.summary, /Add another/); });
t('NIST fl oz = 29.5735295625 ml: 1 fl oz at $1 vs 29.5735295625 ml at $1 -> tie', () => {
  const r = up([[1, 1, 'floz'], [1, 29.5735295625, 'ml']]); assert.match(r.summary, /same/); assert.equal(r.headline.label, 'Best value (tie)');
});
t('Weight vs volume cannot be compared: item 2 in ml is left out with a note', () => {
  const r = up([[3, 100, 'g'], [1, 100, 'ml']]); near(r.headline.amount, 3, 1e-9, 'only item1'); assert.equal(r.table.rows.length, 1); assert.ok(r.notes.some((n) => /cannot be compared/.test(n)));
});
t('Per-unit choice that does not fit item 1 falls back with a note', () => { const r = up([[3, 100, 'g']], { per: 'l' }); near(r.headline.amount, 3, 1e-9, 'per 100 g'); assert.ok(r.notes.length); });
t('Very large: 1,000,000 kg for $2,500,000 vs 1 lb for $1.20 per kg', () => {
  const r = up([[2.5e6, 1e6, 'kg'], [1.2, 1, 'lb']], { per: 'kg' }); near(r.headline.amount, 2.5, 1e-9, 'best'); // python3 -c "print(2.5e6/1e6, 1.2/0.45359237)" -> 2.5 2.6455471462185
  near(line(r, 'unitPrice2').amount, 2.6455471462185, 1e-9, 'lb');
});
t('Blank, zero and half-filled items -> dash or left out, no throw', () => {
  assert.equal(up([]).headline.display.text, '–');
  assert.equal(up([[0, 10, 'g']]).headline.display.text, '–');
  const r = up([[2, 10, 'g'], [3, '', 'g']]); assert.ok(r.notes.some((n) => /Item 2/.test(n)));
});
t('Three-way tie on two items, one dearer', () => { const r = up([[2, 100, 'g'], [4, 200, 'g'], [5, 200, 'g']]); assert.match(r.summary, /Items 1 and 2 tie/); });

console.log(`${pass} passed`);
