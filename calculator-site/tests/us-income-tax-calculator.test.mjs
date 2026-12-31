// Tests for engines/us-income-tax-calculator.js. Run: node tests/us-income-tax-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [P1040]  IRS Pub 1040 (2026) Tax Table https://www.irs.gov/pub/irs-pdf/p1040.pdf (and its MFJ $25,300 example at https://www.irs.gov/publications/p1040)
//  [TRQT]   Thomson Reuters PPC, 2026 Form 1040 Quick Tax Method (independent) https://www.thomsonreuters.com/content/dam/helpandsupp/en-us/Topics/ppc/files/2026-form-1040-quick-tax-method.pdf
//  [TFC]    Tax Form Calculator (independent), 2027 single examples https://taxformcalculator.com/tax/<salary>.html
//  [RP2027] IRS Rev. Proc. 2026-35 https://www.irs.gov/pub/irs-drop/rp-26-35.pdf ; [RP2026] Rev. Proc. 2025-32 https://www.irs.gov/pub/irs-drop/rp-25-32.pdf
//  [S1A]    IRS Schedule 1-A lines 9-15, 21-27, 37-43 https://www.irs.gov/pub/irs-dft/f1040s1a--dft.pdf ; [OBBBA] https://www.irs.gov/newsroom/one-big-beautiful-bill-act-tax-deductions-for-working-americans-and-seniors
//  [S8812]  IRS Schedule 8812 (2026) lines 4-20 https://www.irs.gov/pub/irs-pdf/f1040s8.pdf
// Tolerance: Tax Table values are whole dollars (exact match); rate-schedule values within $0.05.
import assert from 'node:assert/strict';
import { calculate } from '../engines/us-income-tax-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b}`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: 0 }).amount;
const it = (o) => calculate({ year: '2026', filing: 'single', otherIncome: 0, pretax: 0, kids: 0, otherDeps: 0, overtime: 0, tips: 0, seniors: '0', deduction: 'standard', itemized: 0, withheld: 0, state: '', ...o });

// ---- Official 2026 Tax Table rows [P1040]; wages = row taxable income + standard deduction ----
t('2026 Tax Table: MFJ taxable $25,300 -> $2,543 (Pub 1040 example)', () => assert.equal(it({ wages: 25300 + 32200, filing: 'married' }).headline.amount, 2543));
t('2026 Tax Table: row 21,450-21,500 single 2,329 / MFJ 2,148 / HoH 2,223', () => {
  assert.equal(it({ wages: 21475 + 16100 }).headline.amount, 2329);
  assert.equal(it({ wages: 21475 + 32200, filing: 'married' }).headline.amount, 2148);
  assert.equal(it({ wages: 21475 + 24150, filing: 'hoh' }).headline.amount, 2223);
});
t('2026 Tax Table: row 33,900-33,950 single 3,823 / MFJ 3,575 / HoH 3,717', () => {
  assert.equal(it({ wages: 33910 + 16100 }).headline.amount, 3823);
  assert.equal(it({ wages: 33949 + 32200, filing: 'married' }).headline.amount, 3575);
  assert.equal(it({ wages: 33900 + 24150, filing: 'hoh' }).headline.amount, 3717);
});
t('2026 Tax Table: row 50,000-50,050 single 5,755 / MFJ 5,507 / HoH 5,649; row 5,000-5,050 all 503', () => {
  assert.equal(it({ wages: 50020 + 16100 }).headline.amount, 5755);
  assert.equal(it({ wages: 50000 + 32200, filing: 'married' }).headline.amount, 5507);
  assert.equal(it({ wages: 50049 + 24150, filing: 'hoh' }).headline.amount, 5649);
  assert.equal(it({ wages: 5010 + 16100 }).headline.amount, 503);
});

// ---- Independent 2026 rate formulas [TRQT] for taxable income >= $100,000 (tax = taxable x rate - subtraction) ----
t('2026 single taxable $150,000 -> 150,000 x 24% - 7,402 = 28,598 [TRQT]', () => near(it({ wages: 150000 + 16100 }).headline.amount, 28598, 0.05, 'tax'));
t('2026 HoH taxable $250,000 -> x 32% - 25,353 = 54,647 [TRQT]', () => near(it({ wages: 250000 + 24150, filing: 'hoh' }).headline.amount, 54647, 0.05, 'tax'));
t('2026 MFJ taxable $700,000 -> x 35% - 62,461.50 = 182,538.50 [TRQT]', () => near(it({ wages: 700000 + 32200, filing: 'married' }).headline.amount, 182538.5, 0.05, 'tax'));
t('2026 single taxable $700,000 -> x 37% - 44,042.75 = 214,957.25 [TRQT]; marginal 37%', () => {
  const r = it({ wages: 700000 + 16100 });
  near(r.headline.amount, 214957.25, 0.05, 'tax'); near(r.marginalRate, 0.37, 1e-9, 'marginal');
});
t('2026 MFJ taxable $120,000 -> x 22% - 10,576 = 15,824 [TRQT]', () => near(it({ wages: 120000 + 32200, filing: 'married' }).headline.amount, 15824, 0.05, 'tax'));

