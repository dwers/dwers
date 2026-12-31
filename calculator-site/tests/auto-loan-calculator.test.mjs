// Tests for engines/auto-loan-calculator.js. Run: node tests/auto-loan-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [CN] Calculator.net Auto Loan Calculator, results read from page text. Its default example (https://www.calculator.net/auto-loan-calculator.html)
//       is price $50,000, 60 months, 5%, down $10,000, sales tax 7%, fees $2,600, tax and fees paid upfront. Query-string cases keep the
//       $50,000 price (the price field did not take a query value; the results confirm $50,000 was used) and change the other fields.
//  [HAND] annuity formula P x i / (1 - (1+i)^-n), i = rate/12, worked in Python (values in each comment).
// Tolerance: payment and tax to the cent ($0.005); totals within $0.05 (Calculator.net sums a rounded schedule).
import assert from 'node:assert/strict';
import { calculate } from '../engines/auto-loan-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const calc = (o) => calculate({ price: 50000, termMonths: 60, rate: 5, down: 10000, tradeIn: 0, owed: 0, salesTax: 7, fees: 2600, taxMethod: 'after_trade', includeTaxFees: false, rebate: 0, ...o });
const check = (r, e) => {
  near(r.headline.amount, e.pay, 0.005, 'monthly pay');
  if (e.loan != null) near(line(r, 'loan'), e.loan, 0.005, 'loan amount');
  if (e.tax != null) near(line(r, 'sales_tax'), e.tax, 0.005, 'sales tax');
  if (e.upfront != null) near(line(r, 'upfront'), e.upfront, 0.005, 'upfront');
  if (e.total != null) near(line(r, 'total_payments'), e.total, 0.05, 'total of payments');
  if (e.interest != null) near(line(r, 'interest'), e.interest, 0.05, 'interest');
  if (e.cost != null) near(line(r, 'total_cost'), e.cost, 0.05, 'total cost');
};

// [CN] default example
t('CN default: $50,000, 60m, 5%, $10,000 down, 7% tax, $2,600 fees upfront', () => check(calc({}),
  { pay: 754.85, loan: 40000, tax: 3500, upfront: 16100, total: 45290.96, interest: 5290.96, cost: 61390.96 }));
// [CN] https://www.calculator.net/auto-loan-calculator.html?cloanamount=30000&cloanterm=48&cinterestrate=6&cdownpayment=3000&ctradeinvalue=8000&ctradeinowned=2000&csaletax=6&ctitlereg=1500&cincentive=1000&printit=0&x=Calculate
t('CN trade-in $8,000, owed $2,000, rebate $1,000, 48m 6%', () => check(calc({ termMonths: 48, rate: 6, down: 3000, tradeIn: 8000, owed: 2000, salesTax: 6, fees: 1500, rebate: 1000 }),
  { pay: 939.40, loan: 40000, tax: 2520, upfront: 7020, total: 45091.26, interest: 5091.26, cost: 58111.26 }));
// [CN] https://www.calculator.net/auto-loan-calculator.html?cloanterm=72&cinterestrate=7.5&cdownpayment=5000&ctradeinvalue=12000&ctradeinowned=15000&csaletax=8.25&ctitlereg=2000&cincentive=0&cinctaxfee=1&printit=0&x=Calculate
//      (the include-tax flag was not taken from the URL; tax and fees were paid upfront on the page)
t('CN negative equity: trade $12,000, owed $15,000, 72m 7.5%', () => {
  const r = calc({ termMonths: 72, rate: 7.5, down: 5000, tradeIn: 12000, owed: 15000, salesTax: 8.25, fees: 2000 });
  check(r, { pay: 829.93, loan: 48000, tax: 3135, upfront: 10135, total: 59754.63, interest: 11754.63, cost: 66889.63 });
  assert.ok(r.notes.some((n) => n.includes('$3,000.00')), 'negative equity warning');
});
// [HAND] tax and fees financed: $32,000, 60m, 6.5%, down $4,000, trade $6,000, tax 6% on $26,000 = $1,560, fees $800
//        loan = 32,000 - 4,000 - 6,000 + 1,560 + 800 = 24,360 -> 476.6314/month, total 28,597.88, interest 4,237.88
t('HAND tax and fees financed, tax after trade-in', () => check(calc({ price: 32000, rate: 6.5, down: 4000, tradeIn: 6000, salesTax: 6, fees: 800, includeTaxFees: true }),
  { pay: 476.63, loan: 24360, tax: 1560, upfront: 4000, total: 28597.88, interest: 4237.88, cost: 32000 + 1560 + 800 + 4237.88 }));
// [HAND] same, full-price tax state: tax 6% x 32,000 = 1,920; loan 24,720 -> 483.6752/month, interest 4,300.51
t('HAND full-price tax (no trade-in credit)', () => check(calc({ price: 32000, rate: 6.5, down: 4000, tradeIn: 6000, salesTax: 6, fees: 800, includeTaxFees: true, taxMethod: 'full' }),
  { pay: 483.68, loan: 24720, tax: 1920, interest: 4300.51 }));
// [HAND] 0% promotional: $30,000, 36 months, nothing else -> $833.33
t('HAND 0% APR 36 months', () => check(calc({ price: 30000, termMonths: 36, rate: 0, down: 0, salesTax: 0, fees: 0 }), { pay: 833.33, loan: 30000, interest: 0 }));
// [HAND] very high: $120,000, 84m, 8.9%, down $20,000, trade $30,000, owed $35,000, 9.5% tax after trade = 8,550, fees $3,000 upfront
//        loan = 105,000 -> 1,684.0293/month, total 141,458.46, interest 36,458.46
t('HAND $120,000, 84 months, 8.9%, negative equity', () => check(calc({ price: 120000, termMonths: 84, rate: 8.9, down: 20000, tradeIn: 30000, owed: 35000, salesTax: 9.5, fees: 3000 }),
  { pay: 1684.03, loan: 105000, tax: 8550, upfront: 31550, total: 141458.46, interest: 36458.46 }));
t('Down payment larger than price: nothing borrowed, no NaN', () => {
  const r = calc({ price: 8000, down: 10000 }); near(r.headline.amount, 0, 1e-9, 'pay'); assert.ok(!/NaN/.test(JSON.stringify(r)));
});
t('Schedule has one row per year (60 months -> 5 rows, ends at $0.00)', () => {
  const r = calc({}); assert.equal(r.table.rows.length, 5); assert.equal(r.table.rows[4][3], '$0.00');
});

console.log(`${pass} passed`);
