// Tests for engines/debt-consolidation-calculator.js. Run: node tests/debt-consolidation-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [CFPB] Consolidating credit card debt https://www.consumerfinance.gov/ask-cfpb/what-do-i-need-to-know-if-im-thinking-about-consolidating-my-credit-card-debt-en-1861/
//         and loan rate vs APR https://www.consumerfinance.gov/ask-cfpb/slug-en-733/ : APR = rate plus fees such as origination charges.
//  [MW]   Wolfram MathWorld Mortgage https://mathworld.wolfram.com/Mortgage.html : payment = B i (1+i)^n / ((1+i)^n - 1).
//  [PY]   Separate python3 script (standard library):
//         def pmt(B,i,n): return B/n if (1+i)**n==1 else B*i*(1+i)**n/((1+i)**n-1)
//         def pay(B,r,p): month by month it=bal*r/1200; x=min(p,bal+it); bal+=it-x  -> (months, interest, total paid)
//         def loan(T,r,years,f,ff,up): L=T if up else (T+ff)/(1-f/100); fee=T*f/100+ff if up else L-T; P=pmt(L,r/1200,n);
//           cost=P*n+(fee if up); APR=12 x bisection rate with pmt(T-fee if up else T, m, n)=P
// Tolerance: $0.01 on money, 1e-6 points on APR.
import assert from 'node:assert/strict';
import { calculate } from '../engines/debt-consolidation-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const blank = Object.fromEntries([1, 2, 3, 4, 5, 6].flatMap((d) => [[`b${d}`, ''], [`r${d}`, ''], [`p${d}`, '']]));
const three = { b1: 6000, r1: 22, p1: 200, b2: 4000, r2: 18, p2: 150, b3: 2500, r3: 25, p3: 100 };
const calc = (o) => calculate({ ...blank, ...three, loanRate: 11, loanYears: 5, feePct: 0, feeFixed: '', feeHow: 'deducted', currency: 'USD', ...o });

