// Tests for engines/roth-ira-calculator.js. Run: node tests/roth-ira-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [N26-66] IRS Notice 2026-66 https://www.irs.gov/pub/irs-drop/n-26-66.pdf : IRA limit $7,500 (2026 and 2027), catch-up $1,100;
//           Roth phase-outs 2027 single/HoH $158,000-$173,000, MFJ $250,000-$260,000, MFS $0-$10,000; 2026 $153,000-$168,000, $242,000-$252,000.
//  [IR25]   IRS IR-2025-111 (2026 figures) https://www.irs.gov/newsroom/401k-limit-increases-to-24500-for-2026-ira-limit-increases-to-7500
//  [W2-2]   Pub 590-A Worksheet 2-2 as quoted with a worked example (2019: MFJ, MAGI $196,000, range $193,000-$203,000, limit $6,000 -> $4,200)
//           https://marottaonmoney.com/how-to-calculate-your-roth-contribution-phase-out-and-what-to-do-with-it/ ; rounding up to the next $10
//           and the $200 minimum are the worksheet's line 8 rules (the IRS publication pages could not be read that far, see verify note).
//  [CNR]    Calculator.net Roth IRA calculator sample (independent): $30,000 balance, $7,500/yr at year end, 6%, age 30 to 65 -> $1,066,343,
//           age-30 row $39,300. https://www.calculator.net/roth-ira-calculator.html
//  [CNV]    Calculator.net investment calculator: $5,000 + $7,000/yr at start, 7%, 20 years -> $326,404.66.
// Tolerance: $1 where the page prints whole dollars, $0.005 where it prints cents; limits exact.
import assert from 'node:assert/strict';
import { calculate, reducedLimit, allowedContribution } from '../engines/roth-ira-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const c = (o) => calculate({ contribution: 7500, filing: 'single', magi: 90000, year: '2027', balance: 0, age: 30, retireAge: 65, returnRate: 6, timing: 'start', compensation: 0, ...o });
const line = (r, id) => r.lines.find((l) => l.id === id).amount;
const al = (o) => allowedContribution(o).allowed;

t('[CNR] $30,000 + $7,500/yr at year end, 6%, age 30 to 65 -> $1,066,343; first row $39,300', () => {
  const r = c({ balance: 30000, timing: 'end' });
  near(r.headline.amount, 1066343, 1, 'balance'); assert.equal(r.table.rows[0][2], '$39,300'); near(line(r, 'contributions'), 262500, 1e-9, 'paid');
});
t('[CNV] $5,000 + $7,000/yr at start, 7%, 20 years -> $326,404.66', () => {
  near(c({ balance: 5000, contribution: 7000, returnRate: 7, retireAge: 50 }).headline.amount, 326404.66, 0.005, 'balance');
});
t('[N26-66 / IR25] full limits: $7,500 under 50, $8,600 at 50+, both years, below the range', () => {
  assert.equal(al({ year: 2027, filing: 'single', magi: 150000, age: 49 }), 7500); assert.equal(al({ year: 2027, filing: 'single', magi: 150000, age: 50 }), 8600);
  assert.equal(al({ year: 2026, filing: 'mfj', magi: 242000, age: 40 }), 7500); assert.equal(al({ year: 2026, filing: 'hoh', magi: 153000, age: 60 }), 8600);
});
t('[N26-66] at or above the top of the range -> $0 (2027 single $173,000, MFJ $260,000; 2026 single $168,000, MFJ $252,000; MFS $10,000)', () => {
  assert.equal(al({ year: 2027, filing: 'single', magi: 173000 }), 0); assert.equal(al({ year: 2027, filing: 'mfj', magi: 260000 }), 0);
  assert.equal(al({ year: 2026, filing: 'single', magi: 168000 }), 0); assert.equal(al({ year: 2026, filing: 'qss', magi: 252000 }), 0);
  assert.equal(al({ year: 2027, filing: 'mfs', magi: 10000 }), 0);
});
t('[W2-2] worksheet example: 2019 MFJ MAGI $196,000, range $193,000-$203,000, $6,000 limit -> $4,200', () => {
  assert.equal(reducedLimit(6000, 196000, [193000, 203000]), 4200);
});
t('[W2-2, by hand] 2027 single MAGI $165,000: 7,500 - 7,500 x 7,000/15,000 = $4,000', () => {
  assert.equal(al({ year: 2027, filing: 'single', magi: 165000, age: 40 }), 4000);
});
t('[W2-2, by hand] round up to next $10: 2026 single MAGI $160,123 -> 7,500 - 3,561.50 = 3,938.50 -> $3,940', () => {
  assert.equal(al({ year: 2026, filing: 'single', magi: 160123, age: 40 }), 3940);
});
t('[W2-2, by hand] $200 minimum: 2027 single MAGI $172,800 -> $100 -> $200; 2026 MFJ age 55 MAGI $251,500 -> 8,600 x 0.05 = $430', () => {
  assert.equal(al({ year: 2027, filing: 'single', magi: 172800, age: 40 }), 200);
  assert.equal(al({ year: 2026, filing: 'mfj', magi: 251500, age: 55 }), 430);
});
t('[N26-66] MFS lived with spouse uses $0-$10,000 ($5,000 -> $3,750); MFS lived apart uses the single range ($100,000 -> $7,500)', () => {
  assert.equal(al({ year: 2027, filing: 'mfs', magi: 5000, age: 40 }), 3750); assert.equal(al({ year: 2027, filing: 'mfs_apart', magi: 100000, age: 40 }), 7500);
});
t('[IRS IRA limit rule] limit capped at compensation: earned $3,000 -> $3,000', () => {
  assert.equal(al({ year: 2027, filing: 'single', magi: 3000, age: 25, compensation: 3000 }), 3000);
  near(line(c({ compensation: 3000, magi: 3000 }), 'allowed'), 3000, 1e-9, 'calculate');
});
t('over the limit: projection uses the limit and warns; above the range gives $0 and a note; no NaN', () => {
  const r = c({ contribution: 10000, age: 40, retireAge: 41 });
  near(line(r, 'contributions'), 7500, 1e-9, 'capped'); assert.ok(r.notes.some((n) => /6%/.test(n)));
  const h = c({ magi: 300000 }); assert.equal(line(h, 'allowed'), 0); assert.ok(!/NaN|Infinity|undefined/.test(JSON.stringify(h)));
});
console.log(`${pass} tests passed`);
