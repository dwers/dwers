// Tests for engines/rental-property-calculator.js. Run: node tests/rental-property-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [LN-CoC] LoopNet cash-on-cash https://loopnet.com/cre-explained/tools/cash-on-cash-return-in-real-estate-investments :
//           $500,000 property, $100,000 down, $5,000 closing; rent $60,000, operating costs $20,000, mortgage $15,000 a year
//           -> cash flow $25,000, cash invested $105,000, cash-on-cash 23.81%.
//  [LN-GRM] LoopNet GRM https://loopnet.com/cre-explained/tools/gross-rent-multiplier-grm-in-real-estate-investments :
//           $200,000 / $24,000 = 8.33.
//  [CN]     Calculator.net amortization https://www.calculator.net/amortization-calculator.html : $200,000, 6%, 15 years -> $1,687.71/month.
//  [TAMU]   Texas A&M Real Estate Center https://trerc.tamu.edu/wp-content/uploads/files/PDFs/Articles/1145.pdf :
//           cap rate = NOI / total cost; cash-on-cash = before-tax cash flow / initial equity (definitions used in PY cases).
//  [PY]     python3 -c "P=250000;loan=P*.8;i=.065/12;n=360;pmt=loan*i/(1-(1+i)**-n);g=2000*12;col=g*.95;opex=3000+1200+col*.08+col*.05;
//           noi=col-opex;cf=noi-12*pmt;print(pmt,noi,cf/12,noi/P,cf/(50000+7500),P/g)"
//           -> 1264.1360 15636.0 38.86395 0.062544 0.0081107 10.41667;
//           year 10 (growth 3%): NOI 20401.43, cash flow 5231.80, value 335979.09, balance 169552.25, equity 166426.84
// Tolerance: $0.01 (no rounding steps); table cells are whole currency units.
import assert from 'node:assert/strict';
import { calculate } from '../engines/rental-property-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const base = { price: 250000, downPct: 20, closing: 7500, rate: 6.5, term: 30, rent: 2000, vacancy: 5, management: 8, maintenance: 5, tax: 3000, insurance: 1200, hoa: '', otherIncome: '', rentGrowth: 3, costGrowth: 3, valueGrowth: 3, currency: 'USD' };
const calc = (o) => calculate({ ...base, ...o });
const loopnet = { price: 500000, downPct: 20, closing: 5000, rate: 0, term: 320 / 12, rent: 5000, vacancy: 0, management: 0, maintenance: 0, tax: 20000, insurance: 0 };

t('PY default: payment $1,264.14, NOI $15,636, monthly cash flow $38.86, cap 6.2544%, CoC 0.8111%, GRM 10.42', () => {
  const r = calc({}); near(line(r, 'debt') / 12, 1264.1360, 0.01, 'pmt'); near(line(r, 'noi'), 15636, 0.01, 'noi'); near(r.headline.amount, 38.86395, 0.01, 'cf');
  near(line(r, 'cap'), 6.2544, 1e-6, 'cap'); near(line(r, 'coc'), 0.81107, 1e-4, 'coc'); near(line(r, 'grm'), 10.41667, 1e-4, 'grm');
});
t('PY 10-year table year 10: NOI $20,401, cash flow $5,232, value $335,979, balance $169,552, equity $166,427', () => {
  const row = calc({}).table.rows[9]; assert.deepEqual(row.slice(2, 4), ['$20,401', '$5,232']); assert.deepEqual(row.slice(5), ['$335,979', '$169,552', '$166,427']);
});
t('LN-CoC $500,000, $105,000 invested, $60,000 rent, $20,000 costs, $15,000 mortgage -> cash flow $25,000, CoC 23.81%', () => {
  const r = calc(loopnet); near(line(r, 'debt'), 15000, 0.01, 'debt'); near(line(r, 'cashflow'), 25000, 0.01, 'cf'); near(line(r, 'invested'), 105000, 0.01, 'inv');
  near(line(r, 'coc'), 23.8095, 0.001, 'coc'); near(line(r, 'cap'), 8, 1e-9, 'cap 40,000/500,000');
});
t('LN-GRM $200,000 price, $2,000 a month rent -> GRM 8.33', () => near(line(calc({ price: 200000, rent: 2000 }), 'grm'), 8.3333, 0.0001, 'grm'));
t('CN mortgage $200,000 (price $250,000, 20% down) at 6% for 15 years -> $1,687.71 a month', () => near(line(calc({ rate: 6, term: 15 }), 'debt') / 12, 1687.71, 0.005, 'pmt'));
t('All cash (100% down, no closing): no mortgage, cash-on-cash = cap rate; zero interest loan pays loan / months', () => {
  const r = calc({ downPct: 100, closing: 0 }); near(line(r, 'debt'), 0, 1e-9, 'no debt'); near(line(r, 'coc'), line(r, 'cap'), 1e-9, 'coc=cap'); near(line(r, 'cashflow'), 15636, 0.01, 'cf=noi');
  near(line(calc({ rate: 0, term: 20 }), 'debt'), 200000 / 20, 0.01, '0% loan');
});
t('Negative cash flow note; other income and HOA counted', () => {
  const r = calc({ rent: 1500 }); assert.ok(r.headline.amount < 0); assert.ok(r.notes.some((n) => /pay in/.test(n)));
  // PY: gross (2000+100)*12=25200, collected 23940, opex 4200+1200(hoa)+23940*0.13=8512.2, NOI 15427.8
  near(line(calc({ otherIncome: 100, hoa: 100 }), 'noi'), 15427.8, 0.01, 'noi with extras');
});
t('Blank or zero price, blank rent, missing term with a loan -> dash and message', () => {
  for (const o of [{ price: '' }, { price: 0 }, { rent: '' }, { term: 0 }]) { const r = calc(o); assert.equal(r.headline.display.text, '–', JSON.stringify(o)); assert.ok(r.summary.length > 5); }
});
t('Zero rent gives a loss, very large price $2 billion scales; INR and GBP formatting', () => {
  assert.ok(calc({ rent: 0 }).headline.amount < 0);
  const big = calc({ price: 2e9, rent: 16e6, tax: 24e6, insurance: 9.6e6, closing: 6e7 }); near(line(big, 'cap'), 6.2544, 1e-6, 'scaled cap');
  assert.match(calc({ currency: 'INR' }).summary, /₹/); assert.match(calc({ currency: 'GBP' }).table.rows[0][1], /^£24,000$/);
});

console.log(`${pass} passed`);
