// Tests for engines/pakistan-income-tax-calculator.js. Run: node tests/pakistan-income-tax-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [PP] ProPakistani, "Here's how much tax you'll be paying after revised tax slabs" (12 June 2026), table of MONTHLY tax
//       under the new Tax Year 2027 salaried slabs: https://propakistani.pk/2026/06/12/heres-how-much-tax-youll-be-paying-after-revised-tax-slabs/
//       Expected yearly tax = monthly figure x 12; where the page rounds the monthly figure to the rupee the tolerance is Rs 12.
//  [TF] ToolsFluent, "Tax on Salary Pakistan 2026-27 worked examples": https://www.toolsfluent.com/blog/salary-tax-worked-examples-pakistan-2026-27
//       (annual tax and monthly take-home read from page text).
//  [PY] Separate python3 computation of the official slabs (FBR rate card / Finance Act 2026; non-salaried table unchanged):
//       python3 -c "bus=[(0,0,0),(600000,0,.15),(1200000,90000,.20),(1600000,170000,.30),(3200000,650000,.40),(5600000,1610000,.45)]
//       sal=[(0,0,0),(600000,0,.01),(1200000,6000,.11),(2200000,116000,.20),(3200000,316000,.25),(4100000,541000,.29),(5600000,976000,.32),(7000000,1424000,.35)]
//       t=lambda i,s:(lambda r:0 if not r else r[-1][1]+(i-r[-1][0])*r[-1][2])([x for x in s if i>x[0]])
//       print(t(1500000,bus),t(9000000,bus),t(12000000,bus)*1.1,t(600000000,sal)+0.08*600000000)"
//       -> 150000 3140000 4939000 256974000
// Tolerance: Rs 0.5 unless stated (slab formulas, no rounding steps).
import assert from 'node:assert/strict';
import { calculate } from '../engines/pakistan-income-tax-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: 0 }).amount;
const totalTax = (r) => r.lines.filter((l) => l.kind === 'tax').reduce((s, l) => s + l.amount, 0);
const c = (name, o, tax, tol = 0.5) => t(name, () => {
  const r = calculate({ salary: 0, type: 'salaried', ...o });
  near(totalTax(r), tax, tol, 'tax');
  near(r.headline.amount, o.salary - tax, tol, 'take-home');
});

c('PP 60,000/month (720,000) -> Rs 100/month = 1,200', { salary: 720000 }, 1200);
c('PP/TF 100,000/month (1.2m) -> Rs 500/month = 6,000', { salary: 1200000 }, 6000);
c('PP/TF 150,000/month (1.8m) -> Rs 6,000/month = 72,000', { salary: 1800000 }, 72000);
c('PP/TF 200,000/month (2.4m) -> Rs 13,000/month = 156,000', { salary: 2400000 }, 156000);
c('PP 275,000/month (3.3m) -> Rs 28,417/month x12 = 341,004 (page rounds)', { salary: 3300000 }, 341004, 12);
c('PP/TF 400,000/month (4.8m) -> Rs 62,000/month = 744,000', { salary: 4800000 }, 744000);
c('PP 600,000/month (7.2m) -> Rs 124,500/month = 1,494,000', { salary: 7200000 }, 1494000);
c('PP/TF 1,000,000/month (12m), no surcharge for salaried -> 264,500/month = 3,174,000', { salary: 12000000 }, 3174000);
c('TF 40,000/month (480,000) -> 0', { salary: 480000 }, 0);
c('TF 50,000/month (600,000) exactly at threshold -> 0', { salary: 600000 }, 0);
c('PY non-salaried 1.5m -> 90,000 + 20% x 300,000 = 150,000', { salary: 1500000, type: 'business' }, 150000);
c('PY non-salaried 9m -> 3,140,000 (below surcharge threshold)', { salary: 9000000, type: 'business' }, 3140000);
c('PY non-salaried 12m -> 4,490,000 + 10% surcharge = 4,939,000', { salary: 12000000, type: 'business' }, 4939000);
c('PY very high salaried 600m -> slab tax 208,974,000 + 8% super tax 48,000,000', { salary: 600000000 }, 256974000);
t('TF monthly take-home at 125,000/month = Rs 121,750', () => {
  const r = calculate({ salary: 1500000, type: 'salaried' });
  near(line(r, 'monthly_take_home'), 121750, 0.5, 'monthly take-home');
  near(line(r, 'monthly_tax'), 3250, 0.5, 'monthly tax');
});
t('Surcharge line only for non-salaried above Rs 10m', () => {
  assert.equal(line(calculate({ salary: 12000000, type: 'salaried' }), 'surcharge'), 0);
  near(line(calculate({ salary: 12000000, type: 'business' }), 'surcharge'), 449000, 0.5, 'surcharge');
});
t('Zero salary -> no tax, take-home 0', () => { const r = calculate({ salary: 0, type: 'salaried' }); assert.equal(r.headline.amount, 0); assert.equal(totalTax(r), 0); });
t('Blank salary -> friendly message, no throw', () => { const r = calculate({ salary: '', type: 'salaried' }); assert.equal(r.headline.display.text, '–'); assert.match(r.summary, /Enter/); });
t('Marginal rate: 35% at 12m salaried; 49.5% at 12m non-salaried', () => {
  near(calculate({ salary: 12000000, type: 'salaried' }).marginalRate, 0.35, 1e-9, 'mr');
  near(calculate({ salary: 12000000, type: 'business' }).marginalRate, 0.495, 1e-9, 'mr');
});

console.log(`${pass} passed`);
