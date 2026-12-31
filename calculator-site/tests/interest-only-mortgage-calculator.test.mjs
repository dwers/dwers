// Tests for engines/interest-only-mortgage-calculator.js. Run: node tests/interest-only-mortgage-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [EXP]  Experian, What is an interest-only mortgage? https://www.experian.com/blogs/ask-experian/what-is-interest-only-mortgage/ :
//         $360,000 at 7.5%, 30-year term, 10 years interest-only: $2,250 a month (7.5% x $360,000 / 12), then $2,900.14.
//  [MW]   Wolfram MathWorld Mortgage https://mathworld.wolfram.com/Mortgage.html : payment = B i (1+i)^n / ((1+i)^n - 1).
//  [PY]   python3 -c "def pmt(B,i,n): return B/n if i==0 else B*i/(1-(1+i)**-n)
//         def io(L,r,T,IO,r2=None): i=r/1200; i2=(r2 or r)/1200; m=IO*12; n=T*12; iop=L*i; after=pmt(L,i2,n-m) (none if m>=n);
//           total=iop*m+after*(n-m)-L (iop*n if m>=n); rep=pmt(L,i,n); return iop, after, total, rep, rep*n-L"
//         -> (360000,7.5,30,10): 2250, 2900.1355, 606032.52, 2517.1722, 546182.00
//            (300000,6,30,10): 1500, 2149.2932, 395830.36, 1798.6516, 347514.57 ; (400000,5,25,5): 1666.67, 2639.8230, 333557.51, 2338.3602, 301508.05
//            (250000,6,25,25): 1250, -, 375000, 1610.7535, 233226.05 ; (300000,6,30,10,r2=7.5): after 2416.7796, total 460027.10
//            (500000,0,30,10): 0, 2083.33, 0, 1388.89, 0 ; (5e7,6.5,30,10): 270833.33, 372786.5678, 71968776.26, 316034.0117, 63772244.23
//         Balances after year 11 (io loan) and year 10 (repayment) for (300000,6,30,10): 291990.60 and 251057.17 (loop b=b*(1+i)-P).
//         7.5 years interest-only of 25 on 400000 at 5%: after 2861.8224, total interest 350,982.70.
// Tolerance: $0.01.
import assert from 'node:assert/strict';
import { calculate } from '../engines/interest-only-mortgage-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const calc = (o) => calculate({ amount: 300000, rate: 6, termYears: 30, ioYears: 10, rateAfter: '', currency: 'USD', ...o });

