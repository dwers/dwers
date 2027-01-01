// Tests for engines/saudi-salary-calculator.js. Run: node tests/saudi-salary-calculator.test.mjs
// Sources (opened 2026-12-31 / 2027-01-01):
//  [EMP]  Emplotec GOSI calculator https://www.emplotec.com/tools/gosi-calculator (page text):
//         basic 8,000 + housing 2,000 = 10,000: new-law employee SAR 1,075.00, employer SAR 1,275.00 (July 2026 to June 2027 rates);
//         legacy employee SAR 975, employer SAR 1,175; at SAR 5,000 legacy employee 487.50, employer 587.50, non-Saudi employer 100;
//         at SAR 45,000 (cap) legacy employee 4,387.50, employer 5,287.50, non-Saudi employer 900.
//  [GOSI] GOSI Saudi workers https://www.gosi.gov.sa/GOSIOnline/Saudi_Workers&locale=en_US : wage SAR 1,500 to 45,000, annuities 9% + 9%.
//  [LAW]  Social Insurance Law 1445 https://qanoniah.com/en/File/MO1KpeND47mmRed7VbAa2dZxE-Social-Insurance-Law-1445 :
//         annuities 18%, 19%, 20%, 21%, 22% in successive 12-month periods, split 50/50; SANED 1.5% split equally.
//  [ORA]  Oracle Payroll 25B https://docs.oracle.com/en/cloud/saas/readiness/hcm/25b/payr-25b/25B-payroll-wn-f37393.htm : 10% from 3 Jul 2026, 10.5% from 3 Jul 2027.
//  [PY]   Yearly figures computed with:
//         python3 -c "b=lambda w: min(max(w,1500),45000); old=lambda g,w=None: g-b(w if w else g/12)*12*0.0975; new=lambda g,w=None: g-(b(w if w else g/12)*6*0.1075+b(w if w else g/12)*6*0.1125); print(old(120000), new(120000))"
// Tolerance: SAR 0.01 (exact percentages).
import assert from 'node:assert/strict';
import { calculate } from '../engines/saudi-salary-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const calc = (o) => calculate({ salary: 180000, nationality: 'saudi', joined: 'old', contribWage: 0, ...o });
const net = (name, o, expected) => t(name, () => near(calc(o).headline.amount, expected, 0.01, 'take-home'));

t('EMP new law, basic+housing 10,000: Jan-Jun 2027 monthly employee 1,075.00; employer (10%+0.75%+2%) 1,275.00/month', () => {
  const r = calc({ joined: 'new', contribWage: 10000 });
  near(line(r, 'gosi_month_h1'), 1075, 0.01, 'monthly H1');
  near(line(r, 'employer_gosi'), 15600, 0.01, 'employer yearly (1,275 x 6 + 1,325 x 6) [PY]');
});
t('EMP legacy, 10,000: monthly employee 975 -> yearly 11,700; employer 1,175 x 12 = 14,100', () => {
  const r = calc({ contribWage: 10000 });
  near(line(r, 'gosi_month_h1'), 975, 0.01, 'monthly'); near(line(r, 'employer_gosi'), 14100, 0.01, 'employer');
});
t('EMP legacy at SAR 5,000: 487.50 employee, 587.50 employer a month', () => {
  const r = calc({ salary: 60000 });
  near(line(r, 'gosi_month_h1'), 487.5, 0.01, 'employee'); near(line(r, 'employer_gosi') / 12, 587.5, 0.01, 'employer');
});
t('EMP legacy at cap SAR 45,000: 4,387.50 employee, 5,287.50 employer a month (salary 900,000) -> net 847,350 [PY]', () => {
  const r = calc({ salary: 900000 });
  near(line(r, 'gosi_month_h1'), 4387.5, 0.01, 'employee'); near(line(r, 'employer_gosi') / 12, 5287.5, 0.01, 'employer');
  near(r.headline.amount, 847350, 0.01, 'net');
});
t('EMP non-Saudi at SAR 5,000 and at 45,000: employer hazards 100 and 900 a month; no deduction', () => {
  const r = calc({ salary: 60000, nationality: 'nonsaudi' });
  near(r.headline.amount, 60000, 0.01, 'net'); near(line(r, 'employer_gosi') / 12, 100, 0.01, 'OH');
  near(line(calc({ salary: 540000, nationality: 'nonsaudi' }), 'employer_gosi') / 12, 900, 0.01, 'OH cap');
});
net('PY legacy SAR 120,000 (10,000/month) -> net 108,300', { salary: 120000 }, 108300);
net('PY new law SAR 120,000 -> 6 x 1,075 + 6 x 1,125 = 13,200; net 106,800', { salary: 120000, joined: 'new' }, 106800);
net('PY legacy, gross 60,000 with basic+housing 4,000 -> net 55,320', { salary: 60000, contribWage: 4000 }, 55320);
net('PY new law, gross 180,000 with basic+housing 10,000 -> net 166,800', { salary: 180000, joined: 'new', contribWage: 10000 }, 166800);
net('PY legacy low SAR 12,000 (1,000/month) -> floor 1,500: net 10,245 [GOSI]', { salary: 12000 }, 10245);
net('PY new law low SAR 12,000 -> floor 1,500: net 10,020', { salary: 12000, joined: 'new' }, 10020);
net('PY new law high SAR 900,000 -> cap 45,000: net 840,600', { salary: 900000, joined: 'new' }, 840600);
net('PY new law very high SAR 6,000,000 -> cap: net 5,940,600', { salary: 6000000, joined: 'new' }, 5940600);
net('Non-Saudi very high SAR 3,000,000 -> 3,000,000 (no tax, no GOSI)', { salary: 3000000, nationality: 'nonsaudi' }, 3000000);
t('Income tax line is zero', () => near(line(calc({}), 'income_tax'), 0, 0, 'tax'));
t('Zero / blank salary -> friendly message, no throw', () => {
  for (const s of [0, '', undefined, 'x']) { const r = calc({ salary: s }); assert.equal(r.headline.amount, 0); assert.equal(r.headline.display.text, '–'); }
});

console.log(`${pass} passed`);
