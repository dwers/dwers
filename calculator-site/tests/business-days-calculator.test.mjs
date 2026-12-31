// Tests for engines/business-days-calculator.js. Run: node tests/business-days-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [OPM] OPM Federal Holidays https://www.opm.gov/policy-data-oversight/pay-leave/federal-holidays/ : the 2020, 2021,
//        2022, 2027 and 2028 lists (observed dates) typed below.
//  [GOV] GOV.UK bank holidays https://www.gov.uk/bank-holidays and https://www.gov.uk/bank-holidays.json : every
//        England and Wales date 2021 to 2029, typed below. 2020 early May moved to Friday 8 May (GOV.UK press release
//        https://www.gov.uk/government/news/2020-may-bank-holiday-will-be-moved-to-mark-75th-anniversary-of-ve-day).
//  [WIKI] Computus https://en.wikipedia.org/wiki/Computus : worked anonymous Gregorian example, Easter 2026 = 5 April.
//  [USNO] Easter by a DIFFERENT algorithm (Oudin 1940) from https://aa.usno.navy.mil/faq/easter, coded in python3 in
//        /tmp/chk/bizdays.py (python3 -I): 2010 -> 4 April; sample years; checksum of month*100+day over 1700-9999.
//  [PY]  Same script: day-by-day working-day counts with the official OPM / GOV.UK lists typed in (not the engine's).
// Tolerance: exact.
import assert from 'node:assert/strict';
import { calculate, easter, usHolidays, ewHolidays } from '../engines/business-days-calculator.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const L = (r, id) => r.lines.find((l) => l.id === id) || {};
const pad = (n) => String(n).padStart(2, '0');
const ez = (y) => { const e = easter(y); return `${y}-${pad(e.m)}-${pad(e.d)}`; };
const isoOf = (z) => { const d = new Date(z * 86400000); return d.toISOString().slice(0, 10); }; // test-only helper, fixed argument
const calc = (o) => calculate({ start: '2027-01-01', mode: 'between', end: '2027-12-31', n: 0, holidays: 'none', countStart: true, countEnd: true, ...o });

const OPM = {
  2020: ['2020-01-01', '2020-01-20', '2020-02-17', '2020-05-25', '2020-07-03', '2020-09-07', '2020-10-12', '2020-11-11', '2020-11-26', '2020-12-25'],
  2021: ['2021-01-01', '2021-01-18', '2021-02-15', '2021-05-31', '2021-06-18', '2021-07-05', '2021-09-06', '2021-10-11', '2021-11-11', '2021-11-25', '2021-12-24'],
  2022: ['2021-12-31', '2022-01-17', '2022-02-21', '2022-05-30', '2022-06-20', '2022-07-04', '2022-09-05', '2022-10-10', '2022-11-11', '2022-11-24', '2022-12-26'],
  2027: ['2027-01-01', '2027-01-18', '2027-02-15', '2027-05-31', '2027-06-18', '2027-07-05', '2027-09-06', '2027-10-11', '2027-11-11', '2027-11-25', '2027-12-24'],
  2028: ['2027-12-31', '2028-01-17', '2028-02-21', '2028-05-29', '2028-06-19', '2028-07-04', '2028-09-04', '2028-10-09', '2028-11-10', '2028-11-23', '2028-12-25'],
};
const GOV = {
  2021: ['2021-01-01', '2021-04-02', '2021-04-05', '2021-05-03', '2021-05-31', '2021-08-30', '2021-12-27', '2021-12-28'],
  2022: ['2022-01-03', '2022-04-15', '2022-04-18', '2022-05-02', '2022-06-02', '2022-06-03', '2022-08-29', '2022-09-19', '2022-12-26', '2022-12-27'],
  2023: ['2023-01-02', '2023-04-07', '2023-04-10', '2023-05-01', '2023-05-08', '2023-05-29', '2023-08-28', '2023-12-25', '2023-12-26'],
  2024: ['2024-01-01', '2024-03-29', '2024-04-01', '2024-05-06', '2024-05-27', '2024-08-26', '2024-12-25', '2024-12-26'],
  2025: ['2025-01-01', '2025-04-18', '2025-04-21', '2025-05-05', '2025-05-26', '2025-08-25', '2025-12-25', '2025-12-26'],
  2026: ['2026-01-01', '2026-04-03', '2026-04-06', '2026-05-04', '2026-05-25', '2026-08-31', '2026-12-25', '2026-12-28'],
  2027: ['2027-01-01', '2027-03-26', '2027-03-29', '2027-05-03', '2027-05-31', '2027-08-30', '2027-12-27', '2027-12-28'],
  2028: ['2028-01-03', '2028-04-14', '2028-04-17', '2028-05-01', '2028-05-29', '2028-08-28', '2028-12-25', '2028-12-26'],
  2029: ['2029-01-01', '2029-03-30', '2029-04-02', '2029-05-07', '2029-05-28', '2029-08-27', '2029-12-25', '2029-12-26'],
};

