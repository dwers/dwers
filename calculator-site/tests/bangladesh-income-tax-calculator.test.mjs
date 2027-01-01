// Tests for engines/bangladesh-income-tax-calculator.js. Run: node tests/bangladesh-income-tax-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [PWC] PwC Tax Summaries, Bangladesh sample personal income tax calculation (reviewed 31 July 2026):
//        https://taxsummaries.pwc.com/bangladesh/individual/sample-personal-income-tax-calculation
//        Salary 1,625,600 less exemption 500,000 = 1,125,600; house property 350,346; total 1,475,946; first 450,000 nil
//        (woman / 65+ limit); tax 155,189; rebate lowest of 3% (44,278), 10% of 465,000 (46,500), 750,000 -> 44,278;
//        net tax 110,911. Tolerance Tk 1 (page rounds to the taka).
//  [PY]  Separate python3 computation of the Finance Act 2026 slabs (limit, then 10% 300k, 15% 400k, 20% 500k,
//        25% 2m, 30% rest), salary exemption min(1/3, 500,000), rebate min(3% income, 10% investment, 750,000),
//        minimum tax 5,000 (1,000 new taxpayer):
//        python3 -c "
//        def t(sal,th=400000,other=0,inv=0,new=False):
//          ex=min(sal/3,500000); tot=max(0,sal-ex+other); x=tot-th; tax=0
//          for w,r in [(300000,.1),(400000,.15),(500000,.2),(2000000,.25),(1e18,.3)]: s=min(max(x,0),w); tax+=s*r; x-=s
//          reb=min(tot*.03,inv*.1,750000,tax); n=tax-reb; m=1000 if new else 5000
//          if tot>th and n<m: n=m
//          return n
//        print([t(s) for s in [600000,610000,900000,1500000,3000000,6000000,50000000]], t(900000,450000), t(1200000,525000),
//              t(1200000,550000), t(1200000,450000), t(1200000,inv=100000), t(3000000,inv=500000), t(50000000,inv=10000000),
//              t(610000,new=True))"
//        -> [0, 5000, 20000, 75000, 415000, 1260000, 14460000] 15000 27500 25000 37500 35000 365000 13710000 1000
// Tolerance: Tk 0.5 unless stated.
import assert from 'node:assert/strict';
import { calculate } from '../engines/bangladesh-income-tax-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: 0 }).amount;
const calc = (o) => calculate({ salary: 0, category: 'general', parent: false, invest: 0, other: 0, isNew: false, ...o });
const c = (name, o, tax, tol = 0.5) => t(name, () => { const r = calc(o); near(line(r, 'income_tax'), tax, tol, 'tax'); near(r.headline.amount, o.salary - tax, tol, 'take-home'); });

t('PWC sample: woman, salary 1,625,600 + other 350,346, invest 465,000 -> net tax 110,911', () => {
  const r = calc({ salary: 1625600, other: 350346, invest: 465000, category: 'women' });
  near(line(r, 'salary_exemption'), 500000, 0.5, 'exemption'); near(line(r, 'taxable_income'), 1475946, 0.5, 'total income');
  near(line(r, 'tax_before_rebate'), 155189, 1, 'gross tax'); near(line(r, 'rebate'), 44278, 1, 'rebate'); near(line(r, 'income_tax'), 110911, 1, 'net tax');
});
c('PY zero salary -> 0', { salary: 0 }, 0);
c('PY 600,000 salary -> taxable 400,000 = limit -> 0', { salary: 600000 }, 0);
c('PY 610,000 -> tax 667 raised to minimum 5,000', { salary: 610000 }, 5000);
c('PY 610,000 first-time taxpayer -> minimum 1,000', { salary: 610000, isNew: true }, 1000);
c('PY 900,000 general -> 20,000', { salary: 900000 }, 20000);
c('PY 1,500,000 (exemption reaches Tk 500,000 cap) -> 75,000', { salary: 1500000 }, 75000);
c('PY 3,000,000 -> 415,000', { salary: 3000000 }, 415000);
c('PY 6,000,000 (30% slab) -> 1,260,000', { salary: 6000000 }, 1260000);
c('PY very high 50,000,000 -> 14,460,000', { salary: 50000000 }, 14460000);
c('PY woman / 65+ 900,000 -> 15,000', { salary: 900000, category: 'women' }, 15000);
c('PY person with a disability 1,200,000 -> 27,500', { salary: 1200000, category: 'disabled' }, 27500);
c('PY third gender 1,200,000 -> 27,500', { salary: 1200000, category: 'thirdgender' }, 27500);
c('PY freedom fighter 1,200,000 -> 25,000', { salary: 1200000, category: 'freedom' }, 25000);
c('PY general + parent of disabled child 1,200,000 (limit 450,000) -> 37,500', { salary: 1200000, parent: true }, 37500);
c('PY 1,200,000 invest 100,000 -> rebate 10,000 -> 35,000', { salary: 1200000, invest: 100000 }, 35000);
c('PY 3,000,000 invest 500,000 -> rebate 50,000 -> 365,000', { salary: 3000000, invest: 500000 }, 365000);
c('PY 50,000,000 invest 10,000,000 -> rebate capped 750,000 -> 13,710,000', { salary: 50000000, invest: 10000000 }, 13710000);
t('Blank salary gives a friendly message, no throw', () => {
  const r = calculate({ salary: '', category: 'general', parent: false, invest: '', other: '', isNew: false });
  assert.equal(r.headline.display.text, '–'); assert.match(r.summary, /Enter/);
});

console.log(`${pass} passed`);
