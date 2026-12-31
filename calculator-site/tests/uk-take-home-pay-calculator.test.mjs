// Tests for engines/uk-take-home-pay-calculator.js (2026/27).
// Expected values come ONLY from official sources or an independent calculator, never from the engine.
// Tolerances:
//  - LTT = listentotaxman.com 2026/27 results (pages read 2026-12-31). LTT uses the PAYE-table allowance of
//    £12,579 for 1257L (code number x10 + 9); the engine uses the statutory £12,570. So income tax and net pay
//    may differ by up to £9 x top rate (£4.05). NI and employer NI are compared to the penny (£0.01).
//  - gov.scot = Scottish Government "Scottish Income Tax 2026 to 2027: technical factsheet", Table 2, which
//    publishes take-home differences vs rest of UK rounded to whole pounds: tolerance £1.
//  - GOV.UK student loan examples are monthly payroll figures rounded down to whole pounds; engine annual/12 is
//    floored and must match exactly (monthly thresholds are annual/12, so tiny differences can arise: tolerance £1).
import assert from 'node:assert/strict';
import { calculate, computeTakeHome } from '../engines/uk-take-home-pay-calculator.js';

let passed = 0;
const near = (actual, expected, tol, msg) => {
  assert.ok(Math.abs(actual - expected) <= tol + 1e-9, `${msg}: expected ${expected} ±${tol}, got ${actual}`);
};
const line = (res, id) => (res.lines.find((l) => l.id === id) || { amount: 0 }).amount;
function test(name, fn) { fn(); passed += 1; console.log('PASS', name); }

const LTT = 'https://www.listentotaxman.com/<salary>?yr=2026&ingr=&time=1&age=0&add=0&pension=&plan=&region=0&nopay=0&vw=yr';
const ruk = (salary, extra = {}) => calculate({ salary, region: 'ruk', pension: 0, pensionType: 'netpay', plan: 'none', postgrad: false, taxCode: '', codeNumber: 1257, overSPA: false, ...extra });

// [salary, LTT income tax, LTT NI, LTT net wage, LTT employer NI]  source: LTT (URL pattern above, salary substituted)
const lttCases = [
  [15000, 484.20, 194.40, 14321.40, 1500],
  [30000, 3484.20, 1394.40, 25121.40, 3750],
  [45000, 6484.20, 2594.40, 35921.40, 6000],
  [60000, 11428.40, 3210.60, 45361, 8250],
  [100000, 27428.40, 4010.60, 68561, 14250],
  [110000, 33428.40, 4210.60, 72361, 15750],
  [125140, 42512.40, 4513.40, 78114.20, 18021],
  [150000, 53703, 5010.60, 91286.40, 21750],
];
for (const [s, tax, ni, net, er] of lttCases) {
  test(`rUK £${s}: tax/NI/net/employer NI vs listentotaxman (${LTT.replace('<salary>', s)})`, () => {
    const r = ruk(s);
    near(line(r, 'income_tax'), tax, 4.05, 'income tax');
    near(line(r, 'ni'), ni, 0.01, 'NI');
    near(r.headline.amount, net, 4.05, 'take-home');
    near(line(r, 'employer_ni'), er, 0.01, 'employer NI');
  });
}

test('£150,000: personal allowance fully withdrawn, tax exact (LTT shows £0 allowance, £53,703 tax)', () => {
  const r = ruk(150000);
  assert.equal(line(r, 'allowance'), 0);
  near(line(r, 'income_tax'), 53703, 0.01, 'income tax');
});

test('£110,000: tapered allowance £7,570 (GOV.UK: £1 per £2 over £100,000; LTT shows PAYE £7,579 = £7,570 + 9)', () => {
  near(line(ruk(110000), 'allowance'), 7570, 0.01, 'allowance');
});

// Scotland: gov.scot technical factsheet 2026-27, Table 2 "Position relative to the rest of the UK"
// https://www.gov.scot/publications/scottish-income-tax-technical-factsheet/
const scot = { 15000: 24, 20000: 40, 25782: 40, 31136: 24, 35000: -15, 40000: -65, 45000: -396, 50000: -1496, 60000: -1750, 80000: -2300, 100000: -3300, 130000: -5331, 800000: -25431 };
for (const [s, diff] of Object.entries(scot)) {
  test(`Scotland £${s}: take-home vs rest of UK = ${diff} (gov.scot factsheet Table 2)`, () => {
    const a = calculate({ salary: +s, region: 'scotland', pension: 0, plan: 'none' }).headline.amount;
    const b = ruk(+s).headline.amount;
    near(a - b, diff, 1, 'Scotland minus rUK');
  });
}

