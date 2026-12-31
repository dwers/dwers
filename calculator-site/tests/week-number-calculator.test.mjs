// Tests for engines/week-number-calculator.js. Run: node tests/week-number-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [ISO] Markus Kuhn ISO 8601 summary https://fits.gsfc.nasa.gov/iso-time.html : 1996-12-31 is 1997-W01-2;
//        "the first week of the year 1997 lasts from 1996-12-30 to 1997-01-05".
//  [MS]  The Old New Thing, US week numbers https://devblogs.microsoft.com/oldnewthing/20160311-00/?p=93144 :
//        Week 53 of 2015 covers December 27-31; Week 1 of 2016 covers only January 1 (Friday) and 2 (Saturday).
//  [PY]  Separate python3 computation, script /tmp/chk/week.py (python3 -I): date.isocalendar(),
//        date.fromisocalendar(y, w, 1), weeks in year = date(y,12,28).isocalendar()[1]; US week =
//        int(strftime('%U')) + (0 if 1 January is a Sunday else 1). Output pasted in each case.
// Tolerance: exact.
import assert from 'node:assert/strict';
import { calculate } from '../engines/week-number-calculator.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const L = (r, id) => r.lines.find((l) => l.id === id) || {};
const calc = (date, o = {}) => calculate({ date, system: 'iso', findWeek: 0, findYear: 0, ...o });
const c = (name, date, isoDate, us, x = {}) => t(name, () => {
  const r = calc(date); assert.equal(L(r, 'isoDate').text, isoDate); assert.equal(L(r, 'usWeek').amount, us);
  if (x.range) assert.equal(L(r, 'isoRange').text, x.range);
  if (x.usRange) assert.equal(L(r, 'usRange').text, x.usRange);
  if (x.isoWeeks) assert.equal(L(r, 'isoWeeks').amount, x.isoWeeks);
  if (x.usWeeks) assert.equal(L(r, 'usWeeks').amount, x.usWeeks);
});

c('ISO/PY 31 Dec 1996 -> 1997-W01-2, week runs 30 Dec 1996 to 5 Jan 1997; US week 53', '1996-12-31', '1997-W01-2', 53, { range: 'Mon 30 Dec 1996 to Sun 5 Jan 1997' });
c('PY 1 Jan 2027 -> 2026-W53-5 (Mon 28 Dec to Sun 3 Jan), US week 1', '2027-01-01', '2026-W53-5', 1, { range: 'Mon 28 Dec 2026 to Sun 3 Jan 2027', isoWeeks: 53 });
c('PY Sun 3 Jan 2027 -> 2026-W53-7, US week 2', '2027-01-03', '2026-W53-7', 2);
c('PY Mon 4 Jan 2027 -> 2027-W01-1, 52 ISO weeks in 2027', '2027-01-04', '2027-W01-1', 2, { isoWeeks: 52, usWeeks: 53 });
c('MS/PY 27 Dec 2015 -> US week 53, runs 27 to 31 Dec (part week); ISO 2015-W52-7', '2015-12-27', '2015-W52-7', 53, { usRange: 'Sun 27 Dec 2015 to Thu 31 Dec 2015 (part week)' });
c('MS/PY 1 Jan 2016 -> US week 1, only 1-2 Jan; ISO 2015-W53-5', '2016-01-01', '2015-W53-5', 1, { usRange: 'Fri 1 Jan 2016 to Sat 2 Jan 2016 (part week)' });
c('PY 4 Jul 2027 -> 2027-W26-7, US week 28', '2027-07-04', '2027-W26-7', 28);
c('PY leap year starting Saturday: 31 Dec 2028 -> 2028-W52-7, US week 54', '2028-12-31', '2028-W52-7', 54, { usWeeks: 54 });
c('PY earliest 1 Jan 0001 -> 0001-W01-1, US week 1', '0001-01-01', '0001-W01-1', 1);
c('PY latest 31 Dec 9999 -> 9999-W52-5, US week 53', '9999-12-31', '9999-W52-5', 53);
t('PY years with 53 ISO weeks from 2026 to 2039: 2026, 2032, 2037', () => {
  const got = []; for (let y = 2026; y < 2040; y++) if (L(calc(`${y}-06-15`), 'isoWeeks').amount === 53) got.push(y);
  assert.deepEqual(got, [2026, 2032, 2037]);
});
t('PY lookup: ISO week 1 of 2027 = Mon 4 Jan to Sun 10 Jan 2027; week 53 of 2020 = 28 Dec 2020 to 3 Jan 2021', () => {
  assert.equal(L(calc('2027-06-01', { findWeek: 1, findYear: 2027 }), 'lookup').text, 'Mon 4 Jan 2027 to Sun 10 Jan 2027');
  assert.equal(L(calc('2027-06-01', { findWeek: 53, findYear: 2020 }), 'lookup').text, 'Mon 28 Dec 2020 to Sun 3 Jan 2021');
  assert.equal(L(calc('2027-06-01', { findWeek: 52 }), 'lookup').text, 'Mon 27 Dec 2027 to Sun 2 Jan 2028'); // year from the date
});
t('Lookup of a week that does not exist (week 53 of 2027) gives a note, no line', () => {
  const r = calc('2027-06-01', { findWeek: 53, findYear: 2027 }); assert.equal(L(r, 'lookup').text, undefined); assert.ok(r.notes.some((n) => /52 ISO weeks/.test(n)));
});
t('System switch: US headline shows week 2 for 3 Jan 2027, ISO headline shows week 53 of 2026', () => {
  assert.equal(calc('2027-01-03', { system: 'us' }).headline.display.text, 'Week 2');
  assert.equal(calc('2027-01-03').headline.display.text, 'Week 53 of 2026');
});
t('Blank and invalid dates give a message, never throw', () => {
  for (const d of ['', '2027-02-29', 'W01', undefined]) { const r = calc(d); assert.equal(r.headline.display.text, '–'); assert.ok(r.summary.length > 10); }
});
console.log(`${pass} passed`);
