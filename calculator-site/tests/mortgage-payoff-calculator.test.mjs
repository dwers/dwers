// Tests for engines/mortgage-payoff-calculator.js. Run: node tests/mortgage-payoff-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [CN]  Calculator.net Mortgage Payoff Calculator https://www.calculator.net/mortgage-payoff-calculator : remaining balance $372,217.43,
//        6% (payment $2,398.20), 25 years left, $500 extra a month -> 17 years 3 months, time saved 7 years 9 months,
//        remaining interest $347,243.20 -> $224,937.00 (saves $122,306). Article: $1,000 one-time on $200,000, 30 years, 5% ->
//        paid off 4 months earlier, saves $3,420.
//  [MW]  Wolfram MathWorld Mortgage https://mathworld.wolfram.com/Mortgage.html : payment = B i (1+i)^n / ((1+i)^n - 1).
//  [PY]  Separate python3 month-by-month simulation (/tmp/chk/payoff.py, standard library):
//        def pmt(B,i,n): return B/n if i==0 else B*i*(1+i)**n/((1+i)**n-1)
//        def sim(B,r,n,em=0,ey=0,ot=0,otm=1): i=r/1200; P=pmt(B,i,n); bal=B; k=tot=0; loop: k+=1; it=bal*i;
//          due=P+em+(ey if k%12==0 else 0)+(ot if k==otm else 0); if bal+it<=due: tot+=it; stop; else tot+=it; bal+=it-due
//        Target with other extras: bisection on E for the smallest E with sim(...)[0] <= T.
// Tolerance: $0.01 against Calculator.net's cents, $0.01 against python3, $0.05 against python3 bisection.
import assert from 'node:assert/strict';
import { calculate } from '../engines/mortgage-payoff-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const L = (r, id) => r.lines.find((l) => l.id === id) || { amount: NaN };
const line = (r, id) => L(r, id).amount;
const calc = (o) => calculate({ balance: 250000, rate: 6, years: 25, months: 0, mode: 'extra', extraMonthly: '', extraYearly: '', oneTime: '', oneTimeMonth: 1, targetYear: 2040, startDate: '2027-01-01', currency: 'USD', ...o });

