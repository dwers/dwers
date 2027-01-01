// Tests for engines/oman-salary-calculator.js. Run: node tests/oman-salary-calculator.test.mjs
// Sources (opened 2026-12-31 / 2027-01-01):
//  [PIT]  Oman Tax Authority PIT FAQs https://tms.taxoman.gov.om/portal/web/taxportal//personal-income-tax-faqs : 5% above OMR 42,000;
//         PwC https://www.pwc.com/m1/en/services/tax/middle-east-tax-news-alerts/2025/oman-introduces-personal-income-tax.html : effective 1 Jan 2028 -> 2027 tax 0.
//  [ISSA] https://www.issa.int/sites/default/files/documents/2025-10/Oman.pdf : insured 7.5% (cap OMR 3,000), job security 0.5% employee, no cap; citizens only.
//  [PWC26] https://www.pwc.com/m1/en/tax/documents/2026/gcc-social-security-employment-updates.pdf : from 19 July 2026 Omani total 22.5%, employer 14.5%
//         (so employee 8%); non-Omani employer 2%.
//  [AAP]  https://www.aaptaxlaw.com/oman/labour-law-end-of-service-2023.html : one basic wage per year, part years pro rata (8 months = 8/12).
//  [PY]   python3 -c "
//         def o(g,cs=None):
//           w=cs if cs else g/12; c=min(w,3000)
//           return g-12*(0.075*c+0.005*w), 12*(c*0.12+w*0.025)
//         for g in [12000,4800,24000,36000,60000,240000]: print(g, o(g))
//         print(o(60000,2000)); print(12000*0.02, 60000-60000*0.07, 500*4, 500*8/12, 800*2.5)"
//         -> 12000 (11040, 1740); 4800 (4416, 696); 24000 (22080, 3480); 36000 (33120, 5220); 60000 (57000, 5820);
//            240000 (236100, 10320); (58080, 3480); 240 55800 2000 333.33 2000
// Tolerance: OMR 0.01 (exact percentages, no rounding steps).
import assert from 'node:assert/strict';
import { calculate } from '../engines/oman-salary-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const calc = (o) => calculate({ salary: 12000, nationality: 'expat', contribWage: 0, gccRate: 0, basic: 0, years: 0, ...o });
const net = (name, o, expected) => t(name, () => near(calc(o).headline.amount, expected, 0.01, 'take-home'));

t('Expat OMR 12,000 -> no tax in 2027, no employee contribution; employer 2% = 240 [PIT][PWC26]', () => {
  const r = calc({});
  near(r.headline.amount, 12000, 0.01, 'net'); near(line(r, 'employer_spf'), 240, 0.01, 'employer'); near(line(r, 'income_tax'), 0, 0, 'tax');
});
t('Expat very high OMR 500,000 -> unchanged in 2027; 2028 look-ahead note present [PIT]', () => {
  const r = calc({ salary: 500000 });
  near(r.headline.amount, 500000, 0.01, 'net'); assert.ok(r.notes.some((n) => n.includes('2028')));
});
t('Omani OMR 12,000 -> 8% = 960, net 11,040; employer 14.5% = 1,740 [ISSA][PWC26][PY]', () => {
  const r = calc({ nationality: 'omani' });
  near(r.headline.amount, 11040, 0.01, 'net'); near(line(r, 'employer_spf'), 1740, 0.01, 'employer'); near(r.marginalRate, 0.08, 1e-9, 'marginal');
});
net('Omani low OMR 4,800 -> net 4,416 [PY]', { salary: 4800, nationality: 'omani' }, 4416);
net('Omani middle OMR 24,000 -> net 22,080 [PY]', { salary: 24000, nationality: 'omani' }, 22080);
net('Omani OMR 36,000 (exactly the 3,000 cap) -> net 33,120 [ISSA][PY]', { salary: 36000, nationality: 'omani' }, 33120);
t('Omani high OMR 60,000 -> pension capped, job security not: net 57,000; employer 5,820 [ISSA][PY]', () => {
  const r = calc({ salary: 60000, nationality: 'omani' });
  near(r.headline.amount, 57000, 0.01, 'net'); near(line(r, 'job_security'), 300, 0.01, 'js'); near(line(r, 'employer_spf'), 5820, 0.01, 'employer');
  near(r.marginalRate, 0.005, 1e-9, 'marginal');
});
net('Omani very high OMR 240,000 -> net 236,100 [PY]', { salary: 240000, nationality: 'omani' }, 236100);
net('Omani, contribution wage 2,000 entered on OMR 60,000 -> net 58,080 [PY]', { salary: 60000, nationality: 'omani', contribWage: 2000 }, 58080);
net('GCC national at 7% on OMR 60,000 -> net 55,800 [PY]', { salary: 60000, nationality: 'gcc', gccRate: 7 }, 55800);
t('Gratuity AAP: basic 500, 4 years -> OMR 2,000', () => near(line(calc({ basic: 500, years: 4 }), 'gratuity'), 2000, 0.01, 'gratuity'));
t('Gratuity AAP: basic 500, 8 months (0.6667 years) -> OMR 333.33', () => near(line(calc({ basic: 500, years: 8 / 12 }), 'gratuity'), 333.333, 0.01, 'gratuity'));
t('Gratuity basic 800, 2.5 years -> 2,000 [PY]', () => near(line(calc({ basic: 800, years: 2.5 }), 'gratuity'), 2000, 0.01, 'gratuity'));
t('Zero / blank / bad salary -> friendly message, no throw', () => {
  for (const s of [0, '', undefined, null, 'abc', -5]) { const r = calc({ salary: s }); assert.equal(r.headline.amount, 0); assert.equal(r.headline.display.text, '–'); }
});

console.log(`${pass} passed`);
