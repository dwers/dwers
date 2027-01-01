// Tests for engines/nigeria-income-tax-calculator.js. Run: node tests/nigeria-income-tax-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [LG] Legit.ng, "Take-home pay vs gross salary in Nigeria: average taxes and deductions by salary scale" (NTA 2025 bands),
//       https://www.legit.ng/ask-legit/guides/1744035-take-home-pay-gross-salary-nigeria-average-taxes-deductions-by-salary-scale/
//       Assumes basic 60%, basic+housing+transport 90% of gross, pension 8% of BHT, NHF 2.5% of basic, NHIS 5% of basic,
//       no rent relief. Monthly PAYE read from the page: 150k -> ~9,868; 350k -> ~38,129; 500k -> 61,970; 1.5m -> ~230,645.
//       Expected yearly PAYE = page monthly figure x 12; tolerance N12 where the page rounds to the naira.
//  [PY] Separate python3 computation of the Fourth Schedule bands (0% first 800k, 15% next 2.2m, 18% next 9m, 21% next 13m,
//       23% next 25m, 25% above 50m) on gross minus eligible deductions:
//       python3 -c "
//       def t(c):
//         b=[(800000,0),(2200000,.15),(9000000,.18),(13000000,.21),(25000000,.23),(1e18,.25)];tax=0
//         for w,r in b: s=min(max(c,0),w);tax+=s*r;c-=s
//         return tax
//       print([t(g*0.92) for g in [870000,1200000,3000000,6000000,12000000,25000000,60000000,500000000]],
//             t(10000000*0.92-500000), t(10000000*0.92-200000), t(10000000*0.92-400000), t(870000))"
//       -> [0, 45600, 294000, 783600, 1777200, 4260000, 11730000, 112930000] 1356000 1410000 1374000 10500
// Tolerance: N0.5 unless stated (band formula, no rounding steps).
import assert from 'node:assert/strict';
import { calculate } from '../engines/nigeria-income-tax-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: 0 }).amount;
const base = { salary: 0, rent: 0, pension: 8, pensionable: 100, nhf: false, basic: 100, nhis: 0, insurance: 0, mortgage: 0 };
const calc = (o) => calculate({ ...base, ...o });
const c = (name, o, tax, tol = 0.5) => t(name, () => { const r = calc(o); near(line(r, 'income_tax'), tax, tol, 'PAYE'); });

const LG = { pensionable: 90, basic: 60, nhf: true, nhis: 5 };
t('LG 150,000/month -> PAYE ~9,868/month, take-home ~122,582/month', () => {
  const r = calc({ ...LG, salary: 1800000 });
  near(line(r, 'income_tax'), 9868 * 12, 12, 'PAYE');
  near(line(r, 'pension'), 10800 * 12, 0.5, 'pension'); near(line(r, 'nhf'), 2250 * 12, 0.5, 'nhf'); near(line(r, 'nhis'), 4500 * 12, 0.5, 'nhis');
  near(r.headline.amount / 12, 122582, 1, 'take-home/month');
});
c('LG 350,000/month -> PAYE 38,129/month', { ...LG, salary: 4200000 }, 38129 * 12, 12);
t('LG 500,000/month worked example -> chargeable 5,298,000, PAYE 743,640, take-home 379,530/month', () => {
  const r = calc({ ...LG, salary: 6000000 });
  near(line(r, 'taxable_income'), 5298000, 0.5, 'chargeable'); near(line(r, 'income_tax'), 743640, 0.5, 'PAYE');
  near(r.headline.amount / 12, 379530, 0.5, 'take-home/month');
});
c('LG 1,500,000/month -> PAYE 230,645/month', { ...LG, salary: 18000000 }, 230645 * 12, 12);
c('PY zero salary -> 0', { salary: 0 }, 0);
c('PY minimum wage N840,000 with no pension -> exempt (s.58)', { salary: 840000, pension: 0 }, 0);
c('PY N870,000 with no pension -> 15% x 70,000 = 10,500', { salary: 870000, pension: 0 }, 10500);
c('PY N1.2m, 8% pension -> 45,600', { salary: 1200000 }, 45600);
c('PY N3m -> 294,000', { salary: 3000000 }, 294000);
c('PY N12m -> 1,777,200', { salary: 12000000 }, 1777200);
c('PY N25m -> 4,260,000', { salary: 25000000 }, 4260000);
c('PY N60m (25% band) -> 11,730,000', { salary: 60000000 }, 11730000);
c('PY very high N500m -> 112,930,000', { salary: 500000000 }, 112930000);
c('PY N10m with rent N3m -> relief capped at 500,000 -> 1,356,000', { salary: 10000000, rent: 3000000 }, 1356000);
c('PY N10m with rent N1m -> relief 200,000 -> 1,410,000', { salary: 10000000, rent: 1000000 }, 1410000);
c('PY N10m with insurance 100,000 + mortgage interest 300,000 -> 1,374,000', { salary: 10000000, insurance: 100000, mortgage: 300000 }, 1374000);
t('Blank salary gives a friendly message, no throw', () => {
  const r = calculate({ salary: '', rent: '', pension: '', pensionable: '', nhf: false, basic: '', nhis: '', insurance: '', mortgage: '' });
  assert.equal(r.headline.display.text, '–'); assert.match(r.summary, /Enter/);
});

console.log(`${pass} passed`);
