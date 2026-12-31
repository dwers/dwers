// Tests for engines/time-zone-calculator.js. Run: node tests/time-zone-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [TAD] timeanddate.com DST changes, first half of 2027 https://www.timeanddate.com/time/dst/2027a.html :
//        Sun 14 Mar 2027 2:00 -> 3:00 (US/Canada); Sun 28 Mar 2027 1:00 -> 2:00 (UK) and 2:00 -> 3:00 (EU).
//  [MDN] Intl.DateTimeFormat timeZone option (IANA names) https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat/DateTimeFormat
//  [PY]  Separate python3 3.13 computation with the system IANA tzdata 2026f, run 2026-12-31, e.g.
//        python3 -c "from datetime import *; from zoneinfo import ZoneInfo as Z; a=datetime(2027,3,14,2,30,tzinfo=Z('America/New_York'),fold=0); u=a.astimezone(timezone.utc); print(u, u.astimezone(Z('UTC')), a.utcoffset(), bool(a.dst()), u.astimezone(a.tzinfo))"
//        (same pattern for every case: from-zone wall time with fold=0 -> UTC -> to-zone; utcoffset() and dst() of each).
//        fold=0 picks the earlier of a repeated time and the pre-change offset for a skipped time.
// Tolerance: exact minutes. (Node's ICU tz data 2026e vs the system tzdata; no rule differences for these cases.)
import assert from 'node:assert/strict';
import { calculate, ZONES } from '../engines/time-zone-calculator.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const L = (r, id) => r.lines.find((l) => l.id === id) || {};
const calc = (date, time, from, to) => calculate({ date, time, from, to });
const c = (name, args, toTxt, utc, fo, to, x = {}) => t(name, () => {
  const r = calc(...args);
  assert.equal(L(r, 'toTime').text, toTxt); assert.equal(L(r, 'utc').text, utc); assert.equal(L(r, 'fromOffset').text, fo); assert.equal(L(r, 'toOffset').text, to);
  if (x.fromDst !== undefined) assert.equal(L(r, 'fromDst').amount, x.fromDst ? 1 : 0);
  if (x.toDst !== undefined) assert.equal(L(r, 'toDst').amount, x.toDst ? 1 : 0);
  if (x.fromTime) assert.equal(L(r, 'fromTime').text, x.fromTime);
  if (x.diff) assert.equal(L(r, 'diff').text, x.diff);
  if (x.note) assert.ok(r.notes.some((n) => x.note.test(n)), 'note');
});

