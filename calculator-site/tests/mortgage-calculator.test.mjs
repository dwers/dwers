// Tests for engines/mortgage-calculator.js. Run: node tests/mortgage-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [CN] Calculator.net Mortgage Calculator (independent; results are in the page text of a GET request), e.g.
//       https://www.calculator.net/mortgage-calculator.html?chouseprice=400000&cdownpayment=20&cdownpaymentunit=p&cloanterm=30&cinterestrate=6.5&printit=0&x=Calculate
//  [HPA] HelpWithMyBank.gov (OCC) PMI removal: automatic termination at 78% of original value on the original schedule, or at the midpoint
//       https://helpwithmybank.gov/help-topics/mortgages-home-equity/private-mortgage-insurance/pmi-removal.html
//  [HAND] closed-form hand calculations written out in each case (not the engine's code path).
// Tolerance: Calculator.net shows cents for payments/totals (compare within $0.005) and whole dollars in its yearly table (within $0.5).
import assert from 'node:assert/strict';
import { calculate } from '../engines/mortgage-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: 0 }).amount;
const bal = (r, year) => Number(r.table.rows[year - 1][3].replace(/[$,]/g, ''));
const run = (o) => calculate({ downPct: 20, downAmt: 0, rate: 6.5, term: '30', taxPct: 0, insurance: 0, hoa: 0, pmiRate: 0.5, taxAmt: 0, extra: 0, startMonth: '1', startYear: 2027, ...o });

const cn = [
  // [label, inputs, P&I, total interest, {year: ending balance}, url]
  ['400k, 20% down, 30y, 6.5%', { price: 400000, downPct: 20, rate: 6.5, term: '30' }, 2022.62, 408142.36, { 1: 316423, 2: 312607, 3: 308535 }], // [CN] ?chouseprice=400000&cdownpayment=20&cdownpaymentunit=p&cloanterm=30&cinterestrate=6.5
  ['350k, 10% down, 30y, 7%', { price: 350000, downPct: 10, rate: 7, term: '30' }, 2095.70, 439453.03, { 1: 311800, 2: 308369, 3: 304690 }], // [CN] ?chouseprice=350000&cdownpayment=10&cdownpaymentunit=p&cloanterm=30&cinterestrate=7
  ['750k, $150k down, 15y, 5.875%', { price: 750000, downAmt: 150000, rate: 5.875, term: '15' }, 5022.71, 304087.97, { 1: 574293, 5: 454981, 10: 260585, 15: 0 }], // [CN] ?chouseprice=750000&cdownpayment=150000&cdownpaymentunit=d&cloanterm=15&cinterestrate=5.875
  ['180k, 3.5% down, 20y, 7.25%', { price: 180000, downPct: 3.5, rate: 7.25, term: '20' }, 1372.88, 155791.94, { 1: 169687, 10: 116940, 20: 0 }], // [CN] ?chouseprice=180000&cdownpayment=3.5&cdownpaymentunit=p&cloanterm=20&cinterestrate=7.25
  ['2.5M, 25% down, 10y, 6.125%', { price: 2500000, downPct: 25, rate: 6.125, term: '10' }, 20934.24, 637108.39, { 1: 1734739, 5: 1079586, 10: 0 }], // [CN] ?chouseprice=2500000&cdownpayment=25&cdownpaymentunit=p&cloanterm=10&cinterestrate=6.125
];
for (const [label, inp, pi, ti, bals] of cn) {
  t(`Calculator.net: ${label}`, () => {
    const r = run(inp);
    near(line(r, 'principal_interest'), pi, 0.005, 'P&I');
    near(line(r, 'total_interest'), ti, 0.005, 'total interest');
    for (const [y, b] of Object.entries(bals)) near(bal(r, Number(y)), b, 0.5, `balance year ${y}`);
  });
}

t('Taxes, insurance and HOA added to the monthly payment [HAND]', () => {
  // 400,000 x 1.2% / 12 = 400.00 tax; 1,500 / 12 = 125.00 insurance; HOA 250; P&I 2,022.62 from [CN] -> 2,797.62 (20% down: no PMI)
  const r = run({ price: 400000, taxPct: 1.2, insurance: 1500, hoa: 250 });
  near(line(r, 'property_tax'), 400, 1e-9, 'tax'); near(line(r, 'home_insurance'), 125, 1e-9, 'ins'); near(line(r, 'hoa'), 250, 1e-9, 'hoa');
  near(r.headline.amount, 2022.62 + 400 + 125 + 250, 0.005, 'monthly total');
  assert.equal(line(r, 'pmi'), 0, 'no PMI at 20% down');
  const r2 = run({ price: 400000, taxPct: 1.2, taxAmt: 6000 }); near(line(r2, 'property_tax'), 500, 1e-9, 'dollar tax overrides %');
});