// ---- Independent 2027 single [TFC] (above $100,000 both use the rate schedule) ----
t('2027 single $125,000 -> 18,389.50; $250,000 -> 50,380.99; $700,000 -> 207,386.98 [TFC]', () => {
  near(it({ year: '2027', wages: 125000 }).headline.amount, 18389.5, 0.05, '125k');
  near(it({ year: '2027', wages: 250000 }).headline.amount, 50380.99, 0.05, '250k');
  near(it({ year: '2027', wages: 700000 }).headline.amount, 207386.98, 0.05, '700k');
});
t('2027 single $60,000 and $25,000: IRS Tax Table method gives $4,955 and $843 ([TFC] uses the bracket formula: $4,952 and $840)', () => {
  // taxable 43,400 -> row 43,400-43,450, midpoint 43,425: 1,280 + 12% x 30,625 = 4,955 [RP2027 brackets]
  assert.equal(it({ year: '2027', wages: 60000 }).headline.amount, 4955);
  // taxable 8,400 -> row 8,400-8,450, midpoint 8,425 x 10% = 842.50 -> 843
  assert.equal(it({ year: '2027', wages: 25000 }).headline.amount, 843);
});
t('2027 MFJ taxable $416,650 (top of 24% band) -> base 84,714 [RP2027 s.3.01]', () => near(it({ year: '2027', wages: 416650 + 33200, filing: 'married' }).headline.amount, 84714, 0.05, 'tax'));
t('2027 HoH taxable $661,350 -> base 197,360 [RP2027 s.3.01]', () => near(it({ year: '2027', wages: 661350 + 24925, filing: 'hoh' }).headline.amount, 197360, 0.05, 'tax'));

// ---- New OBBBA deductions, Schedule 1-A lines by hand ----
t('2026 single $80,000 with $8,000 qualified overtime: taxable 55,900 -> Tax Table 7,016 [S1A lines 21-27]', () => {
  // AGI 80,000 < 150,000 so full 8,000; taxable 80,000-16,100-8,000 = 55,900; row midpoint 55,925: 5,800 + 22% x 5,525 = 7,015.50 -> 7,016
  const r = it({ wages: 80000, overtime: 8000 });
  assert.equal(line(r, 'overtime_deduction'), 8000); assert.equal(r.headline.amount, 7016);
});
t('2026 MFJ $320,000, overtime $20,000, tips $10,000: each cut by $100 x 20 = $2,000 [S1A lines 9-15, 21-27]', () => {
  // taxable 320,000 - 32,200 - 18,000 - 8,000 = 261,800 -> 35,932 + 24% x 50,400 = 48,028
  const r = it({ wages: 320000, filing: 'married', overtime: 20000, tips: 10000 });
  assert.equal(line(r, 'overtime_deduction'), 18000); assert.equal(line(r, 'tips_deduction'), 8000);
  near(r.headline.amount, 48028, 0.05, 'tax');
});
t('2026 single age 65+, $90,000: extra std $2,050 and senior deduction 6,000 - 6% x 15,000 = 5,100 [RP2026 s.4.14, S1A lines 37-41]', () => {
  // taxable 90,000 - 18,150 - 5,100 = 66,750 -> midpoint 66,775: 5,800 + 22% x 16,375 = 9,402.50 -> 9,403
  const r = it({ wages: 90000, seniors: '1' });
  near(line(r, 'senior_deduction'), 5100, 1e-6, 'senior'); assert.equal(r.headline.amount, 9403);
});
t('Overtime cap $12,500 single; tips cap $25,000 [OBBBA]', () => {
  const r = it({ wages: 100000, overtime: 20000, tips: 30000 });
  assert.equal(line(r, 'overtime_deduction'), 12500); assert.equal(line(r, 'tips_deduction'), 25000);
});

// ---- Child tax credit, Schedule 8812 by hand ----
t('2026 MFJ $60,000, 2 children: tax 2,843, credit 4,400 -> 2,843 used + 1,557 refundable, net -1,557 [S8812]', () => {
  // taxable 27,800 -> midpoint 27,825: 2,480 + 12% x 3,025 = 2,843; ACTC = min(1,557, 2 x 1,700, 15% x 57,500)
  const r = it({ wages: 60000, filing: 'married', kids: 2 });
  assert.equal(line(r, 'tax_before_credits'), 2843); assert.equal(line(r, 'actc'), 1557); assert.equal(r.headline.amount, -1557);
});
t('2026 single $230,500, 1 child: excess 30,500 rounds up to 31,000, credit cut by $1,550 to $650 [S8812 lines 9-12]', () => {
  // taxable 214,400 -> 41,024 + 32% x 12,625 = 45,064; minus 650 = 44,414
  near(it({ wages: 230500, kids: 1 }).headline.amount, 44414, 0.05, 'tax');
});
t('2027 child tax credit $2,300 per child [RP2027 s.3.05]: MFJ $150,000, 3 children', () => {
  // taxable 116,800 -> 11,974 + 22% x 12,750 = 14,779; credit 6,900 -> 7,879
  near(it({ year: '2027', wages: 150000, filing: 'married', kids: 3 }).headline.amount, 7879, 0.05, 'tax');
});

console.log(`${pass} passed`);
