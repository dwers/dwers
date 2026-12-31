// Tests for engines/us-overtime-pay-calculator.js. Run: node tests/us-overtime-pay-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [OTFAQ] IRS FAQs on qualified overtime compensation https://www.irs.gov/node/154641 - only the FLSA-required "half" of time-and-a-half
//          qualifies; with double time, only the one-half portion relied on to meet the FLSA counts.
//  [OBBBA] https://www.irs.gov/newsroom/one-big-beautiful-bill-act-tax-deductions-for-working-americans-and-seniors - cap $12,500 ($25,000 joint),
//          phase-out above $150,000 ($300,000 joint) MAGI.
//  [S1A]   Schedule 1-A lines 21-27 https://www.irs.gov/pub/irs-dft/f1040s1a--dft.pdf - minus $100 per full $1,000 above the threshold.
//  [RP2027] Rev. Proc. 2026-35 brackets/standard deduction https://www.irs.gov/pub/irs-drop/rp-26-35.pdf ; [RP2026] Rev. Proc. 2025-32.
// No independent overtime-deduction calculator with results in page text was found; expected values are hand calculations
// from the rules above (shown in each comment). Tolerance $0.01.
import assert from 'node:assert/strict';
import { calculate } from '../engines/us-overtime-pay-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b}`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: 0 }).amount;
const ot = (o) => calculate({ regularHours: 40, multiplier: '1.5', periods: 52, year: '2027', filing: 'single', otherIncome: 0, ...o });

t('$30/h, 40 + 10 OT hours weekly at 1.5x: gross 85,800, premium = qualified = 7,800 [OTFAQ]', () => {
  // regular 30x40x52 = 62,400; OT 30x1.5x10x52 = 23,400; premium 30x0.5x10x52 = 7,800
  const r = ot({ rate: 30, overtimeHours: 10 });
  near(r.headline.amount, 85800, 0.01, 'gross'); near(line(r, 'overtime_premium'), 7800, 0.01, 'premium');
  near(line(r, 'qualified_overtime'), 7800, 0.01, 'qualified'); near(line(r, 'overtime_deduction'), 7800, 0.01, 'deduction');
});
t('Same, 2027 single: tax saving = 7,800 x 22% = 1,716 (taxable 69,200 and 61,400 both in 22% band) [RP2027]', () => {
  near(line(ot({ rate: 30, overtimeHours: 10 }), 'tax_saving'), 1716, 0.01, 'saving');
});
t('Double time: premium 15,600 but only the half-time 7,800 qualifies [OTFAQ]', () => {
  const r = ot({ rate: 30, overtimeHours: 10, multiplier: '2' });
  near(r.headline.amount, 62400 + 31200, 0.01, 'gross'); near(line(r, 'overtime_premium'), 15600, 0.01, 'premium');
  near(line(r, 'qualified_overtime'), 7800, 0.01, 'qualified');
});
t('Cap: $40/h, 20 OT h/week -> gross 145,600 (under 150,000), qualified 20,800, single deduction capped at 12,500 [OBBBA]', () => {
  const r = ot({ rate: 40, overtimeHours: 20 });
  near(r.headline.amount, 145600, 0.01, 'gross');
  near(line(r, 'qualified_overtime'), 20800, 0.01, 'qualified'); near(line(r, 'overtime_deduction'), 12500, 0.01, 'deduction');
});
t('Joint cap 25,000: same pay, married filing jointly -> deduction 20,800 [OBBBA]', () => {
  near(line(ot({ rate: 40, overtimeHours: 20, filing: 'married' }), 'overtime_deduction'), 20800, 0.01, 'deduction');
});
t('$50/h, 15 OT: gross 162,500 -> capped 12,500 minus 100 x 12 = 11,300 [S1A lines 21-27]', () => {
  near(line(ot({ rate: 50, overtimeHours: 15 }), 'overtime_deduction'), 11300, 0.01, 'deduction');
});
t('Phase-out: $60/h, 15 OT -> gross 195,000; 12,500 - 100 x 45 = 8,000; saving 8,000 x 24% = 1,920 [S1A, RP2027]', () => {
  const r = ot({ rate: 60, overtimeHours: 15 });
  near(r.headline.amount, 195000, 0.01, 'gross'); near(line(r, 'overtime_deduction'), 8000, 0.01, 'deduction');
  near(line(r, 'tax_saving'), 1920, 0.01, 'saving');
});
t('Phase-out rounds down to full $1,000: MAGI 150,999 single loses nothing [S1A line 25]', () => {
  // rate 20, 40 h, OT so that gross = 150,999 is awkward; use other income instead: gross 20x40x52 + 20x1.5x5x52 = 49,400; other 101,599
  const r = ot({ rate: 20, overtimeHours: 5, otherIncome: 101599 });
  near(line(r, 'overtime_deduction'), 2600, 0.01, 'deduction');
  const r2 = ot({ rate: 20, overtimeHours: 5, otherIncome: 101600 }); // MAGI 151,000 -> minus $100
  near(line(r2, 'overtime_deduction'), 2500, 0.01, 'deduction');
});
t('Biweekly periods: $22/h, 80 regular + 12 OT hours, 26 periods, 2026 single: 12% band saving [RP2026]', () => {
  // regular 22x80x26 = 45,760; OT 22x1.5x12x26 = 10,296; qualified 22x0.5x12x26 = 3,432; taxable 56,056-16,100 = 39,956 (12% band) -> 411.84
  const r = calculate({ rate: 22, regularHours: 80, overtimeHours: 12, multiplier: '1.5', periods: 26, year: '2026', filing: 'single', otherIncome: 0 });
  near(r.headline.amount, 56056, 0.01, 'gross'); near(line(r, 'tax_saving'), 411.84, 0.01, 'saving');
});
console.log(`${pass} passed`);
