// Tests for engines/ireland-take-home-pay-calculator.js. Run: node tests/ireland-take-home-pay-calculator.test.mjs
// Sources (opened 2026-12-31 / 2027-01-01):
//  [REV-MR]  Revenue marginal relief page, 2027 example "Jim": 68, married, two children, income EUR 38,000, credits EUR 6,865,
//            normal tax EUR 735, marginal relief EUR 340 -> tax EUR 340.
//            https://www.revenue.ie/en/personal-tax-credits-reliefs-and-exemptions/marital-and-civil-status/exemption-and-marginal-relief/marginal-relief.aspx
//  [REV-JA]  Revenue joint assessment page, 2027 example Mary EUR 58,200 + John EUR 38,200: band 55,500 + 37,500, tax before credits EUR 19,960.
//            https://www.revenue.ie/en/life-events-and-personal-circumstances/marital-status/marriage-and-civil-partnerships/joint-assessment.aspx
//  [REV-USC] Revenue "Calculating your USC" 2027 examples: EUR 25,000 -> 319.82; EUR 50,000 -> 1,016.82; EUR 50,000 full medical card -> 819.82;
//            age 75 on EUR 75,000 (over the 60,000 limit) -> 2,014.62. https://www.revenue.ie/en/jobs-and-pensions/usc/calculating-usc.aspx
//  [DSP]     DSP PRSI advance notice January 2027: EUR 377 a week, credit 12 - 24.99/6 = 7.83, 4.35% = 16.40, charge EUR 8.57 a week.
//            https://assets.gov.ie/static/documents/7a9ac225/202610019_Advance_notice_for_January_2027_CON_final_obs.docx_FINAL.pdf
//  [GT]      Grant Thornton "How Budget 2027 affects you and your family" (independent), post-Budget 2027 figures:
//            1) single EUR 50k: tax 6,450, USC 1,017, PRSI 2,194, net 40,339;  3) single parent EUR 55k (rent credit): tax 4,600, USC 1,167, PRSI 2,413, net 46,820;
//            7) married 70k + 130k: couple tax 52,900, PRSI 8,775;  8) married 50k + 50k (rent credit): couple tax 10,600, couple net 82,979.
//            https://www.grantthornton.ie/insights/budget/how-budget-2027-affects-you-and-your-family/
//  [CAI]     Chartered Accountants Ireland: single EUR 50,000 pays about EUR 766 less tax + USC in 2027 than 2026 (2026: 7,200 + 1,032.82 from Revenue 2026 figures).
//            https://www.charteredaccountants.ie/News/budget-2027-income-tax-measures
//  [PY]      python3 computation of the official 2027 bands, credits, USC bands and PRSI rules (9/12 at 4.35%, 3/12 at 4.5%), e.g.
//            python3 -c "def prsi(s):w=s/52;cr=max(0,12-(w-352.01)/6) if w<=424 else 0;return 52*(0.75*max(0,.0435*w-cr)+0.25*max(0,.045*w-cr))"
// Tolerance: EUR 0.01 on exact formulas; EUR 1 where the source rounds to whole euro; weekly example EUR 0.01.
import assert from 'node:assert/strict';
import { calculate, usc, prsiCreditWeekly } from '../engines/ireland-take-home-pay-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const calc = (o) => calculate({ salary: 50000, status: 'single', spouseSalary: 0, pension: 0, age: '30s', medicalCard: false, rent: 0, homeCarer: false, autoEnrol: false, statePension: false, children: 0, ...o });

