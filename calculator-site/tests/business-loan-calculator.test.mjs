// Tests for engines/business-loan-calculator.js. Run: node tests/business-loan-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [CN] Calculator.net Business Loan Calculator, results read from page text.
//       Default page https://www.calculator.net/business-loan-calculator.html : 60 monthly payments of $212.47, total $12,748.23,
//       interest $2,748.23, interest + fee $3,998.23 (fees $1,250), real rate (APR) 15.931% -> a $10,000 loan at 10% for 5 years.
//       https://www.calculator.net/business-loan-calculator.html?cloanamount=50000&cinterestrate=12&...&coriginationfee=3&cdocumentationfee=200 :
//       $1,112.22 x 60, total $66,733.34, interest $16,733.34, interest + fee $18,433.34, APR 13.534% (fees $1,500 + $200).
//  [PY] python3: A = P*i/(1-(1+i)**-n), i = rate/f; APR = f x bisection root of A*(1-(1+m)**-n)/m = amount received.
//       e.g. python3 -c "P=50000;i=.1/26;n=130;A=P*i/(1-(1+i)**-n);print(A)" -> 489.4729
// Tolerance: payment $0.005, totals $0.01, APR 0.002 points (Calculator.net's default 15.931% vs exact 15.9327%: its solver stops early).
import assert from 'node:assert/strict';
import { calculate } from '../engines/business-loan-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const calc = (o) => calculate({ amount: 50000, rate: 10, termYears: 5, frequency: 'monthly', originationPct: 3, docFee: 0, otherFees: 0, financeFees: false, currency: 'USD', ...o });
const chk = (r, e) => {
  near(r.headline.amount, e.pay, 0.005, 'payment');
  if (e.total != null) near(line(r, 'total'), e.total, 0.01, 'total');
  if (e.interest != null) near(line(r, 'interest'), e.interest, 0.01, 'interest');
  if (e.cost != null) near(line(r, 'cost'), e.cost, 0.01, 'interest + fees');
  if (e.apr != null) near(line(r, 'apr'), e.apr, e.aprTol ?? 0.0005, 'APR');
};

t('CN default $10,000 10% 5y, $1,250 fees -> $212.47, APR 15.931%', () => chk(calc({ amount: 10000, originationPct: 0, docFee: 1000, otherFees: 250 }),
  { pay: 212.47, total: 12748.23, interest: 2748.23, cost: 3998.23, apr: 15.931, aprTol: 0.002 }));
t('CN $50,000 12% 5y, 3% + $200 fees -> $1,112.22, APR 13.534%', () => chk(calc({ rate: 12, docFee: 200 }),
  { pay: 1112.22, total: 66733.34, interest: 16733.34, cost: 18433.34, apr: 13.534 }));
t('PY biweekly $50,000 10% 5y (130 payments), 3% fee -> $489.47, APR 11.3306%', () => chk(calc({ frequency: 'biweekly' }),
  { pay: 489.472854, total: 63631.471, interest: 13631.471, apr: 11.330585 }));
t('PY weekly $50,000 10% 5y (260 payments), 3% fee -> $244.56, APR 11.3336%', () => chk(calc({ frequency: 'weekly' }),
  { pay: 244.555483, total: 63584.4256, interest: 13584.4256, apr: 11.333600 }));
t('PY fees added to the loan: $51,500 borrowed -> $1,094.22, APR 11.2843%', () => chk(calc({ financeFees: true }),
  { pay: 1094.222803, total: 65653.368, interest: 14153.368, apr: 11.284263 }));
t('PY 0% loan $20,000 2y with $600 fee -> $833.33, APR 2.9415%', () => chk(calc({ amount: 20000, rate: 0, termYears: 2 }),
  { pay: 833.333333, interest: 0, apr: 2.941468 }));
t('PY no fees -> APR equals the rate (10%)', () => chk(calc({ originationPct: 0 }), { pay: 1062.352236, apr: 10 }));
t('PY very large $2,000,000 8.5% 10y, 2% + $1,500 -> $24,797.14, APR 8.9884% (EUR)', () => {
  const r = calc({ amount: 2000000, rate: 8.5, termYears: 10, originationPct: 2, docFee: 1500, currency: 'EUR' });
  chk(r, { pay: 24797.137775, total: 2975656.533, apr: 8.988382 }); assert.ok(r.summary.includes('€'));
});
t('PY short weekly $25,000 15% 6 months (26 payments), 3% -> $999.43, APR 26.9808%', () => chk(calc({ amount: 25000, rate: 15, termYears: 0.5, frequency: 'weekly' }),
  { pay: 999.432353, interest: 985.2412, apr: 26.980820 }));
t('Fees as large as the loan -> friendly message', () => { const r = calc({ originationPct: 0, docFee: 50000 }); assert.equal(r.headline.display.text, '–'); assert.match(r.summary, /receive nothing/); });
t('Blank and zero inputs do not throw', () => {
  for (const o of [{ amount: '' }, { termYears: '' }, { termYears: 0 }, { rate: '' }, { originationPct: '' }]) assert.equal(typeof calc(o).summary, 'string');
  assert.match(calc({ amount: '' }).summary, /loan amount/);
});

console.log(`${pass} passed`);
