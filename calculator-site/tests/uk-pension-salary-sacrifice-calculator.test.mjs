// Tests for engines/uk-pension-salary-sacrifice-calculator.js (2026/27).
// Expected values come from listentotaxman.com (LTT) 2026/27 results read 2026-12-31, URL pattern
//   https://www.listentotaxman.com/<salary>?yr=2026&ingr=&time=1&age=0&add=0&pension=&plan=&region=0&nopay=0&vw=yr
// for the full and the reduced (after sacrifice) salary, combined by the GOV.UK rules, or from GOV.UK/HMRC
// rates worked by hand. Differences between two LTT results are compared to £0.01 (LTT's £12,579 PAYE allowance
// cancels out); absolute take-home figures use a £4.05 tolerance (9 x top rate, see take-home tests).
import assert from 'node:assert/strict';
import { calculate } from '../engines/uk-pension-salary-sacrifice-calculator.js';

let passed = 0;
const near = (a, e, tol, msg) => assert.ok(Math.abs(a - e) <= tol + 1e-9, `${msg}: expected ${e} ±${tol}, got ${a}`);
const line = (res, id) => (res.lines.find((l) => l.id === id) || { amount: 0 }).amount;
function test(name, fn) { fn(); passed += 1; console.log('PASS', name); }
const run = (salary, extra = {}) => calculate({ salary, pension: 5, compare: 'netpay', region: 'ruk', plan: 'none', postgrad: false, employerPassesNi: false, ...extra });

// LTT figures used: net wage 38k 30,881.40; 40k 32,321.40; 57k 43,621; 60k 45,361; 104.5k 70,271; 110k 72,361.
// NI: 38k 2,034.40; 40k 2,194.40; 57k 3,150.60; 60k 3,210.60; 104.5k 4,100.60; 110k 4,210.60.
// Tax: 38k 5,084.20; 57k 10,228.40; 104.5k 30,128.40. Employer NI: 38k 4,950; 40k 5,250; 57k 7,800; 60k 8,250; 104.5k 14,925; 110k 15,750.

test('£40,000, 5% vs net pay: +£160 a year (LTT NI 40k 2,194.40 - 38k 2,034.40), employer saves £300 (5,250 - 4,950)', () => {
  const r = run(40000);
  near(r.headline.amount, 160, 0.01, 'extra take-home');
  near(line(r, 'ni_saved'), 160, 0.01, 'NI saved');
  near(line(r, 'tax_saved'), 0, 0.01, 'no extra tax relief vs net pay');
  near(line(r, 'employer_ni_saved'), 300, 0.01, 'employer NI saved');
  near(line(r, 'takehome_ss'), 30881.40, 4.05, 'take-home with sacrifice = LTT net on £38,000');
  near(line(r, 'takehome_alt'), 40000 - 5084.20 - 2194.40 - 2000, 4.05, 'net pay take-home from LTT tax(38k) and NI(40k)');
});

test('£60,000, 5% vs net pay: +£60 (LTT NI 3,210.60 - 3,150.60), employer saves £450 (8,250 - 7,800)', () => {
  const r = run(60000);
  near(r.headline.amount, 60, 0.01, 'extra take-home');
  near(line(r, 'employer_ni_saved'), 450, 0.01, 'employer NI saved');
  near(line(r, 'takehome_ss'), 43621, 4.05, 'LTT net on £57,000');
});

test('£110,000, 5% vs net pay: +£110 (LTT NI 4,210.60 - 4,100.60), employer saves £825 (15,750 - 14,925)', () => {
  const r = run(110000);
  near(r.headline.amount, 110, 0.01, 'extra take-home');
  near(line(r, 'employer_ni_saved'), 825, 0.01, 'employer NI saved');
  near(line(r, 'takehome_ss'), 70271, 4.05, 'LTT net on £104,500');
});

test('£40,000, 5% vs no pension: costs £1,440 (LTT net 40k 32,321.40 - 38k 30,881.40)', () => {
  const r = run(40000, { compare: 'none' });
  near(r.headline.amount, 1440, 0.01, 'cost');
  near(line(r, 'tax_saved'), 400, 0.01, 'tax relief 20% of £2,000');
});

test('£60,000, 5% vs no pension: costs £1,740 (LTT 45,361 - 43,621)', () => {
  near(run(60000, { compare: 'none' }).headline.amount, 1740, 0.01, 'cost');
});

test('£110,000, 5% vs no pension: costs £2,090 (LTT 72,361 - 70,271): 60% tax relief in the taper zone', () => {
  const r = run(110000, { compare: 'none' });
  near(r.headline.amount, 2090, 0.01, 'cost');
  near(line(r, 'tax_saved'), 3300, 0.01, 'tax relief (LTT tax 110k 33,428.40 - 104.5k 30,128.40)');
});

test('£60,000, 5% vs relief at source (higher-rate relief claimed): same as net pay, +£60 (GOV.UK rules, hand calc)', () => {
  const r = run(60000, { compare: 'ras' });
  near(r.headline.amount, 60, 0.01, 'extra take-home');
  near(line(r, 'pot_alt'), 3000, 0.01, 'pot equal');
});

test('Employer passes on NI saving: pot £2,000 + £300 = £2,300 at £40,000', () => {
  near(line(run(40000, { employerPassesNi: true }), 'pot_ss'), 2300, 0.01, 'pot with sacrifice');
});

test('Scotland £40,000, 5% vs net pay: still +£160 because NI is UK-wide (HMRC NI 8% x £2,000)', () => {
  near(run(40000, { region: 'scotland' }).headline.amount, 160, 0.01, 'extra take-home');
});

test('Plan 2 student loan at £40,000: sacrifice also cuts repayments by 9% x £2,000 = £180 (GOV.UK) -> +£340', () => {
  const r = run(40000, { plan: 'plan2' });
  near(line(r, 'loan_saved'), 180, 0.01, 'loan saved');
  near(r.headline.amount, 340, 0.01, 'extra take-home');
});

test('Result shape follows CONTRACT.md', () => {
  const r = run(40000);
  assert.ok(r.lines.every((l) => typeof l.amount === 'number' && l.kind));
  assert.equal(r.gross, 40000);
  assert.ok(r.summary.includes('£160'));
});

test('Non-taxpayer £12,000, 5% vs relief at source: RAS better by 20% x £600 = £120 (GOV.UK pension tax relief: provider claims 20% for non-taxpayers)', () => {
  // https://www.gov.uk/tax-on-your-private-pension/pension-tax-relief
  const r = run(12000, { compare: 'ras' });
  assert.equal(r.headline.label, 'Less take-home pay with salary sacrifice');
  near(r.headline.amount, 120, 0.01, 'RAS advantage');
  assert.ok(r.lines.every((l) => l.amount >= 0));
});

console.log(`${passed} tests passed`);
