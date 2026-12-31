// Tests for engines/canada-mortgage-calculator.js. Run: node tests/canada-mortgage-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [FCAC] Financial Consumer Agency of Canada, How much you need for a down payment (official worked examples: minimum down payment,
//         and a $400,000 home at 4%, 25 years, monthly, premium added to the mortgage):
//         https://www.canada.ca/en/financial-consumer-agency/services/mortgages/down-payment.html
//  [CMHC] CMHC premium table: https://www.cmhc-schl.gc.ca/professionals/project-funding-and-mortgage-financing/mortgage-loan-insurance/mortgage-loan-insurance-homeownership-programs/premium-information-for-homeowner-and-small-rental-loans
//  [FIN]  Finance Canada, reforms in force 15 Dec 2024 ($1.5M cap): https://www.canada.ca/en/department-finance/news/2024/12/boldest-mortgage-reforms-in-decades-come-into-force-today.html
//  [RH]   Ratehub (independent), CMHC insurance worked example and 30-year surcharge example: https://ratehub.ca/cmhc-mortgage-insurance
//  [CN]   Calculator.net Canadian Mortgage Calculator (independent, "compounded semi-annually"; it adds no insurance, so insured loans are entered as the price with 0 down):
//         https://www.calculator.net/canadian-mortgage-calculator.html?chouseprice=...&cdownpayment=...&cdownpaymentunit=p&cloanterm=...&cinterestrate=...&x=Calculate
// Tolerances: [FCAC] total cost is shown in whole dollars (cut, not rounded: within $1); [CN] cents within $0.005, yearly balances within $0.50.
import assert from 'node:assert/strict';
import { calculate, minimumDown, premiumRate } from '../engines/canada-mortgage-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: 0 }).amount;
const bal = (r, y) => Number(r.table.rows[y - 1][3].replace(/[$,]/g, ''));
const run = (o) => calculate({ downPct: 10, downAmt: 0, rate: 4.29, amort: '25', frequency: 'monthly', rateType: 'fixed', firstTime: true, nonTraditional: false, ...o });

// [FCAC] table: $400,000 home, 4%, 25-year amortization, monthly payments, premium added to the mortgage
for (const [pct, mortgage, premium, totalCost] of [[5, 395200, 15200, 643649], [10, 371160, 11160, 625712], [20, 320000, 0, 584979]]) {
  t(`FCAC official example: ${pct}% down on $400,000 at 4% over 25 years`, () => {
    const r = run({ price: 400000, downPct: pct, rate: 4, amort: '25' });
    near(line(r, 'cmhc_premium'), premium, 1e-6, 'premium');
    near(line(r, 'total_mortgage'), mortgage, 1e-6, 'mortgage with premium');
    const cost = line(r, 'down_payment') + line(r, 'total_paid');
    assert.ok(cost >= totalCost && cost < totalCost + 1, `total cost ${cost} vs FCAC ${totalCost}`);
  });
}

t('FCAC minimum down payment examples ($400,000 -> $20,000; $600,000 -> $35,000) and the $1.5M rule [FCAC][FIN]', () => {
  assert.equal(minimumDown(400000), 20000);
  assert.equal(minimumDown(600000), 35000);
  assert.equal(minimumDown(1499999), 25000 + 999999 * 0.10);
  assert.equal(minimumDown(1500000), 300000); // 20%: insured mortgages only below $1.5 million [FIN]
  const r = run({ price: 600000, downPct: 3 });
  near(line(r, 'down_payment'), 35000, 1e-9, 'raised to the minimum'); assert.match(r.notes[0], /minimum down payment/);
  const big = run({ price: 1600000, downPct: 10 });
  near(line(big, 'down_payment'), 320000, 1e-9, '20% at $1.6M'); assert.equal(line(big, 'cmhc_premium'), 0, 'no insurance at $1.5M+');
});

t('Ratehub worked example: $300,000 home, $40,000 down -> 3.10% premium $8,060, mortgage $268,060 [RH][CMHC]', () => {
  const r = run({ price: 300000, downAmt: 40000, amort: '25' });
  near(line(r, 'cmhc_premium'), 8060, 1e-9, 'premium'); near(line(r, 'total_mortgage'), 268060, 1e-9, 'mortgage');
});

