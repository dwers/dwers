// Tests for engines/qatar-salary-calculator.js. Run: node tests/qatar-salary-calculator.test.mjs
// Sources (opened 2026-12-31 / 2027-01-01):
//  [ITL]  Income Tax Law 24/2018 Art. 2 (KPMG compilation) https://assets.kpmg.com/content/dam/kpmg/qa/pdf/2024/12/qatars-tax-law-and-regulations_feb1_digital-2024.pdf :
//         the law does not apply to "Salaries, wages, allowances, and the like" -> income tax 0.
//  [ISSA] https://www.issa.int/sites/default/files/documents/2025-10/Qatar.pdf : insured 7%, employer 14%, max QAR 100,000/month, foreign workers excluded.
//  [PH]   https://www.paulhastings.com/thought-leadership/2026/02/qatar : 7% / 14%, contributory wage basic + social + housing, cap QAR 100,000.
//  [DG]   Doha Guides gratuity example https://www.dohaguides.com/calculate-end-of-service-gratuity-qatar : 1,500 basic, 5.6 years -> QAR 5,880.
//  [CL]   Commoner Law gratuity example https://commoner-law.com/qatar/workers-rights/end-of-service-gratuity : 5,000 basic, 8 years -> QAR 28,000.
//  [PY]   Contribution cases computed with:
//         python3 -c "c=lambda g,cs=None: g-min(cs if cs else g/12,100000)*0.07*12; print(c(240000), c(60000), c(600000), c(1200000), c(3000000), c(360000,20000), min(30000,100000)*0.14*12)"
//         -> 223200.0 55800.0 558000.0 1116000.0 2916000.0 343200.0 50400.0
//         python3 -c "print(10000/30*21*2.5, 360000-360000/12*0.105*12)" -> 17500.0 322200.0
// Tolerance: QAR 0.01 (exact percentages, no rounding steps).
import assert from 'node:assert/strict';
import { calculate } from '../engines/qatar-salary-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const calc = (o) => calculate({ salary: 240000, nationality: 'expat', contribWage: 0, gccRate: 0, basic: 0, years: 0, ...o });
const net = (name, o, expected) => t(name, () => near(calc(o).headline.amount, expected, 0.01, 'take-home'));

net('Expat QAR 240,000 -> no tax, no social insurance [ITL][ISSA]', {}, 240000);
net('Expat very high QAR 10,000,000 -> unchanged', { salary: 10000000 }, 10000000);
t('Qatari QAR 240,000 -> 7% of 20,000 x 12 = 16,800; net 223,200 [ISSA][PY]', () => {
  const r = calc({ nationality: 'qatari' });
  near(r.headline.amount, 223200, 0.01, 'net'); near(line(r, 'pension'), 16800, 0.01, 'pension'); near(line(r, 'income_tax'), 0, 0, 'tax');
  near(r.marginalRate, 0.07, 1e-9, 'marginal');
});
net('Qatari low QAR 60,000 -> net 55,800 [PY]', { salary: 60000, nationality: 'qatari' }, 55800);
net('Qatari middle QAR 600,000 -> net 558,000 [PY]', { salary: 600000, nationality: 'qatari' }, 558000);
net('Qatari QAR 1,200,000 (exactly 100,000/month cap) -> net 1,116,000 [PH][PY]', { salary: 1200000, nationality: 'qatari' }, 1116000);
t('Qatari very high QAR 3,000,000 -> capped at 100,000/month: net 2,916,000 [ISSA][PY]', () => {
  const r = calc({ salary: 3000000, nationality: 'qatari' });
  near(r.headline.amount, 2916000, 0.01, 'net'); assert.equal(r.marginalRate, 0);
});
t('Qatari QAR 360,000 with contribution wage 20,000 entered -> net 343,200; employer 14% of 20,000 x 12 = 33,600 [PY]', () => {
  const r = calc({ salary: 360000, nationality: 'qatari', contribWage: 20000 });
  near(r.headline.amount, 343200, 0.01, 'net'); near(line(r, 'employer_pension'), 20000 * 0.14 * 12, 0.01, 'employer');
});
t('Employer share: Qatari QAR 360,000 -> 14% of 30,000 x 12 = 50,400 [ISSA][PY]', () => near(line(calc({ salary: 360000, nationality: 'qatari' }), 'employer_pension'), 50400, 0.01, 'employer'));
net('GCC national, home rate 10.5% on QAR 360,000 -> net 322,200 [PY]', { salary: 360000, nationality: 'gcc', gccRate: 10.5 }, 322200);
net('GCC national with no rate entered -> nothing deducted', { salary: 360000, nationality: 'gcc' }, 360000);
t('Gratuity DG example: basic 1,500, 5.6 years -> QAR 5,880', () => near(line(calc({ basic: 1500, years: 5.6 }), 'gratuity'), 5880, 0.01, 'gratuity'));
t('Gratuity CL example: basic 5,000, 8 years -> QAR 28,000', () => near(line(calc({ basic: 5000, years: 8 }), 'gratuity'), 28000, 0.01, 'gratuity'));
t('Gratuity basic 10,000, 2.5 years -> 17,500 [PY]', () => near(line(calc({ basic: 10000, years: 2.5 }), 'gratuity'), 17500, 0.01, 'gratuity'));
t('Gratuity under one year -> none', () => assert.ok(!calc({ basic: 10000, years: 0.5 }).lines.find((l) => l.id === 'gratuity')));
t('Zero / blank / bad salary -> friendly message, no throw', () => {
  for (const s of [0, '', undefined, null, 'abc', -5]) { const r = calc({ salary: s }); assert.equal(r.headline.amount, 0); assert.equal(r.headline.display.text, '–'); }
});

console.log(`${pass} passed`);
