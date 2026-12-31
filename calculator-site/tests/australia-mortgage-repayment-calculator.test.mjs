// Tests for engines/australia-mortgage-repayment-calculator.js. Run: node tests/australia-mortgage-repayment-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [MS]  Moneysmart (ASIC) mortgage calculator assumptions: "Interest is calculated by compounding on the same frequency as the repayment
//        selected" https://moneysmart.gov.au/home-loans/mortgage-calculator (the calculator itself needs JavaScript; its method is used for hand checks)
//  [AUS] Aussie Home Loans (independent broker), "Explained: Home loan repayments", $500,000 over 30 years: 6% ~ $2,998/month,
//        6.5% $3,160/month, interest-only 6.5% ~ $2,708/month, fortnightly ~$1,499 (half the monthly repayment)
//        https://www.aussie.com.au/insights/articles/home-loan-repayments/
//  [CN]  Calculator.net Mortgage Calculator (independent; monthly amortization), e.g.
//        https://www.calculator.net/mortgage-calculator.html?chouseprice=600000&cdownpayment=0&cdownpaymentunit=p&cloanterm=25&cinterestrate=6&x=Calculate
// Tolerances: [AUS] whole dollars (within $0.50, or $1 where the article says "~"); [CN] cents (within $0.005), yearly balances within $0.50.
import assert from 'node:assert/strict';
import { calculate } from '../engines/australia-mortgage-repayment-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: 0 }).amount;
const bal = (r, y) => Number(r.table.rows[y - 1][3].replace(/[$,]/g, ''));
const run = (o) => calculate({ loan: 600000, rate: 6, term: 30, frequency: 'monthly', type: 'pi', ioYears: 5, ...o });

t('Aussie: $500,000, 30 years, 6% ~ $2,998 a month and 6.5% = $3,160 [AUS]', () => {
  near(run({ loan: 500000, rate: 6 }).headline.amount, 2998, 0.5, '6%');
  near(run({ loan: 500000, rate: 6.5 }).headline.amount, 3160, 0.5, '6.5%');
});
t('Aussie: interest-only at 6.5% on $500,000 ~ $2,708 a month [AUS]', () => {
  near(run({ loan: 500000, rate: 6.5, type: 'io', ioYears: 5 }).headline.amount, 2708, 0.5, 'IO');
});
t('Aussie: fortnightly ~$1,499 when paying half the monthly repayment; ~$38,974 a year [AUS]', () => {
  const r = run({ loan: 500000, rate: 6, frequency: 'halfmonthly' });
  near(r.headline.amount, 1499, 0.5, 'fortnightly'); assert.equal(Math.round(r.headline.amount) * 26, 38974, 'per year = $1,499 x 26, as the article multiplies its rounded figure');
});
t('Calculator.net: $600,000 at 6% over 25 years [CN]', () => {
  const r = run({ term: 25 });
  near(r.headline.amount, 3865.81, 0.005, 'monthly'); near(line(r, 'total_interest'), 559742.52, 0.005, 'interest');
  near(bal(r, 1), 589320, 0.5, 'y1'); near(bal(r, 10), 458112, 0.5, 'y10'); near(bal(r, 25), 0, 0.5, 'y25');
});
t('Calculator.net: $850,000 at 5.89% over 30 years [CN]', () => {
  const r = run({ loan: 850000, rate: 5.89, term: 30 });
  near(r.headline.amount, 5036.22, 0.005, 'monthly'); near(line(r, 'total_interest'), 963040.15, 0.005, 'interest');
  near(bal(r, 1), 839346, 0.5, 'y1'); near(bal(r, 10), 709228, 0.5, 'y10');
});
t('Interest-only 5 years then P&I over 25 years: $600,000 at 6% [CN][HAND]', () => {
  // IO: 600,000 x 0.06/12 = 3,000 for 60 months = 180,000 interest; then [CN] 25-year P&I $3,865.81 with $559,742.52 interest.
  const r = run({ type: 'io', ioYears: 5 });
  near(line(r, 'io_repayment'), 3000, 1e-9, 'IO'); near(line(r, 'pi_repayment'), 3865.81, 0.005, 'P&I after');
  near(line(r, 'total_interest'), 180000 + 559742.52, 0.01, 'total interest');
  near(bal(r, 5), 600000, 0.5, 'balance unchanged after IO');
});
t('Fortnightly and weekly compounding at the repayment frequency [MS][HAND]', () => {
  // $500,000, 6%, 30y. Fortnightly: i = 0.06/26, n = 780 -> 500,000 x i / (1 - (1+i)^-780) = 1,382.92. Weekly: i = 0.06/52, n = 1,560 -> 691.32.
  near(run({ loan: 500000, frequency: 'fortnightly' }).headline.amount, 1382.92, 0.005, 'fortnightly');
  near(run({ loan: 500000, frequency: 'weekly' }).headline.amount, 691.32, 0.005, 'weekly');
});
t('Half-monthly fortnightly payoff time from the NPER closed form [HAND]', () => {
  // A = 2,997.75/2 = 1,498.88 per fortnight at i = 0.06/26: n = -ln(1 - iL/A)/ln(1+i) = 636.x -> 637 repayments = 24.5 years.
  const L = 500000, i = 0.06 / 26, A = (L * 0.005 / (1 - Math.pow(1.005, -360))) / 2;
  const n = Math.ceil(-Math.log(1 - i * L / A) / Math.log(1 + i));
  const r = run({ loan: L, frequency: 'halfmonthly' });
  near(line(r, 'payoff_years'), Math.round(n / 26 * 10) / 10, 1e-9, 'payoff years');
  assert.equal(line(r, 'total_repaid') > 0, true);
});
t('Zero rate: $300,000 over 25 years = $1,000 a month', () => {
  near(run({ loan: 300000, rate: 0, term: 25 }).headline.amount, 1000, 1e-9, '0%');
});

console.log(`\n${pass} cases passed`);
