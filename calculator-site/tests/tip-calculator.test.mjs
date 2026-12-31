// Tests for engines/tip-calculator.js. Run: node tests/tip-calculator.test.mjs
// Expected values are from separate python3 arithmetic (tip = bill*r/100; total = bill+tip; share = total/n;
// round-up: share = ceil(share), total = share*n, tip = total-bill). Command used (2026-12-31):
//  python3 -c "import math
//  def t(b,r,n=1,ru=False):
//    tip=b*r/100; tot=b+tip; s=tot/n
//    if ru: s=math.ceil(s-1e-9); tot=s*n; tip=tot-b
//    return round(tip,6),round(tot,6),round(s,6)
//  print(t(80,18)); print(t(80,18,4)); print(t(46.5,20)); print(t(92.37,15,3,True)); print(t(100,0)); print(t(1234567.89,20,7)); print(t(54.20,18,2,True)); print(t(60,22.5,5))"
//  -> (14.4,94.4,94.4) (14.4,94.4,23.6) (9.3,55.8,55.8) (15.63,108,36) (0,100,100) (246913.578,1481481.468,211640.209714) (9.8,64,32) (13.5,73.5,14.7)
// Tolerance: 0.000001 (exact arithmetic, no rounding steps except the round-up option).
import assert from 'node:assert/strict';
import { calculate } from '../engines/tip-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const calc = (o) => calculate({ bill: 80, tipPct: 18, people: 1, roundUp: false, currency: 'USD', ...o });
const c = (name, o, tip, total, share) => t(name, () => {
  const r = calc(o); near(r.headline.amount, tip, 1e-6, 'tip'); near(line(r, 'total'), total, 1e-6, 'total');
  if (share !== undefined) near(line(r, 'perPerson'), share, 1e-6, 'share');
});

c('PY $80 at 18% -> tip $14.40, total $94.40', {}, 14.4, 94.4);
c('PY $80 at 18% split 4 -> $23.60 each', { people: 4 }, 14.4, 94.4, 23.6);
c('PY $46.50 at 20% -> $9.30 (matches the FAQ quick rule)', { bill: 46.5, tipPct: 20 }, 9.3, 55.8);
c('PY $92.37 at 15% split 3 rounded up -> $36 each, total $108, tip $15.63', { bill: 92.37, tipPct: 15, people: 3, roundUp: true }, 15.63, 108, 36);
c('PY zero tip $100 at 0% -> total $100', { bill: 100, tipPct: 0 }, 0, 100);
c('PY very large $1,234,567.89 at 20% split 7', { bill: 1234567.89, tipPct: 20, people: 7 }, 246913.578, 1481481.468, 211640.209714);
c('PY $54.20 at 18% split 2 rounded up -> $32 each', { bill: 54.2, tipPct: 18, people: 2, roundUp: true }, 9.8, 64, 32);
c('PY $60 at 22.5% split 5 in GBP', { bill: 60, tipPct: 22.5, people: 5, currency: 'GBP' }, 13.5, 73.5, 14.7);
t('PY table for $80 split 4: 10%..25% shares 22.00, 23.00, 23.60, 24.00, 25.00', () => {
  const r = calc({ people: 4 });
  assert.deepEqual(r.table.rows.map((x) => x[3]), ['$22.00', '$23.00', '$23.60', '$24.00', '$25.00']);
  assert.equal(r.table.rows[4][1], '$20.00');
});
t('Blank bill gives a dash and a message, no throw', () => {
  const r = calc({ bill: '' }); assert.equal(r.headline.display.text, '–'); assert.match(r.summary, /bill/);
  const r0 = calc({ bill: 0, tipPct: '', people: '' }); assert.equal(r0.headline.display.text, '–');
});
t('Blank tip % and people fall back to 0% and 1 person', () => { const r = calc({ tipPct: '', people: '' }); near(r.headline.amount, 0, 1e-9, 'tip'); });
t('PKR and INR formatting work', () => { assert.match(calc({ currency: 'INR' }).summary, /₹/); assert.ok(calc({ currency: 'PKR' }).summary.length > 10); });

console.log(`${pass} passed`);
