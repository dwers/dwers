// Tests for engines/average-return-calculator.js. Run: node tests/average-return-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [MS]  Microsoft Support, XIRR function worked example https://support.microsoft.com/en-us/office/xirr-function-de1242ec-6477-445b-b11b-a303ad9adc9d :
//        -10,000 on 2008-01-01, 2,750 on 2008-03-01, 4,250 on 2008-10-30, 3,250 on 2009-02-15, 2,750 on 2009-04-01 -> 0.373362535 (37.34%).
//  [PY]  Separate python3 computations (standard library only), command in each comment. Lists:
//        python3 -c "import statistics as s;l=[10,-5,20];p=1
//        for r in l: p*=1+r/100
//        print(s.mean(l),(p**(1/len(l))-1)*100,p,s.stdev(l))"
//        XIRR: python3 bisection on sum(v/(1+r)**(days/365)) using datetime.date day counts.
// Tolerance: 1e-6 percentage points for averages, 1e-4 points for XIRR (iterative solver), 0.005 for money.
import assert from 'node:assert/strict';
import { calculate } from '../engines/average-return-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const list = (returns, start = 10000) => calculate({ mode: 'list', start, returns, currency: 'USD' });
const flows = (o) => calculate({ mode: 'flows', currency: 'USD', ...o });

t('PY 10, -5, 20: arithmetic 8.333333%, geometric 7.836515%, $10,000 -> $12,540, sample SD 12.583057%', () => {
  const r = list('10, -5, 20');
  near(line(r, 'arith'), 8.333333333, 1e-6, 'arith'); near(r.headline.amount, 7.836515339, 1e-6, 'geo');
  near(line(r, 'endValue'), 12540, 0.005, 'end'); near(line(r, 'sd'), 12.583057392, 1e-6, 'sd'); near(line(r, 'cum'), 25.4, 1e-6, 'cum');
});
t('PY +50% then -50%: arithmetic 0%, geometric -13.397460%, end $7,500', () => {
  const r = list('50; -50%'); near(line(r, 'arith'), 0, 1e-9, 'arith'); near(r.headline.amount, -13.397459622, 1e-6, 'geo'); near(line(r, 'endValue'), 7500, 0.005, 'end');
});
t('PY six years 25 -10 15 30 -20 5 on new lines: arithmetic 7.5%, geometric 5.928340%, SD 19.685020%', () => {
  const r = list('25\n-10\n15\n30\n-20\n5'); near(line(r, 'arith'), 7.5, 1e-9, 'arith'); near(r.headline.amount, 5.928340083, 1e-6, 'geo'); near(line(r, 'sd'), 19.685019685, 1e-6, 'sd');
});
t('PY single return 7%: both averages 7%, SD 0', () => { const r = list('7'); near(r.headline.amount, 7, 1e-6, 'geo'); near(line(r, 'arith'), 7, 1e-9, 'arith'); near(line(r, 'sd'), 0, 1e-12, 'sd'); });
t('PY zeros 0, 0, 0 -> 0%; starting value 0 gives no ending value line', () => { const r = list('0, 0, 0', 0); near(r.headline.amount, 0, 1e-12, 'geo'); assert.ok(Number.isNaN(line(r, 'endValue'))); });
t('PY -100% wipes out: geometric -100%, arithmetic -45%, with a note', () => { const r = list('-100, 10'); near(r.headline.amount, -100, 1e-9, 'geo'); near(line(r, 'arith'), -45, 1e-9, 'arith'); assert.ok(r.notes.some((n) => /-100%/.test(n))); });
t('PY very large: 1000%, 1000% -> geometric 1000%, $1,000,000,000 start -> $121,000,000,000', () => { const r = list('1000, 1000', 1e9); near(r.headline.amount, 1000, 1e-6, 'geo'); near(line(r, 'endValue'), 121e9, 1, 'end'); });
t('PY 30 years of 3.5%: geometric 3.5%, 30 table rows', () => { const r = list(Array(30).fill('3.5').join(',')); near(r.headline.amount, 3.5, 1e-6, 'geo'); assert.equal(r.table.rows.length, 30); });
t('Blank list and junk entries: friendly message, junk ignored with a note', () => {
  const r = list(''); assert.equal(r.headline.display.text, '–'); assert.match(r.summary, /Type your yearly returns/);
  const r2 = list('10, abc, 20'); assert.ok(r2.notes.some((n) => /abc/.test(n))); near(line(r2, 'count'), 2, 0, 'count');
});
t('MS XIRR example as an account: start 10,000; withdrawals 2,750 / 4,250 / 3,250; end value 2,750 -> 37.3362535%', () => {
  const r = flows({ start: 10000, startDate: '2008-01-01', endDate: '2009-04-01', end: 2750, flows: '2008-03-01 -2750\n2008-10-30 -4,250; 2009-02-15 -3250' });
  near(r.headline.amount, 37.3362535, 1e-4, 'xirr'); near(line(r, 'withdrawals'), 10250, 0.005, 'wd'); near(line(r, 'gain'), 3000, 0.005, 'gain');
});
t('PY leap year: 10,000 on 2024-01-01 -> 11,000 on 2025-01-01 (366 days) = 9.971359% a year', () => {
  const r = flows({ start: 10000, startDate: '2024-01-01', endDate: '2025-01-01', end: 11000, flows: '' }); near(r.headline.amount, 9.971358593, 1e-4, 'xirr');
});
t('PY deposit: 10,000 on 2024-01-01, +5,000 on 2024-07-01, 17,000 on 2025-12-31 -> 7.056231%', () => {
  const r = flows({ start: 10000, startDate: '2024-01-01', endDate: '2025-12-31', end: 17000, flows: '2024-07-01 5000' }); near(r.headline.amount, 7.05623111, 1e-4, 'xirr'); near(line(r, 'deposits'), 5000, 0.005, 'dep');
});
t('PY start value 0: deposits 1,000 (2025-01-01) and 2,000 (2025-06-01), end 3,300 on 2026-01-01 -> 14.014217%', () => {
  const r = flows({ start: 0, startDate: '2025-01-01', endDate: '2026-01-01', end: 3300, flows: '2025-01-01 1000; 2025-06-01 2000' }); near(r.headline.amount, 14.01421737, 1e-4, 'xirr');
});
t('PY very large: 1,000,000,000 grows to 2,500,000,000 over 2020-01-01 to 2030-01-01 -> 9.587576%', () => {
  const r = flows({ start: 1e9, startDate: '2020-01-01', endDate: '2030-01-01', end: 2.5e9, flows: '' }); near(r.headline.amount, 9.587575894, 1e-4, 'xirr');
});
t('Flows: missing dates, reversed dates, a flow outside the period and a bad date give friendly messages', () => {
  assert.match(flows({ start: 100, startDate: '', endDate: '', end: 110 }).summary, /start date and the end date/);
  assert.match(flows({ start: 100, startDate: '2025-02-01', endDate: '2025-01-01', end: 110 }).summary, /after the start date/);
  assert.match(flows({ start: 100, startDate: '2025-01-01', endDate: '2025-12-31', end: 110, flows: '2026-03-01 50' }).summary, /between the start and end dates/);
  assert.match(flows({ start: 100, startDate: '2025-02-30', endDate: '2025-12-31', end: 110 }).summary, /start date/);
  assert.match(flows({ start: 0, startDate: '2025-01-01', endDate: '2025-12-31', end: 0, flows: '' }).summary, /Money must both go in/);
});

console.log(`${pass} passed`);
