// Tests for engines/commission-calculator.js. Run: node tests/commission-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [CN] Calculator.net Commission Calculator https://www.calculator.net/commission-calculator.html (examples in page text):
//       500,000 x 3% = $15,000; 500 + 25,000 x 1.5% = $875; 500 + 25,000 x 2 x 1.5% = $1,250;
//       500 + (25,000 + 33,000 x 2) x 1.5% = $1,865; tiered 20,000 x 3% + 5,000 x 5% + 2,000 x 10% = $1,050.
//  [SAL] Salary.com https://www.salary.com/resources/how-to/administer-tiered-commission : "5% on the first $50,000, 10% on
//       the next $50,000, and 12% on anything above that" (total for $200,000 worked in python below).
//  [PY] python3 -c "def tier(s,lims,rates): ... out+=max(0,min(s,hi)-prev)*r" ->
//       tier(200000,[50000,100000],[.05,.10,.12]) = 19500.0; tier(1234567,[100000,250000,500000],[.02,.04,.06,.08]) = 81765.36;
//       tier(15000,[20000,25000],[.03,.05,.10]) = 450.0
// Tolerance: $0.005.
import assert from 'node:assert/strict';
import { calculate } from '../engines/commission-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const calc = (o) => calculate({ sales: 0, base: '', period: 'month', structure: 'flat', rate: 5, limit1: '', rate1: 3, limit2: '', rate2: 5, limit3: '', rate3: 10, rate4: 12, currency: 'USD', ...o });
const tierCN = { structure: 'tiered', limit1: 20000, rate1: 3, limit2: 25000, rate2: 5, rate3: 10 };

t('CN commission only: $500,000 x 3% = $15,000', () => { const r = calc({ sales: 500000, rate: 3 }); near(r.headline.amount, 15000, 0.005, 'total'); near(line(r, 'commission'), 15000, 0.005, 'comm'); });
t('CN base $500 + one car $25,000 x 1.5% = $875', () => near(calc({ sales: 25000, base: 500, rate: 1.5 }).headline.amount, 875, 0.005, 'total'));
t('CN base $500 + two cars $50,000 x 1.5% = $1,250', () => near(calc({ sales: 50000, base: 500, rate: 1.5 }).headline.amount, 1250, 0.005, 'total'));
t('CN base $500 + (25,000 + 33,000 x 2) x 1.5% = $1,865', () => near(calc({ sales: 91000, base: 500, rate: 1.5 }).headline.amount, 1865, 0.005, 'total'));
t('CN tiered $27,000: 20,000 x 3% + 5,000 x 5% + 2,000 x 10% = $1,050', () => {
  const r = calc({ sales: 27000, ...tierCN }); near(r.headline.amount, 1050, 0.005, 'total');
  assert.equal(r.table.rows.length, 3); assert.equal(r.table.rows[0][4], '$600.00'); assert.equal(r.table.rows[1][4], '$250.00'); assert.equal(r.table.rows[2][4], '$200.00');
  near(line(r, 'effective'), 1050 / 27000 * 100, 1e-9, 'effective');
});
t('SAL/PY 5% to $50k, 10% to $100k, 12% above: $200,000 -> $19,500', () => near(calc({ sales: 200000, structure: 'tiered', limit1: 50000, rate1: 5, limit2: 100000, rate2: 10, rate3: 12 }).headline.amount, 19500, 0.005, 'total'));
t('PY four tiers (2/4/6/8% at $100k/$250k/$500k), $1,234,567 -> $81,765.36, plus base $4,000; yearly = x12', () => {
  const r = calc({ sales: 1234567, base: 4000, structure: 'tiered', limit1: 100000, rate1: 2, limit2: 250000, rate2: 4, limit3: 500000, rate3: 6, rate4: 8 });
  near(line(r, 'commission'), 81765.36, 0.005, 'comm'); near(r.headline.amount, 85765.36, 0.005, 'total'); near(line(r, 'yearly'), 85765.36 * 12, 0.01, 'yearly'); assert.equal(r.table.rows.length, 4);
});
t('PY sales inside tier 1: $15,000 -> $450', () => near(calc({ sales: 15000, ...tierCN }).headline.amount, 450, 0.005, 'total'));
t('Zero sales gives base only; blank sales and bad tier limits give a dash', () => {
  const r = calc({ sales: 0, base: 3000 }); near(r.headline.amount, 3000, 0.005, 'base only');
  for (const o of [{ sales: '' }, { sales: -5 }, { sales: 5000, structure: 'tiered', limit1: 20000, limit2: 10000 }]) assert.equal(calc(o).headline.display.text, '–', JSON.stringify(o));
});
t('Tiered with no limits uses tier 1 rate on all sales; quarterly period; very large sales; EUR formatting', () => {
  const r = calc({ sales: 10000, structure: 'tiered', rate1: 4 }); near(r.headline.amount, 400, 0.005, 'one tier'); assert.ok(r.notes.some((n) => /tier 1 rate applies/.test(n)));
  near(line(calc({ sales: 1000, rate: 10, period: 'quarter' }), 'yearly'), 400, 0.005, 'quarterly x4');
  assert.ok(Number.isNaN(line(calc({ sales: 1000, period: 'year' }), 'yearly')), 'no yearly line for a year');
  near(calc({ sales: 9e12, rate: 1 }).headline.amount, 9e10, 0.01, 'large');
  assert.match(calc({ sales: 1000, currency: 'EUR' }).summary, /€50\.00/);
});

console.log(`${pass} passed`);