t('PY three debts: months 44/35/36, interest $5,005.67, total paid $17,505.67; payment now $450', () => {
  const r = calc({}); near(line(r, 'nowMonths'), 44, 0, 'months'); near(line(r, 'nowInterest'), 5005.67, 0.01, 'interest');
  near(line(r, 'nowCost'), 17505.67, 0.01, 'cost'); near(line(r, 'nowPayment'), 450, 1e-9, 'payment');
  assert.deepEqual(r.table.rows.slice(0, 3).map((x) => x[4]), ['44', '35', '36']);
});
t('MW+PY loan $12,500 at 11% for 5 years, no fee: $271.78 a month, interest $3,806.82, cost $16,306.82, saves $1,198.85; APR 11%', () => {
  const r = calc({}); near(line(r, 'loanPayment'), 271.78, 0.01, 'payment'); near(line(r, 'loanInterest'), 3806.82, 0.01, 'interest');
  near(line(r, 'loanCost'), 16306.82, 0.01, 'cost'); near(r.headline.amount, 17505.67 - 16306.82, 0.02, 'saving'); near(line(r, 'apr'), 11, 1e-6, 'apr');
});
t('PY 5% fee taken out of the loan: borrow $13,157.89, fee $657.89, $286.08 a month, cost $17,165.07, APR 13.260721%', () => {
  const r = calc({ feePct: 5 }); near(line(r, 'loanAmount'), 13157.89, 0.01, 'L'); near(line(r, 'fee'), 657.89, 0.01, 'fee');
  near(line(r, 'loanPayment'), 286.08, 0.01, 'P'); near(line(r, 'loanCost'), 17165.07, 0.01, 'cost'); near(line(r, 'apr'), 13.260720748, 1e-6, 'apr');
});
t('PY 5% fee paid in cash: fee $625, cost $16,931.82, same APR 13.260721%', () => {
  const r = calc({ feePct: 5, feeHow: 'upfront' }); near(line(r, 'fee'), 625, 0.01, 'fee'); near(line(r, 'loanCost'), 16931.82, 0.01, 'cost'); near(line(r, 'apr'), 13.260720748, 1e-6, 'apr');
});
t('PY fixed $250 fee in the loan, 3 years: borrow $12,750, $417.42 a month, cost $15,027.07, APR 12.374561%', () => {
  const r = calc({ loanYears: 3, feeFixed: 250 }); near(line(r, 'loanAmount'), 12750, 0.01, 'L'); near(line(r, 'loanPayment'), 417.42, 0.01, 'P'); near(line(r, 'loanCost'), 15027.07, 0.01, 'cost'); near(line(r, 'apr'), 12.374560962, 1e-6, 'apr');
});
t('PY six debts vs 9.5% over 4 years with 3% fee: current cost $21,420.86, loan $409.22 a month, cost $19,642.67, APR 11.112399%', () => {
  const r = calc({ b4: 1500, r4: 15, p4: 60, b5: 1000, r5: 20, p5: 50, b6: 800, r6: 10, p6: 40, loanRate: 9.5, loanYears: 4, feePct: 3 });
  near(line(r, 'nowCost'), 21420.86, 0.01, 'now'); near(line(r, 'loanPayment'), 409.22, 0.01, 'P'); near(line(r, 'loanCost'), 19642.67, 0.01, 'cost'); near(line(r, 'apr'), 11.112398996, 1e-6, 'apr'); assert.equal(r.table.rows.length, 7);
});
t('PY guide example: $10,000 at 20% over 36 months costs $13,378.89; 11% 5-year loan with 5% fee costs $13,732.06 (extra cost $353.17)', () => {
  const r = calc({ ...blank, b1: 10000, r1: 20, p1: 371.6358336, loanRate: 11, loanYears: 5, feePct: 5 });
  near(line(r, 'nowCost'), 13378.89, 0.01, 'now'); near(line(r, 'loanCost'), 13732.06, 0.01, 'loan'); assert.match(r.headline.label, /Extra cost/); near(r.headline.amount, 353.17, 0.02, 'extra');
});
t('PY zero rates: $1,000 at 0% paying $100 -> 10 months; 1-year 0% loan $83.33, cost $1,000, APR 0', () => {
  const r = calc({ ...blank, b1: 1000, r1: 0, p1: 100, loanRate: 0, loanYears: 1 }); near(line(r, 'nowMonths'), 10, 0, 'months'); near(line(r, 'loanPayment'), 83.33, 0.01, 'P'); near(line(r, 'loanCost'), 1000, 1e-9, 'cost'); near(line(r, 'apr'), 0, 1e-9, 'apr');
});
t('PY very large: $2,000,000 at 18% paying $40,000 (94 months, $3,724,471.50) vs 8% 10-year with 2% fee ($24,760.73, cost $2,971,288.03, APR 8.465953%)', () => {
  const r = calc({ ...blank, b1: 2e6, r1: 18, p1: 40000, loanRate: 8, loanYears: 10, feePct: 2 });
  near(line(r, 'nowMonths'), 94, 0, 'months'); near(line(r, 'nowCost'), 3724471.50, 0.01, 'now'); near(line(r, 'loanPayment'), 24760.73, 0.01, 'P'); near(line(r, 'loanCost'), 2971288.03, 0.01, 'cost'); near(line(r, 'apr'), 8.465952505, 1e-6, 'apr');
});
t('Blank and bad input: friendly messages; a payment that only covers interest never pays off', () => {
  assert.equal(calculate({ ...blank }).headline.display.text, '–');
  assert.match(calc({ r2: '' }).summary, /rate for debt 2/);
  assert.match(calc({ p3: 0 }).summary, /monthly payment for debt 3/);
  assert.match(calc({ ...blank, b1: 5000, r1: 24, p1: 100 }).summary, /never gets paid off/);
  assert.match(calc({ loanYears: '' }).summary, /term/);
  assert.match(calc({ loanRate: '' }).summary, /interest rate/);
  assert.match(calc({ feePct: 100 }).summary, /under 100%/);
});

console.log(`${pass} passed`);
