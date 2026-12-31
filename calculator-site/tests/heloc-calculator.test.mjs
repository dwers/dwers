// Tests for engines/heloc-calculator.js. Run: node tests/heloc-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [CNH] Calculator.net HELOC Calculator (independent; full draw at start, interest-only draw period, amortized repayment):
//        default: $50,000, 8%, 5y draw, 15y repayment -> $333.33, $477.83, total interest $56,008.69 https://www.calculator.net/heloc-calculator.html
//        https://www.calculator.net/heloc-calculator.html?cloanamount=100000&cinterestrate=7.5&cdrawperiod=10&x=Calculate (15y repayment) -> $625.00, $927.01, $141,862.22
//        https://www.calculator.net/heloc-calculator.html?cloanamount=35000&cinterestrate=9.25&cdrawperiod=3&x=Calculate (15y repayment) -> $269.79, $360.22, $39,551.61
//  [CFPB] CFPB HELOC booklet: limit = a percentage of the home's value minus the amount you owe on your mortgage
//        https://files.consumerfinance.gov/f/documents/cfpb_heloc-booklet-web.pdf_202610.pdf
// Tolerance: [CNH] cents (within $0.005).
import assert from 'node:assert/strict';
import { calculate } from '../engines/heloc-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: 0 }).amount;
const run = (o) => calculate({ homeValue: 500000, mortgage: 250000, cltv: '85', draw: 50000, rate: 8, drawYears: 10, repayYears: 20, ...o });

for (const [label, o, io, rep, ti] of [
  ['default $50,000, 8%, 5y draw, 15y repayment', { draw: 50000, rate: 8, drawYears: 5, repayYears: 15 }, 333.33, 477.83, 56008.69],
  ['$100,000, 7.5%, 10y draw, 15y repayment', { draw: 100000, rate: 7.5, drawYears: 10, repayYears: 15 }, 625.00, 927.01, 141862.22],
  ['$35,000, 9.25%, 3y draw, 15y repayment', { draw: 35000, rate: 9.25, drawYears: 3, repayYears: 15 }, 269.79, 360.22, 39551.61],
]) {
  t(`Calculator.net HELOC: ${label} [CNH]`, () => {
    const r = run(o);
    near(line(r, 'draw_payment'), io, 0.005, 'interest-only'); near(line(r, 'repay_payment'), rep, 0.005, 'repayment'); near(line(r, 'total_interest'), ti, 0.005, 'total interest');
  });
}
t('Credit line at 80/85/90% CLTV on $500,000 with $250,000 owed [CFPB][HAND]', () => {
  near(line(run({ cltv: '80' }), 'credit_line'), 150000, 1e-9, '80%'); near(line(run({ cltv: '85' }), 'credit_line'), 175000, 1e-9, '85%'); near(line(run({ cltv: '90' }), 'credit_line'), 200000, 1e-9, '90%');
});
t('Empty draw uses the full line: $175,000 at 8% -> $1,166.67 interest-only [HAND]', () => {
  const r = run({ draw: 0 }); near(line(r, 'drawn'), 175000, 1e-9, 'drawn'); near(r.headline.amount, 175000 * 0.08 / 12, 1e-9, 'IO');
});
t('Draw larger than the line is capped, with a note [HAND]', () => {
  const r = run({ cltv: '80', draw: 200000 }); near(line(r, 'drawn'), 150000, 1e-9, 'capped'); assert.match(r.notes[0], /only/);
});
t('No equity room: mortgage above the CLTV limit gives a $0 line', () => {
  const r = run({ mortgage: 450000, cltv: '85' }); near(line(r, 'credit_line'), 0, 1e-9, 'line'); assert.ok(r.notes.some((n) => /no room/.test(n)));
});
t('Repayment scales with the drawn amount: $100,000 at 8% over 15 years = 2 x $477.83 [CNH]', () => {
  near(line(run({ draw: 100000, rate: 8, drawYears: 5, repayYears: 15 }), 'repay_payment'), 2 * 477.83, 0.01, 'repayment');
});
t('No draw period: headline is the repayment payment', () => {
  const r = run({ draw: 50000, rate: 8, drawYears: 0, repayYears: 15 });
  near(r.headline.amount, 477.83, 0.005, 'repayment'); near(line(r, 'total_interest'), 477.83 * 180 - 50000, 0.9, 'interest = 180 payments - principal');
});

console.log(`\n${pass} cases passed`);