test('Scotland £50,000: tax worked by hand from HMRC Scottish bands (19% 3,967; 20% 12,989; 21% 14,136; 42% 6,338 = £8,982.05)', () => {
  // https://www.gov.uk/guidance/rates-and-thresholds-for-employers-2026-to-2027 (Scottish bands on taxable pay)
  const r = calculate({ salary: 50000, region: 'scotland', pension: 0, plan: 'none' });
  near(line(r, 'income_tax'), 3967 * 0.19 + 12989 * 0.20 + 14136 * 0.21 + 6338 * 0.42, 0.01, 'Scottish tax');
  near(line(r, 'ni'), 2994.40, 0.01, 'NI same as rUK (8% of 37,430)');
});

// Student loans: GOV.UK "Repaying your student loan - what you pay" worked examples (monthly, rounded down)
// https://www.gov.uk/repaying-your-student-loan/what-you-pay
const monthly = (r, ids) => Math.floor(ids.reduce((t, id) => t + line(r, id), 0) / 12);
test('GOV.UK Plan 1 example: £2,750/month -> £45/month', () => {
  near(monthly(ruk(33000, { plan: 'plan1' }), ['student_loan']), 45, 1, 'Plan 1 monthly');
});
test('GOV.UK Plan 4 example: £3,000/month -> £16/month', () => {
  near(monthly(ruk(36000, { plan: 'plan4' }), ['student_loan']), 16, 1, 'Plan 4 monthly');
});
test('GOV.UK Plan 1 + Plan 2 example: £3,200/month -> £86/month in total', () => {
  near(monthly(ruk(38400, { plan: 'plan1_2' }), ['student_loan']), 86, 1, 'Plan 1+2 monthly');
});
test('GOV.UK Postgraduate + Plan 2 example: £2,500/month -> £45 + £4.68 = £49/month', () => {
  const r = ruk(30000, { plan: 'plan2', postgrad: true });
  near(line(r, 'postgrad_loan') / 12, 45, 0.01, 'PG monthly');
  near(line(r, 'student_loan') / 12, 4.68, 0.08, 'Plan 2 monthly (GOV.UK uses rounded monthly threshold £2,448)');
  near(monthly(r, ['student_loan', 'postgrad_loan']), 49, 0, 'total monthly');
});

// Salary sacrifice: pay is reduced before tax, NI and student loan, so take-home at £40,000 with 5% sacrifice
// equals LTT's net wage at £38,000 (£30,881.40), tolerance £4.05 (allowance difference).
test('£40,000 with 5% salary sacrifice = LTT net wage on £38,000', () => {
  const r = ruk(40000, { pension: 5, pensionType: 'sacrifice' });
  near(r.headline.amount, 30881.40, 4.05, 'take-home');
  near(line(r, 'ni'), 2034.40, 0.01, 'NI on £38,000 (LTT)');
});
test('£40,000 with 5% net pay pension: tax as LTT £38,000 (£5,084.20), NI as LTT £40,000 (£2,194.40)', () => {
  const r = ruk(40000, { pension: 5, pensionType: 'netpay' });
  near(line(r, 'income_tax'), 5084.20, 4.05, 'tax');
  near(line(r, 'ni'), 2194.40, 0.01, 'NI');
  near(r.headline.amount, 40000 - 5084.20 - 2194.40 - 2000, 4.05, 'take-home');
});
test('£110,000 with 5% salary sacrifice = LTT net wage on £104,500 (£70,271)', () => {
  near(ruk(110000, { pension: 5, pensionType: 'sacrifice' }).headline.amount, 70271, 4.05, 'take-home');
});

