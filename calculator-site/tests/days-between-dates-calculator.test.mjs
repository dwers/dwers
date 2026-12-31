// Tests for engines/days-between-dates-calculator.js. Run: node tests/days-between-dates-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [TAD] timeanddate.com Date Duration help https://www.timeanddate.com/date/duration-help.html :
//        "from the 1st through the 4th ... checking the box gives 4 days. Leaving it unchecked gives 3 days";
//        "January 31 to March 1 (common year) ... 1 month and 1 day".
//  [PY]  Separate python3 computation, script /tmp/chk/between.py (python3 -I): days by date subtraction, weekdays by
//        stepping every day with date.weekday() < 5, months by adding calendar months with
//        min(day, calendar.monthrange()[1]), years = round(days / 365.2425, 4). Output pasted in each case.
//        Full range: python3 -I -c "from datetime import date,timedelta;s=date(1,1,1);e=date(9999,12,31);n=(e-s).days;
//        print(n, sum(1 for i in range(n) if (s+timedelta(days=i)).weekday()<5))" -> 3652058 2608614
// Tolerance: exact (years to 4 decimals).
import assert from 'node:assert/strict';
import { calculate } from '../engines/days-between-dates-calculator.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const L = (r, id) => r.lines.find((l) => l.id === id) || {};
const calc = (start, end, includeEnd = false) => calculate({ start, end, includeEnd });
const c = (name, s, e, inc, x) => t(name, () => {
  const r = calc(s, e, inc);
  assert.equal(r.headline.amount, x.days); assert.equal(L(r, 'days').amount, x.days);
  if (x.weeks) assert.equal(L(r, 'weeks').text, x.weeks);
  if (x.months) assert.equal(L(r, 'months').text, x.months);
  if (x.years !== undefined) assert.equal(L(r, 'years').amount, x.years);
  if (x.wk !== undefined) { assert.equal(L(r, 'weekdays').amount, x.wk); assert.equal(L(r, 'weekend').amount, x.days - x.wk); }
});

c('TAD 1 to 4 March 2027, end date not counted -> 3 days', '2027-03-01', '2027-03-04', false, { days: 3, wk: 3 });
c('TAD 1 to 4 March 2027, end date counted -> 4 days', '2027-03-01', '2027-03-04', true, { days: 4, wk: 4 });
c('PY 1 Jan to 31 Dec 2027 -> 364 days, 52 weeks 0 days, 11 months 30 days, 260 weekdays', '2027-01-01', '2027-12-31', false, { days: 364, weeks: '52 weeks, 0 days', months: '11 months, 30 days', years: 0.9966, wk: 260 });
c('PY same, end counted -> 365 days, 12 months 0 days, 261 weekdays, 104 weekend', '2027-01-01', '2027-12-31', true, { days: 365, weeks: '52 weeks, 1 day', months: '12 months, 0 days', years: 0.9993, wk: 261 });
c('TAD/PY 31 Jan to 1 Mar 2027 -> 29 days, 1 month 1 day', '2027-01-31', '2027-03-01', false, { days: 29, months: '1 month, 1 day', wk: 20 });
c('PY 15 Jan to 20 Mar 2027 -> 64 days, 2 months 5 days, 46 weekdays', '2027-01-15', '2027-03-20', false, { days: 64, months: '2 months, 5 days', weeks: '9 weeks, 1 day', wk: 46 });
c('PY zero: same date -> 0 days', '2027-06-01', '2027-06-01', false, { days: 0, wk: 0 });
c('PY same date, end counted -> 1 day (a Tuesday)', '2027-06-01', '2027-06-01', true, { days: 1, wk: 1 });
t('PY end before start is swapped: 25 Dec 2028 to 25 Dec 2027 -> 366 days, 260 weekdays', () => {
  const r = calc('2028-12-25', '2027-12-25'); assert.equal(r.headline.amount, 366); assert.equal(L(r, 'weekdays').amount, 260); assert.ok(r.notes.some((n) => /swapped/.test(n)));
});
c('PY leap days: 29 Feb 2024 to 29 Feb 2028 -> 1,461 days, 4 years 0 months, 1,043 weekdays', '2024-02-29', '2028-02-29', false, { days: 1461, months: '48 months, 0 days', years: 4.0001, wk: 1043 });
c('PY 1900-01-01 to 2100-12-31 -> 73,413 days, 2,411 months 30 days, 52,439 weekdays', '1900-01-01', '2100-12-31', false, { days: 73413, months: '2,411 months, 30 days', years: 200.998, wk: 52439 });
c('PY very large: 0001-01-01 to 9999-12-31 -> 3,652,058 days, 2,608,614 weekdays', '0001-01-01', '9999-12-31', false, { days: 3652058, wk: 2608614 });
t('PY years-months-days line for 1900-01-01 to 2100-12-31 -> 200 years, 11 months, 30 days', () => assert.equal(L(calc('1900-01-01', '2100-12-31'), 'ymd').text, '200 years, 11 months, 30 days'));
t('Blank and invalid dates give a message, never throw', () => {
  for (const [s, e] of [['', ''], ['2027-01-01', ''], ['', '2027-01-01'], ['2027-13-01', '2027-01-01'], ['2027-01-01', '2027-02-29'], [undefined, null]]) {
    const r = calc(s, e); assert.equal(r.headline.display.text, '–'); assert.ok(r.summary.length > 10);
  }
});
console.log(`${pass} passed`);