t('CN $372,217.43 at 6%, 25 years left, $500 extra: payment $2,398.20, 207 months, interest $347,243.20 -> $224,937.00', () => {
  const r = calc({ balance: 372217.43, extraMonthly: 500 });
  near(line(r, 'payment'), 2398.20, 0.01, 'payment'); near(line(r, 'monthsPlan'), 207, 0, 'months');
  assert.equal(L(r, 'timeSaved').text, '7 years 9 months');
  near(line(r, 'interestBase'), 347243.20, 0.01, 'base interest'); near(line(r, 'interestPlan'), 224937.00, 0.01, 'plan interest');
  near(r.headline.amount, 122306.21, 0.01, 'saved'); // 347,243.21 - 224,937.00 (python3: 347243.2054 - 224936.9990)
});
t('CN one-time $1,000 with the first payment on $200,000, 30 years, 5%: 4 months sooner, saves $3,420 (PY $3,420.18)', () => {
  const r = calc({ balance: 200000, rate: 5, years: 30, oneTime: 1000, oneTimeMonth: 1 });
  near(line(r, 'monthsPlan'), 356, 0, 'months'); assert.equal(L(r, 'timeSaved').text, '4 months'); near(r.headline.amount, 3420.18, 0.01, 'saved');
});
t('PY $250,000 at 6%, 30 years, $100 extra a month: 54 months sooner, saves $51,572.44', () => {
  const r = calc({ years: 30, extraMonthly: 100 }); near(line(r, 'monthsBase') - line(r, 'monthsPlan'), 54, 0, 'months'); near(r.headline.amount, 51572.44, 0.01, 'saved');
});
t('PY $300,000 at 6.5%, 30 years, $5,000 once a year: 228 months, interest $224,630.58', () => {
  const r = calc({ balance: 300000, rate: 6.5, years: 30, extraYearly: 5000 }); near(line(r, 'monthsPlan'), 228, 0, 'months'); near(line(r, 'interestPlan'), 224630.58, 0.01, 'interest');
});
t('PY mix $250,000 at 4%, 20 years: $200 monthly + $2,000 yearly + $10,000 at payment 24 -> 168 months, interest $75,082.61; payoff Dec 2040', () => {
  const r = calc({ rate: 4, years: 20, extraMonthly: 200, extraYearly: 2000, oneTime: 10000, oneTimeMonth: 24 });
  near(line(r, 'monthsPlan'), 168, 0, 'months'); near(line(r, 'interestPlan'), 75082.61, 0.01, 'interest'); assert.equal(L(r, 'payoffDate').text, 'Dec 2040');
});
t('PY 0% rate: $120,000 over 10 years ($1,000) with $200 extra -> 100 months, no interest', () => {
  const r = calc({ balance: 120000, rate: 0, years: 10, extraMonthly: 200 }); near(line(r, 'payment'), 1000, 1e-9, 'payment'); near(line(r, 'monthsPlan'), 100, 0, 'months'); near(r.headline.amount, 0, 1e-9, 'saved');
});
t('PY very large: $50,000,000 at 7%, 30 years, $100,000 extra -> 193 months, payment $332,651.25', () => {
  const r = calc({ balance: 5e7, rate: 7, years: 30, extraMonthly: 1e5 }); near(line(r, 'payment'), 332651.25, 0.01, 'payment'); near(line(r, 'monthsPlan'), 193, 0, 'months'); near(line(r, 'interestPlan'), 33406625.21, 0.01, 'interest');
});
t('MW+PY target: $250,000 at 6%, 25 years left, next payment Jan 2027, finish by 2040 (168 payments) -> extra $592.34, interest $120,119.09', () => {
  const r = calc({ mode: 'target' }); near(r.headline.amount, 592.34, 0.01, 'extra'); near(line(r, 'monthsPlan'), 168, 0, 'months');
  near(line(r, 'interestPlan'), 120119.09, 0.01, 'interest'); near(line(r, 'saved'), 233226.05 - 120119.09, 0.02, 'saved'); assert.equal(L(r, 'payoffDate').text, 'Dec 2040');
});
t('PY target with $2,000 yearly extra too -> $430.20 a month (bisection)', () => near(calc({ mode: 'target', extraYearly: 2000 }).headline.amount, 430.2034, 0.05, 'extra'));
t('MW target from Jul 2027 to the end of 2030 (42 payments) -> extra $5,003.30; target past the loan end -> $0', () => {
  near(calc({ mode: 'target', startDate: '2027-07-15', targetYear: 2030 }).headline.amount, 5003.30, 0.01, 'extra');
  const r = calc({ mode: 'target', targetYear: 2060 }); near(r.headline.amount, 0, 0, 'none'); assert.match(r.summary, /no extra payment is needed/);
});
t('Blank and bad input: friendly messages; no extras gives $0 and a hint; a one-time payment after the end is ignored', () => {
  assert.equal(calc({ balance: '' }).headline.display.text, '–');
  assert.match(calc({ rate: '' }).summary, /interest rate/);
  assert.match(calc({ years: 0, months: 0 }).summary, /years/);
  assert.match(calc({ mode: 'target', startDate: '' }).summary, /next payment/);
  assert.match(calc({ mode: 'target', targetYear: 2020 }).summary, /2027 or later/);
  const r = calc({}); near(r.headline.amount, 0, 1e-6, 'nothing saved'); assert.ok(r.notes.some((n) => /Enter an extra/.test(n)));
  assert.ok(calc({ oneTime: 5000, oneTimeMonth: 400 }).notes.some((n) => /after the loan ends/.test(n)));
  assert.ok(calc({ years: 80 }).notes.some((n) => /50 years/.test(n)));
});

console.log(`${pass} passed`);