c('PY winter: 15 Jan 2027 09:00 New York -> 14:00 London (5 h)', ['2027-01-15', '09:00', 'America/New_York', 'Europe/London'], 'Friday, 15 January 2027, 14:00', '2027-01-15 14:00 UTC', 'UTC−05:00', 'UTC+00:00', { fromDst: false, toDst: false, diff: 'London is 5 hours ahead of New York (US Eastern)' });
c('TAD/PY gap weeks: 20 Mar 2027 09:00 New York (DST) -> 13:00 London (no DST yet), 4 h', ['2027-03-20', '09:00', 'America/New_York', 'Europe/London'], 'Saturday, 20 March 2027, 13:00', '2027-03-20 13:00 UTC', 'UTC−04:00', 'UTC+00:00', { fromDst: true, toDst: false, diff: 'London is 4 hours ahead of New York (US Eastern)' });
c('PY summer: 1 Jul 2027 09:00 New York -> 14:00 London, both DST', ['2027-07-01', '09:00', 'America/New_York', 'Europe/London'], 'Thursday, 1 July 2027, 14:00', '2027-07-01 13:00 UTC', 'UTC−04:00', 'UTC+01:00', { fromDst: true, toDst: true });
c('TAD/PY skipped hour: 14 Mar 2027 02:30 New York does not exist -> 03:30 EDT = 07:30 UTC', ['2027-03-14', '02:30', 'America/New_York', 'UTC'], 'Sunday, 14 March 2027, 07:30', '2027-03-14 07:30 UTC', 'UTC−04:00', 'UTC+00:00', { fromTime: 'Sunday, 14 March 2027, 03:30', note: /does not exist/ });
c('PY repeated hour: 7 Nov 2027 01:30 New York -> first one (EDT) = 05:30 UTC', ['2027-11-07', '01:30', 'America/New_York', 'UTC'], 'Sunday, 7 November 2027, 05:30', '2027-11-07 05:30 UTC', 'UTC−04:00', 'UTC+00:00', { note: /happens twice/ });
c('PY half-hour: 15 Jun 2027 18:00 Berlin -> 21:30 Kolkata', ['2027-06-15', '18:00', 'Europe/Berlin', 'Asia/Kolkata'], 'Tuesday, 15 June 2027, 21:30', '2027-06-15 16:00 UTC', 'UTC+02:00', 'UTC+05:30', { fromDst: true, toDst: false, diff: 'Mumbai, Delhi (India) is 3:30 hours ahead of Berlin' });
c('PY 45-min and day change: 1 Jan 2027 00:00 Kathmandu -> 31 Dec 2026 14:45 St. John\'s', ['2027-01-01', '00:00', 'Asia/Kathmandu', 'America/St_Johns'], 'Thursday, 31 December 2026, 14:45', '2026-12-31 18:15 UTC', 'UTC+05:45', 'UTC−03:30');
c('PY southern summer: 10 Jan 2027 12:00 Adelaide (+10:30) -> 14:30 Auckland (+13:00)', ['2027-01-10', '12:00', 'Australia/Adelaide', 'Pacific/Auckland'], 'Sunday, 10 January 2027, 14:30', '2027-01-10 01:30 UTC', 'UTC+10:30', 'UTC+13:00', { fromDst: true, toDst: true });
c('PY southern winter: 10 Jul 2027 12:00 Adelaide (+09:30) -> 11:30 Tokyo', ['2027-07-10', '12:00', 'Australia/Adelaide', 'Asia/Tokyo'], 'Saturday, 10 July 2027, 11:30', '2027-07-10 02:30 UTC', 'UTC+09:30', 'UTC+09:00', { fromDst: false, toDst: false });
c('PY across the date line: 31 Dec 2027 23:30 Honolulu -> Sat 1 Jan 2028 22:30 Auckland', ['2027-12-31', '23:30', 'Pacific/Honolulu', 'Pacific/Auckland'], 'Saturday, 1 January 2028, 22:30', '2028-01-01 09:30 UTC', 'UTC−10:00', 'UTC+13:00');
c('PY 3 Oct 2027 12:00 Sao Paulo -> 12:00 Santiago (Chile on DST)', ['2027-10-03', '12:00', 'America/Sao_Paulo', 'America/Santiago'], 'Sunday, 3 October 2027, 12:00', '2027-10-03 15:00 UTC', 'UTC−03:00', 'UTC−03:00', { fromDst: false, toDst: true, diff: 'Same time' });
c('PY latest: 31 Dec 2100 23:59 UTC -> 1 Jan 2101 08:59 Tokyo', ['2100-12-31', '23:59', 'UTC', 'Asia/Tokyo'], 'Saturday, 1 January 2101, 08:59', '2100-12-31 23:59 UTC', 'UTC+00:00', 'UTC+09:00');
c('PY earliest/zero: 1 Jan 1970 00:00 UTC -> 31 Dec 1969 16:00 Los Angeles', ['1970-01-01', '00:00', 'UTC', 'America/Los_Angeles'], 'Wednesday, 31 December 1969, 16:00', '1970-01-01 00:00 UTC', 'UTC+00:00', 'UTC−08:00');
t('MDN: every listed IANA zone name is accepted by Intl.DateTimeFormat; about 50 zones; table has one row each', () => {
  for (const [z] of ZONES) assert.doesNotThrow(() => new Intl.DateTimeFormat('en-US', { timeZone: z }));
  assert.ok(ZONES.length >= 40 && ZONES.length <= 60);
  assert.equal(calc('2027-01-15', '09:00', 'UTC', 'Asia/Tokyo').table.rows.length, ZONES.length);
});
t('Blank, invalid and out-of-range inputs give a message, never throw', () => {
  for (const a of [['', '09:00'], ['2027-01-15', ''], ['2027-02-30', '09:00'], ['2027-01-15', '24:00'], ['1969-12-31', '09:00'], ['2101-01-01', '09:00']]) {
    const r = calc(a[0], a[1], 'UTC', 'Asia/Tokyo'); assert.equal(r.headline.display.text, '–'); assert.ok(r.summary.length > 10);
  }
  assert.doesNotThrow(() => calculate({}));
});
console.log(`${pass} passed`);
