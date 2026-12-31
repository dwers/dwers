// Tests for engines/annuity-payout-calculator.js. Run: node tests/annuity-payout-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [CN] Calculator.net Annuity Payout Calculator default https://www.calculator.net/annuity-payout-calculator.html :
//       $500,000, 10 years, monthly -> $5,511.20 a month, 120 payments total $661,344.16, interest $161,344.16,
//       year 1 interest $28,200.44 (page text). This matches 6% a year converted to an equivalent monthly rate, payments at month end.
//  [PY] python3 closed-form payout / number-of-periods formulas (commands in comments). Tolerance $0.01.
import assert from 'node:assert/strict';
import { calculate } from '../engines/annuity-payout-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const calc = (o) => calculate({ balance: 500000, mode: 'payment', rate: 6, years: 10, payout: 4000, frequency: 'monthly', timing: 'end', basis: 'effective', currency: 'USD', ...o });

t('CN default: $5,511.20/month, total $661,344.16, growth $161,344.16, year 1 interest $28,200.44', () => {
  const r = calc({}); near(r.headline.amount, 5511.20, 0.005, 'pmt'); near(line(r, 'total'), 661344.16, 0.01, 'total'); near(line(r, 'growth'), 161344.16, 0.01, 'growth');
  assert.equal(r.table.rows.length, 10); assert.equal(r.table.rows[0][2], '$28,200.44'); assert.equal(r.table.rows[9][4], '$0.00');
});
// python3 -c "i=1.06**(1/12)-1;print(500000*i/(1-(1+i)**-240))"
t('PY 20 years -> $3,536.46', () => near(calc({ years: 20 }).headline.amount, 3536.4603300154663, 0.005, 'pmt'));
// python3 -c "i=0.04;print(100000*i/(1-(1+i)**-15)/(1+i))"
t('PY $100,000, 4%, yearly at start, 15 years -> $8,648.18', () => near(calc({ balance: 100000, rate: 4, years: 15, frequency: 'annually', timing: 'start' }).headline.amount, 8648.182727978186, 0.005, 'pmt'));
// 120000 / 120
t('PY zero rate $120,000 over 10 years monthly -> $1,000', () => near(calc({ balance: 120000, rate: 0 }).headline.amount, 1000, 1e-9, 'pmt'));
// python3 -c "print(1e8*0.02/(1-1.02**-100))"
t('PY very large $100m, 8% nominal, quarterly, 25 years -> $2,320,274.35', () => near(calc({ balance: 1e8, rate: 8, basis: 'nominal', frequency: 'quarterly', years: 25 }).headline.amount, 2320274.353762696, 0.01, 'pmt'));
// python3 -c "import math;i=0.05/12;x=300000*i/2000;print(-math.log(1-x)/math.log(1+i))" -> 235.889
// last: python3 -c "i=0.05/12;P=300000;A=2000;B=P*(1+i)**235-A*((1+i)**235-1)/i;print(B*(1+i))" -> 1778.60
t('PY duration: $300,000, 5% nominal, $2,000 at month end -> 236 payouts, last $1,778.60', () => {
  const r = calc({ mode: 'duration', balance: 300000, rate: 5, basis: 'nominal', payout: 2000 });
  near(line(r, 'exact'), 235.8891, 0.0001, 'periods'); assert.equal(line(r, 'count'), 236); near(line(r, 'last'), 1778.6007606784551, 0.01, 'last');
  assert.equal(r.headline.display.text, '19 years and 8 months');
});
// python3 -c "import math;i=0.05/12;x=300000*i/(2000*(1+i));print(-math.log(1-x)/math.log(1+i))" -> 234.23
// last: python3 -c "i=0.05/12;P=300000;A=2000;print(P*(1+i)**234-A*(1+i)*((1+i)**234-1)/i)" -> 463.97
t('PY duration at start of month -> 235 payouts, last $463.97', () => {
  const r = calc({ mode: 'duration', balance: 300000, rate: 5, basis: 'nominal', payout: 2000, timing: 'start' });
  near(line(r, 'exact'), 234.2316, 0.0001, 'periods'); assert.equal(line(r, 'count'), 235); near(line(r, 'last'), 463.96770547889173, 0.01, 'last');
});
// 500000 x 6% nominal / 12 = 2,500 a month growth; 2,000 < 2,500
t('PY payout below monthly growth lasts indefinitely', () => {
  const r = calc({ mode: 'duration', rate: 6, basis: 'nominal', payout: 2000 }); assert.equal(r.headline.display.text, 'Indefinitely'); near(line(r, 'growthFirst'), 2500, 1e-6, 'growth');
});
t('Zero rate duration: $10,000 at $3,000 a year -> 4 payouts, last $1,000', () => {
  const r = calc({ mode: 'duration', balance: 10000, rate: 0, payout: 3000, frequency: 'annually' }); assert.equal(line(r, 'count'), 4); near(line(r, 'last'), 1000, 1e-6, 'last');
});
t('Blank inputs: friendly message, no throw', () => {
  const r = calculate({ balance: '', mode: 'payment', rate: '', years: '', payout: '', frequency: 'monthly', timing: 'end', basis: 'effective', currency: 'USD' });
  assert.equal(r.headline.display.text, '–'); assert.match(r.summary, /balance/);
  assert.match(calc({ years: 0 }).summary, /how many years/); assert.match(calc({ mode: 'duration', payout: 0 }).summary, /payout you want/);
});
t('Currency switch GBP', () => assert.match(calc({ currency: 'GBP' }).summary, /£/));

console.log(`${pass} passed`);
