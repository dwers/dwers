// Tests for engines/bahrain-salary-calculator.js. Run: node tests/bahrain-salary-calculator.test.mjs
// Sources (opened 2026-12-31 / 2027-01-01):
//  [PWC]  https://taxsummaries.pwc.com/bahrain/individual/other-taxes : locals 8% employee, expats 1% employee;
//         https://taxsummaries.pwc.com/bahrain/individual/taxes-on-personal-income : no personal income tax.
//  [LAW]  Law 14/2022 https://www.lloc.gov.bh/FullEn/K1422.docx : insured 7%, employer 17% (transitional rising 1 point a year).
//  [ORA]  https://docs.oracle.com/en/cloud/saas/readiness/hcm/24b/payr-24b/24B-payroll-wn-f33023.htm : private employer 16% from 1 Jan 2027.
//  [ISSA] https://www.issa.int/sites/default/files/documents/2025-10/The%20Kingdom%20of%20Bahrain_0.pdf : max BHD 4,000; injury 3%; unemployment 1% any nationality.
//  [AAP]  https://www.aaptaxlaw.com/bahrain/social-insurance-sio.html : expat end-of-service 4.2% (first 3 years) / 8.4% employer.
//  [PY]   python3 -c "
//         def b(g,nat,gov=False,cs=None,yrs=0):
//           w=cs if cs else g/12; c=min(w,4000)
//           if nat=='bh': e=12*c*0.08; r=12*c*((0.17 if gov else 0.16)+(0 if gov else 0.03))
//           else: e=12*c*0.01; r=12*((0 if gov else c*0.03)+w*(0.084 if yrs>3 else 0.042))
//           return round(g-e,4), round(e,4), round(r,4)
//         print(b(12000,'bh'), b(4800,'bh'), b(30000,'bh'), b(48000,'bh'), b(120000,'bh'), b(30000,'bh',True))
//         print(b(12000,'ex'), b(120000,'ex'), b(12000,'ex',yrs=5), b(30000,'bh',cs=1500))"
//         -> (11040, 960, 2280) (4416, 384, 912) (27600, 2400, 5700) (44160, 3840, 9120) (116160, 3840, 9120) (27600, 2400, 5100)
//            (11880, 120, 864) (119520, 480, 6480) (11880, 120, 1368) (28560, 1440, 3420)
// Tolerance: BHD 0.01 (exact percentages, no rounding steps).
import assert from 'node:assert/strict';
import { calculate } from '../engines/bahrain-salary-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const calc = (o) => calculate({ salary: 12000, nationality: 'expat', sector: 'private', contribWage: 0, gccRate: 0, years: 0, ...o });
const net = (name, o, expected) => t(name, () => near(calc(o).headline.amount, expected, 0.01, 'take-home'));

t('Expat BHD 12,000 -> 1% unemployment = 120, net 11,880; employer 3% + 4.2% = 864 [PWC][AAP][PY]', () => {
  const r = calc({});
  near(r.headline.amount, 11880, 0.01, 'net'); near(line(r, 'income_tax'), 0, 0, 'tax'); near(line(r, 'employer_eos') + line(r, 'employer_injury'), 864, 0.01, 'employer');
});
net('Expat very high BHD 120,000 -> unemployment capped at 4,000/month: net 119,520 [ISSA][PY]', { salary: 120000 }, 119520);
t('Expat after 5 years -> employer end-of-service 8.4%: employer 1,368 [AAP][PY]', () => {
  const r = calc({ years: 5 });
  near(line(r, 'employer_eos') + line(r, 'employer_injury'), 1368, 0.01, 'employer');
});
t('Bahraini private BHD 12,000 -> 8% = 960, net 11,040; employer 16% + 3% = 2,280 [PWC][ORA][PY]', () => {
  const r = calc({ nationality: 'bahraini' });
  near(r.headline.amount, 11040, 0.01, 'net'); near(line(r, 'pension'), 840, 0.01, 'pension'); near(line(r, 'unemployment'), 120, 0.01, 'unemp');
  near(line(r, 'employer_pension') + line(r, 'employer_injury'), 2280, 0.01, 'employer'); near(r.marginalRate, 0.08, 1e-9, 'marginal');
});
net('Bahraini low BHD 4,800 -> net 4,416 [PY]', { salary: 4800, nationality: 'bahraini' }, 4416);
net('Bahraini middle BHD 30,000 -> net 27,600 [PY]', { salary: 30000, nationality: 'bahraini' }, 27600);
net('Bahraini BHD 48,000 (exactly 4,000/month cap) -> net 44,160 [ISSA][PY]', { salary: 48000, nationality: 'bahraini' }, 44160);
t('Bahraini very high BHD 120,000 -> capped: net 116,160, marginal 0 [ISSA][PY]', () => {
  const r = calc({ salary: 120000, nationality: 'bahraini' });
  near(r.headline.amount, 116160, 0.01, 'net'); assert.equal(r.marginalRate, 0);
});
t('Bahraini government BHD 30,000 -> net 27,600; employer 17% = 5,100 [LAW][PY]', () => {
  const r = calc({ salary: 30000, nationality: 'bahraini', sector: 'government' });
  near(r.headline.amount, 27600, 0.01, 'net'); near(line(r, 'employer_pension'), 5100, 0.01, 'employer');
});
net('Bahraini, SIO wage 1,500 entered on BHD 30,000 -> net 28,560 [PY]', { salary: 30000, nationality: 'bahraini', contribWage: 1500 }, 28560);
net('GCC national at 11% on BHD 30,000 -> net 26,700 [PY: 30000-30000*0.11]', { salary: 30000, nationality: 'gcc', gccRate: 11 }, 26700);
t('Zero / blank / bad salary -> friendly message, no throw', () => {
  for (const s of [0, '', undefined, null, 'abc', -5]) { const r = calc({ salary: s }); assert.equal(r.headline.amount, 0); assert.equal(r.headline.display.text, '–'); }
});

console.log(`${pass} passed`);
