// Tests for engines/boat-loan-calculator.js. Run: node tests/boat-loan-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [CN] Calculator.net Boat Loan Calculator, results read from page text (it taxes the full price, no trade-in credit).
//       Default https://www.calculator.net/boat-loan-calculator.html : $325.10/month, loan $28,000, tax $1,400, upfront $11,000,
//       120 payments $39,012.45, interest $11,012.45, total cost $50,012.45 (= $35,000 price, $7,000 down, 4% tax, $2,600 fees, 7%, 120 months).
//       https://www.calculator.net/boat-loan-calculator.html?cprice=60000&cloanterm=15&cinterestrate=8&cdownpayment=6000&ctradeinvalue=4000&csaletax=6&cfees=1200&printit=0 :
//       the price and fee values did not register (results show $35,000 and $2,600); used: 15 years, 8%, $6,000 down, $4,000 trade-in,
//       6% tax -> $238.91, loan $25,000, tax $2,100, upfront $10,700, total $43,004.34, interest $18,004.34, total cost $57,704.34.
//  [PY] python3 of A = P*i/(1-(1+i)**-n), i = rate/1200; values in comments.
// Tolerance: payment and tax $0.005; totals $0.01.
import assert from 'node:assert/strict';
import { calculate } from '../engines/boat-loan-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const calc = (o) => calculate({ price: 35000, termMonths: 120, rate: 7, down: 7000, tradeIn: 0, owed: 0, salesTax: 4, taxMethod: 'full', fees: 2600, includeTaxFees: false, ...o });
const chk = (r, e) => { for (const [k, id, tol] of [['pay', 'payment', 0.005], ['loan', 'loan', 0.005], ['tax', 'sales_tax', 0.005], ['upfront', 'upfront', 0.005], ['total', 'total_payments', 0.01], ['interest', 'interest', 0.01], ['cost', 'total_cost', 0.01]]) if (e[k] != null) near(line(r, id), e[k], tol, k); };

t('CN default $35,000, $7,000 down, 4% tax, $2,600 fees, 7%, 120 months -> $325.10', () => chk(calc({}), { pay: 325.10, loan: 28000, tax: 1400, upfront: 11000, total: 39012.45, interest: 11012.45, cost: 50012.45 }));
t('CN query: 180 months 8%, $6,000 down, $4,000 trade-in, 6% tax on full price -> $238.91', () => chk(calc({ termMonths: 180, rate: 8, down: 6000, tradeIn: 4000, salesTax: 6 }),
  { pay: 238.91, loan: 25000, tax: 2100, upfront: 10700, total: 43004.34, interest: 18004.34, cost: 57704.34 }));
// python3 -c "P=28000;i=7/1200;n=240;A=P*i/(1-(1+i)**-n);print(A,A*n-P)" -> 217.0837 24100.088
t('PY 20-year term on the default -> $217.08, interest $24,100.09', () => chk(calc({ termMonths: 240 }), { pay: 217.083702, interest: 24100.0885 }));
// python3: tax .065*(60000-10000)=3250; loan 60000-5000-10000+3000+3250+1500=52750; 8.25% 180 -> 511.7490, interest 39364.827
t('PY trade-in credit, $3,000 owed, tax and fees financed, 8.25% 180 months -> $511.75', () => {
  const r = calc({ price: 60000, down: 5000, tradeIn: 10000, owed: 3000, salesTax: 6.5, taxMethod: 'after_trade', fees: 1500, includeTaxFees: true, rate: 8.25, termMonths: 180 });
  chk(r, { pay: 511.749039, loan: 52750, tax: 3250, upfront: 5000, interest: 39364.827, cost: 104114.827 }); assert.equal(r.notes.length, 0);
});
t('PY zero rate $20,000 financed over 60 months -> $333.33', () => chk(calc({ price: 27000, down: 7000, rate: 0, termMonths: 60 }), { pay: 333.333333, interest: 0 }));
// python3: loan 1.5e6*.85=1275000, 7.5%, 240 -> 10271.3132, interest 1190115.17
t('PY very large $1,500,000 yacht, 15% down, 6% tax, $5,000 fees, 7.5%, 240 months -> $10,271.31', () => chk(calc({ price: 1500000, down: 225000, salesTax: 6, fees: 5000, rate: 7.5, termMonths: 240 }),
  { pay: 10271.313218, loan: 1275000, tax: 90000, upfront: 320000, interest: 1190115.172, cost: 2785115.172 }));
t('Negative equity note when more is owed than the trade-in is worth', () => { const r = calc({ tradeIn: 5000, owed: 8000 }); near(line(r, 'loan'), 31000, 1e-9, 'loan'); assert.ok(r.notes.some((n) => /owe \$3,000\.00 more/.test(n))); });
t('Down payment covers the price -> nothing to borrow', () => { const r = calc({ down: 40000 }); near(r.headline.amount, 0, 1e-9, 'pay'); assert.match(r.summary, /nothing to borrow/); });
t('Blank and zero inputs do not throw', () => {
  assert.match(calc({ price: '' }).summary, /boat price/); assert.match(calc({ termMonths: '' }).summary, /term/);
  for (const o of [{ rate: '' }, { salesTax: '' }, { down: '' }, { fees: '' }]) assert.ok(Number.isFinite(calc(o).headline.amount));
});

console.log(`${pass} passed`);
