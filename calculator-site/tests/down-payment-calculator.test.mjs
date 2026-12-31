// Tests for engines/down-payment-calculator.js. Run: node tests/down-payment-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [CND] Calculator.net Down Payment Calculator default results (independent): https://www.calculator.net/down-payment-calculator.html
//        Home Price mode: $100,000 down (20% of $500,000), closing $15,000 (3%), cash needed $115,000, loan $400,000.
//        Upfront Cash mode: $100,000 cash at 20% down, 3% closing -> home price $434,783, down $86,957, closing $13,043, loan $347,826.
//        Home Price and Upfront Cash mode: $500,000 home, $100,000 cash -> down $85,000 (17.0%), closing $15,000, loan $415,000.
//  [CN]  Calculator.net Mortgage Calculator P&I: $320,000, 6.5%, 30y -> $2,022.62; $600,000, 5.875%, 15y -> $5,022.71
//        https://www.calculator.net/mortgage-calculator.html?chouseprice=400000&cdownpayment=20&cdownpaymentunit=p&cloanterm=30&cinterestrate=6.5&x=Calculate
//  [FNMA] Fannie Mae 97% LTV options (3% down): https://singlefamily.fanniemae.com/originating-underwriting/mortgage-products/97-loan-value-options
// Tolerance: [CND] shows whole dollars (within $0.50); [CN] cents (within $0.005).
import assert from 'node:assert/strict';
import { calculate } from '../engines/down-payment-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: 0 }).amount;
const run = (o) => calculate({ price: 400000, downPct: 20, closingPct: 3, rate: 6.5, term: '30', cash: 0, pmiRate: 0.5, ...o });

t('Calculator.net Home Price mode: $500,000, 20% down, 3% closing [CND]', () => {
  const r = run({ price: 500000 });
  near(line(r, 'down_payment'), 100000, 0.5, 'down'); near(line(r, 'closing_costs'), 15000, 0.5, 'closing');
  near(r.headline.amount, 115000, 0.5, 'cash needed'); near(line(r, 'loan_amount'), 400000, 0.5, 'loan');
});
t('Calculator.net Upfront Cash mode: $100,000 cash buys up to $434,783 at 20% down and 3% closing [CND]', () => {
  const r = run({ price: 434783, cash: 100000 });
  near(line(r, 'max_price'), 434783, 0.5, 'max price');
  near(line(r, 'down_payment'), 86957, 0.5, 'down'); near(line(r, 'closing_costs'), 13043, 0.5, 'closing'); near(line(r, 'loan_amount'), 347826, 0.5, 'loan');
});
t('Calculator.net Home Price and Upfront Cash mode: $500,000 home, $100,000 cash -> $85,000 down (17.0%) [CND]', () => {
  const r = run({ price: 500000, cash: 100000 });
  near(line(r, 'down_with_cash'), 85000, 0.5, 'down your cash covers');
  assert.match(r.lines.find((l) => l.id === 'down_with_cash').label, /17%/);
  near(500000 - line(r, 'down_with_cash'), 415000, 0.5, 'loan $415,000');
});
t('Monthly P&I: $400,000, 20% down, 6.5%, 30 years = $2,022.62 [CN]', () => near(line(run({}), 'monthly_pi'), 2022.62, 0.005, 'P&I'));
t('Monthly P&I: $750,000, 20% down, 5.875%, 15 years = $5,022.71 [CN]', () => near(line(run({ price: 750000, rate: 5.875, term: '15' }), 'monthly_pi'), 5022.71, 0.005, 'P&I'));
t('PMI under 20%: $350,000 with 10% down -> 0.5% x 315,000 / 12 = $131.25; $35,000 more needed for 20% [HAND]', () => {
  const r = run({ price: 350000, downPct: 10 });
  near(line(r, 'pmi'), 131.25, 1e-9, 'PMI'); assert.match(r.notes[0], /\$35,000 more/);
  assert.equal(line(run({ price: 350000, downPct: 20 }), 'pmi'), 0, 'no PMI at 20%');
});
t('Minimum down payment notes: 3% (Fannie Mae 97% LTV) and below 3% [FNMA]', () => {
  assert.ok(run({ downPct: 3 }).notes.some((n) => /97% loan-to-value/.test(n)));
  assert.ok(run({ downPct: 2 }).notes.some((n) => /VA loans/.test(n)));
  assert.ok(!run({ downPct: 5 }).notes.some((n) => /97%|VA loans/.test(n)));
});
t('Cash short warning: $40,000 cash vs $52,000 needed for 10% down + 3% closing on $400,000 [HAND]', () => {
  const r = run({ downPct: 10, cash: 40000 });
  near(r.headline.amount, 52000, 1e-9, 'cash needed'); assert.ok(r.notes.some((n) => /\$12,000 short/.test(n)));
});

console.log(`\n${pass} cases passed`);