// Relief at source, hand-worked from GOV.UK rules: you pay 80%; band limits extend by the gross contribution.
test('£60,000, 5% relief at source: pay £2,400, basic band £40,700 -> tax £10,832 (hand calc)', () => {
  const r = ruk(60000, { pension: 5, pensionType: 'ras' });
  near(line(r, 'pension'), 2400, 0.01, 'net contribution');
  near(line(r, 'income_tax'), 40700 * 0.2 + (47430 - 40700) * 0.4, 0.01, 'tax with extended band');
});

// State Pension age: GOV.UK says employees stop paying NI; HMRC category C employee rate is "Nil", employer 15%.
test('Over State Pension age at £30,000: no employee NI, employer NI £3,750 (HMRC category C), tax as LTT', () => {
  const r = ruk(30000, { overSPA: true });
  assert.equal(line(r, 'ni'), 0);
  near(line(r, 'employer_ni'), 3750, 0.01, 'employer NI');
  near(line(r, 'income_tax'), 3484.20, 4.05, 'tax');
});

// Tax codes, from GOV.UK "What your tax code means" and "K in your tax code".
test('BR code at £40,000: all pay at 20% = £8,000 (GOV.UK: BR = all income taxed at basic rate)', () => {
  near(line(ruk(40000, { taxCode: 'BR' }), 'income_tax'), 8000, 0.01, 'BR');
});
test('0T at £40,000: no allowance -> 20% x 37,700 + 40% x 2,300 = £8,460', () => {
  near(line(ruk(40000, { taxCode: '0T' }), 'income_tax'), 8460, 0.01, '0T');
});
test('K100 at £40,000: £1,000 added to taxable pay -> 7,540 + 40% x 3,300 = £8,860', () => {
  near(line(ruk(40000, { taxCode: 'K', codeNumber: 100 }), 'income_tax'), 8860, 0.01, 'K100');
});
test('K code half-pay limit (GOV.UK: no more than half of pre-tax pay): K5000 on £20,000 -> £10,000', () => {
  near(line(ruk(20000, { taxCode: 'K', codeNumber: 5000 }), 'income_tax'), 10000, 0.01, 'K cap');
});
test('Raw code strings: S1257L uses Scottish bands; D0 = 40%; SD0 = 21%; 1100L = £11,000 allowance; NT = no tax', () => {
  const sc = computeTakeHome({ salary: 50000, region: 'ruk', taxCode: 'S1257L' });
  near(sc.incomeTax, 8982.05, 0.01, 'S1257L');
  near(computeTakeHome({ salary: 40000, taxCode: 'D0' }).incomeTax, 16000, 0.01, 'D0');
  near(computeTakeHome({ salary: 40000, taxCode: 'SD0' }).incomeTax, 8400, 0.01, 'SD0');
  near(computeTakeHome({ salary: 30000, taxCode: '1100L' }).incomeTax, 3800, 0.01, '1100L');
  assert.equal(computeTakeHome({ salary: 30000, taxCode: 'NT' }).incomeTax, 0);
});

test('Result shape follows CONTRACT.md', () => {
  const r = ruk(35000);
  assert.equal(typeof r.headline.amount, 'number');
  assert.equal(r.gross, 35000);
  assert.ok(r.lines.every((l) => l.amount >= 0 && ['tax', 'social', 'pension', 'loan', 'other', 'info'].includes(l.kind)));
  near(r.marginalRate, 0.28, 0.001, 'marginal rate 20% + 8%');
  assert.ok(typeof r.summary === 'string' && r.summary.includes('£'));
});

test('Scotland £50,000, 5% relief at source: extra relief 22% x £2,500 = £550 (GOV.UK: Scottish higher-rate taxpayers claim 22%)', () => {
  // https://www.gov.uk/tax-on-your-private-pension/pension-tax-relief
  const r = calculate({ salary: 50000, region: 'scotland', pension: 5, pensionType: 'ras', plan: 'none' });
  near(line(r, 'income_tax'), 8982.05 - 550, 0.01, 'tax');
  near(line(r, 'pension'), 2000, 0.01, 'you pay 80%');
});
test('Scotland £15,000, 5% relief at source: starter-rate taxpayer keeps 20% relief, no tax change (GOV.UK)', () => {
  const r = calculate({ salary: 15000, region: 'scotland', pension: 5, pensionType: 'ras', plan: 'none' });
  near(line(r, 'income_tax'), 2430 * 0.19, 0.01, 'tax unchanged');
});

console.log(`${passed} tests passed`);
