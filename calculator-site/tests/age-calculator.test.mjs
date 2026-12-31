// Tests for engines/age-calculator.js. Run: node tests/age-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [TAD] timeanddate.com Date Duration help https://www.timeanddate.com/date/duration-help.html :
//        "January 31 to March 1 (common year) ... 1 month and 1 day" (years, then months, then days are added).
//  [PY]  Separate python3 computation, script /tmp/chk/age.py (python3 -I): brute-force monthly anniversaries with
//        datetime.date (a missing day goes to the month's last day, or to the 1st of next month for the 1 March rule),
//        total days = (asof - birth).days, next birthday weekday by date.strftime('%A'). Values pasted in each case.
//        Large range: python3 -c "from datetime import date;print((date(9999,12,31)-date(1,1,1)).days)" -> 3652058;
//        python3 -c "from datetime import date;b=date(1,1,1);a=date(9999,12,31);M=(a.year-b.year)*12+(a.month-b.month);an=date(1+M//12,1+M%12,1);print(M//12,M%12,(a-an).days)" -> 9998 11 30
// Tolerance: exact (integer day counts).
import assert from 'node:assert/strict';
import { calculate } from '../engines/age-calculator.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const L = (r, id) => r.lines.find((l) => l.id === id) || {};
const calc = (birth, asOf, leapRule = 'feb28') => calculate({ birth, asOf, leapRule });
const ymd = (r, y, m, d) => assert.equal(L(r, 'ymd').text, `${y} year${y === 1 ? '' : 's'}, ${m} month${m === 1 ? '' : 's'}, ${d} day${d === 1 ? '' : 's'}`);

t('PY 1990-05-15 as of 2026-12-31 -> 36y 7m 16d, 439 months, 13,379 days, 1,911 weeks 2 days, 321,096 h, next Sat 15 May 2027 in 135 days', () => {
  const r = calc('1990-05-15', '2026-12-31');
  ymd(r, 36, 7, 16); assert.equal(r.headline.amount, 36);
  assert.equal(L(r, 'months').text, '439 months, 16 days'); assert.equal(L(r, 'days').amount, 13379);
  assert.equal(L(r, 'weeks').text, '1,911 weeks, 2 days'); assert.equal(L(r, 'hours').amount, 321096);
  assert.equal(L(r, 'next').text, 'Saturday, 15 May 2027'); assert.equal(L(r, 'togo').amount, 135); assert.equal(L(r, 'turning').amount, 37);
});
t('TAD 1985-01-31 to 1985-03-01 -> 1 month 1 day (29 days)', () => { const r = calc('1985-01-31', '1985-03-01'); ymd(r, 0, 1, 1); assert.equal(L(r, 'days').amount, 29); });
t('PY leap birthday 2000-02-29 as of 2001-02-28, 28 Feb rule -> 1y 0m 0d, next Thu 28 Feb 2002', () => {
  const r = calc('2000-02-29', '2001-02-28'); ymd(r, 1, 0, 0); assert.equal(L(r, 'days').amount, 365); assert.equal(L(r, 'next').text, 'Thursday, 28 February 2002');
  assert.ok(r.notes.some((n) => /29 February/.test(n)));
});
t('PY leap birthday 2000-02-29 as of 2001-02-28, 1 March rule -> 0y 11m 30d, next Thu 1 Mar 2001 in 1 day', () => {
  const r = calc('2000-02-29', '2001-02-28', 'mar1'); ymd(r, 0, 11, 30); assert.equal(L(r, 'next').text, 'Thursday, 1 March 2001'); assert.equal(L(r, 'togo').amount, 1);
});
t('PY 2000-02-29 to 2003-03-01, 1 March rule -> exactly 3 years, next Sun 29 Feb 2004', () => { const r = calc('2000-02-29', '2003-03-01', 'mar1'); ymd(r, 3, 0, 0); assert.equal(L(r, 'next').text, 'Sunday, 29 February 2004'); });
t('PY 2000-02-29 to 2004-02-29 -> 4y, 1,461 days, 208 weeks 5 days; next Mon 28 Feb 2005', () => {
  const r = calc('2000-02-29', '2004-02-29'); ymd(r, 4, 0, 0); assert.equal(L(r, 'days').amount, 1461); assert.equal(L(r, 'weeks').text, '208 weeks, 5 days'); assert.equal(L(r, 'next').text, 'Monday, 28 February 2005');
});
t('PY 1900 is not a leap year: 1900-03-01 to 2000-02-29 -> 99y 11m 28d, 36,524 days', () => { const r = calc('1900-03-01', '2000-02-29'); ymd(r, 99, 11, 28); assert.equal(L(r, 'days').amount, 36524); });
t('PY 1960-12-31 to 2027-01-01 -> 66y 0m 1d, 24,107 days, next Fri 31 Dec 2027', () => { const r = calc('1960-12-31', '2027-01-01'); ymd(r, 66, 0, 1); assert.equal(L(r, 'days').amount, 24107); assert.equal(L(r, 'next').text, 'Friday, 31 December 2027'); });
t('PY zero: same day 2027-01-01 -> 0 days, next birthday Sat 1 Jan 2028 in 365 days', () => { const r = calc('2027-01-01', '2027-01-01'); ymd(r, 0, 0, 0); assert.equal(L(r, 'days').amount, 0); assert.equal(L(r, 'next').text, 'Saturday, 1 January 2028'); assert.equal(L(r, 'togo').amount, 365); });
t('PY very large: 0001-01-01 to 9999-12-31 -> 9998y 11m 30d, 3,652,058 days', () => { const r = calc('0001-01-01', '9999-12-31'); assert.equal(L(r, 'ymd').text, '9,998 years, 11 months, 30 days'); assert.equal(L(r, 'days').amount, 3652058); });
t('Blank, invalid and reversed dates give a message, never throw', () => {
  for (const [b, a] of [['', '2027-01-01'], ['2023-02-29', '2027-01-01'], ['1990-05-15', ''], ['2030-01-01', '2027-01-01'], [undefined, undefined]]) {
    const r = calc(b, a); assert.equal(r.headline.display.text, '–'); assert.ok(r.summary.length > 10); assert.equal(r.lines.length, 0);
  }
});
console.log(`${pass} passed`);
