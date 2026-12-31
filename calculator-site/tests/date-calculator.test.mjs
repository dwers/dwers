// Tests for engines/date-calculator.js. Run: node tests/date-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [TAD] timeanddate.com Date Duration help https://www.timeanddate.com/date/duration-help.html :
//        "January 31 + 1 month would fall on a nonexistent date, so it lands on February 28, then + 1 day = March 1".
//  [PY]  Separate python3 computation, script /tmp/chk/dateadd.py (python3 -I): months added with divmod and
//        min(day, calendar.monthrange()[1]), then datetime.timedelta(days=...), weekday by strftime('%A'),
//        day of year by timetuple().tm_yday. Output pasted in each case.
// Tolerance: exact.
import assert from 'node:assert/strict';
import { calculate } from '../engines/date-calculator.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const L = (r, id) => r.lines.find((l) => l.id === id) || {};
const calc = (start, o = {}) => calculate({ start, op: 'add', years: 0, months: 0, weeks: 0, days: 0, ...o });
const c = (name, start, o, isoDate, wd, diff) => t(name, () => {
  const r = calc(start, o); assert.equal(L(r, 'date').text, isoDate); assert.equal(L(r, 'weekday').text, wd); assert.equal(L(r, 'diff').amount, diff);
});

c('TAD/PY 31 Jan 2027 + 1 month -> Sun 28 Feb 2027 (end of month)', '2027-01-31', { months: 1 }, '2027-02-28', 'Sunday', 28);
t('End-of-month note is shown', () => assert.ok(calc('2027-01-31', { months: 1 }).notes.some((n) => /last day of the month/.test(n))));
c('PY leap year: 31 Jan 2028 + 1 month -> Tue 29 Feb 2028', '2028-01-31', { months: 1 }, '2028-02-29', 'Tuesday', 29);
c('TAD/PY 31 Jan 2027 + 1 month + 1 day -> Mon 1 Mar 2027', '2027-01-31', { months: 1, days: 1 }, '2027-03-01', 'Monday', 29);
c('PY subtract: 31 Mar 2027 - 1 month -> Sun 28 Feb 2027', '2027-03-31', { op: 'subtract', months: 1 }, '2027-02-28', 'Sunday', -31);
c('PY 15 Mar 2027 + 4 weeks -> Mon 12 Apr 2027', '2027-03-15', { weeks: 4 }, '2027-04-12', 'Monday', 28);
c('PY 31 Dec 2026 + 90 days -> Wed 31 Mar 2027 (day 90)', '2026-12-31', { days: 90 }, '2027-03-31', 'Wednesday', 90);
c('PY 29 Feb 2024 + 1 year -> Fri 28 Feb 2025', '2024-02-29', { years: 1 }, '2025-02-28', 'Friday', 365);
c('PY 1 Jan 2027 - 100 years -> Sat 1 Jan 1927', '2027-01-01', { op: 'subtract', years: 100 }, '1927-01-01', 'Saturday', -36525);
c('PY mixed: 10 Jun 2027 + 2y 3m 2w 5d -> Sat 29 Sep 2029', '2027-06-10', { years: 2, months: 3, weeks: 2, days: 5 }, '2029-09-29', 'Saturday', 842);
c('PY very large: 1 Jan 2027 + 100,000 days -> Wed 17 Oct 2300', '2027-01-01', { days: 100000 }, '2300-10-17', 'Wednesday', 100000);
c('PY zero: nothing added -> Fri 1 Jan 2027', '2027-01-01', {}, '2027-01-01', 'Friday', 0);
t('PY day of year for 31 Mar 2027 = 90 of 365', () => assert.equal(L(calc('2026-12-31', { days: 90 }), 'doy').text, 'Day 90 of 365'));
t('Fractions are dropped with a note: 1.7 days -> 1 day', () => { const r = calc('2027-01-01', { days: 1.7 }); assert.equal(L(r, 'date').text, '2027-01-02'); assert.ok(r.notes.some((n) => /whole number/.test(n))); });
t('Blank, invalid, too large and out-of-range inputs give a message, never throw', () => {
  for (const [s, o] of [['', {}], ['2027-02-30', {}], ['2027-01-01', { days: 100001 }], ['9999-12-31', { days: 1 }], ['0001-01-01', { op: 'subtract', days: 1 }], [undefined, { days: 'x' }]]) {
    const r = calc(s, o); assert.equal(r.headline.display.text, '–'); assert.ok(r.summary.length > 10);
  }
});
console.log(`${pass} passed`);
