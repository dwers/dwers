// Tests for engines/irr-calculator.js. Run: node tests/irr-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [MS-IRR] Microsoft Support IRR function https://support.microsoft.com/en-gb/office/irr-function-64925eaa-9988-495b-b290-3ad0c163c1bc
//           -70000, 12000, 15000, 18000, 21000 -> -2.1%; add 26000 -> 8.7%; -70000, 12000, 15000 -> -44.4% (shown to 1 decimal).
//  [MS-NPV] Microsoft Support NPV function https://support.microsoft.com/en-us/office/npv-function-8672cb67-2576-4d07-b67b-ac28acf2a568
//           10%: NPV(-10000 one year from today, 3000, 4200, 6800) = $1,188.44; 8%: -40000 + NPV(8000..14500) = $1,922.06;
//           with -9000 in year 6 = -$3,749.47.
//  [CN]     Calculator.net IRR Calculator https://www.calculator.net/irr-calculator.html : -40000, 10000, 20000, 30000 -> 19.438%.
//  [PY]     Separate python3 check (/tmp/scratch/irr.py: brute-force sign scan of sum(c/(1+r)**t) on 200,000 steps from -99% to
//           1,000%, then 200 bisection steps), e.g.
//           python3 -c "c=[-100,230,-132];f=lambda r:sum(x/(1+r)**t for t,x in enumerate(c));print([r/1000 for r in range(-990,10000) if abs(f(r/1000))<1e-9])"
// Tolerance: 0.05 percentage points for rates printed to 1 decimal by Microsoft, 0.0005 points for 3-decimal values,
// 1e-4 points for python values, $0.005 for NPVs.
import assert from 'node:assert/strict';
import { calculate } from '../engines/irr-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const calc = (o) => calculate({ flows: '', rate: 8, currency: 'USD', ...o });
const irr = (name, flows, expected, tol) => t(name, () => near(calc({ flows }).headline.amount, expected, tol, 'IRR %'));

irr('MS-IRR 4 years -> -2.1%', '-70000, 12000, 15000, 18000, 21000', -2.1, 0.05);
irr('MS-IRR 5 years -> 8.7%', '-70000, 12000, 15000, 18000, 21000, 26000', 8.7, 0.05);
irr('MS-IRR 2 years -> -44.4% (space separated)', '-70000 12000 15000', -44.4, 0.05);
irr('CN -40000, 10000, 20000, 30000 -> 19.438%', '-40000\n10000\n20000\n30000', 19.438, 0.0005);
irr('PY returns equal cost -> 0%', '-100, 50, 50', 0, 1e-6);
irr('PY -100 then 1000 -> 900%', '-100; 1000', 900, 1e-4);
irr('PY very large -1e9 then 5 x 3e8 -> 15.238237%', '-1000000000, 300000000, 300000000, 300000000, 300000000, 300000000', 15.238237, 1e-4);
irr('PY Newton fails, bisection: -410, -96, -841, 542 -> -46.360895%', '-410, -96, -841, 542', -46.360895, 1e-4);
irr('PY Newton fails, bisection: 186, 797, 442, 949, -487 -> -61.112861%', '186, 797, 442, 949, -487', -61.112861, 1e-4);

t('MS-NPV example 2 at 8% -> $1,922.06', () => near(line(calc({ flows: '-40000, 8000, 9200, 10000, 12000, 14500' }), 'npv'), 1922.06, 0.005, 'NPV'));
t('MS-NPV example 1 at 10% with a leading 0 (first flow one year away) -> $1,188.44', () => near(line(calc({ flows: '0, -10000, 3000, 4200, 6800', rate: 10 }), 'npv'), 1188.44, 0.005, 'NPV'));
t('MS-NPV loss in year 6 -> -$3,749.47; PY two IRRs -58.388434% and 4.144006% with a warning', () => {
  const r = calc({ flows: '-40000, 8000, 9200, 10000, 12000, 14500, -9000' });
  near(line(r, 'npv'), -3749.47, 0.005, 'NPV');
  near(r.headline.amount, 4.144006, 1e-4, 'IRR from 10% guess');
  assert.ok(r.notes[0].includes('change sign 2 times') && r.notes[0].includes('-58.39%') && r.notes[0].includes('4.14%'), r.notes[0]);
});
t('PY -100, 230, -132 has IRRs 10% and 20%, both listed', () => {
  const r = calc({ flows: '-100, 230, -132' });
  near(r.headline.amount, 10, 1e-6, 'IRR'); assert.ok(r.notes[0].includes('10.00%, 20.00%'), r.notes[0]);
});
t('PY -1000, 3000, -2500 has no real IRR (discriminant < 0) -> dash and message', () => {
  const r = calc({ flows: '-1000, 3000, -2500' });
  assert.equal(r.headline.display.text, '–'); assert.ok(r.summary.startsWith('No IRR was found'), r.summary);
});
t('Zero: all zeros -> no IRR message, NPV 0', () => { const r = calc({ flows: '0, 0, 0' }); assert.equal(r.headline.display.text, '–'); near(line(r, 'npv'), 0, 1e-9, 'NPV'); });
t('All positive -> no IRR message', () => assert.ok(calc({ flows: '5, 5' }).summary.startsWith('There is no IRR')));
t('Blank, one flow and a word give friendly messages', () => {
  assert.equal(calc({}).headline.display.text, '–');
  assert.ok(calc({ flows: '-100' }).summary.includes('at least two'));
  assert.ok(calc({ flows: '-100, 12,000x' }).summary.includes('is not a number'));
});
t('Over 101 flows are capped and the table stops at year 60', () => {
  const flows = ['-1000'].concat(Array(150).fill('100')).join(',');
  const r = calc({ flows });
  assert.equal(line(r, 'years'), 100); assert.equal(r.table.rows.length, 61);
  assert.ok(r.notes.some((n) => n.includes('first 101')));
  // PY: -1000 then 100 for 100 years -> IRR 9.999274%
  near(r.headline.amount, 9.999274, 1e-4, 'IRR');
});

console.log(`${pass} passed`);
