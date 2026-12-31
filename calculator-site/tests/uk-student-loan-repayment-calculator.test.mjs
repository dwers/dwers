// Tests for engines/uk-student-loan-repayment-calculator.js (2026/27).
// Sources:
//  GOV.UK "Repaying your student loan - what you pay" https://www.gov.uk/repaying-your-student-loan/what-you-pay
//    (thresholds, 9%/6% rates, monthly worked examples rounded down to whole pounds -> tolerance £1 per month)
//  HMRC "Rates and thresholds for employers 2026 to 2027" https://www.gov.uk/guidance/rates-and-thresholds-for-employers-2026-to-2027
//  GOV.UK "When your student loan gets written off" https://www.gov.uk/repaying-your-student-loan/when-your-student-loan-gets-written-off-or-cancelled
//  Payoff checks use the standard closed-form loan amortisation formula n = -ln(1 - rB/P)/ln(1 + r), computed here
//  independently of the engine's month-by-month loop (tolerance 1 month / £150 total because the loop rounds to whole months).
import assert from 'node:assert/strict';
import { calculate, plan2Interest } from '../engines/uk-student-loan-repayment-calculator.js';

let passed = 0;
const near = (a, e, tol, msg) => assert.ok(Math.abs(a - e) <= tol + 1e-9, `${msg}: expected ${e} ±${tol}, got ${a}`);
const line = (res, id) => (res.lines.find((l) => l.id === id) || { amount: 0 }).amount;
function test(name, fn) { fn(); passed += 1; console.log('PASS', name); }
const run = (income, extra = {}) => calculate({ income, plan: 'plan2', postgrad: false, balance: 0, pgBalance: 0, interest: 0, firstYear: 2022, ...extra });

