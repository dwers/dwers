// Tests for engines/kuwait-salary-calculator.js. Run: node tests/kuwait-salary-calculator.test.mjs
// Sources (opened 2026-12-31 / 2027-01-01):
//  [PIFSS] PIFSS brief guide (2023) https://www.pifss.gov.kw/Lists/BriefLegislationGuideList/Attachments/1/%d8%af%d9%84%d9%8a%d9%84%20%d8%a7%d9%84%d8%aa%d8%a7%d9%94%d9%85%d9%8a%d9%86%d8%a7%d8%aa-%20%d8%b9%d8%b1%d8%a8%d9%8a%2010.pdf :
//          basic 5% / 10% to KWD 1,500 (min 230 private/oil); supplementary 5% / 10% on up to 1,250; pension increase 2.5% / 1% to 2,750;
//          remuneration 2.5% / 0 to 1,500; unemployment 0.5% / 0.5% to 2,750, private and oil only.
//  [KPMG]  Kuwait Tax Guide 2026 https://assets.kpmg.com/content/dam/kpmgsites/kw/pdf/insights/2026/kuwait-tax-guide-2026-web.pdf.coredownload.inline.pdf :
//          employees not taxed; employee 10.5%, employer 11.5% (matches our private-sector rate below KWD 1,500).
//  [ORA]   Oracle Kuwait SI https://docs.oracle.com/en/cloud/saas/human-resources/faakw/social-insurance-calculation-for-kuwait.html : government 10% / 11%.
//  [ITC]   kuwait.it.com https://kuwait.it.com/en/indemnity-calculation-after-5-years/ : KWD 1,196 monthly, 5 years -> 46 x 15 x 5 = KWD 3,450.
//  [CL]    Commoner Law https://commoner-law.com/kuwait/tools/end-of-service-indemnity-calculator : KWD 800, 7 years -> KWD 3,907.69.
//  [AAP]   AAP Tax Law https://www.aaptaxlaw.com/kuwait/end-of-service-indemnity-calculator.html : KWD 600, 7 years, resigned -> KWD 1,953.85.
//  [PY]    python3 -c "
//          def k(s,gov=False):
//            b=min(s if gov else max(s,230),1500); sp=max(0,min(s,2750)-1500); inc=min(s,2750); rem=min(s,1500); un=0 if gov else min(s,2750)
//            return 12*(0.05*b+0.05*sp+0.025*inc+0.025*rem+0.005*un), 12*(0.10*b+0.10*sp+0.01*inc+0.005*un)
//          for g,gov in [(18000,0),(2400,0),(12000,0),(24000,0),(33000,0),(120000,0),(24000,1),(60000,1)]:
//            e,r=k(g/12,gov); print(g,gov,round(g-e,4),round(e,4),round(r,4))"
//          -> 18000 16110/1890/2070; 2400 2130/270/312; 12000 10740/1260/1380; 24000 21630/2370/2760; 33000 29910/3090/3795;
//             120000 116910/3090/3795; gov 24000 21750/2250/2640; gov 60000 57075/2925/3630
//          python3 -c "print(min(1000/26*75+25*1000,18000), (500/26*15*4)*0.5)" -> 18000 576.923...
// Tolerance: KWD 0.01 (exact percentages, no rounding steps).
import assert from 'node:assert/strict';
import { calculate } from '../engines/kuwait-salary-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const calc = (o) => calculate({ salary: 18000, nationality: 'expat', sector: 'private', contribSalary: 0, gccRate: 0, wage: 0, years: 0, leaving: 'employer', ...o });
const net = (name, o, expected) => t(name, () => near(calc(o).headline.amount, expected, 0.01, 'take-home'));

