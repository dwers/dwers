// Tests for engines/fuel-cost-calculator.js. Run: node tests/fuel-cost-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [FE]   fueleconomy.gov label page https://fueleconomy.gov/feg/label/learn-more-gasoline-label.shtml :
//         10 mpg vs 15 mpg over 1,000 miles saves "about 33 gallons"; annual cost uses 15,000 miles and e.g. $3.70/gal.
//  [NIST] mile = 1.609344 km, US gallon = 3.785411784 L (Handbook 44 App. C); UK gallon 4.54609 L (SP 811 B.8, UK WMA 1985).
//  [PY]   python3 -c "M=1.609344; G=3.785411784; U=4.54609
//         print(1000/10, 1000/15); print(300/30*3.5, 15000/25*3.70); print(300*7.5/100*1.6)
//         print(250*M/(40*M/U)*1.45, 250/40*U); print(2*120/15*85, 2*120/15); print(1e6*6/100*2)
//         print(500/(30*M/G)*1.2); print(500/M/30*4.2)"
//         -> 100 66.6667 ; 35.0 2220.0 ; 36.0 ; 41.198940625 28.4130625 (litres; 250/40 = 6.25 UK gal) ; 1360 16 ; 120000 ; 47.0429166667 ; 43.4959834566
// Tolerance: 1e-6.
import assert from 'node:assert/strict';
import { calculate } from '../engines/fuel-cost-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const calc = (o) => calculate({ distance: 300, distUnit: 'km', economy: 7.5, econUnit: 'l100', price: 1.6, priceUnit: 'litre', returnTrip: false, currency: 'USD', ...o });
const us = (o) => calc({ distUnit: 'mi', econUnit: 'mpg_us', priceUnit: 'usgal', ...o });

t('FE 1,000 miles: 10 mpg uses 100 gal, 15 mpg 66.67 gal, about 33 gal saved', () => {
  const a = line(us({ distance: 1000, economy: 10, price: '' }), 'usgal'), b = line(us({ distance: 1000, economy: 15, price: '' }), 'usgal');
  near(a, 100, 1e-6, '10 mpg'); near(b, 66.66666666666667, 1e-6, '15 mpg'); assert.equal(Math.round(a - b), 33);
});
t('FE assumptions: 15,000 miles at 25 mpg and $3.70/gal -> $2,220 (PY)', () => near(us({ distance: 15000, economy: 25, price: 3.7 }).headline.amount, 2220, 1e-6, 'cost'));
t('PY 300 miles, 30 mpg (US), $3.50/gal -> $35', () => near(us({ distance: 300, economy: 30, price: 3.5 }).headline.amount, 35, 1e-6, 'cost'));
t('PY 100 miles, 25 mpg, $3.50 -> $14, $0.14 a mile', () => { const r = us({ distance: 100, economy: 25, price: 3.5 }); near(r.headline.amount, 14, 1e-6, 'cost'); near(line(r, 'perDist'), 0.14, 1e-9, 'per mile'); });
t('PY 300 km, 7.5 L/100 km, 1.60/L -> 36.00', () => near(calc({}).headline.amount, 36, 1e-6, 'cost'));
t('PY GBP 250 miles, 40 mpg (UK), £1.45/L -> £41.1989, 6.25 UK gal = 28.413 L', () => {
  const r = calc({ distance: 250, distUnit: 'mi', economy: 40, econUnit: 'mpg_uk', price: 1.45, currency: 'GBP' });
  near(r.headline.amount, 41.198940625, 1e-6, 'cost'); near(line(r, 'ukgal'), 6.25, 1e-9, 'uk gal'); near(line(r, 'litres'), 28.4130625, 1e-6, 'litres');
});
t('PY PKR return 120 km at 15 km/L, Rs 85/L -> Rs 1,360, 16 L, 680 each way', () => {
  const r = calc({ distance: 120, economy: 15, econUnit: 'kml', price: 85, returnTrip: true, currency: 'PKR' });
  near(r.headline.amount, 1360, 1e-6, 'cost'); near(line(r, 'litres'), 16, 1e-9, 'litres'); near(line(r, 'oneWay'), 680, 1e-6, 'each way'); near(line(r, 'distance'), 240, 1e-9, 'dist');
});
t('PY mixed units: 500 km, 30 mpg (US), 1.20/L -> 47.0429; at 4.20/US gal -> 43.4960', () => {
  near(calc({ distance: 500, economy: 30, econUnit: 'mpg_us', price: 1.2 }).headline.amount, 47.04291666666666, 1e-6, 'per L');
  near(calc({ distance: 500, economy: 30, econUnit: 'mpg_us', price: 4.2, priceUnit: 'usgal' }).headline.amount, 43.495983456613374, 1e-6, 'per gal');
});
t('PY very large: 1,000,000 km at 6 L/100 km, 2.00/L -> 120,000', () => near(calc({ distance: 1e6, economy: 6, price: 2 }).headline.amount, 120000, 1e-4, 'cost'));
t('No price: shows fuel used (22.5 L for 300 km at 7.5 L/100 km) and a note', () => { const r = calc({ price: '' }); near(r.headline.amount, 22.5, 1e-9, 'litres'); assert.equal(r.headline.label, 'Fuel used'); assert.ok(r.notes.length); });
t('Blank or zero distance / economy -> dash, no throw', () => {
  for (const o of [{ distance: '' }, { distance: 0 }, { economy: '' }, { economy: 0 }]) assert.equal(calc(o).headline.display.text, '–');
});
t('Unit sanity notes for 80 L/100 km and 3 mpg', () => { assert.ok(calc({ economy: 80 }).notes.length); assert.ok(us({ economy: 3, price: 3 }).notes.length); });

console.log(`${pass} passed`);