test('GOV.UK example Plan 1: £33,000 (£2,750/month) -> £45 a month', () => {
  near(Math.floor(run(33000, { plan: 'plan1' }).headline.amount / 12), 45, 1, 'monthly');
});
test('GOV.UK example Plan 4: £36,000 (£3,000/month) -> £16 a month', () => {
  near(Math.floor(run(36000, { plan: 'plan4' }).headline.amount / 12), 16, 1, 'monthly');
});
test('GOV.UK example Plan 1 + Plan 2: £3,200/month -> £86 a month, Plan 1 share capped at £18', () => {
  const r = run(38400, { plan: 'plan1_2' });
  near(Math.floor(r.headline.amount / 12), 86, 1, 'monthly total');
  near(Math.floor(line(r, 'plan1') / 12), 18, 1, 'Plan 1 share');
  near(Math.floor(line(r, 'plan2') / 12), 68, 1, 'Plan 2 share');
});
test('GOV.UK example Postgraduate + Plan 2: £2,500/month -> £49 a month', () => {
  const r = run(30000, { plan: 'plan2', postgrad: true });
  near(Math.floor(r.headline.amount / 12), 49, 1, 'monthly');
  near(line(r, 'postgrad') / 12, 45, 0.01, 'PG part £45');
});
// Annual figures from HMRC 2026/27 thresholds (Plan 1 £26,900, Plan 2 £29,385, Plan 4 £33,795, Plan 5 £25,000, PG £21,000)
test('£45,000 on each plan, from HMRC thresholds: P1 £1,629, P2 £1,405.35, P4 £1,008.45, P5 £1,800, PG £1,440', () => {
  near(run(45000, { plan: 'plan1' }).headline.amount, 0.09 * (45000 - 26900), 0.01, 'Plan 1');
  near(run(45000, { plan: 'plan2' }).headline.amount, 0.09 * (45000 - 29385), 0.01, 'Plan 2');
  near(run(45000, { plan: 'plan4' }).headline.amount, 0.09 * (45000 - 33795), 0.01, 'Plan 4');
  near(run(45000, { plan: 'plan5' }).headline.amount, 0.09 * (45000 - 25000), 0.01, 'Plan 5');
  near(run(45000, { plan: 'none', postgrad: true }).headline.amount, 0.06 * (45000 - 21000), 0.01, 'PG');
});
test('Below threshold: £24,000 on Plan 2 repays nothing', () => {
  assert.equal(run(24000).headline.amount, 0);
});
test('Very high income £150,000 on Plan 2 + PG: 9% x 120,615 + 6% x 129,000 = £18,595.35', () => {
  near(run(150000, { postgrad: true }).headline.amount, 0.09 * 120615 + 0.06 * 129000, 0.01, 'total');
});
test('GOV.UK Plan 2 interest: 4.1% at £29,385 or less, 6% at £52,885 or more', () => {
  near(plan2Interest(25000), 0.041, 1e-12, 'low');
  near(plan2Interest(29385), 0.041, 1e-12, 'threshold');
  near(plan2Interest(60000), 0.06, 1e-12, 'high');
  assert.ok(plan2Interest(40000) > 0.041 && plan2Interest(40000) < 0.06);
});
test('Payoff: Plan 1, £10,000 at 4.1%, income £45,000 (£1,629/yr) -> about 85 months, total ~£11,539 (amortisation formula)', () => {
  const P = 1629 / 12; const r = 0.041 / 12; const B = 10000;
  const n = -Math.log(1 - (r * B) / P) / Math.log(1 + r);
  const res = run(45000, { plan: 'plan1', balance: B, firstYear: 2015 });
  near(line(res, 'plan1_total'), n * P, 150, 'total repaid');
  const note = res.notes.find((s) => s.startsWith('Plan 1: at this income you would clear'));
  const years = Number(note.match(/about ([\d.]+) years/)[1]);
  near(years * 12, n, 1.5, 'months to clear');
});
test('Write-off: Plan 2, £50,000 at income £30,000, first repaid 2022 -> written off April 2052 (GOV.UK: 30 years)', () => {
  const res = run(30000, { balance: 50000, firstYear: 2022 });
  assert.ok(line(res, 'plan2_written_off') > 0);
  assert.ok(res.notes.some((s) => s.includes('April 2052')));
  // 26 years x 12 months of 9% x (30,000 - 29,385) / 12 = £1,439.10 repaid in total
  near(line(res, 'plan2_total'), 0.09 * 615 * 26, 0.01, 'repaid before write-off');
});
test('Write-off terms: Plan 5 = 40 years, Plan 1 = 25 years after first April due', () => {
  assert.ok(run(26000, { plan: 'plan5', balance: 60000, firstYear: 2027 }).notes.some((s) => s.includes('April 2067')));
  assert.ok(run(27000, { plan: 'plan1', balance: 30000, firstYear: 2010 }).notes.some((s) => s.includes('April 2035')));
});
test('Custom interest rate is used when entered (0% loan of £9,000 at £1,800/yr repays in 5 years)', () => {
  const res = run(45000, { plan: 'plan5', balance: 9000, interest: 0.0001 });
  near(line(res, 'plan5_total'), 9000, 10, 'total');
});

// Independent source: Save the Student "Student loan repayments" tables (2026/27 thresholds), read 2026-12-31
// https://www.savethestudent.org/student-finance/student-loan-repayments.html
// Monthly figures there are rounded to the nearest pound: tolerance £1.
const sts = {
  plan1: [[30000, 23], [40000, 98], [60000, 248], [100000, 548]],
  plan2: [[30000, 5], [40000, 80], [60000, 230], [100000, 530]],
  plan4: [[40000, 47], [60000, 197], [100000, 497]],
  plan5: [[30000, 38], [40000, 113], [60000, 263], [100000, 563]],
};
for (const [plan, rows] of Object.entries(sts)) {
  test(`Save the Student ${plan} monthly table (${rows.map((r) => r[0]).join(', ')})`, () => {
    for (const [inc, m] of rows) near(run(inc, { plan }).headline.amount / 12, m, 1, `${plan} £${inc}`);
  });
}
test('Save the Student annual examples: P1 £31,900 -> £450, P2 £33,385 -> £360, P4 £38,795 -> £450, P5 £30,000 -> £450', () => {
  near(run(31900, { plan: 'plan1' }).headline.amount, 450, 0.01, 'P1');
  near(run(33385, { plan: 'plan2' }).headline.amount, 360, 0.01, 'P2');
  near(run(38795, { plan: 'plan4' }).headline.amount, 450, 0.01, 'P4');
  near(run(30000, { plan: 'plan5' }).headline.amount, 450, 0.01, 'P5');
});

console.log(`${passed} tests passed`);
