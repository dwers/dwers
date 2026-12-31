// Tests for engines/us-self-employment-tax-calculator.js. Run: node tests/us-self-employment-tax-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [SE]     IRS Schedule SE (Form 1040) 2026 lines 4a-13 https://www.irs.gov/pub/irs-pdf/f1040sse.pdf (92.35%, $400 test, 12.4% up to base less W-2 SS wages, 2.9%, 50%)
//  [SSA]    Wage base 2026 $184,500, 2027 $192,300 https://www.ssa.gov/OACT/COLA/cbb.html
//  [ADMT]   Additional Medicare Tax: 0.9% over $200,000 single/HoH, $250,000 joint; SE threshold reduced by wages https://www.irs.gov/ADMTfaqs
//  [TAXACT] TaxAct (independent), 2026 example: $60,000 profit -> $55,410, $6,870.84 + $1,606.89 = $8,477.73, deduction ~ $4,239 https://blog.taxact.com/self-employment-tax-rate-2026/
//  [RP2026]/[RP2027] Rev. Procs 2025-32 / 2026-35 (brackets, standard deduction, section 199A thresholds); [P1040] 2026 Tax Table method.
// Tolerance $0.01 (Schedule SE lines are not rounded here); income tax via the Tax Table is whole dollars.
import assert from 'node:assert/strict';
import { calculate } from '../engines/us-self-employment-tax-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b}`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: 0 }).amount;
const se = (o) => calculate({ year: '2026', filing: 'single', w2: 0, otherIncome: 0, sstb: false, ...o });

t('2026 $60,000 profit: 55,410 / 6,870.84 / 1,606.89 / 8,477.73, deduction 4,238.87 [TAXACT, SE]', () => {
  const r = se({ profit: 60000 });
  near(line(r, 'net_earnings'), 55410, 0.01, 'nese'); near(line(r, 'se_social_security'), 6870.84, 0.01, 'ss');
  near(line(r, 'se_medicare'), 1606.89, 0.01, 'med'); near(r.headline.amount, 8477.73, 0.01, 'se tax');
  near(line(r, 'half_se_deduction'), 4238.865, 0.01, 'deduction');
});
t('2027 $60,000 profit single: income tax 3,503 and quarterly 2,995.18 (hand: Schedule SE, 199A, Tax Table method) [SE, RP2027]', () => {
  // AGI 60,000 - 4,238.865 = 55,761.135; minus std 16,600 = 39,161.135; QBI ded = min(20% x 55,761.135, 20% x 39,161.135) = 7,832.227
  // taxable 31,328.91 -> Tax Table row 31,300-31,350, midpoint 31,325: 1,280 + 12% x 18,525 = 3,503; quarterly (8,477.73 + 3,503) / 4
  const r = se({ profit: 60000, year: '2027' });
  near(line(r, 'qbi_deduction'), 7832.227, 0.01, 'qbi'); assert.equal(line(r, 'income_tax_on_profit'), 3503);
  near(line(r, 'quarterly_payment'), 2995.1825, 0.01, 'quarterly');
});
t('2026 $300,000 profit, no wages: SS capped 184,500 x 12.4% = 22,878; Medicare 8,034.45; Additional Medicare 693.45 [SE, SSA, ADMT, TAXACT]', () => {
  const r = se({ profit: 300000 });
  near(line(r, 'se_social_security'), 22878, 0.01, 'ss'); near(line(r, 'se_medicare'), 8034.45, 0.01, 'med');
  near(line(r, 'additional_medicare'), 693.45, 0.01, 'addl'); near(r.headline.amount, 22878 + 8034.45 + 693.45, 0.01, 'total');
});
t('2026 W-2 wages $150,000 leave 34,500 of base [TAXACT ex. 3]: $100,000 profit -> SS 34,500 x 12.4% = 4,278', () => {
  near(line(se({ profit: 100000, w2: 150000 }), 'se_social_security'), 4278, 0.01, 'ss');
});
t('2027 $200,000 profit + $150,000 wages: SS (192,300-150,000) x 12.4% = 5,245.20; Medicare 5,356.30; Addl 0.9% x (184,700 - 50,000) = 1,212.30', () => {
  const r = se({ profit: 200000, w2: 150000, year: '2027' });
  near(line(r, 'se_social_security'), 5245.2, 0.01, 'ss'); near(line(r, 'se_medicare'), 5356.3, 0.01, 'med');
  near(line(r, 'additional_medicare'), 1212.3, 0.01, 'addl');
});
t('Joint return Additional Medicare threshold $250,000: 2027 MFJ $300,000 profit -> 0.9% x (277,050 - 250,000) = 243.45 [ADMT]', () => {
  near(line(se({ profit: 300000, year: '2027', filing: 'married' }), 'additional_medicare'), 243.45, 0.01, 'addl');
});
t('$400 profit -> net earnings 369.40 under $400, no SE tax [SE line 4c]', () => {
  const r = se({ profit: 400 }); assert.equal(r.headline.amount, 0);
});
t('$25,000 profit 2026 single: SE tax 3,532.39; QBI 20% limited by taxable income; income tax by hand', () => {
  // nese 23,087.50; SE = 23,087.50 x 15.3% = 3,532.3875; half 1,766.19; AGI 23,233.81; taxable before QBI 7,133.81
  // QBI ded = min(20% x 23,233.81 = 4,646.76, 20% x 7,133.81 = 1,426.76) = 1,426.76; taxable 5,707.05 -> row 5,700-5,750 midpoint 5,725 -> 572.50 -> 573
  const r = se({ profit: 25000 });
  near(r.headline.amount, 3532.3875, 0.01, 'se'); near(line(r, 'qbi_deduction'), 1426.7625, 0.01, 'qbi');
  assert.equal(line(r, 'income_tax_on_profit'), 573);
});
t('Section 199A phase-out, 2027 single $260,000 profit (non-SSTB, no W-2 wages paid) by hand [RP2027 s.3.28]', () => {
  // nese 240,110; SS 192,300 x 12.4% = 23,845.20; Med 6,963.19; half = 15,404.195; AGI 244,595.805; before QBI 227,995.805
  // fraction (227,995.805 - 208,300)/75,000 = 0.2626107; QBI = 244,595.805; 20% = 48,919.161 x 0.7373893 = 36,072.46
  const r = se({ profit: 260000, year: '2027' });
  near(line(r, "qbi_deduction"), 36072.46, 0.01, "qbi");
});
console.log(`${pass} passed`);
