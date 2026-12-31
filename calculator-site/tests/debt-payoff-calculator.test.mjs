// Tests for engines/debt-payoff-calculator.js. Run: node tests/debt-payoff-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [CN]   Calculator.net Debt Payoff Calculator https://www.calculator.net/debt-payoff-calculator.html : method described in its page text
//         (avalanche order; with "fixed total" the money from a paid-off debt goes to the remaining debts). Its results need the form (JavaScript),
//         so its numbers could not be read; the rules it states are what this engine follows.
//  [PY]   Independent Python simulation of the same rules (/tmp/debt.py, see verify note), written separately from the JS engine.
//  [HAND] Two-debt example worked by hand for the first months in the verify note (A $300 12% min $50, B $1,000 24% min $50, extra $100).
// Tolerance: interest to $0.01, months exact.
import assert from 'node:assert/strict';
import { calculate } from '../engines/debt-payoff-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const blank = { b1: 0, r1: 0, m1: 0, b2: 0, r2: 0, m2: 0, b3: 0, r3: 0, m3: 0, b4: 0, r4: 0, m4: 0, b5: 0, r5: 0, m5: 0, extra: 0, method: 'avalanche', currency: 'USD' };
const mk = (debts, extra, method = 'avalanche') => { const v = { ...blank, extra, method }; debts.forEach(([b, r, m], k) => { v[`b${k + 1}`] = b; v[`r${k + 1}`] = r; v[`m${k + 1}`] = m; }); return calculate(v); };
const check = (name, debts, extra, e) => t(name, () => {
  const r = mk(debts, extra, 'avalanche');
  assert.equal(r.avalanche.months, e.av[0], 'avalanche months'); near(r.avalanche.interest, e.av[1], 0.01, 'avalanche interest');
  assert.deepEqual(r.avalanche.debts.map((d) => d.month), e.av[2], 'avalanche payoff months');
  assert.equal(r.snowball.months, e.sn[0], 'snowball months'); near(r.snowball.interest, e.sn[1], 0.01, 'snowball interest');
  assert.deepEqual(r.snowball.debts.map((d) => d.month), e.sn[2], 'snowball payoff months');
  assert.equal(r.minimum.months, e.min[0], 'minimum months'); near(r.minimum.interest, e.min[1], 0.01, 'minimum interest');
  near(line(r, 'interest'), e.av[1], 0.01, 'headline line'); assert.equal(line(r, 'months'), e.av[0]);
  const s = mk(debts, extra, 'snowball'); near(s.headline.amount, e.sn[1], 0.01, 'snowball selected headline');
});

// [PY] values from /tmp/debt.py
check('PY/HAND two debts: avalanche 7 months $94.51, snowball 8 months $101.34', [[300, 12, 50], [1000, 24, 50]], 100,
  { av: [7, 94.51, [7, 7]], sn: [8, 101.34, [3, 8]], min: [26, 300.84] });
check('PY two debts where order matters: avalanche $607.12, snowball $681.46', [[1000, 10, 50], [3000, 20, 90]], 100,
  { av: [20, 607.12, [20, 19]], sn: [20, 681.46, [7, 20]], min: [50, 1513.94] });
check('PY default three debts (same order both ways): 34 months, $3,258.43', [[5000, 22, 150], [2500, 27, 75], [10000, 8, 200]], 200,
  { av: [34, 3258.43, [22, 11, 34]], sn: [34, 3258.43, [22, 11, 34]], min: [63, 7175.47] });
check('PY five debts: avalanche $4,207.90 vs snowball $4,213.85, 45 months', [[500, 25, 25], [4000, 19.99, 100], [12000, 6.5, 250], [800, 29.99, 40], [20000, 4.5, 210]], 300,
  { av: [45, 4207.90, [4, 13, 27, 3, 45]], sn: [45, 4213.85, [2, 13, 27, 4, 45]], min: [119, 9844.05] });
check('PY single debt $6,000 18% min $180 + $120: 24 months, $1,186.96', [[6000, 18, 180]], 120,
  { av: [24, 1186.96, [24]], sn: [24, 1186.96, [24]], min: [47, 2380.33] });
check('PY large debts $115,000 total + $1,000 extra: 45 months, $15,077.99', [[40000, 7, 800], [15000, 24, 450], [60000, 5.5, 650]], 1000,
  { av: [45, 15077.99, [28, 12, 45]], sn: [45, 15077.99, [28, 12, 45]], min: [121, 35582.45] });
t('Budget too small: warning, no NaN or Infinity in output', () => {
  const r = mk([[10000, 30, 100]], 0); assert.ok(r.notes[0].startsWith('Warning')); assert.ok(!/NaN|Infinity/.test(JSON.stringify({ l: r.lines, s: r.summary, h: r.headline })));
});
t('Table lists each debt with payoff month under each method', () => {
  const r = mk([[1000, 10, 50], [3000, 20, 90]], 100);
  assert.deepEqual(r.table.rows[0].slice(2), ['Month 20', 'Month 7']); assert.deepEqual(r.table.rows[1].slice(2), ['Month 19', 'Month 20']);
});

console.log(`${pass} passed`);