t('GT-1 single EUR 50,000: tax 6,450, USC 1,017, PRSI 2,194, net 40,339', () => {
  const r = calc({});
  near(line(r, 'income_tax'), 6450, 0.01, 'tax'); near(line(r, 'usc'), 1016.82, 0.01, 'usc'); near(line(r, 'prsi'), 2193.75, 0.01, 'prsi');
  near(r.headline.amount, 40339.43, 0.01, 'net'); near(r.headline.amount, 40339, 1, 'GT net');
});
t('CAI single EUR 50,000: tax + USC = 2026 (8,232.82) minus 766', () => {
  const r = calc({}); near(line(r, 'income_tax') + line(r, 'usc'), 8232.82 - 766, 0.01, 'tax+usc');
});
t('GT-3 single parent EUR 55,000 with rent credit: tax 4,600, USC 1,167, PRSI 2,413, net 46,820', () => {
  const r = calc({ salary: 55000, status: 'singleParent', rent: 10000 });
  near(line(r, 'income_tax'), 4600, 0.01, 'tax'); near(line(r, 'usc'), 1166.82, 0.01, 'usc'); near(line(r, 'prsi'), 2413.125, 0.01, 'prsi');
  near(r.headline.amount, 46820, 1, 'net');
});
t('GT-8 married two incomes 50k + 50k, rent credit: couple tax 10,600, your net = half of 82,979', () => {
  const r = calc({ status: 'married2', spouseSalary: 50000, rent: 12000 });
  near(line(r, 'joint_tax'), 10600, 0.01, 'joint'); near(line(r, 'income_tax'), 5300, 0.01, 'share');
  near(r.headline.amount, 41489.43, 0.01, 'net'); near(r.headline.amount * 2, 82979, 1, 'GT couple net');
});
t('GT-7 married two incomes 130k + 70k: couple tax 52,900, PRSI on 130k = 130/200 of 8,775', () => {
  const r = calc({ salary: 130000, status: 'married2', spouseSalary: 70000 });
  near(line(r, 'joint_tax'), 52900, 0.01, 'joint'); near(line(r, 'income_tax'), 34385, 0.01, 'share (PY 52,900 x 130/200)');
  near(line(r, 'prsi'), 8775 * 130 / 200, 0.01, 'prsi'); near(line(r, 'usc'), 6414.62, 0.01, 'usc (PY)');
  near(r.headline.amount, 83496.63, 0.01, 'net (PY)');
});
t('REV-JA married two incomes 58,200 + 38,200: couple tax before credits EUR 19,960', () => {
  const r = calc({ salary: 58200, status: 'married2', spouseSalary: 38200 });
  near(line(r, 'gross_tax'), 19960, 0.01, 'gross tax');
});
t('REV-MR Jim, married one income, 65-69, two children, EUR 38,000: income tax EUR 340 (marginal relief)', () => {
  const r = calc({ salary: 38000, status: 'married1', age: '65to69', children: 2 });
  near(line(r, 'tax_credits'), 6865, 0.01, 'credits'); near(line(r, 'income_tax'), 340, 0.01, 'tax');
  near(r.headline.amount, 35335.93, 0.01, 'net (PY: 38,000 - 340 - USC 656.82 - PRSI 1,667.25)');
});
t('REV-USC examples: 25k 319.82, 50k 1,016.82, 50k medical card 819.82, age 75 on 75k 2,014.62', () => {
  near(usc(25000, false), 319.82, 0.01, '25k'); near(line(calc({ medicalCard: true }), 'usc'), 819.82, 0.01, 'medical card');
  near(line(calc({ salary: 75000, age: '70plus' }), 'usc'), 2014.62, 0.01, '75k over 70');
  near(usc(13000, false), 0, 0, 'at exemption limit'); near(usc(13000.01, false), 60.06 + (13000.01 - 12012) * 0.02, 0.001, 'just above');
});
t('DSP PRSI credit example EUR 377 a week -> EUR 8.57 a week at 4.35%; yearly blended EUR 452.71 (PY)', () => {
  near(0.0435 * 377 - prsiCreditWeekly(377), 8.57, 0.01, 'weekly'); near(line(calc({ salary: 377 * 52 }), 'prsi'), 452.7055, 0.01, 'yearly');
  near(line(calc({ salary: 20000 }), 'prsi'), 536.08, 0.01, '20k (PY)'); near(line(calc({ salary: 352 * 52 }), 'prsi'), 0, 0, 'EUR 352 a week exempt');
});
t('PY single EUR 60,000, age 40-49, 10% pension: tax 8,050 (relief 2,400), net 42,000.68', () => {
  const r = calc({ salary: 60000, age: '40s', pension: 10 });
  near(line(r, 'income_tax'), 8050, 0.01, 'tax'); near(line(r, 'pension_relief'), 2400, 0.01, 'relief'); near(line(r, 'pension'), 6000, 0.01, 'pension');
  near(r.headline.amount, 42000.68, 0.01, 'net');
});
t('PY under 30, EUR 40,000, 20% pension: relief capped at 15% (EUR 6,000), net 26,978.18', () => {
  const r = calc({ salary: 40000, age: 'u30', pension: 20 });
  near(line(r, 'taxable_income'), 34000, 0.01, 'taxable'); near(r.headline.amount, 26978.18, 0.01, 'net');
});
t('PY very high single EUR 250,000: tax 86,450, USC 16,014.62, PRSI 10,968.75, net 136,566.63; marginal 52.375%', () => {
  const r = calc({ salary: 250000 });
  near(r.headline.amount, 136566.63, 0.01, 'net'); near(r.marginalRate, 0.40 + 0.08 + 0.043875, 0.0001, 'marginal');
});
t('PY married one income EUR 70,000 with home carer credit: tax 8,475, net 56,836.93', () => {
  const r = calc({ salary: 70000, status: 'married1', homeCarer: true });
  near(line(r, 'income_tax'), 8475, 0.01, 'tax'); near(r.headline.amount, 56836.93, 0.01, 'net');
});
t('PY age 70+, single EUR 40,000: age credit, reduced USC 619.82, no PRSI, net 35,875.18', () => {
  const r = calc({ salary: 40000, age: '70plus' });
  near(line(r, 'income_tax'), 3505, 0.01, 'tax'); near(line(r, 'usc'), 619.82, 0.01, 'usc'); near(line(r, 'prsi'), 0, 0, 'prsi');
  near(r.headline.amount, 35875.18, 0.01, 'net');
});
t('PY low EUR 12,000: no tax, no USC, no PRSI', () => { const r = calc({ salary: 12000 }); near(r.headline.amount, 12000, 0.001, 'net'); });
t('PY auto-enrolment EUR 45,000: 1.5% = 675 taken from net pay, net 36,733.81', () => {
  const r = calc({ salary: 45000, autoEnrol: true }); near(line(r, 'auto_enrol'), 675, 0.001, 'ae'); near(r.headline.amount, 36733.805, 0.01, 'net');
});
t('PY employer PRSI: 50k blended 11.4%/11.55% = 5,718.75; 25k (EUR 481 a week) 9.15%/9.30% = 2,296.88', () => {
  near(line(calc({}), 'employer_prsi'), 5718.75, 0.01, '50k'); near(line(calc({ salary: 25000 }), 'employer_prsi'), 2296.875, 0.01, '25k');
});
t('Blank and zero inputs give a friendly message, never throw', () => {
  for (const s of ['', 0, -5, 'abc']) { const r = calculate({ salary: s }); assert.equal(r.headline.display.text, '–'); assert.match(r.summary, /Enter/); }
  const r = calculate({ salary: 30000, status: 'weird', age: 'x', pension: '', rent: '', children: '' }); assert.ok(Number.isFinite(r.headline.amount));
});

console.log(`${pass} passed`);