net('Expat KWD 18,000 -> no tax, no PIFSS [KPMG]', {}, 18000);
net('Expat very high KWD 1,000,000 -> unchanged', { salary: 1000000 }, 1000000);
t('Kuwaiti private KWD 12,000 (1,000/month) -> 10.5% = 1,260; employer 11.5% = 1,380 [KPMG][PIFSS][PY]', () => {
  const r = calc({ salary: 12000, nationality: 'kuwaiti' });
  near(r.headline.amount, 10740, 0.01, 'net'); near(line(r, 'employer_pifss'), 1380, 0.01, 'employer');
  near(r.marginalRate, 0.105, 1e-9, 'marginal'); near(line(r, 'income_tax'), 0, 0, 'tax');
});
t('Kuwaiti private KWD 18,000 (1,500/month) -> net 16,110; employer 2,070 [PIFSS][PY]', () => {
  const r = calc({ salary: 18000, nationality: 'kuwaiti' });
  near(r.headline.amount, 16110, 0.01, 'net'); near(line(r, 'employer_pifss'), 2070, 0.01, 'employer');
});
net('Kuwaiti private low KWD 2,400 (200/month, below 230 minimum) -> net 2,130 [PIFSS][PY]', { salary: 2400, nationality: 'kuwaiti' }, 2130);
t('Kuwaiti private KWD 24,000 (2,000/month, supplementary band) -> net 21,630; supplementary 5% x 500 x 12 = 300 [PIFSS][PY]', () => {
  const r = calc({ salary: 24000, nationality: 'kuwaiti' });
  near(r.headline.amount, 21630, 0.01, 'net'); near(line(r, 'pifss_supp'), 300, 0.01, 'supp'); near(r.marginalRate, 0.08, 1e-9, 'marginal');
});
net('Kuwaiti private KWD 33,000 (2,750/month ceiling) -> net 29,910 [PIFSS][PY]', { salary: 33000, nationality: 'kuwaiti' }, 29910);
t('Kuwaiti private very high KWD 120,000 -> capped: deduction 3,090, net 116,910 [PIFSS][PY]', () => {
  const r = calc({ salary: 120000, nationality: 'kuwaiti' });
  near(r.headline.amount, 116910, 0.01, 'net'); assert.equal(r.marginalRate, 0);
});
t('Kuwaiti government KWD 24,000 -> no unemployment: net 21,750; employer 2,640 [PIFSS][ORA][PY]', () => {
  const r = calc({ salary: 24000, nationality: 'kuwaiti', sector: 'government' });
  near(r.headline.amount, 21750, 0.01, 'net'); near(line(r, 'employer_pifss'), 2640, 0.01, 'employer'); assert.ok(!r.lines.find((l) => l.id === 'unemployment'));
});
net('Kuwaiti government KWD 60,000 -> net 57,075 [PIFSS][PY]', { salary: 60000, nationality: 'kuwaiti', sector: 'government' }, 57075);
net('Kuwaiti private, contribution salary 1,000 entered on KWD 24,000 -> net 22,740 [PY: 24000-1260]', { salary: 24000, nationality: 'kuwaiti', contribSalary: 1000 }, 22740);
net('GCC national at 7% on KWD 24,000 -> net 22,320 [PY: 24000-24000*0.07]', { salary: 24000, nationality: 'gcc', gccRate: 7 }, 22320);
t('Indemnity ITC: KWD 1,196, 5 years -> 3,450', () => near(line(calc({ wage: 1196, years: 5 }), 'indemnity'), 3450, 0.01, 'indemnity'));
t('Indemnity CL: KWD 800, 7 years -> 3,907.69', () => near(line(calc({ wage: 800, years: 7 }), 'indemnity'), 3907.69, 0.01, 'indemnity'));
t('Indemnity AAP: KWD 600, 7 years, resigned -> 1,953.85', () => near(line(calc({ wage: 600, years: 7, leaving: 'resign' }), 'indemnity'), 1953.85, 0.01, 'indemnity'));
t('Indemnity cap: KWD 1,000, 30 years -> 18 months = 18,000 [PY]', () => near(line(calc({ wage: 1000, years: 30 }), 'indemnity'), 18000, 0.01, 'indemnity'));
t('Indemnity resign at 4 years -> half: KWD 500 -> 576.92 [PY]', () => near(line(calc({ wage: 500, years: 4, leaving: 'resign' }), 'indemnity'), 576.923, 0.01, 'indemnity'));
t('Indemnity resign under 3 years -> 0', () => near(line(calc({ wage: 500, years: 2, leaving: 'resign' }), 'indemnity'), 0, 0, 'indemnity'));
t('Zero / blank / bad salary -> friendly message, no throw', () => {
  for (const s of [0, '', undefined, null, 'abc', -5]) { const r = calc({ salary: s }); assert.equal(r.headline.amount, 0); assert.equal(r.headline.display.text, '–'); }
});

console.log(`${pass} passed`);
