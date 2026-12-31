// Tests for engines/net-worth-calculator.js. Run: node tests/net-worth-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [NMSU] NMSU Extension Guide G-230 https://pubs.nmsu.edu/_g/G230/index.html : assets $25,000 + $160,000 + $10,000 + $15,000
//         = $210,000; liabilities $120,000 + $4,000 = $124,000; net worth $86,000.
//  [PY]   python3, written separately: A=sum(assets); D=sum(debts); print(A, D, A-D, D/A*100), e.g.
//         python3 -c "a=[15000,20000,60000,350000,0,18000,0,5000];d=[240000,0,12000,20000,3000,0];print(sum(a),sum(d),sum(a)-sum(d),sum(d)/sum(a)*100)"
// Tolerance: exact sums (0.005); ratio 0.0001 percentage points.
import assert from 'node:assert/strict';
import { calculate, INPUTS } from '../engines/net-worth-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const A = ['cash', 'investments', 'retirement', 'home', 'property', 'vehicles', 'business', 'otherAssets'];
const D = ['mortgage', 'otherLoans', 'carLoans', 'studentLoans', 'cards', 'otherDebts'];
const zero = Object.fromEntries(INPUTS.filter((i) => i.type === 'money').map((i) => [i.id, 0]));
const calc = (a, d, cur = 'USD') => calculate({ ...zero, currency: cur, ...Object.fromEntries(A.map((k, i) => [k, a[i]])), ...Object.fromEntries(D.map((k, i) => [k, d[i]])) });
const check = (r, assets, debts, net, share) => {
  near(line(r, 'assets'), assets, 0.005, 'assets'); near(line(r, 'debts'), debts, 0.005, 'debts'); near(r.headline.amount, net, 0.005, 'net');
  if (share !== undefined) near(line(r, 'debtShare'), share, 0.0001, 'debt share');
};

t('NMSU worked example -> assets $210,000, debts $124,000, net worth $86,000', () => {
  check(calc([25000, 0, 0, 160000, 0, 10000, 0, 15000], [120000, 0, 4000, 0, 0, 0]), 210000, 124000, 86000, 59.0476);
});
t('PY defaults -> $468,000 - $275,000 = $193,000; home equity $110,000; liquid $35,000', () => {
  const r = calc([15000, 20000, 60000, 350000, 0, 18000, 0, 5000], [240000, 0, 12000, 20000, 3000, 0]);
  check(r, 468000, 275000, 193000, 58.7607); near(line(r, 'homeEquity'), 110000, 0.005, 'equity'); near(line(r, 'liquid'), 35000, 0.005, 'liquid');
});
t('PY negative net worth (student loans) -> -$45,000 with a note', () => {
  const r = calc([2000, 0, 0, 0, 0, 8000, 0, 0], [0, 0, 6000, 45000, 4000, 0]);
  check(r, 10000, 55000, -45000, 550); assert.ok(r.notes.some((n) => /\$45,000 more than you own/.test(n)), r.notes.join(' '));
});
t('PY very large -> $20,000,000 - $2,575,000 = $17,425,000 (12.875%)', () => {
  check(calc([1.2e6, 3.5e6, 2.8e6, 4.5e6, 2e6, 250000, 5e6, 750000], [1.8e6, 600000, 0, 0, 25000, 150000]), 2e7, 2575000, 17425000, 12.875);
});
t('PY only a debt (zero assets) -> -$5,000, no ratio line, no throw', () => {
  const r = calc([0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 5000, 0]);
  check(r, 0, 5000, -5000); assert.equal(r.lines.find((l) => l.id === 'debtShare'), undefined);
});
t('PY INR ₹25,500,000 assets, ₹15,000,000 debts -> ₹10,500,000, ₹ in summary', () => {
  const r = calc([500000, 0, 0, 2.5e7, 0, 0, 0, 0], [1.5e7, 0, 0, 0, 0, 0], 'INR');
  check(r, 2.55e7, 1.5e7, 1.05e7, 58.8235); assert.ok(r.summary.includes('₹'), r.summary);
});
t('PY negative home equity: home $200,000, mortgage $230,000 -> equity -$30,000 and a note', () => {
  const r = calc([1000, 0, 0, 200000, 0, 0, 0, 0], [230000, 0, 0, 0, 0, 0]);
  check(r, 201000, 230000, -29000); near(line(r, 'homeEquity'), -30000, 0.005, 'equity'); assert.ok(r.notes.some((n) => /negative equity/.test(n)));
});
t('All blank or zero -> friendly message; negative and text inputs read safely', () => {
  const r = calculate({ currency: 'USD' }); assert.equal(r.headline.display.text, '–'); assert.match(r.summary, /Enter/);
  const r0 = calc([0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0]); assert.equal(r0.headline.display.text, '–');
  const r2 = calculate({ ...zero, cash: '12,500', cards: -300, currency: 'GBP' }); check(r2, 12500, 0, 12500, 0); assert.ok(r2.summary.includes('£'));
});

console.log(`${pass} passed`);
