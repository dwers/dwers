// Tests for engines/lease-calculator.js. Run: node tests/lease-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [CN]  Calculator.net Lease Calculator https://www.calculator.net/lease-calculator.html : sample result $405.06 a month,
//        total of 36 payments $14,582.28, total interest $2,582.28 (= $20,000 value, $8,000 residual, 6%, 36 months).
//  [CNA] Calculator.net Auto Lease Calculator worked example https://www.calculator.net/auto-lease-calculator.html : net cap cost $37,000,
//        residual $25,000, 36 months, MF 0.0025 (6%) -> depreciation $333.33 + rent $155.00 = $488.33 before tax.
//  [FED] Federal Reserve sample lease disclosure https://www.federalreserve.gov/pubs/leasing/formce/description.htm : adjusted cap cost
//        $18,800, residual $12,350, 48 payments, depreciation $6,450, rent charge $5,295, base monthly payment $244.69.
//        The money factor is backed out of the disclosed rent: 5295/48/31150 = 0.00354133.
//  [PY]  python3 of the annuity lease formula A = (PV - FV/(1+i)**n) * i/(1-(1+i)**-n), i = rate/1200; in advance A/(1+i).
// Tolerance: $0.005 on payments, $0.01 on totals.
import assert from 'node:assert/strict';
import { calculate } from '../engines/lease-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const calc = (o) => calculate({ price: 20000, residual: 8000, residualPct: 40, termMonths: 36, rateType: 'rate', rate: 6, moneyFactor: 0.0025, method: 'finance', down: 0, advance: false, currency: 'USD', ...o });

t('CN finance method $20,000 / $8,000 / 6% / 36 -> $405.06, total $14,582.28, interest $2,582.28', () => {
  const r = calc({}); near(r.headline.amount, 405.06, 0.005, 'pay'); near(line(r, 'total'), 14582.28, 0.01, 'total'); near(line(r, 'charge'), 2582.28, 0.01, 'interest');
});
// python3 -c "i=.005;A=(20000-8000/(1+i)**36)*i/(1-(1+i)**-36);print(A/(1+i))" -> 403.0480
t('PY payments in advance -> $403.05', () => near(calc({ advance: true }).headline.amount, 403.048009, 0.005, 'pay'));
t('CNA money-factor method $37,000 / $25,000 / MF 0.0025 / 36 -> $333.33 + $155.00 = $488.33', () => {
  const r = calc({ price: 37000, residual: 25000, method: 'mf', rateType: 'mf' });
  near(line(r, 'depreciation'), 333.3333, 0.005, 'dep'); near(line(r, 'rent'), 155, 0.005, 'rent'); near(r.headline.amount, 488.3333, 0.005, 'pay');
  assert.equal(r.lines.find((l) => l.id === 'rate_equiv').text, '6%');
});
t('CNA same lease with 6% rate converts to MF 0.0025 -> $488.33', () => near(calc({ price: 37000, residual: 25000, method: 'mf', rate: 6 }).headline.amount, 488.3333, 0.005, 'pay'));
t('FED sample: $18,800 / $12,350 / 48 months, rent $5,295 -> $244.69, depreciation $134.38', () => {
  const r = calc({ price: 18800, residual: 12350, termMonths: 48, method: 'mf', rateType: 'mf', moneyFactor: 5295 / 48 / 31150 });
  near(r.headline.amount, 244.69, 0.005, 'pay'); near(line(r, 'depreciation') * 48, 6450, 0.01, 'dep total'); near(line(r, 'charge'), 5295, 0.01, 'rent total'); near(line(r, 'total'), 11745, 0.01, 'total');
});
// python3 -c "i=0.003*2400/1200;A=(30000-15000/(1+i)**36)*i/(1-(1+i)**-36);print(A)" -> 554.5293
t('PY finance method with MF 0.003 (7.2%) $30,000 / $15,000 / 36 -> $554.53', () => near(calc({ price: 30000, residual: 15000, rateType: 'mf', moneyFactor: 0.003 }).headline.amount, 554.529333, 0.005, 'pay'));
// python3: PV 35000, FV 0.55*40000=22000, 4.8%, 48 -> 386.2045
t('PY $40,000 with $5,000 down, residual 55% of price, 4.8%, 48 -> $386.20', () => near(calc({ price: 40000, residual: '', residualPct: 55, down: 5000, rate: 4.8, termMonths: 48 }).headline.amount, 386.204472, 0.005, 'pay'));
t('PY zero rate -> pure depreciation $333.33', () => { const r = calc({ rate: 0 }); near(r.headline.amount, 333.3333, 0.005, 'pay'); near(line(r, 'charge'), 0, 1e-6, 'interest'); });
// python3: PV 2.5e6, FV 5e5, 7.25%, 60 -> 42859.5560, interest 571573.36
t('PY very large £2,500,000 / £500,000 / 7.25% / 60 -> £42,859.56', () => {
  const r = calc({ price: 2500000, residual: 500000, rate: 7.25, termMonths: 60, currency: 'GBP' }); near(r.headline.amount, 42859.556039, 0.005, 'pay'); near(line(r, 'charge'), 571573.362, 0.01, 'interest'); assert.ok(r.summary.includes('£'));
});
t('Blank and zero inputs give friendly messages', () => {
  assert.match(calc({ price: '' }).summary, /price/); assert.match(calc({ termMonths: 0 }).summary, /term/); assert.match(calc({ down: 25000 }).summary, /nothing to lease/);
  for (const o of [{ residual: '', residualPct: '' }, { rate: '' }, { moneyFactor: '', rateType: 'mf' }]) assert.ok(Number.isFinite(calc(o).headline.amount));
});

console.log(`${pass} passed`);
