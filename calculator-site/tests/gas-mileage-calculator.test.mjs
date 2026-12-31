// Tests for engines/gas-mileage-calculator.js. Run: node tests/gas-mileage-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [IC]   Inch Calculator https://www.inchcalculator.com/gas-mileage-calculator/ : 100 miles on 6 gallons = 16.67 mpg
//         and https://www.inchcalculator.com/convert/mile-per-gallon-to-liter-per-hundred-kilometers/ : 30 mpg (US) = 7.8405 L/100km,
//         25 mpg = 9.4086, 40 mpg = 5.8804 (L/100 km = 235.2145 / mpg)
//  [NIST] mile 1.609344 km, US gal 3.785411784 L; UK gal 4.54609 L (SP 811 B.8)
//  [PY]   python3 -c "M=1.609344; G=3.785411784; U=4.54609
//         def a(km,L): mi=km/M; return mi/(L/G), mi/(L/U), L/km*100, km/L
//         print(a(300,22)); print(a(400*M,10*U)); print(a(650,40), 40*1.85/650, 40*1.85/(650/M)); print(3.5*10/300)
//         print(a(1e6,5e4)); print(a(523*M,14.2*G), 52.80/523, 52.80/14.2)"
//         -> (32.0747159, 38.5201277, 7.3333333, 13.6363636) ; (33.3069674, 40.0, 7.0620234, 14.1602476) ;
//            (38.2223698, 45.9031522, 6.1538462, 16.25) 0.1138462 0.1832176 ; 0.1166667 ; (47.0429167, 56.4961873, 5.0, 20.0) ;
//            (36.8309859, 44.2321698, 6.3863233, 15.6584619) 0.1009560 3.7183099
// Tolerance: 1e-6 (1e-4 against Inch Calculator's 4-decimal table).
import assert from 'node:assert/strict';
import { calculate } from '../engines/gas-mileage-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const calc = (o) => calculate({ distance: 300, distUnit: 'km', fuel: 22, fuelUnit: 'litre', price: '', priceBasis: 'unit', currency: 'USD', ...o });
const all = (r, e, tol = 1e-6) => { near(line(r, 'mpgUS'), e[0], tol, 'mpgUS'); near(line(r, 'mpgUK'), e[1], tol, 'mpgUK'); near(line(r, 'l100'), e[2], tol, 'l100'); near(line(r, 'kml'), e[3], tol, 'kml'); };

t('IC 100 miles on 6 US gallons -> 16.67 mpg', () => { const r = calc({ distance: 100, distUnit: 'mi', fuel: 6, fuelUnit: 'usgal' }); near(r.headline.amount, 100 / 6, 1e-9, 'mpg'); assert.equal(r.headline.label, 'Fuel economy (mpg US)'); });
t('IC table: 30 mpg (US) = 7.8405, 25 = 9.4086, 40 = 5.8804 L/100 km', () => {
  for (const [m, l] of [[30, 7.8405], [25, 9.4086], [40, 5.8804]]) near(line(calc({ distance: m, distUnit: 'mi', fuel: 1, fuelUnit: 'usgal' }), 'l100'), l, 1e-4, `${m} mpg`);
});
t('PY 300 km on 22 L -> 7.3333 L/100 km (headline), 13.636 km/L, 32.07 mpg US, 38.52 mpg UK', () => {
  const r = calc({}); all(r, [32.074715909090905, 38.52012768161211, 7.333333333333333, 13.636363636363637]); near(r.headline.amount, 7.333333333333333, 1e-9, 'head');
});
t('PY UK 400 miles on 10 UK gallons -> 40 mpg UK, 33.31 mpg US', () => { const r = calc({ distance: 400, distUnit: 'mi', fuel: 10, fuelUnit: 'ukgal' }); all(r, [33.30696738515955, 40, 7.062023408295554, 14.160247597385887]); near(r.headline.amount, 40, 1e-9, 'head'); });
t('PY INR 650 km on 40 L at 1.85/L in INR -> cost per km 0.11385, per mile 0.18322', () => {
  const r = calc({ distance: 650, fuel: 40, price: 1.85, currency: 'INR' });
  all(r, [38.22236979166666, 45.9031521539211, 6.153846153846154, 16.25]); near(line(r, 'perKm'), 0.11384615384615385, 1e-9, 'per km'); near(line(r, 'perMile'), 0.18321762461538463, 1e-9, 'per mile');
});
t('PY 300 miles on 10 US gal at $3.50/gal -> 30 mpg, $35, $0.11667/mile', () => {
  const r = calc({ distance: 300, distUnit: 'mi', fuel: 10, fuelUnit: 'usgal', price: 3.5 }); near(r.headline.amount, 30, 1e-9, 'mpg'); near(line(r, 'cost'), 35, 1e-9, 'cost'); near(line(r, 'perMile'), 0.11666666666666667, 1e-9, 'per mile');
});
t('PY total paid: 523 miles on 14.2 US gal, $52.80 total -> 36.83 mpg, $0.10096/mile, $3.7183/gal', () => {
  const r = calc({ distance: 523, distUnit: 'mi', fuel: 14.2, fuelUnit: 'usgal', price: 52.8, priceBasis: 'total' });
  near(r.headline.amount, 36.83098591549296, 1e-9, 'mpg'); near(line(r, 'perMile'), 0.10095602294455067, 1e-9, 'per mile'); near(line(r, 'perUnit'), 3.7183098591549295, 1e-9, 'per gal'); near(line(r, 'cost'), 52.8, 1e-9, 'cost');
});
t('PY miles with litres -> headline km/L', () => { const r = calc({ distance: 100, distUnit: 'mi', fuel: 10 }); assert.equal(r.headline.label, 'Fuel economy (km/L)'); near(r.headline.amount, 16.09344, 1e-9, 'kml'); }); // python3 -c "print(100*1.609344/10)" -> 16.09344
t('PY very large: 1,000,000 km on 50,000 L -> 5 L/100 km, 20 km/L', () => all(calc({ distance: 1e6, fuel: 5e4 }), [47.04291666666666, 56.49618726636444, 5, 20]));
t('Blank or zero distance or fuel -> dash, no throw', () => { for (const o of [{ distance: '' }, { distance: 0 }, { fuel: '' }, { fuel: 0 }]) assert.equal(calc(o).headline.display.text, '–'); });
t('Implausible result gets a unit note; no price means no cost lines', () => { assert.ok(calc({ distance: 10, fuel: 22 }).notes.length); assert.ok(Number.isNaN(line(calc({}), 'cost'))); });

console.log(`${pass} passed`);