t('EXP $360,000 at 7.5%, 10 of 30 years interest-only: $2,250 then $2,900.14; PY interest $606,032.52 vs $546,182.00', () => {
  const r = calc({ amount: 360000, rate: 7.5 }); near(r.headline.amount, 2250, 1e-9, 'io'); near(line(r, 'afterPayment'), 2900.14, 0.01, 'after');
  near(line(r, 'ioInterest'), 606032.52, 0.01, 'io interest'); near(line(r, 'repPayment'), 2517.17, 0.01, 'rep'); near(line(r, 'repInterest'), 546182.00, 0.01, 'rep interest'); near(line(r, 'extraInterest'), 59850.52, 0.02, 'extra');
});
t('PY default $300,000 at 6%: $1,500, then $2,149.29 (+$649.29); interest $395,830.36 vs $347,514.57', () => {
  const r = calc({}); near(r.headline.amount, 1500, 1e-9, 'io'); near(line(r, 'afterPayment'), 2149.29, 0.01, 'after'); near(line(r, 'jump'), 649.29, 0.01, 'jump');
  near(line(r, 'ioInterest'), 395830.36, 0.01, 'io'); near(line(r, 'repInterest'), 347514.57, 0.01, 'rep');
});
t('PY yearly table: 30 rows; io balance $300,000 in year 10 and $291,990.60 after year 11; repayment balance $251,057.17 after year 10; both $0 at the end', () => {
  const r = calc({}); assert.equal(r.table.rows.length, 30); assert.equal(r.table.rows[9][2], '$300,000.00'); assert.equal(r.table.rows[10][2], '$291,990.60');
  assert.equal(r.table.rows[9][4], '$251,057.17'); assert.equal(r.table.rows[29][2], '$0.00'); assert.equal(r.table.rows[29][4], '$0.00');
});
t('PY $400,000 at 5%, 5 of 25 years: $1,666.67, then $2,639.82; interest $333,557.51 vs $301,508.05', () => {
  const r = calc({ amount: 400000, rate: 5, termYears: 25, ioYears: 5 }); near(r.headline.amount, 1666.67, 0.01, 'io'); near(line(r, 'afterPayment'), 2639.82, 0.01, 'after'); near(line(r, 'ioInterest'), 333557.51, 0.01, 'io'); near(line(r, 'repInterest'), 301508.05, 0.01, 'rep');
});
t('PY whole term interest-only: $250,000 at 6% for 25 years -> $1,250 a month, $250,000 lump sum, interest $375,000 vs $233,226.05', () => {
  const r = calc({ amount: 250000, termYears: 25, ioYears: 25 }); near(line(r, 'balloon'), 250000, 1e-9, 'balloon'); near(line(r, 'ioInterest'), 375000, 0.01, 'io'); near(line(r, 'repInterest'), 233226.05, 0.01, 'rep'); assert.ok(r.notes.some((n) => /one go/.test(n)));
});
t('PY higher rate after: 7.5% after 10 years -> $2,416.78, total interest $460,027.10', () => {
  const r = calc({ rateAfter: 7.5 }); near(line(r, 'afterPayment'), 2416.78, 0.01, 'after'); near(line(r, 'ioInterest'), 460027.10, 0.01, 'io');
});
t('PY 0% rate: $500,000 -> $0 interest-only, then $2,083.33; repayment $1,388.89; no interest', () => {
  const r = calc({ amount: 500000, rate: 0 }); near(r.headline.amount, 0, 1e-9, 'io'); near(line(r, 'afterPayment'), 2083.33, 0.01, 'after'); near(line(r, 'repPayment'), 1388.89, 0.01, 'rep'); near(line(r, 'ioInterest'), 0, 1e-6, 'io interest');
});
t('PY no interest-only period equals a repayment mortgage; 7.5 years of 25 (90 months) -> $2,861.82 after, $350,982.70 interest', () => {
  const r = calc({ ioYears: 0 }); near(line(r, 'afterPayment'), 1798.65, 0.01, 'same'); near(line(r, 'extraInterest'), 0, 1e-6, 'none');
  const r2 = calc({ amount: 400000, rate: 5, termYears: 25, ioYears: 7.5 }); near(line(r2, 'afterPayment'), 2861.82, 0.01, 'after'); near(line(r2, 'ioInterest'), 350982.70, 0.01, 'io');
});
t('PY very large $50,000,000 at 6.5%: $270,833.33 then $372,786.57; interest $71,968,776.26 vs $63,772,244.23', () => {
  const r = calc({ amount: 5e7, rate: 6.5 }); near(r.headline.amount, 270833.33, 0.01, 'io'); near(line(r, 'afterPayment'), 372786.57, 0.01, 'after'); near(line(r, 'ioInterest'), 71968776.26, 0.01, 'io'); near(line(r, 'repInterest'), 63772244.23, 0.01, 'rep');
});
t('Blank and bad input: friendly messages; interest-only longer than the term is capped', () => {
  assert.equal(calc({ amount: '' }).headline.display.text, '–'); assert.match(calc({ rate: '' }).summary, /interest rate/);
  assert.match(calc({ termYears: 0 }).summary, /term/); assert.match(calc({ ioYears: '' }).summary, /interest-only period/);
  const r = calc({ ioYears: 40 }); assert.ok(r.notes.some((n) => /longer than the term/.test(n))); near(line(r, 'balloon'), 300000, 1e-9, 'balloon');
  assert.ok(calc({ termYears: 80 }).notes.some((n) => /50 years/.test(n)));
});

console.log(`${pass} passed`);
