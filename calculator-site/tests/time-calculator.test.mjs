// Tests for engines/time-calculator.js. Run: node tests/time-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [ISO] Markus Kuhn ISO 8601 summary https://fits.gsfc.nasa.gov/iso-time.html : 24-hour hh:mm:ss, 00:00 = start of day.
//  [PY]  Separate python3 computation, script /tmp/chk/timecalc.py (python3 -I): datetime.datetime + timedelta for
//        clock times (strftime('%H:%M:%S') and '%I:%M:%S %p', day offset from the date change) and timedelta sums for
//        durations (total_seconds()). Output pasted in each case.
// Tolerance: exact seconds; decimal hours to 4 places.
import assert from 'node:assert/strict';
import { calculate } from '../engines/time-calculator.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const L = (r, id) => r.lines.find((l) => l.id === id) || {};
const Z = { aDays: 0, aHours: 0, aMinutes: 0, aSeconds: 0, bDays: 0, bHours: 0, bMinutes: 0, bSeconds: 0 };
const calc = (o) => calculate({ mode: 'timeAdd', startTime: '', ...Z, ...o });
const tc = (name, o, t24, t12, off) => t(name, () => { const r = calc(o); assert.equal(L(r, 'time24').text, t24); assert.equal(L(r, 'time12').text, t12); assert.equal(L(r, 'dayOffset').amount, off); });

tc('PY 19:30 + 8 h -> 03:30 (3:30 AM) next day', { startTime: '19:30', bHours: 8 }, '03:30', '3:30 AM', 1);
tc('PY 22:00 + 30 h -> 04:00 two days later', { startTime: '22:00', bHours: 30 }, '04:00', '4:00 AM', 2);
tc('PY 00:15 - 30 min -> 23:45 (11:45 PM) the day before', { mode: 'timeSub', startTime: '00:15', bMinutes: 30 }, '23:45', '11:45 PM', -1);
tc('PY/ISO zero: 12:00 + 0 -> 12:00 (12:00 PM) same day', { startTime: '12:00' }, '12:00', '12:00 PM', 0);
tc('PY 09:00 - 3 d 2 h 5 min 10 s -> 06:54:50, 3 days earlier', { mode: 'timeSub', startTime: '09:00', bDays: 3, bHours: 2, bMinutes: 5, bSeconds: 10 }, '06:54:50', '6:54:50 AM', -3);
tc('PY 23:59 + 61 s -> 00:00:01 (12:00:01 AM) next day', { startTime: '23:59', bSeconds: 61 }, '00:00:01', '12:00:01 AM', 1);
tc('PY decimal: 08:00 + 1.5 h -> 09:30', { startTime: '08:00', bHours: 1.5 }, '09:30', '9:30 AM', 0);
const dc = (name, o, txt, secs, hrs) => t(name, () => { const r = calc(o); assert.equal(L(r, 'dhms').text, txt); assert.equal(L(r, 'seconds').amount, secs); assert.equal(L(r, 'hours').amount, hrs); });
dc('PY 3 h 40 min + 2 h 35 min = 6 h 15 min (6.25 h, 375 min)', { mode: 'durAdd', aHours: 3, aMinutes: 40, bHours: 2, bMinutes: 35 }, '6 h 15 min', 22500, 6.25);
t('PY 375 total minutes and 6:15:00', () => { const r = calc({ mode: 'durAdd', aHours: 3, aMinutes: 40, bHours: 2, bMinutes: 35 }); assert.equal(L(r, 'minutes').amount, 375); assert.equal(L(r, 'hms').text, '6:15:00'); });
dc('PY negative: 1 h 30 min - 2 h 45 min = -1 h 15 min (-1.25 h)', { mode: 'durSub', aHours: 1, aMinutes: 30, bHours: 2, bMinutes: 45 }, '−1 h 15 min', -4500, -1.25);
dc('PY 2 d 5:06:07 + 20:55:53 = 3 days 2 h 2 min (74.0333 h)', { mode: 'durAdd', aDays: 2, aHours: 5, aMinutes: 6, aSeconds: 7, bHours: 20, bMinutes: 55, bSeconds: 53 }, '3 days 2 h 2 min', 266520, 74.0333);
dc('PY very large: 1,000,000,000 h + 1 s = 41,666,666 days 16 h 1 s', { mode: 'durAdd', aHours: 1e9, bSeconds: 1 }, '41,666,666 days 16 h 1 s', 3600000000001, 1000000000.0003);
dc('PY zero durations -> 0 s', { mode: 'durAdd' }, '0 s', 0, 0);
t('Blank or bad time, too-large boxes and junk give a message, never throw', () => {
  for (const o of [{ startTime: '' }, { startTime: '25:00' }, { startTime: '9am' }, { startTime: '10:00', bHours: 2e9 }, { mode: 'durAdd', aDays: 1e10 }]) {
    const r = calc(o); assert.equal(r.headline.display.text, '–'); assert.ok(r.summary.length > 10);
  }
  assert.doesNotThrow(() => calculate({}));
});
console.log(`${pass} passed`);