t('OPM: US federal holiday lists 2020, 2021, 2022, 2027 and 2028 match exactly (observed dates)', () => {
  for (const [y, list] of Object.entries(OPM)) assert.deepEqual(usHolidays(+y).map((h) => isoOf(h.z)).sort(), [...list].sort(), `year ${y}`);
});
t('GOV: England and Wales bank holidays 2021 to 2029 match GOV.UK exactly', () => {
  for (const [y, list] of Object.entries(GOV)) assert.deepEqual(ewHolidays(+y).map((h) => isoOf(h.z)).sort(), [...list].sort(), `year ${y}`);
});
t('GOV 2020: early May bank holiday on Friday 8 May (VE Day), not Monday 4 May', () => {
  const l = ewHolidays(2020).map((h) => isoOf(h.z)); assert.ok(l.includes('2020-05-08') && !l.includes('2020-05-04'));
});
t('WIKI/USNO Easter: 2026 = 5 Apr, 2010 = 4 Apr, 2027 = 28 Mar; USNO sample years', () => {
  assert.equal(ez(2026), '2026-04-05'); assert.equal(ez(2010), '2010-04-04'); assert.equal(ez(2027), '2027-03-28');
  const want = ['1818-03-22', '1913-03-23', '1943-04-25', '2000-04-23', '2008-03-23', '2019-04-21', '2038-04-25', '2285-03-22', '9999-03-28'];
  assert.deepEqual([1818, 1913, 1943, 2000, 2008, 2019, 2038, 2285, 9999].map(ez), want);
});
t('USNO checksum: sum of month*100+day of Easter 1700-9999 = 3255472 (different algorithm agrees every year)', () => {
  let s = 0; for (let y = 1700; y <= 9999; y++) { const e = easter(y); s += e.m * 100 + e.d; } assert.equal(s, 3255472);
});
t('PY 2027 weekdays only: 261 working days', () => assert.equal(calc({}).headline.amount, 261));
t('PY 2027 with US federal holidays: 249 working days, 12 holidays (includes Fri 31 Dec 2027 for New Year 2028)', () => {
  const r = calc({ holidays: 'us' }); assert.equal(r.headline.amount, 249); assert.equal(L(r, 'holidays').amount, 12);
  assert.equal(r.table.rows.at(-1)[0], 'Friday, 31 December 2027');
});
t('PY 2027 with England and Wales bank holidays: 253 working days, 8 holidays', () => { const r = calc({ holidays: 'ew' }); assert.equal(r.headline.amount, 253); assert.equal(r.table.rows.length, 8); });
t('PY Mon 4 to Fri 8 Jan 2027 = 5 working days; 3 when neither end counted', () => {
  assert.equal(calc({ start: '2027-01-04', end: '2027-01-08' }).headline.amount, 5);
  assert.equal(calc({ start: '2027-01-04', end: '2027-01-08', countStart: false, countEnd: false }).headline.amount, 3);
});
t('PY 2027-2028 with US holidays: 499; with E&W: 505', () => {
  assert.equal(calc({ end: '2028-12-31', holidays: 'us' }).headline.amount, 499); assert.equal(calc({ end: '2028-12-31', holidays: 'ew' }).headline.amount, 505);
});
const ac = (name, o, isoDate) => t(name, () => assert.equal(L(calc(o), 'date').text, isoDate));
ac('PY 10 working days after Fri 17 Dec 2027, US -> Tue 4 Jan 2028', { mode: 'after', start: '2027-12-17', n: 10, holidays: 'us' }, '2028-01-04');
ac('PY same, England and Wales -> Wed 5 Jan 2028', { mode: 'after', start: '2027-12-17', n: 10, holidays: 'ew' }, '2028-01-05');
ac('PY same, weekends only -> Fri 31 Dec 2027', { mode: 'after', start: '2027-12-17', n: 10 }, '2027-12-31');
ac('PY 5 working days before Thu 1 Apr 2027, E&W (Easter) -> Tue 23 Mar 2027', { mode: 'before', start: '2027-04-01', n: 5, holidays: 'ew' }, '2027-03-23');
ac('PY 1 working day after Fri 8 Jan 2027 -> Mon 11 Jan 2027', { mode: 'after', start: '2027-01-08', n: 1 }, '2027-01-11');
ac('PY zero: 0 working days after -> same date', { mode: 'after', start: '2027-01-09', n: 0 }, '2027-01-09');
ac('PY very large: 100,000 working days after 1 Jan 2027 -> Fri 23 Apr 2410', { mode: 'after', start: '2027-01-01', n: 100000 }, '2410-04-23');
t('Reversed dates are swapped; early years get a note', () => {
  const r = calc({ start: '2027-12-31', end: '2027-01-01' }); assert.equal(r.headline.amount, 261); assert.ok(r.notes.some((n) => /swapped/.test(n)));
  assert.ok(calc({ start: '2005-01-01', end: '2005-12-31', holidays: 'us' }).notes.some((n) => /from 2011/.test(n)));
});
t('Blank, invalid and over-limit inputs give a message, never throw', () => {
  for (const o of [{ start: '' }, { start: '2027-02-30' }, { end: '' }, { mode: 'after', n: 100001 }, { mode: 'after', start: '9999-12-30', n: 5 }]) {
    const r = calc(o); assert.equal(r.headline.display.text, '–'); assert.ok(r.summary.length > 5);
  }
  assert.doesNotThrow(() => calculate({}));
});
console.log(`${pass} passed`);
