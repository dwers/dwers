// Tests for engines/egypt-income-tax-calculator.js. Run: node tests/egypt-income-tax-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [MAS] Masrawy (2 Aug 2026), salaried example: net salary after social insurance 100,000, personal exemption 20,000,
//        tax 1,500 + 2,250 + 2,000 = 5,750 a year: https://www.masrawy.com/news/news_economy/details/2026/8/2/3026807/
//  [ALM] Almaal, payroll tax calculation Egypt 2026: taxable income 300,000 -> tax 52,250:
//        https://almaal.org/payroll-tax-calculation-egypt-2026 ; Almaal, social insurance rates 2027: 11.5% employee;
//        10,000 insurable wage -> 1,150; maximum 19,300 -> 2,219.50; minimum 3,200 -> 368:
//        https://almaal.org/egypt-social-insurance-rates-2027
//  [DEL] Deloitte table of Law 7 of 2024 brackets incl. the bands above EGP 600,000 (used for the python check below).
//  [PY]  Separate python3 computation (script /tmp/eg.py, pasted here):
//        B=[(40000,0),(55000,.10),(70000,.15),(200000,.20),(400000,.225),(1200000,.25),(1e18,.275)]
//        def tax(x):
//          s=0 if x<=600000 else 1 if x<=700000 else 2 if x<=800000 else 3 if x<=900000 else 4 if x<=1200000 else 5
//          t=0;lo=0
//          for (u,r) in B[s:]: t+=max(0,min(x,u)-lo)*r; lo=u
//          return t
//        def eg(sal,ins=True,prem=0,dis=False,im=0):
//          mw=im if im>0 else sal/12; iw=min(max(mw,3200),19300) if ins and mw>0 else 0
//          si=iw*.115*12; net=max(0,sal-si); p=min(prem,net*.15,10000)
//          tx=max(0,net-p-20000*(1.5 if dis else 1)); t=tax(tx); m=sal*.0005
//          return t, si, sal-si-t-m
//        -> tax(): 600k 124,750; 650k 141,250; 750k 169,000; 850k 197,500; 1m 240,000; 1.2m 290,000; 1.5m 382,500
//        -> eg(): 30,000 (0, 4,416, 25,569); 120,000 (6,990, 13,800, 99,150); 240,000 (28,423.2, 26,634, 184,822.8);
//           700,000 (142,091.5, 26,634, 530,924.5); 5,000,000 (1,332,175.65, 26,634, 3,638,690.35);
//           240,000 + premiums 50,000 (26,423.2 ...); 240,000 disabled (26,423.2 ...); 600,000 insurable 10,000/month
//           (116,300, 13,800, 469,600)
// Tolerance: EGP 0.01.
import assert from 'node:assert/strict';
import { calculate, salaryTax } from '../engines/egypt-income-tax-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: 0 }).amount;
const calc = (o) => calculate({ salary: 0, insured: 'yes', insurableMonth: 0, premiums: 0, disabled: false, ...o });
const c = (name, o, tax, si, net) => t(name, () => {
  const r = calc(o);
  near(line(r, 'income_tax'), tax, 0.01, 'tax'); near(line(r, 'social_insurance'), si, 0.01, 'social insurance');
  if (net != null) near(r.headline.amount, net, 0.01, 'take-home');
});

c('MAS net salary 100,000 (no social insurance entered) -> tax 5,750', { salary: 100000, insured: 'no' }, 5750, 0, 94200);
c('ALM taxable 300,000 (salary 320,000, not insured) -> tax 52,250', { salary: 320000, insured: 'no' }, 52250, 0, 267590);
t('ALM social insurance 2027: 10,000 wage -> 1,150/month; cap 2,219.50; floor 368', () => {
  near(line(calc({ salary: 120000 }), 'social_insurance') / 12, 1150, 0.001, 'mid');
  near(line(calc({ salary: 600000 }), 'social_insurance') / 12, 2219.5, 0.001, 'cap');
  near(line(calc({ salary: 30000 }), 'social_insurance') / 12, 368, 0.001, 'floor');
});
t('DEL/PY brackets above 600,000: 600k, 650k, 750k, 850k, 1m, 1.2m, 1.5m', () => {
  [[600000, 124750], [650000, 141250], [750000, 169000], [850000, 197500], [1000000, 240000], [1200000, 290000], [1500000, 382500]]
    .forEach(([x, e]) => near(salaryTax(x).tax, e, 0.01, `tax on ${x}`));
});
c('PY zero salary -> nothing', { salary: 0 }, 0, 0, 0);
c('PY low 30,000 (insurable floor 3,200) -> no tax', { salary: 30000 }, 0, 4416, 25569);
c('PY 120,000 -> tax 6,990', { salary: 120000 }, 6990, 13800, 99150);
c('PY 240,000 (above wage ceiling) -> tax 28,423.20', { salary: 240000 }, 28423.2, 26634, 184822.8);
c('PY 700,000 (0% bracket lost) -> tax 142,091.50', { salary: 700000 }, 142091.5, 26634, 530924.5);
c('PY very high 5,000,000 -> tax 1,332,175.65', { salary: 5000000 }, 1332175.65, 26634, 3638690.35);
c('PY 240,000 + premiums 50,000 (capped at 10,000) -> 26,423.20', { salary: 240000, premiums: 50000 }, 26423.2, 26634);
c('PY 240,000 disabled (exemption 30,000) -> 26,423.20', { salary: 240000, disabled: true }, 26423.2, 26634);
c('PY 600,000 with insurable wage 10,000/month -> 116,300', { salary: 600000, insurableMonth: 10000 }, 116300, 13800, 469600);
t('Martyrs\' Fund = 5 per 10,000 of pay', () => near(line(calc({ salary: 240000 }), 'martyrs_fund'), 120, 0.001, 'martyrs'));
t('Blank salary gives a friendly message, no throw', () => {
  const r = calculate({ salary: '', insured: 'yes', insurableMonth: '', premiums: '', disabled: false });
  assert.equal(r.headline.display.text, '–'); assert.match(r.summary, /Enter/);
});

console.log(`${pass} passed`);
