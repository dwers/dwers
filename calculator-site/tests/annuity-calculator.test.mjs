// Tests for engines/annuity-calculator.js. Run: node tests/annuity-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [CN] Calculator.net Annuity Calculator default example https://www.calculator.net/annuity-calculator.html :
//       $20,000 start + $10,000 a year at the beginning of each year, 6% a year, 10 years -> end balance $175,533.38,
//       total additions $100,000, interest $55,533.38 (read from the page text).
//  [PY] python3 closed-form annuity formulas (commands in comments). Tolerance $0.01 (no rounding steps).
import assert from 'node:assert/strict';
import { calculate } from '../engines/annuity-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const calc = (o) => calculate({ principal: 20000, contribution: 10000, frequency: 'annually', timing: 'start', rate: 6, years: 10, basis: 'effective', increase: 0, currency: 'USD', ...o });
const fv = (name, o, exp, tol = 0.01) => t(name, () => near(calc(o).headline.amount, exp, tol, 'future value'));

t('CN default: $175,533.38, additions $100,000, growth $55,533.38', () => {
  const r = calc({}); near(r.headline.amount, 175533.38, 0.01, 'fv'); near(line(r, 'payments'), 100000, 0.001, 'paid'); near(line(r, 'growth'), 55533.38, 0.01, 'growth');
  assert.equal(r.table.rows.length, 10); assert.equal(r.table.rows[9][3], '$175,533.38');
});
// python3 -c "print(20000*1.06**10+10000*((1.06**10-1)/0.06))"
fv('PY same, payments at end (ordinary annuity) -> 167,624.90', { timing: 'end' }, 167624.9033546662);
// python3 -c "print(500*((1+0.05/12)**360-1)/(0.05/12))"
fv('PY $0 start, $500/month end, 5% nominal, 30 years -> 416,129.32', { principal: 0, contribution: 500, frequency: 'monthly', timing: 'end', rate: 5, years: 30, basis: 'nominal' }, 416129.31768073305);
// python3 -c "print(500*((1+0.05/12)**360-1)/(0.05/12)*(1+0.05/12))"
fv('PY same at start of month -> 417,863.19', { principal: 0, contribution: 500, frequency: 'monthly', timing: 'start', rate: 5, years: 30, basis: 'nominal' }, 417863.1898377361);
// python3 -c "i=1.07**(1/12)-1;print(5000*1.07**20+300*((1+i)**240-1)/i)"
fv('PY $5,000 + $300/month end, 7% effective, 20 years -> 171,609.34', { principal: 5000, contribution: 300, frequency: 'monthly', timing: 'end', rate: 7, years: 20 }, 171609.33528144253);
// 1000 + 250 x 4 x 5 = 6000
fv('PY zero rate: $1,000 + $250 quarterly for 5 years -> 6,000', { principal: 1000, contribution: 250, frequency: 'quarterly', rate: 0, years: 5 }, 6000);
// growing annuity due: python3 -c "print(1000*1.05*(1.05**10-1.03**10)/0.02)"
fv('PY $1,000/year rising 3% a year, start, 5%, 10 years -> 14,961.36', { principal: 0, contribution: 1000, rate: 5, increase: 3 }, 14961.357990249278);
// python3 -c "print(1e9*1.08**40+1e7*((1.08**40-1)/0.08))"
fv('PY very large: $1bn + $10m/year end, 8%, 40 years -> 24,315,086,683.90', { principal: 1e9, contribution: 1e7, timing: 'end', rate: 8, years: 40 }, 24315086683.899887, 0.5);
// python3 -c "i=0.04/26;print(100*((1+i)**26-1)/i)"
fv('PY $100 every two weeks end, 4% nominal, 1 year -> 2,650.62', { principal: 0, contribution: 100, frequency: 'biweekly', timing: 'end', rate: 4, years: 1, basis: 'nominal' }, 2650.6208654518236);
t('Blank inputs: friendly message, no throw', () => {
  const r = calculate({ principal: '', contribution: '', frequency: 'annually', timing: 'start', rate: '', years: '', basis: 'effective', increase: '', currency: 'USD' });
  assert.equal(r.headline.display.text, '–'); assert.match(r.summary, /at least 1 year/);
  const r2 = calc({ principal: 0, contribution: 0 }); assert.match(r2.summary, /starting amount or a regular payment/);
});
t('Years capped at 100 with a note; table <= 60 rows', () => {
  const r = calc({ years: 500, rate: 1 }); assert.ok(r.notes.some((n) => /capped/.test(n))); assert.ok(r.table.rows.length <= 60);
  // python3 -c "print(20000*1.01**100+10000*((1.01**100-1)/0.01)*1.01)" -> 1775958.2443041743
  near(r.headline.amount, 1775958.2443041743, 0.01, 'fv 100y');
});
t('Currency switch: INR formatting', () => { const r = calc({ currency: 'INR' }); assert.equal(r.currency, 'INR'); assert.match(r.summary, /₹/); });

console.log(`${pass} passed`);
