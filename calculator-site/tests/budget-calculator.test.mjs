// Tests for engines/budget-calculator.js. Run: node tests/budget-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [USB]  U.S. Bank 50/30/20 rule https://www.usbank.com/financial-education/save/50-30-20-rule.html :
//         $80,000 take-home -> needs $40,000, wants $24,000, savings and debt $16,000.
//  [PY]   python3, written separately: targets inc*.5, inc*.3, inc*.2; group sums; left = inc - (needs+wants+savings), e.g.
//         python3 -c "n=[1400,250,450,350,200,0,150];w=[200,100,150,100];s=[400];print(sum(n),sum(w),sum(s),4000-sum(n+w+s))"
// Tolerance: exact sums (0.005).
import assert from 'node:assert/strict';
import { calculate, INPUTS } from '../engines/budget-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const zero = Object.fromEntries(INPUTS.filter((i) => i.type === 'money').map((i) => [i.id, 0]));
const calc = (o) => calculate({ ...zero, currency: 'USD', ...o });
const KEYS = ['housing', 'utilities', 'groceries', 'transport', 'insurance', 'childcare', 'minDebt', 'eatingOut', 'fun', 'shopping', 'otherWants', 'saving'];
const spend = (arr) => Object.fromEntries(KEYS.map((k, i) => [k, arr[i]]));
const check = (r, e) => {
  for (const [k, x] of Object.entries(e)) near(k === 'left' ? (r.headline.label.startsWith('Left') ? r.headline.amount : -r.headline.amount) : line(r, k), x, 0.005, k);
};

t('USB $80,000 take-home -> targets $40,000 / $24,000 / $16,000, nothing spent', () => {
  const r = calc({ income: 80000 });
  check(r, { needsTarget: 40000, wantsTarget: 24000, savingsTarget: 16000, spent: 0, left: 80000 });
  assert.match(r.summary, /Enter your spending/);
});
t('PY defaults $4,000 -> needs $2,800, wants $550, savings $400, left $250, needs over 50%', () => {
  const r = calc({ income: 4000, ...spend([1400, 250, 450, 350, 200, 0, 150, 200, 100, 150, 100, 400]) });
  check(r, { needs: 2800, wants: 550, savings: 400, spent: 3750, left: 250, needsTarget: 2000 });
  assert.ok(r.notes.some((n) => /70%/.test(n)), r.notes.join(' '));
});
t('PY exactly on 50/30/20 for needs, $5,000 -> left $500, no needs warning', () => {
  const r = calc({ income: 5000, ...spend([1500, 200, 500, 300, 0, 0, 0, 300, 200, 200, 300, 1000]) });
  check(r, { needs: 2500, wants: 1000, savings: 1000, left: 500 });
  assert.ok(!r.notes.some((n) => /Needs take/.test(n)));
});
t('PY overspending $3,000 -> spent $4,000, overspent $1,000 in headline', () => {
  const r = calc({ income: 3000, ...spend([1500, 300, 500, 400, 200, 300, 300, 200, 100, 100, 100, 0]) });
  check(r, { needs: 3500, wants: 500, savings: 0, left: -1000 });
  assert.equal(r.headline.label, 'Overspent each month');
});
t('PY very large ₹10,000,000 (INR) -> needs ₹5,900,000, left ₹100,000, ₹ in summary', () => {
  const r = calc({ income: 1e7, currency: 'INR', ...spend([3e6, 5e5, 1e6, 5e5, 4e5, 3e5, 2e5, 1e6, 5e5, 5e5, 5e5, 1.5e6]) });
  check(r, { needs: 5.9e6, wants: 2.5e6, savings: 1.5e6, left: 1e5, savingsTarget: 2e6 });
  assert.ok(r.summary.includes('₹'), r.summary);
});
t('PY PKR Rs250,000 -> needs Rs128,000 (51.2%), left Rs47,000', () => {
  const r = calc({ income: 250000, currency: 'PKR', ...spend([60000, 8000, 30000, 15000, 5000, 10000, 0, 10000, 3000, 7000, 5000, 50000]) });
  check(r, { needs: 128000, wants: 25000, savings: 50000, left: 47000 });
  assert.match(r.summary, /51\.2%/);
});
t('Table rows: 3 group rows + entered categories + total; total row difference = left over', () => {
  const r = calc({ income: 4000, ...spend([1400, 250, 450, 350, 200, 0, 150, 200, 100, 150, 100, 400]) });
  assert.equal(r.table.rows.length, 3 + 11 + 1); // childcare 0 is skipped
  assert.deepEqual(r.table.rows.at(-1), ['Total', '$4,000', '$3,750', '$250', '93.8%']);
});
t('Zero and blank income give a friendly message; text numbers with commas are read', () => {
  for (const inc of [0, '', undefined]) { const r = calc({ income: inc }); assert.equal(r.headline.display.text, '–'); assert.match(r.summary, /Enter/); }
  const r = calc({ income: '4,000', housing: '1,000' }); check(r, { needs: 1000, left: 3000 });
  assert.doesNotThrow(() => calculate({}));
});

console.log(`${pass} passed`);
