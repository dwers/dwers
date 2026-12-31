// Tests for engines/auto-lease-calculator.js. Run: node tests/auto-lease-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [CNA] Calculator.net Auto Lease Calculator worked example https://www.calculator.net/auto-lease-calculator.html :
//        $50,000 price, $8,000 down, $5,000 trade-in, $25,000 residual (50%), 36 months, 6% APR = MF 0.0025, 6% sales tax ->
//        depreciation $333.33, financing fee $155.00, sales tax $29.30, monthly payment $517.63.
//  [FED] Federal Reserve sample lease disclosure https://www.federalreserve.gov/pubs/leasing/formce/description.htm : adjusted cap
//        cost $18,800, residual $12,350, 48 payments, depreciation $6,450, rent charge $5,295, base payment $244.69
//        (money factor backed out of the disclosed rent: 5295/48/31150).
//  [PY]  python3 of the same steps: adj = price + capFees + owed - down - trade - rebate; dep = (adj - res)/n;
//        fin = (adj + res) x MF; tax = (dep + fin) x rate; e.g.
//        python3 -c "adj=42000+995-2000;res=45000*.58;b=(adj-res)/36+(adj+res)*.00175;print(b*1.0725)" -> 569.6758
// Tolerance: $0.005 on monthly figures, $0.01 on totals.
import assert from 'node:assert/strict';
import { calculate } from '../engines/auto-lease-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const calc = (o) => calculate({ price: 50000, msrp: 50000, termMonths: 36, residualPct: 50, rateType: 'mf', moneyFactor: 0.0025, apr: 6, down: 0, tradeIn: 0, owed: 0, rebate: 0, salesTax: 7, capFees: 0, upfrontFees: 0, ...o });

t('CNA example -> $333.33 + $155.00 + $29.30 = $517.63', () => {
  const r = calc({ down: 8000, tradeIn: 5000, salesTax: 6 });
  near(line(r, 'depreciation'), 333.3333, 0.005, 'dep'); near(line(r, 'finance'), 155, 0.005, 'fin'); near(line(r, 'sales_tax'), 29.30, 0.005, 'tax'); near(r.headline.amount, 517.63, 0.005, 'pay');
  near(line(r, 'adjusted_cap'), 37000, 1e-9, 'adj cap'); near(line(r, 'total_cost'), 31634.80, 0.01, 'total cost [PY]');
});
t('CNA same lease entered as 6% APR -> $517.63, MF shown as 0.0025', () => {
  const r = calc({ down: 8000, tradeIn: 5000, salesTax: 6, rateType: 'apr', apr: 6 }); near(r.headline.amount, 517.63, 0.005, 'pay');
  assert.match(r.lines.find((l) => l.id === 'apr_equiv').text, /^6% \(MF 0\.0025\)$/);
});
t('FED sample $18,800 / $12,350 / 48 months -> base $244.69, rent $5,295, total $11,745', () => {
  const r = calc({ price: 18800, msrp: 18800, termMonths: 48, residualPct: 12350 / 188, moneyFactor: 5295 / 48 / 31150, salesTax: 0 });
  near(r.headline.amount, 244.69, 0.005, 'pay'); near(line(r, 'total_rent'), 5295, 0.01, 'rent'); near(line(r, 'depreciation') * 48, 6450, 0.01, 'dep'); near(line(r, 'total_payments'), 11745, 0.01, 'total');
});
t('PY acquisition fee $995 capitalized, $2,000 down, MSRP $45,000 at 58%, MF 0.00175, 7.25% tax, $500 at signing -> $569.68', () => {
  const r = calc({ price: 42000, msrp: 45000, residualPct: 58, moneyFactor: 0.00175, down: 2000, salesTax: 7.25, capFees: 995, upfrontFees: 500 });
  near(r.headline.amount, 569.675803, 0.005, 'pay'); near(line(r, 'due_signing'), 3069.675803, 0.005, 'signing'); near(line(r, 'total_cost'), 23008.3289, 0.01, 'cost');
});
t('PY negative equity: trade $10,000, owed $14,000, 6.9% APR, 39 months, 8.875% tax -> $720.05', () => {
  const r = calc({ price: 35000, msrp: 36000, termMonths: 39, residualPct: 55, rateType: 'apr', apr: 6.9, tradeIn: 10000, owed: 14000, salesTax: 8.875 });
  near(r.headline.amount, 720.053188, 0.005, 'pay'); near(line(r, 'gross_cap'), 49000, 1e-9, 'gross cap'); assert.ok(r.notes.some((n) => /owe \$4,000\.00 more/.test(n)));
});
t('PY zero money factor $30,000, 62%, 24 months, 6.5% tax -> $505.88, no rent', () => {
  const r = calc({ price: 30000, msrp: 30000, termMonths: 24, residualPct: 62, moneyFactor: 0, salesTax: 6.5 }); near(r.headline.amount, 505.875, 0.005, 'pay'); near(line(r, 'total_rent'), 0, 1e-9, 'rent');
});
t('PY very large $250,000 car, MSRP $265,000 48%, MF 0.0031, $25,000 down, 10.25% tax -> $3,478.97', () => {
  const r = calc({ price: 250000, msrp: 265000, termMonths: 48, residualPct: 48, moneyFactor: 0.0031, down: 25000, salesTax: 10.25, capFees: 1095 });
  near(r.headline.amount, 3478.968518, 0.005, 'pay'); near(line(r, 'total_payments'), 166990.4888, 0.01, 'total');
});
t('PY rebate $1,000 + $1,500 down, no tax state -> $549.56', () => {
  const r = calc({ price: 40000, msrp: 40000, residualPct: 55, moneyFactor: 0.002, down: 1500, rebate: 1000, salesTax: 0 }); near(r.headline.amount, 549.555556, 0.005, 'pay'); near(line(r, 'total_cost'), 22284, 0.01, 'cost');
});
t('MSRP left empty uses the price for the residual', () => near(line(calc({ msrp: '' }), 'residual'), 25000, 1e-9, 'residual'));
t('Blank, zero and oversize reductions give friendly messages', () => {
  assert.match(calc({ price: '' }).summary, /price/); assert.match(calc({ termMonths: '' }).summary, /term/); assert.match(calc({ down: 50000 }).summary, /nothing left/);
  for (const o of [{ residualPct: '' }, { moneyFactor: '' }, { salesTax: '' }]) assert.ok(Number.isFinite(calc(o).headline.amount));
});

console.log(`${pass} passed`);
