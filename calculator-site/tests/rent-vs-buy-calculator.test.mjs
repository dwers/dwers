// Tests for engines/rent-vs-buy-calculator.js. Run: node tests/rent-vs-buy-calculator.test.mjs
// No independent calculator uses exactly this model (Calculator.net's Rent vs Buy page uses its own inputs and needs JavaScript),
// so each case is built from parts with an independent answer:
//  [CN]  Calculator.net Mortgage Calculator: $320,000 at 6.5% for 30 years -> P&I $2,022.62, year-end balances 316,423 / 312,607 / 308,535 (years 1-3)
//        https://www.calculator.net/mortgage-calculator.html?chouseprice=400000&cdownpayment=20&cdownpaymentunit=p&cloanterm=30&cinterestrate=6.5&printit=0&x=Calculate
//  [HAND] compound growth P(1+g)^Y, future value of a lump sum C(1+i)^Y and of monthly deposits, written out in each case.
// Tolerance: $0.50 where a [CN] balance (whole dollars) is involved, else $0.01.
import assert from 'node:assert/strict';
import { calculate } from '../engines/rent-vs-buy-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: 0 }).amount;
const flat = { price: 400000, downPct: 20, rate: 6.5, term: '30', appreciation: 0, rentGrowth: 0, investReturn: 0, taxPct: 0, maintPct: 0, insurance: 0, buyCostPct: 0, sellCostPct: 0, pmiRate: 0.5 };
const run = (o) => calculate({ ...flat, ...o });
const nwRow = (r, y) => r.table.rows[y - 1].map((c) => Number(String(c).replace(/[$,]/g, '')));

t('No growth, no costs, rent $1,500, 3 years: buyer net worth = equity, renter = down payment + monthly savings [CN][HAND]', () => {
  // Renter: 80,000 + 36 x (2,022.62 - 1,500) = 98,814.32. Buyer: 400,000 - 308,535 = 91,465. Renting cheaper by 7,349.32.
  const r = run({ rent: 1500, years: 3 });
  const row = nwRow(r, 3);
  near(row[3], 91465, 1, 'buyer net worth (table rounds to dollars)'); near(row[4], 98814.32, 1, 'renter net worth');
  near(r.headline.amount, 98814.32 - 91465, 0.6, 'renting saves'); assert.match(r.headline.label, /Renting/);
  near(line(r, 'rent_paid'), 54000, 1e-6, 'rent paid'); near(line(r, 'owner_costs'), 80000 + 36 * 2022.62, 0.2, 'owner paid');
});

t('Year-by-year balances follow the [CN] schedule (years 1-3)', () => {
  const r = run({ rent: 1500, years: 3 });
  near(nwRow(r, 1)[2], 316423, 0.5, 'y1'); near(nwRow(r, 2)[2], 312607, 0.5, 'y2'); near(nwRow(r, 3)[2], 308535, 0.5, 'y3');
});

t('Rent equal to the mortgage payment, 3% growth, 5% returns, 3% buying and 6% selling costs [CN][HAND]', () => {
  // No monthly differences. Renter: 92,000 x 1.05^3 = 106,501.50. Buyer: 400,000 x 1.03^3 x 0.94 - 308,535 = 102,330.35.
  const A = 320000 * (0.065 / 12) / (1 - Math.pow(1 + 0.065 / 12, -360));
  const r = run({ rent: A, years: 3, appreciation: 3, investReturn: 5, buyCostPct: 3, sellCostPct: 6 });
  near(line(r, 'home_value'), 400000 * 1.03 ** 3, 0.01, 'home value');
  near(nwRow(r, 3)[4], 92000 * 1.05 ** 3, 1, 'renter');
  near(line(r, 'equity'), 400000 * 1.03 ** 3 * 0.94 - 308535, 0.5, 'equity');
  near(line(r, 'renter_gains'), 92000 * (1.05 ** 3 - 1), 0.01, 'gains');
});

t('Renter invests monthly savings at 6%: future value of a monthly annuity [HAND]', () => {
  // Rent 1,000, P&I 2,022.62 -> renter adds 1,022.62 a month at j = 1.06^(1/12) - 1, deposit after growth each month:
  // FV = 80,000 x 1.06^2 + 1,022.6177 x ((1+j)^24 - 1)/j
  const A = 320000 * (0.065 / 12) / (1 - Math.pow(1 + 0.065 / 12, -360)), j = 1.06 ** (1 / 12) - 1;
  const fv = 80000 * 1.06 ** 2 + (A - 1000) * ((1 + j) ** 24 - 1) / j;
  const r = run({ rent: 1000, years: 2, investReturn: 6 });
  near(nwRow(r, 2)[4], fv, 1, 'renter net worth');
});

t('Property tax, maintenance and insurance grow with the home value [HAND]', () => {
  // Year 1: 400,000 x (1% + 1%) + 1,200 = 9,200; year 2: x1.04 -> 9,568. Rent 0 so the renter keeps all of it.
  const A = 320000 * (0.065 / 12) / (1 - Math.pow(1 + 0.065 / 12, -360));
  const r = run({ rent: 0, years: 2, appreciation: 4, taxPct: 1, maintPct: 1, insurance: 1200 });
  near(line(r, 'owner_costs'), 80000 + 24 * A + 9200 + 9568, 0.01, 'paid as owner');
  assert.ok(r.notes[0].includes('Enter the monthly rent'));
});

t('Buyer invests when rent is higher than owning costs [HAND]', () => {
  // Rent 3,000 > 2,022.62: buyer invests 977.38 a month at 0% for 12 months = 11,728.59; renter keeps 80,000.
  const A = 320000 * (0.065 / 12) / (1 - Math.pow(1 + 0.065 / 12, -360));
  const r = run({ rent: 3000, years: 1 });
  near(nwRow(r, 1)[3], 400000 - 316423 + 12 * (3000 - A), 1, 'buyer net worth');
  near(nwRow(r, 1)[4], 80000, 0.01, 'renter');
  assert.match(r.headline.label, /Buying/); near(line(r, 'break_even'), 1, 0, 'break-even year 1');
});

t('PMI under 20% down: 0.5% x 360,000 / 12 = 150 a month [HAND]', () => {
  near(line(run({ rent: 2000, years: 5, downPct: 10 }), 'pmi'), 150, 1e-9, 'PMI');
});

t('Break-even year is the first year buyer net worth >= renter net worth (checked from the table)', () => {
  const r = run({ rent: 2200, years: 10, appreciation: 3, rentGrowth: 3, investReturn: 5, taxPct: 1.1, maintPct: 1, insurance: 1500, buyCostPct: 3, sellCostPct: 6 });
  const be = line(r, 'break_even');
  const rows = r.table.rows.map((x) => x.map((c) => Number(String(c).replace(/[$,]/g, ''))));
  if (be > 0) { assert.ok(rows[be - 1][3] >= rows[be - 1][4] - 1); if (be > 1) assert.ok(rows[be - 2][3] < rows[be - 2][4] + 1); }
  near(line(r, 'net_cost_rent') - line(r, 'net_cost_buy'), (rows[9][3] - rows[9][4]), 1.5, 'net cost gap = net worth gap at year 10');
});

console.log(`\n${pass} cases passed`);
