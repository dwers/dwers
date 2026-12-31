// Tests for engines/cagr-calculator.js. Run: node tests/cagr-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [INCH] Inch Calculator CAGR https://www.inchcalculator.com/cagr-calculator/ : 19,881.76 -> 36,338.30 in 5 years = 12.8189%,
//         simple growth (SAGR) 16.5544%; 10,000 -> 19,500 in 5 years = 14.2897%.
//  [WSP]  Wall Street Prep https://www.wallstreetprep.com/knowledge/cagr-compound-annual-growth-rate/ : $20.0m -> $32.5m in 5 years = 10.2%;
//         $10m at 3% for 5 years ~ $11.59m.
//  [CFI]  Corporate Finance Institute https://corporatefinanceinstitute.com/resources/valuation/what-is-cagr : $1,000 -> $937.50 over 2 years (~ -3%).
//  [PY]   python3 -c "from datetime import date;d=(date(2021,12,31)-date(2017,1,3)).days;print(d,(36338.30/19881.76)**(365/d)-1)"  -> 1823 0.128338543...
//         and similar one-liners for the other [PY] values (values in each case name).
// Tolerance: 0.00005 percentage points for 4-decimal source values, 0.05 points for 1-decimal values, 1e-6 points for python.
import assert from 'node:assert/strict';
import { calculate } from '../engines/cagr-calculator.js';

let pass = 0;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} (tol ${tol})`);
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || { amount: NaN }).amount;
const calc = (o) => calculate({ mode: 'rate', start: 10000, end: 19500, cagr: 7, years: 5, startDate: '', endDate: '', currency: 'USD', ...o });

t('INCH Dow 5 years -> CAGR 12.8189%, SAGR 16.5544%', () => {
  const r = calc({ start: 19881.76, end: 36338.30 }); near(r.headline.amount, 12.8189, 0.00005, 'CAGR'); near(line(r, 'simple'), 16.5544, 0.00005, 'SAGR');
});
t('INCH $10,000 -> $19,500 in 5 years -> 14.2897%', () => near(calc({}).headline.amount, 14.2897, 0.00005, 'CAGR'));
t('WSP $20.0m -> $32.5m in 5 years -> 10.2%', () => near(calc({ start: 20000000, end: 32500000 }).headline.amount, 10.2, 0.05, 'CAGR'));
t('CFI $1,000 -> $937.50 in 2 years -> -3.1754% (PY)', () => near(calc({ start: 1000, end: 937.5, years: 2 }).headline.amount, -3.1754163, 1e-6, 'CAGR'));
t('WSP end value: $10m at 3% for 5 years -> $11,592,740.74 (PY 10e6*1.03**5)', () => near(calc({ mode: 'end', start: 10000000, cagr: 3 }).headline.amount, 11592740.743, 0.001, 'end'));
t('PY dates 2017-01-03 to 2021-12-31 (1,823 days / 365) -> 12.8338543%', () => {
  const r = calc({ start: 19881.76, end: 36338.30, years: '', startDate: '2017-01-03', endDate: '2021-12-31' });
  near(r.headline.amount, 12.8338543, 1e-6, 'CAGR'); assert.ok(r.summary.includes('1,823 days'));
});
t('PY leap-day dates 2020-02-29 to 2024-03-01 (1,462 days), $1,000 -> $1,500 -> 10.6528469%; dates override years', () => {
  const r = calc({ start: 1000, end: 1500, years: 3, startDate: '2020-02-29', endDate: '2024-03-01' });
  near(r.headline.amount, 10.6528469, 1e-6, 'CAGR'); assert.ok(r.notes[0].includes('dates were used'));
});
t('PY very large: $1 trillion -> $5 trillion in 30 years -> 5.5113064%; end mode 8% for 30 years -> $10,062,656,889,073.45', () => {
  near(calc({ start: 1e12, end: 5e12, years: 30 }).headline.amount, 5.5113064, 1e-6, 'CAGR');
  near(calc({ mode: 'end', start: 1e12, cagr: 8, years: 30 }).headline.amount, 10062656889073.45, 0.5, 'end');
});
t('PY part year: $1,000 -> $1,100 in 0.5 years -> 21% annualised, with a note', () => {
  const r = calc({ start: 1000, end: 1100, years: 0.5 }); near(r.headline.amount, 21, 1e-6, 'CAGR'); assert.ok(r.notes.some((n) => n.includes('under a year')));
});
t('PY end mode 2.5 years at 7%: $1,000 -> $1,184.29; table ends at year 2.5', () => {
  const r = calc({ mode: 'end', start: 1000, cagr: 7, years: 2.5 }); near(r.headline.amount, 1184.2937687, 1e-6, 'end');
  assert.equal(r.table.rows.length, 4); assert.equal(r.table.rows[3][0], '2.5'); assert.equal(r.table.rows[3][1], '$1,184.29');
});
t('Zero end value -> -100%', () => near(calc({ end: 0 }).headline.amount, -100, 1e-9, 'CAGR'));
t('Blank and bad inputs give messages, never throw', () => {
  assert.equal(calc({ start: '' }).headline.display.text, '–');
  assert.ok(calc({ start: 0 }).summary.includes('more than zero'));
  assert.ok(calc({ end: '' }).summary.includes('end value'));
  assert.ok(calc({ years: '' }).summary.includes('number of years'));
  assert.ok(calc({ years: 0 }).summary.includes('more than zero'));
  assert.ok(calc({ end: -5 }).summary.includes('zero or more'));
  assert.ok(calc({ startDate: '2027-02-30', endDate: '2028-01-01' }).summary.includes('not valid'));
  assert.ok(calc({ startDate: '2027-02-01', endDate: '2026-01-01' }).summary.includes('after the start'));
});

console.log(`${pass} passed`);
