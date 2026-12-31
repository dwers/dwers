// Tests for engines/electricity-cost-calculator.js. Run: node tests/electricity-cost-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [DOE]  US DOE Energy Saver https://www.energy.gov/node/365749 :
//         kettle 1,500 W x 1 h ÷ 1000 = 1.5 kWh/day; x 365 = 547.5 kWh; x $0.11 = $60.23/year
//         shredder 120 V x 3 A = 360 W; x 0.25 h ÷ 1000 = 0.09 kWh; x 52 days = 4.68 kWh; x $0.11 = $0.51/year
//  [EERE] US DOE EERE data sheet https://www1.eere.energy.gov/education/pdfs/efficiency_energyinhome.pdf : dryer 5000 W, CFL 18 W, kettle 1500 W
//  [PY]   python3 -c "print(1.5*0.17, 1.5*8*0.17); print(60*5/1000*365*0.28/12, 60*5/1000*365*0.28); print(2.2*1000*0.5/1000*200*55)
//         print(10*230*24/1000*366, 10*230*24/1000); print(5000/1000*0.17, 18/1000*0.17)"
//         -> 0.255 2.04 ; 2.555 30.66 ; 12100.0 ; 20203.2 55.2 ; 0.85 0.00306
// Tolerance: 1e-9 on unrounded values; DOE's rounded dollar figures checked to the cent.
import assert from 'node:assert/strict';
import { calculate } from '../engines/electricity-cost-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const calc = (o) => calculate({ power: 1500, powerUnit: 'W', volts: 230, hours: 1, days: 365, price: 0.11, currency: 'USD', ...o });

t('DOE kettle: 1,500 W, 1 h/day, 365 days, $0.11 -> 1.5 kWh/day, 547.5 kWh, $60.23/year', () => {
  const r = calc({}); near(line(r, 'kwhDay'), 1.5, 1e-12, 'day'); near(line(r, 'kwhYear'), 547.5, 1e-9, 'year'); near(r.headline.amount, 60.225, 1e-9, 'cost'); assert.equal(Math.round(r.headline.amount * 100) / 100, 60.23);
});
t('DOE shredder: 3 A x 120 V, 0.25 h, 52 days, $0.11 -> 360 W, 0.09 kWh, 4.68 kWh, $0.51/year', () => {
  const r = calc({ power: 3, powerUnit: 'A', volts: 120, hours: 0.25, days: 52 });
  near(line(r, 'watts'), 360, 1e-12, 'W'); near(line(r, 'kwhDay'), 0.09, 1e-12, 'day'); near(line(r, 'kwhYear'), 4.68, 1e-9, 'year'); assert.equal(Math.round(r.headline.amount * 100) / 100, 0.51);
});
t('PY FAQ heater 1,500 W at $0.17: $0.255/hour, $2.04 for 8 hours', () => { const r = calc({ price: 0.17, hours: 8 }); near(line(r, 'costHour'), 0.255, 1e-12, 'hour'); near(line(r, 'costDay'), 2.04, 1e-9, 'day'); });
t('PY GBP 60 W TV 5 h/day at £0.28 -> £2.555/month, £30.66/year', () => { const r = calc({ power: 60, hours: 5, price: 0.28, currency: 'GBP' }); near(line(r, 'costMonth'), 2.555, 1e-9, 'month'); near(r.headline.amount, 30.66, 1e-9, 'year'); });
t('PY PKR 2.2 kW, 0.5 h, 200 days at Rs 55 -> Rs 12,100/year', () => near(calc({ power: 2.2, powerUnit: 'kW', hours: 0.5, days: 200, price: 55, currency: 'PKR' }).headline.amount, 12100, 1e-6, 'year'));
t('PY 10 A x 230 V for 24 h, 366 days -> 55.2 kWh/day, 20,203.2 kWh/year', () => { const r = calc({ power: 10, powerUnit: 'A', hours: 24, days: 366, price: '' }); near(line(r, 'kwhDay'), 55.2, 1e-9, 'day'); near(r.headline.amount, 20203.2, 1e-6, 'year'); assert.equal(r.headline.label, 'Energy per year'); });
t('EERE table: 23 typical appliances, dryer 5000 W costs $0.85/hour and CFL $0.003 at $0.17', () => {
  const r = calc({ price: 0.17 }); assert.equal(r.table.rows.length, 23); assert.deepEqual(r.table.rows[0], ['Clothes dryer', '5,000 W', '$0.85']);
  assert.deepEqual(r.table.rows[22], ['Compact fluorescent bulb (60 W equivalent)', '18 W', '$0.003']); assert.match(r.table.title, /typical/i);
});
t('Zero days a year -> 0 kWh and $0 a year, no throw', () => near(calc({ days: 0 }).headline.amount, 0, 1e-12, 'year'));
t('Caps: 30 hours -> 24, 400 days -> 366, huge power -> 10,000 kW, each with a note', () => {
  const r = calc({ hours: 30, days: 400 }); near(line(r, 'kwhDay'), 36, 1e-9, 'day'); assert.ok(r.notes.length >= 2);
  const r2 = calc({ power: 1e12 }); near(line(r2, 'watts'), 1e7, 1e-6, 'cap'); assert.ok(r2.notes.some((n) => /capped/.test(n)));
});
t('Blank power, hours or volts (amps mode) -> dash; blank days -> 365', () => {
  for (const o of [{ power: '' }, { hours: '' }, { hours: 0 }, { powerUnit: 'A', volts: '' }]) assert.equal(calc(o).headline.display.text, '–');
  near(line(calc({ days: '' }), 'kwhYear'), 547.5, 1e-9, 'default days');
});
t('INR summary formats', () => assert.match(calc({ currency: 'INR', price: 8 }).summary, /₹/));

console.log(`${pass} passed`);
