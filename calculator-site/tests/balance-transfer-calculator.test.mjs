// Tests for engines/balance-transfer-calculator.js. Run: node tests/balance-transfer-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [EXP]  Experian, What is a balance transfer fee? https://www.experian.com/blogs/ask-experian/what-is-a-balance-transfer-fee/ :
//         $5,000 x 3% = $150, x 5% = $250; $5,000 at 20% APR paying $300 a month takes just under 21 months and about $900 interest.
//  [FOOL] The Motley Fool https://www.fool.com/money/credit-cards/articles/5000-in-debt-heres-how-much-to-pay-monthly-with-a-0-intro-apr-card :
//         $5,000 + 5% fee = $5,250; $437 (12 months), $292 (18), $250 (21) a month.
//  [CFPB] What is a balance transfer? https://www.consumerfinance.gov/ask-cfpb/what-is-a-balance-transfer-en-1861/ : fee is a percentage or a fixed amount, whichever is more.
//  [PY]   Separate python3 simulation (standard library): def sim(B,rates,p): month k: it=bal*rates(k)/1200; x=min(p,bal+it); bal+=it-x
//         -> (months, interest); level payment B*i/(1-(1+i)**-n). Values in each case.
// Tolerance: $0.01 (no rounding steps); Experian's "about $900" checked to within $10.
import assert from 'node:assert/strict';
import { calculate } from '../engines/balance-transfer-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const calc = (o) => calculate({ balance: 5000, currentRate: 22, feePct: 3, feeMin: 5, introMonths: 18, introRate: 0, afterRate: 24, payment: 250, currency: 'USD', ...o });

t('EXP $5,000 at 20% paying $300: just under 21 months (20 payments), about $900 interest (PY $906.81); 3% fee $150, 0% for 21 months -> no interest, saves $756.81', () => {
  const r = calc({ currentRate: 20, introMonths: 21, payment: 300 });
  near(line(r, 'fee'), 150, 1e-9, 'fee'); near(line(r, 'stayMonths'), 20, 0, 'months'); near(line(r, 'stayInterest'), 900, 10, 'about $900'); near(line(r, 'stayInterest'), 906.81, 0.01, 'PY');
  near(line(r, 'moveInterest'), 0, 1e-9, 'no interest'); near(line(r, 'moveMonths'), 18, 0, 'months'); near(r.headline.amount, 756.81, 0.01, 'saving');
});
t('EXP+FOOL 5% fee on $5,000 = $250; clear $5,250 in 12, 18, 21 months: $437.50, $291.67, $250.00', () => {
  near(line(calc({ feePct: 5 }), 'fee'), 250, 1e-9, 'fee');
  near(line(calc({ feePct: 5, introMonths: 12 }), 'clearPayment'), 437.5, 0.005, '12'); near(line(calc({ feePct: 5, introMonths: 18 }), 'clearPayment'), 291.67, 0.005, '18'); near(line(calc({ feePct: 5, introMonths: 21 }), 'clearPayment'), 250, 0.005, '21');
});
t('PY default $5,000, 22%, 3% fee, 0% 18 months then 24%, $250 a month: transfer 21 months $24.69 interest; stay 26 months $1,285.72; saves $1,111.04', () => {
  const r = calc({}); near(line(r, 'moveMonths'), 21, 0, 'm'); near(line(r, 'moveInterest'), 24.69, 0.01, 'i'); near(line(r, 'stayMonths'), 26, 0, 'sm'); near(line(r, 'stayInterest'), 1285.72, 0.01, 'si');
  near(r.headline.amount, 1285.7225 - 24.6852 - 150, 0.01, 'saving'); near(line(r, 'leftAfterIntro'), 650, 1e-6, 'left 5,150 - 18 x 250');
});
t('PY $10,000, 5% fee, 0% 15 months then 21%, $400: $4,500 left at intro end, 28 months, $555.84 interest; stay at 24% 36 months $4,001.13', () => {
  const r = calc({ balance: 10000, feePct: 5, introMonths: 15, afterRate: 21, currentRate: 24, payment: 400 });
  near(line(r, 'leftAfterIntro'), 4500, 1e-6, 'left'); near(line(r, 'moveMonths'), 28, 0, 'm'); near(line(r, 'moveInterest'), 555.84, 0.01, 'i'); near(line(r, 'stayInterest'), 4001.13, 0.01, 'si'); assert.ok(r.notes.some((n) => /still owed/.test(n)));
});
t('CFPB minimum fee: $100 at 3% is $3, so the $5 minimum applies', () => near(line(calc({ balance: 100, payment: 20 }), 'fee'), 5, 1e-9, 'min fee'));
t('PY intro rate 1.9% for 12 months on $8,000 + 2% fee: clear payment $687.02, interest $84.22; staying at 19% costs $912.82', () => {
  const r = calc({ balance: 8000, feePct: 2, introMonths: 12, introRate: 1.9, afterRate: 25, currentRate: 19, payment: '' });
  near(line(r, 'clearPayment'), 687.02, 0.01, 'P'); near(line(r, 'moveInterest'), 84.22, 0.01, 'i'); near(line(r, 'moveMonths'), 12, 0, 'm'); near(line(r, 'stayInterest'), 912.82, 0.01, 'si'); assert.ok(r.notes.some((n) => /No monthly payment entered/.test(n)));
});
t('PY no intro months, 24% after vs 22% now with a 3% fee: transfer costs $350.50 more', () => {
  const r = calc({ introMonths: 0, payment: 300 }); assert.match(r.headline.label, /Extra cost/); near(r.headline.amount, 1222.1002 + 150 - 1021.5993, 0.01, 'extra');
});
t('PY very large $1,000,000, 3% fee, 0% 21 months, $50,000 a month: 21 months, no interest; staying at 25%: 27 months $307,082.57', () => {
  const r = calc({ balance: 1e6, introMonths: 21, afterRate: 20, currentRate: 25, payment: 50000 });
  near(line(r, 'moveInterest'), 0, 1e-6, 'i'); near(line(r, 'moveMonths'), 21, 0, 'm'); near(line(r, 'stayInterest'), 307082.57, 0.01, 'si'); near(r.headline.amount, 307082.57 - 30000, 0.01, 'saving');
});
t('Blank, zero and too-low payments: friendly messages', () => {
  assert.equal(calc({ balance: '' }).headline.display.text, '–'); assert.match(calc({ balance: 0 }).summary, /balance/);
  assert.match(calc({ payment: '', introMonths: 0 }).summary, /intro months or your monthly payment/);
  assert.match(calc({ payment: 50 }).summary, /too low/); // 5,150 x 2% = $103 a month after the intro period
  const r = calc({ payment: 90, introMonths: 60, afterRate: 0 }); assert.ok(r.notes.some((n) => /never be paid off/.test(n))); // $5,000 x 22%/12 = $91.67 interest
});

console.log(`${pass} passed`);