t('PMI: 350k, 10% down, 7%, 0.5% PMI, stops at 78% of price on the schedule [HPA][HAND]', () => {
  // PMI = 0.5% x 315,000 / 12 = 131.25. Balance after k payments B_k = L(1+r)^k - A((1+r)^k - 1)/r with A = 2,095.7029 (P&I from [CN]).
  // 78% x 350,000 = 273,000. B_114 > 273,000 >= B_115 (asserted below), so payments 1..115 carry PMI (115 < midpoint 180).
  const L = 315000, r = 0.07 / 12, A = L * r / (1 - Math.pow(1 + r, -360));
  const B = (k) => L * Math.pow(1 + r, k) - A * (Math.pow(1 + r, k) - 1) / r;
  assert.ok(B(114) > 273000 && B(115) <= 273000, 'hand schedule crosses 78% after payment 115');
  const res = run({ price: 350000, downPct: 10, rate: 7, pmiRate: 0.5 });
  near(line(res, 'pmi'), 131.25, 1e-9, 'monthly PMI');
  near(line(res, 'total_pmi'), 131.25 * 115, 1e-6, 'total PMI over 115 months');
  near(res.headline.amount, 2095.70 + 131.25, 0.005, 'payment incl PMI');
});

t('PMI end: 78% test (3% down, 0%, 10y) and midpoint test (1% down, 9%, 30y) [HPA][HAND]', () => {
  // 100,000 home, 3,000 down, 97,000 loan at 0%: 808.33/month principal. 78% of price = 78,000 is reached after (97,000-78,000)/808.33 = 23.5 -> 24 payments.
  // Midpoint is 60 payments, so PMI is paid for 24 months: 0.6% x 97,000 / 12 = 48.50 x 24 = 1,164.
  const res = run({ price: 100000, downPct: 3, rate: 0, term: '10', pmiRate: 0.6 });
  near(line(res, 'principal_interest'), 97000 / 120, 1e-9, '0% payment');
  near(line(res, 'total_pmi'), 48.5 * 24, 1e-9, 'PMI months');
  // 30y, 1% down, 9%: balance stays above 78% until well past payment 180, so the midpoint stops PMI after 180 payments.
  const L = 99000, r = 0.09 / 12, A = L * r / (1 - Math.pow(1 + r, -360));
  const B180 = L * Math.pow(1 + r, 180) - A * (Math.pow(1 + r, 180) - 1) / r;
  assert.ok(B180 > 78000, 'still above 78% at the midpoint');
  const res2 = run({ price: 100000, downPct: 1, rate: 9, pmiRate: 1 });
  near(line(res2, 'total_pmi'), 99000 * 0.01 / 12 * 180, 1e-6, 'midpoint stop after 180 payments');
});

t('Extra $300 a month: payoff found with the NPER closed form [HAND]', () => {
  // L = 320,000, r = 0.065/12, A = 2,022.6177 + 300 = 2,322.6177. n = -ln(1 - rL/A)/ln(1+r) = 253.9 -> 254 payments (last one partial).
  const L = 320000, r = 0.065 / 12, A0 = L * r / (1 - Math.pow(1 + r, -360)), A = A0 + 300;
  const nExact = -Math.log(1 - r * L / A) / Math.log(1 + r);
  const k = Math.floor(nExact); // full payments
  const Bk = L * Math.pow(1 + r, k) - A * (Math.pow(1 + r, k) - 1) / r; // left after k full payments, paid with interest in payment k+1
  const totalInterest = k * A + Bk * (1 + r) - L;
  const res = run({ price: 400000, extra: 300 });
  assert.equal(res.table.rows.length, Math.ceil((k + 1) / 12), 'years in schedule');
  near(line(res, 'total_interest'), totalInterest, 0.01, 'total interest with extra payments');
  assert.match(res.notes.join(' '), /early/);
});

t('Zero interest and payoff date (first payment Dec 2026, 30y -> last payment Nov 2056, as the [CN] schedule shows)', () => {
  const r0 = run({ price: 150000, downPct: 20, rate: 0, term: '10' });
  near(line(r0, 'principal_interest'), 1000, 1e-9, '120,000 / 120');
  near(line(r0, 'total_interest'), 0, 1e-9, 'no interest');
  const r = run({ price: 400000, startMonth: '12', startYear: 2026 });
  assert.equal(r.payoff, 'Nov 2056');
  assert.equal(run({ price: 400000, startMonth: '1', startYear: 2027, term: '15' }).payoff, 'Dec 2041');
});

t('Down payment in dollars overrides the percentage; 100% down gives no loan', () => {
  const r = run({ price: 500000, downPct: 5, downAmt: 125000 });
  near(line(r, 'loan_amount'), 375000, 1e-9, 'loan'); assert.equal(line(r, 'pmi'), 0, '25% down: no PMI');
  const r2 = run({ price: 300000, downPct: 100 });
  near(r2.headline.amount, 0, 1e-9, 'nothing to pay');
});

console.log(`\n${pass} cases passed`);
