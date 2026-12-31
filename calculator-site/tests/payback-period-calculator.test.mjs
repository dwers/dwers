// Tests for engines/payback-period-calculator.js. Run: node tests/payback-period-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [ACCA] ACCA technical article "Discounted payback"
//         https://www.accaglobal.com/gb/en/student/exam-support-resources/foundation-level-study-resources/ffm/ffm-technical-articles/discounted-payback.html
//         $40,000 cost, $17,500 a year: payback 2 years 3 months (cash during the year), 3 years (year-end cash);
//         first inflow in year 3: 4 years 3 months / 5 years; discounted at 10%, year-end: 3 years.
//  [CN]   Calculator.net Payback Period https://www.calculator.net/payback-period : $100 cost, $20 a year -> payback 5 years.
//  [PY]   Separate python3 script /tmp/scratch/pb.py (running total of c/(1+r)**year, linear interpolation in the recovery year), e.g.
//         python3 -c "cost=40000;r=.1;cum=-cost;fl=[17500]*3;i=next(i for i in range(3) if cum+sum(c/(1+r)**(k+1) for k,c in enumerate(fl[:i+1]))>=0);print(i+(cost-sum(c/(1+r)**(k+1) for k,c in enumerate(fl[:i])))/(fl[i]/(1+r)**(i+1)))"
// Tolerance: 1e-6 years (exact formula).
import assert from 'node:assert/strict';
import { calculate } from '../engines/payback-period-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const L = (r, id) => r.lines.find((l) => l.id === id) || {};
const calc = (o) => calculate({ cost: 40000, flows: '17500, 17500, 17500', rate: 10, timing: 'even', currency: 'USD', ...o });

t('ACCA simple payback 2.2857 years = 2 years 3 months', () => {
  const r = calc({}); near(r.headline.amount, 2.2857142857, 1e-6, 'simple'); assert.equal(L(r, 'simpleYm').text, '2 years 3 months');
});
t('ACCA year-end cash: simple 3 years, discounted at 10% 3 years', () => {
  const r = calc({ timing: 'end' }); near(r.headline.amount, 3, 1e-9, 'simple'); near(L(r, 'discounted').amount, 3, 1e-9, 'discounted');
});
t('PY discounted at 10%, cash through the year -> 2.7322857 years', () => near(L(calc({}), 'discounted').amount, 2.7322857143, 1e-6, 'discounted'));
t('ACCA delayed inflows: 4 years 3 months (even), 5 years (year end); PY discounted not reached in 5 years', () => {
  const r = calc({ flows: '0, 0, 17500, 17500, 17500' });
  near(r.headline.amount, 4.2857142857, 1e-6, 'simple'); assert.equal(L(r, 'simpleYm').text, '4 years 3 months');
  assert.equal(L(r, 'discounted').text, 'Not within the 5 years typed');
  near(calc({ flows: '0 0 17500 17500 17500', timing: 'end' }).headline.amount, 5, 1e-9, 'year end');
});
t('CN one amount repeated: $100 cost, $20 a year -> 5 years; PY discounted 10% -> 7.28206 years (CN log formula 7.27)', () => {
  const r = calc({ cost: 100, flows: '20' }); near(r.headline.amount, 5, 1e-9, 'simple'); near(L(r, 'discounted').amount, 7.28205595, 1e-6, 'discounted');
});
t('PY very large: $2.5bn cost, $400m a year for 20 years at 7.5% -> 6.25 / 8.752893 years', () => {
  const r = calc({ cost: 2500000000, flows: Array(20).fill('400000000').join(','), rate: 7.5 });
  near(r.headline.amount, 6.25, 1e-9, 'simple'); near(L(r, 'discounted').amount, 8.7528928074, 1e-6, 'discounted');
});
t('PY rate 0%: discounted equals simple, 3.3333 years = 3 years 4 months', () => {
  const r = calc({ cost: 1000, flows: '300, 300, 300, 300, 300', rate: 0 });
  near(r.headline.amount, 3.3333333333, 1e-6, 'simple'); near(L(r, 'discounted').amount, 3.3333333333, 1e-6, 'discounted'); assert.equal(L(r, 'simpleYm').text, '3 years 4 months');
});
t('Zero cost -> 0 years', () => near(calc({ cost: 0 }).headline.amount, 0, 1e-12, 'zero'));
t('Never paid back -> "Not reached"', () => { const r = calc({ cost: 100000 }); assert.equal(r.headline.display.text, 'Not reached'); });
t('Later negative flow gives a note', () => assert.ok(calc({ flows: '20000, 25000, -10000, 5000' }).notes.some((n) => n.includes('falls below zero again in year 3'))));
t('Blank cost, blank flows, bad text and a negative cost give messages, never throw', () => {
  assert.equal(calc({ cost: '' }).headline.display.text, '–');
  assert.equal(calc({ flows: '' }).headline.display.text, '–');
  assert.ok(calc({ flows: '17,500x' }).summary.includes('is not a number'));
  assert.ok(calc({ cost: -5 }).summary.includes('zero or a positive'));
});

console.log(`${pass} passed`);
