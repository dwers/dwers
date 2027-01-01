// Tests for engines/kenya-income-tax-calculator.js. Run: node tests/kenya-income-tax-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [CTC] CountryTaxCalc, "Kenya PAYE tax guide 2026" worked monthly examples (NSSF Year 4, SHIF 2.75%, AHL 1.5% deducted
//        before tax, personal relief 2,400): https://www.countrytaxcalc.com/tax-guides/kenya-paye-tax-guide-2026/
//        50,000 -> PAYE 5,845.85 (tax before relief 8,245.85); 100,000 -> PAYE 19,308.35, net 70,441.65;
//        200,000 -> NSSF 6,480, taxable 185,020, PAYE 47,889.35, net 137,130.65.
//  [PY]  Separate python3 computation of the KRA monthly bands, NSSF Year 4, SHIF (min 300), AHL, reliefs:
//        python3 -c "
//        def bt(x):
//          t=0
//          for w,r in [(24000,.10),(8333,.25),(467667,.30),(300000,.325),(1e18,.35)]: s=min(max(x,0),w);t+=s*r;x-=s
//          return t
//        def m(g,nssf=True,prem=0,pen=0,mort=0):
//          n=(min(g,9000)*.06+max(0,min(g,108000)-9000)*.06) if nssf else 0
//          shif=max(g*.0275,300) if g>0 else 0; ahl=g*.015
//          tx=max(0,g-min(n+g*pen,30000)-shif-ahl-min(mort,30000)); t=bt(tx); paye=max(0,t-2400-min(prem*.15,5000))
//          return paye, g-paye-n-shif-ahl-g*pen
//        [print(g,m(g)) for g in [8000,26000,30000,500000,1000000,5000000]]; print(m(100000,prem=10000),m(100000,prem=50000),
//        m(200000,pen=0.15),m(200000,mort=40000),m(100000,nssf=False))"
//        -> 8000 (0, 7100); 26000 (0, 23335); 30000 (731.25, 26193.75); 500000 (134064.35, 338205.65);
//           1000000 (292740.35, 658279.65); 5000000 (1633240.35, 3147779.65); (17808.35, 71941.65) (14308.35, 75441.65)
//           (40833.35, 114186.65) (38889.35, 146130.65) (21108.35, 74641.65)
// All figures are MONTHLY; the engine takes yearly salary (monthly x 12). Tolerance: KES 0.01 a month.
import assert from 'node:assert/strict';
import { calculate } from '../engines/kenya-income-tax-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: 0 }).amount;
const calc = (month, o = {}) => calculate({ salary: month * 12, nssf: 'yes', premiums: 0, pension: 0, mortgage: 0, ...o });
const c = (name, month, o, paye, net) => t(name, () => {
  const r = calc(month, o);
  near(line(r, 'monthly_tax'), paye, 0.01, 'PAYE/month');
  near(line(r, 'monthly_take_home'), net, 0.01, 'net/month');
  near(r.headline.amount, net * 12, 0.12, 'take-home/year');
});

c('CTC 50,000/month -> PAYE 5,845.85', 50000, {}, 5845.85, 39029.15);
c('CTC 100,000/month -> PAYE 19,308.35, net 70,441.65', 100000, {}, 19308.35, 70441.65);
t('CTC 200,000/month -> NSSF 6,480 capped, taxable 185,020, PAYE 47,889.35', () => {
  const r = calc(200000);
  near(line(r, 'nssf') / 12, 6480, 0.001, 'NSSF'); near(line(r, 'taxable_income') / 12, 185020, 0.001, 'taxable');
  near(line(r, 'monthly_tax'), 47889.35, 0.01, 'PAYE'); near(line(r, 'monthly_take_home'), 137130.65, 0.01, 'net');
});
c('PY zero salary -> nothing due', 0, {}, 0, 0);
c('PY 8,000/month -> SHIF minimum 300, no PAYE', 8000, {}, 0, 7100);
c('PY 26,000/month -> reliefs cover tax, PAYE 0', 26000, {}, 0, 23335);
c('PY 30,000/month -> PAYE 731.25', 30000, {}, 731.25, 26193.75);
c('PY 500,000/month (30% band top) -> PAYE 134,064.35', 500000, {}, 134064.35, 338205.65);
c('PY 1,000,000/month (35% band) -> PAYE 292,740.35', 1000000, {}, 292740.35, 658279.65);
c('PY very high 5,000,000/month -> PAYE 1,633,240.35', 5000000, {}, 1633240.35, 3147779.65);
c('PY 100,000/month with 10,000/month premiums -> insurance relief 1,500', 100000, { premiums: 120000 }, 17808.35, 71941.65);
c('PY 100,000/month with 50,000/month premiums -> insurance relief capped 5,000', 100000, { premiums: 600000 }, 14308.35, 75441.65);
c('PY 200,000/month + 15% extra pension -> deductible pension capped at 30,000', 200000, { pension: 15 }, 40833.35, 114186.65);
c('PY 200,000/month + 40,000/month mortgage interest -> capped at 30,000', 200000, { mortgage: 480000 }, 38889.35, 146130.65);
c('PY 100,000/month with no NSSF -> PAYE 21,108.35', 100000, { nssf: 'no' }, 21108.35, 74641.65);
t('Blank salary gives a friendly message, no throw', () => {
  const r = calculate({ salary: '', nssf: 'yes', premiums: '', pension: '', mortgage: '' });
  assert.equal(r.headline.display.text, '–'); assert.match(r.summary, /Enter/);
});

console.log(`${pass} passed`);