t('CMHC tiers incl. 30-year surcharge (Ratehub: 95% LTV becomes 4.2%) and non-traditional 4.50% [CMHC][RH]', () => {
  near(premiumRate(0.95, { years: 30 }), 0.042, 1e-12, '95% 30y');
  near(premiumRate(0.95, { years: 25 }), 0.040, 1e-12, '95%');
  near(premiumRate(0.90, { years: 25 }), 0.031, 1e-12, '90%');
  near(premiumRate(0.85, { years: 25 }), 0.028, 1e-12, '85%');
  near(premiumRate(0.8501, { years: 25 }), 0.031, 1e-12, '85.01%');
  near(premiumRate(0.93, { years: 25, nonTraditional: true }), 0.045, 1e-12, 'non-traditional');
  near(premiumRate(0.88, { years: 25, nonTraditional: true }), 0.031, 1e-12, 'non-traditional only changes 90.01-95%');
  assert.equal(premiumRate(0.96), null);
});

const cn = [
  // [label, inputs, payment, total interest, {year: balance}]
  ['calculator.net default: $800,000, $160,000 down, 5%, 25 years (uninsured)', { price: 800000, downAmt: 160000, rate: 5, amort: '25' }, 3722.27, 476681.57, {}],
  ['$562,500 with 20% down = $450,000 at 4.29%, 30 years (uninsured; [CN] 500000 home 10% down -> $450,000)', { price: 562500, downPct: 20, rate: 4.29, amort: '30' }, 2214.30, 347146.85, { 1: 442416, 5: 408648, 10: 357520 }],
  ['$500,000, 10% down, 30y, 4.29%: 3.10% + 0.20% premium -> $464,850 ([CN] chouseprice=464850)', { price: 500000, downPct: 10, rate: 4.29, amort: '30' }, 2287.37, 358602.69, { 1: 457016, 5: 422134, 10: 369318, 30: 0 }],
  ['$600,000, $35,000 down, 25y, 3.99%: 4.00% premium -> $587,600 ([CN] chouseprice=587600)', { price: 600000, downAmt: 35000, rate: 3.99, amort: '25' }, 3087.71, 338713.05, { 1: 573547, 5: 511440, 10: 418646, 25: 0 }],
];
for (const [label, inp, pay, ti, bals] of cn) {
  t(`Calculator.net: ${label}`, () => {
    const r = run(inp);
    near(r.headline.amount, pay, 0.005, 'payment'); near(line(r, 'total_interest'), ti, 0.005, 'interest');
    for (const [y, b] of Object.entries(bals)) near(bal(r, Number(y)), b, 0.5, `year ${y}`);
  });
}

t('Bi-weekly, weekly and accelerated payments on $556,740 at 4.29% over 25 years [HAND]', () => {
  // $600,000, 10% down: 540,000 x 1.031 = 556,740. Rate per payment i_k = 1.02145^(2/k) - 1.
  const L = 556740, pm = (P, i, n) => P * i / (1 - Math.pow(1 + i, -n)), ik = (k) => Math.pow(1.02145, 2 / k) - 1;
  const monthly = pm(L, ik(12), 300);
  near(run({ price: 600000, frequency: 'biweekly' }).headline.amount, pm(L, ik(26), 650), 1e-6, 'bi-weekly');
  near(run({ price: 600000, frequency: 'weekly' }).headline.amount, pm(L, ik(52), 1300), 1e-6, 'weekly');
  near(run({ price: 600000, frequency: 'semimonthly' }).headline.amount, pm(L, ik(24), 600), 1e-6, 'semi-monthly');
  const acc = run({ price: 600000, frequency: 'accbiweekly' });
  near(acc.headline.amount, monthly / 2, 1e-9, 'accelerated = half the monthly payment');
  const nper = -Math.log(1 - ik(26) * L / (monthly / 2)) / Math.log(1 + ik(26)); // NPER closed form
  near(acc.lines.find((l) => l.id === 'payoff_years').amount, Math.round(Math.ceil(nper) / 26 * 10) / 10, 1e-9, 'payoff years');
  assert.ok(nper / 26 < 22 && nper / 26 > 21.5, 'about 21.8 years');
  near(run({ price: 600000, frequency: 'accweekly' }).headline.amount, monthly / 4, 1e-9, 'accelerated weekly');
});

t('Variable rate compounded monthly matches the US-style monthly formula [HAND]', () => {
  // $450,000 uninsured at 6.5% compounded monthly over 30 years: 450,000 x r / (1 - (1+r)^-360), r = 0.065/12
  const r = 0.065 / 12, p = 450000 * r / (1 - Math.pow(1 + r, -360));
  near(run({ price: 562500, downPct: 20, rate: 6.5, amort: '30', rateType: 'variable' }).headline.amount, p, 1e-9, 'variable');
});

t('30-year insured warning when not a first-time buyer or new build [FIN]', () => {
  const r = run({ price: 500000, downPct: 10, amort: '30', firstTime: false });
  assert.ok(r.notes.some((n) => /only available to first-time buyers/.test(n)));
});

console.log(`\n${pass} cases passed`);
