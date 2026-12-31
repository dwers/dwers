// Tests for engines/uk-capital-gains-tax-calculator.js (2026/27).
// Sources:
//  GOV.UK "Capital Gains Tax: rates" https://www.gov.uk/capital-gains-tax/rates (two 2026/27 worked examples,
//    18%/24%, £3,000 allowance, £37,700 basic rate band) - read 2026-12-31
//  GOV.UK "Capital Gains Tax rates and allowances" https://www.gov.uk/guidance/capital-gains-tax-rates-and-allowances
//  GOV.UK "Business Asset Disposal Relief" https://www.gov.uk/business-asset-disposal-relief (18% from 6 April 2026)
//  HMRC Capital Gains Manual CG21204 https://gov.uk/hmrc-internal-manuals/capital-gains-manual/cg21204 (Scottish status ignored for the band)
//  GOV.UK "Income Tax rates and Personal Allowances" https://www.gov.uk/income-tax-rates (PA £12,570, taper)
// Tolerance: £0.01 (no rounding in the official method beyond whole-pound figures in the examples).
import assert from 'node:assert/strict';
import { calculate } from '../engines/uk-capital-gains-tax-calculator.js';

let passed = 0;
const near = (a, e, tol, msg) => assert.ok(Math.abs(a - e) <= tol + 1e-9, `${msg}: expected ${e} ±${tol}, got ${a}`);
const line = (res, id) => (res.lines.find((l) => l.id === id) || { amount: 0 }).amount;
function test(name, fn) { fn(); passed += 1; console.log('PASS', name); }
const run = (gain, income, extra = {}) => calculate({ gain, income, assetType: 'other', losses: 0, region: 'ruk', ...extra });

test('GOV.UK example 1: taxable income £20,000 (income £32,570), gains £12,600 -> £1,728', () => {
  const r = run(12600, 32570);
  near(line(r, 'taxable_income'), 20000, 0.01, 'taxable income');
  near(r.headline.amount, 1728, 0.01, 'CGT');
});
test('GOV.UK example 2: taxable income £20,000, gains £52,600 -> £17,700 at 18% + £31,900 at 24% = £10,842', () => {
  const r = run(52600, 32570);
  near(r.headline.amount, 10842, 0.01, 'CGT');
  near(line(r, 'cgt_18'), 17700 * 0.18, 0.01, '18% part');
  near(line(r, 'cgt_24'), 31900 * 0.24, 0.01, '24% part');
});
test('Same examples for residential property give the same tax (GOV.UK lists one 18%/24% rate set for 2026/27)', () => {
  near(run(12600, 32570, { assetType: 'property' }).headline.amount, 1728, 0.01, 'ex 1');
  near(run(52600, 32570, { assetType: 'property' }).headline.amount, 10842, 0.01, 'ex 2');
});
test('Gain within the £3,000 allowance: no tax', () => {
  assert.equal(run(2900, 30000).headline.amount, 0);
});
test('Higher-rate taxpayer (£60,000 income): GOV.UK "24% on your gains" -> £20,000 gain = 24% x £17,000 = £4,080', () => {
  near(run(20000, 60000).headline.amount, 4080, 0.01, 'CGT');
});
test('No other income: £40,700 gain -> £37,700 chargeable, all within basic band at 18% = £6,786', () => {
  near(run(40700, 0).headline.amount, 6786, 0.01, 'CGT');
});
test('Very high income £150,000: £100,000 gain -> 24% x £97,000 = £23,280', () => {
  near(run(100000, 150000).headline.amount, 23280, 0.01, 'CGT');
});
test('Losses come off first: £20,000 gain, £5,000 losses, taxable income £20,000 -> 18% x £12,000 = £2,160', () => {
  near(run(20000, 32570, { losses: 5000 }).headline.amount, 2160, 0.01, 'CGT');
});
test('Business Asset Disposal Relief from 6 April 2026: 18% x (£100,000 - £3,000) = £17,460', () => {
  near(run(100000, 80000, { assetType: 'badr' }).headline.amount, 17460, 0.01, 'CGT');
});
test('Scottish taxpayer uses the UK £37,700 band: income £50,000 (taxable £37,430), gain £13,270 -> £270 at 18% + £10,000 at 24% = £2,448.60', () => {
  const r = run(13270, 50000, { region: 'scotland' });
  near(r.headline.amount, 270 * 0.18 + 10000 * 0.24, 0.01, 'CGT');
  near(r.headline.amount, run(13270, 50000).headline.amount, 0.01, 'same as rest of UK');
  assert.ok(r.notes.some((n) => n.includes('Scottish')));
});
test('Tapered allowance raises taxable income: £110,000 income -> taxable £102,430, all gains at 24%', () => {
  const r = run(13000, 110000);
  near(line(r, 'taxable_income'), 102430, 0.01, 'taxable income');
  near(r.headline.amount, 2400, 0.01, 'CGT');
});

// Independent calculator: ukcapitalgainstaxcalculator.co.uk 2026/27 result pages read 2026-12-31
//   https://ukcapitalgainstaxcalculator.co.uk/cgt/20000 and https://ukcapitalgainstaxcalculator.co.uk/cgt/200000
// [gain, other income before tax, published total CGT]
const indep = [
  [20000, 20000, 3060], [20000, 35000, 3163.80], [20000, 45000, 3763.80], [20000, 55000, 4080],
  [200000, 20000, 45463.80], [200000, 35000, 46363.80], [200000, 45000, 46963.80], [200000, 55000, 47280],
];
for (const [g, inc, tax] of indep) {
  test(`Independent calculator: £${g} gain, £${inc} income -> £${tax}`, () => {
    near(run(g, inc).headline.amount, tax, 0.01, 'CGT');
  });
}

console.log(`${passed} tests passed`);
