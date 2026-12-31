// Tests for engines/va-mortgage-calculator.js. Run: node tests/va-mortgage-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [VA] VA.gov funding fee table https://www.va.gov/housing-assistance/home-loans/funding-fee-and-closing-costs/ (effective 7 April 2023):
//       purchase/construction <5% down 2.15% first / 3.3% later; 5%+ 1.5%; 10%+ 1.25%; cash-out 2.15% / 3.3%; IRRRL 0.5%;
//       manufactured home 1%; assumption 0.5%; exemptions listed.
//  [CN] Calculator.net VA Mortgage Calculator, results read from page text:
//       https://www.calculator.net/va-mortgage-calculator.html?chouseprice=400000&cdownpayment=5&cdownpaymentunit=p&cloanterm=30&cinterestrate=6&printit=0&x=Calculate
//         -> fee (1.5%) $5,700, loan $385,700, P&I $2,312.47, total $832,487.90, interest $446,787.90.
//       https://www.calculator.net/va-mortgage-calculator.html?chouseprice=650000&cdownpayment=10&cdownpaymentunit=p&cloanterm=15&cinterestrate=5.5&printit=0&x=Calculate
//         -> fee (1.25%) $7,312.50, loan $592,312.50, P&I $4,839.69, 180 payments $871,143.74, interest $278,831.24.
//       Default page: $500,000, 0% down, fee 2.15% = $10,750, loan $510,750.
//  [PY] python3: fee = base x rate; P&I = L*i/(1-(1+i)**-n), i = rate/1200; e.g.
//       python3 -c "L=408600;i=.005;print(L*i/(1-(1+i)**-360))" -> 2449.7634
// Tolerance: $0.005 on monthly figures, $0.01 on totals.
import assert from 'node:assert/strict';
import { calculate, fundingFeeRate } from '../engines/va-mortgage-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const calc = (o) => calculate({ price: 400000, loanType: 'purchase', use: 'first', downPct: 0, downAmt: 0, exempt: false, financeFee: true, rate: 6, term: '30', taxPct: 1.1, insurance: 1500, hoa: 0, ...o });
const chk = (r, e) => { for (const [k, id, tol] of [['fee', 'funding_fee', 0.005], ['loan', 'loan', 0.005], ['pi', 'principal_interest', 0.005], ['total', 'total_payments', 0.01], ['interest', 'total_interest', 0.01]]) if (e[k] != null) near(line(r, id), e[k], tol, k); if (e.pay != null) near(r.headline.amount, e.pay, 0.005, 'monthly'); };

t('VA table: every row', () => {
  const rows = [['purchase', 0, false, 0.0215], ['purchase', 0, true, 0.033], ['purchase', 0.0499, true, 0.033], ['purchase', 0.05, true, 0.015], ['purchase', 0.0999, false, 0.015], ['purchase', 0.10, true, 0.0125],
    ['cashout', 0, false, 0.0215], ['cashout', 0, true, 0.033], ['irrrl', 0, true, 0.005], ['manufactured', 0, true, 0.01], ['assumption', 0, false, 0.005]];
  for (const [ty, d, l, e] of rows) assert.equal(fundingFeeRate(ty, d, l), e, `${ty} ${d} ${l}`);
});
t('CN $400,000, 5% down, 6%, 30y -> fee $5,700 (1.5%), loan $385,700, P&I $2,312.47', () => chk(calc({ downPct: 5 }), { fee: 5700, loan: 385700, pi: 2312.47, total: 832487.90, interest: 446787.90 }));
t('CN $650,000, 10% down, 5.5%, 15y -> fee $7,312.50 (1.25%), P&I $4,839.69', () => chk(calc({ price: 650000, downPct: 10, rate: 5.5, term: '15' }), { fee: 7312.50, loan: 592312.50, pi: 4839.69, total: 871143.74, interest: 278831.24 }));
t('CN default $500,000 no down first use -> fee $10,750, loan $510,750', () => chk(calc({ price: 500000 }), { fee: 10750, loan: 510750 }));
t('PY no down first use $400,000 6% -> P&I $2,449.76, monthly $2,941.43', () => chk(calc({}), { fee: 8600, pi: 2449.763446, pay: 2941.430112 }));
t('PY later use 3.3% -> fee $13,200, P&I $2,477.34, and a 5%-down tip', () => { const r = calc({ use: 'later' }); chk(r, { fee: 13200, pi: 2477.342770 }); assert.ok(r.notes.some((n) => /3\.3% to 1\.5%/.test(n))); });
t('PY $28,000 down entered in dollars (7%) -> 1.5%, fee $5,580, P&I $2,263.78', () => chk(calc({ downAmt: 28000 }), { fee: 5580, pi: 2263.782873 }));
t('VA exempt -> no fee, P&I $2,398.20', () => chk(calc({ exempt: true }), { fee: 0, loan: 400000, pi: 2398.202101 }));
t('PY fee paid at closing -> loan $300,000 at 5.75%, P&I $1,750.72', () => chk(calc({ price: 300000, rate: 5.75, financeFee: false }), { fee: 6450, loan: 300000, pi: 1750.718569, pay: 2150.718569 }));
t('PY cash-out refinance later use $350,000 6.5% -> fee $11,550, P&I $2,285.24', () => chk(calc({ price: 350000, loanType: 'cashout', use: 'later', rate: 6.5, downPct: 20 }), { fee: 11550, pi: 2285.241939 }));
t('PY IRRRL $280,000 5.25% -> fee $1,400, P&I $1,553.90', () => chk(calc({ price: 280000, loanType: 'irrrl', rate: 5.25 }), { fee: 1400, pi: 1553.901218 }));
t('PY manufactured home $120,000 7.5% 20y -> fee $1,200 (1%), P&I $976.38', () => chk(calc({ price: 120000, loanType: 'manufactured', rate: 7.5, term: '20', use: 'later' }), { fee: 1200, pi: 976.378951 }));
t('PY very large $1,500,000, 10% down, 6.5% -> fee $16,875, P&I $8,639.58', () => chk(calc({ price: 1500000, downPct: 10, rate: 6.5 }), { fee: 16875, loan: 1366875, pi: 8639.579796, interest: 1743373.727 }));
t('PY zero rate $500,000 -> P&I $1,418.75', () => chk(calc({ price: 500000, rate: 0, taxPct: 0, insurance: 0 }), { pi: 1418.75, pay: 1418.75, interest: 0 }));
t('Blank and zero inputs do not throw', () => {
  assert.match(calc({ price: '' }).summary, /home price/); assert.match(calc({ downPct: 100 }).summary, /no loan/);
  for (const o of [{ rate: '' }, { downPct: '' }, { taxPct: '' }, { insurance: '' }, { term: '' }]) assert.ok(Number.isFinite(calc(o).headline.amount));
});

console.log(`${pass} passed`);
