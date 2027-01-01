// Tests for engines/uae-salary-calculator.js. Run: node tests/uae-salary-calculator.test.mjs
// Sources (opened 2026-12-31 / 2027-01-01):
//  [UAE]  u.ae Taxation https://u.ae/en/information-and-services/finance-and-investment/taxation : "The UAE does not levy income tax on individuals."
//  [GPSSA57] GPSSA features of Law 57/2023 https://www.gpssa.gov.ae/pages/en/media-center/news/gpssa-reviews-most-prominent-features-federal-law-no-57-2023 :
//         insured 11%, employer 15%, gov pays 2.5% for private salaries below AED 20,000; caps AED 70,000 private, AED 100,000 government.
//  [ZAW]  https://www.zawya.com/en/legal/regulations/uae-gpssa-explains-rules-for-calculating-contributions-following-applicable-law-f3015kwe :
//         private minimum AED 3,000; 1999 law insured 5%, caps AED 50,000 private / AED 300,000 government.
//  [FAQ]  GPSSA FAQ https://gpssa.gov.ae/pages/en/help/faq : 1999 law private 5% / 12.5% + 2.5%, private min AED 1,000, max AED 50,000.
//  [ADPF] Abu Dhabi Pension Fund Guide for Entities https://www.pension.gov.ae/Publications/Guide%20for%20Entities.pdf : new 11%, cap AED 150,000.
//  [KT]   Khaleej Times gratuity examples https://www.khaleejtimes.com/uae/jobs/gratuity-calculator :
//         AED 8,000 basic, 4 years -> AED 22,400; AED 12,000 basic, 8 years -> AED 78,000.
//  [PY]   Expected contributions computed with:
//         python3 -c "c=lambda cs,r,mn,mx: min(max(cs,mn),mx)*r*12; print(120000-c(10000,.11,3000,70000))"  (same lambda for each case; value in comment)
// Tolerance: AED 0.01 (exact percentages, no rounding steps).
import assert from 'node:assert/strict';
import { calculate } from '../engines/uae-salary-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const calc = (o) => calculate({ salary: 180000, nationality: 'expat', scheme: 'private', joined: 'new', contribSalary: 0, basic: 0, years: 0, ...o });
const net = (name, o, expected) => t(name, () => near(calc(o).headline.amount, expected, 0.01, 'take-home'));

net('UAE expat AED 180,000 -> no tax, no pension, 180,000', {}, 180000);
net('UAE expat very high AED 5,000,000 -> 5,000,000', { salary: 5000000 }, 5000000);
t('UAE national private new law AED 120,000 -> 11% of 10,000 x 12 = 13,200; net 106,800; employer 12.5% = 15,000 + gov 2.5% [GPSSA57][PY]', () => {
  const r = calc({ salary: 120000, nationality: 'uae' });
  near(r.headline.amount, 106800, 0.01, 'net'); near(line(r, 'pension'), 13200, 0.01, 'pension');
  near(line(r, 'employer_pension'), 15000, 0.01, 'employer'); near(line(r, 'gov_support'), 3000, 0.01, 'gov');
  near(line(r, 'income_tax'), 0, 0, 'tax');
});
t('UAE national private new law AED 300,000 (25,000/month, above 20,000) -> net 267,000; employer 15% = 45,000 [PY]', () => {
  const r = calc({ salary: 300000, nationality: 'uae' });
  near(r.headline.amount, 267000, 0.01, 'net'); near(line(r, 'employer_pension'), 45000, 0.01, 'employer'); assert.ok(!r.lines.find((l) => l.id === 'gov_support'));
});
net('UAE national private new law very high AED 1,200,000 -> capped at 70,000/month: net 1,107,600 [PY]', { salary: 1200000, nationality: 'uae' }, 1107600);
net('UAE national private new law low AED 24,000 (2,000/month) -> minimum 3,000: net 20,040 [ZAW][PY]', { salary: 24000, nationality: 'uae' }, 20040);
net('UAE national private old law AED 720,000 -> 5% capped at 50,000/month: net 690,000 [FAQ][PY]', { salary: 720000, nationality: 'uae', joined: 'old' }, 690000);
net('UAE national government new law AED 1,500,000 -> 11% capped at 100,000: net 1,368,000 [GPSSA57][PY]', { salary: 1500000, nationality: 'uae', scheme: 'government' }, 1368000);
net('UAE national government old law AED 1,500,000 -> 5% of 125,000 (cap 300,000): net 1,425,000 [ZAW][PY]', { salary: 1500000, nationality: 'uae', scheme: 'government', joined: 'old' }, 1425000);
net('UAE national Abu Dhabi new AED 2,400,000 -> 11% capped at 150,000: net 2,202,000 [ADPF][PY]', { salary: 2400000, nationality: 'uae', scheme: 'abudhabi' }, 2202000);
net('UAE national, contribution salary 15,000 entered on AED 240,000 -> net 220,200 [PY]', { salary: 240000, nationality: 'uae', contribSalary: 15000 }, 220200);
t('Gratuity KT example 1: basic 8,000, 4 years -> AED 22,400', () => near(line(calc({ basic: 8000, years: 4 }), 'gratuity'), 22400, 0.01, 'gratuity'));
t('Gratuity KT example 2: basic 12,000, 8 years -> AED 78,000', () => near(line(calc({ basic: 12000, years: 8 }), 'gratuity'), 78000, 0.01, 'gratuity'));
t('Gratuity cap: basic 10,000, 30 years -> 21x5+30x25 = 855 days = 285,000, capped at 24 x 10,000 = 240,000 [PY]', () => near(line(calc({ basic: 10000, years: 30 }), 'gratuity'), 240000, 0.01, 'gratuity'));
t('Gratuity under one year -> none', () => assert.ok(!calc({ basic: 10000, years: 0.5 }).lines.find((l) => l.id === 'gratuity')));
t('Zero / blank salary -> friendly message, no throw', () => {
  for (const s of [0, '', undefined, 'abc']) { const r = calc({ salary: s }); assert.equal(r.headline.amount, 0); assert.equal(r.headline.display.text, '–'); }
});

console.log(`${pass} passed`);
