// Tests for engines/hours-calculator.js. Run: node tests/hours-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [ISO] Markus Kuhn ISO 8601 summary https://fits.gsfc.nasa.gov/iso-time.html : hh = complete hours since midnight,
//        mm = complete minutes (00-59).
//  [PY]  Separate python3 computation, script /tmp/chk/hours.py (python3 -I): datetime.strptime('%H:%M'), add one
//        day when the end is earlier, minutes = timedelta // 60 - break, decimal = round(minutes / 60, 4).
// Tolerance: exact minutes; decimal hours to 4 places.
import assert from 'node:assert/strict';
import { calculate } from '../engines/hours-calculator.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const L = (r, id) => r.lines.find((l) => l.id === id) || {};
const c = (name, start, end, breakMin, hm, dec, mins) => t(name, () => {
  const r = calculate({ start, end, breakMin });
  assert.equal(L(r, 'hmm').text, hm); assert.equal(L(r, 'decimal').amount, dec); assert.equal(L(r, 'minutes').amount, mins);
});

c('PY 09:00 to 17:30 -> 8 h 30 min = 8.5 h', '09:00', '17:30', 0, '8 h 30 min', 8.5, 510);
c('PY 08:30 to 17:15 minus 30 min -> 8 h 15 min = 8.25 h', '08:30', '17:15', 30, '8 h 15 min', 8.25, 495);
c('PY overnight 22:00 to 06:00 -> 8 h', '22:00', '06:00', 0, '8 h 0 min', 8, 480);
c('PY across midnight 23:45 to 00:15 -> 30 min = 0.5 h', '23:45', '00:15', 0, '0 h 30 min', 0.5, 30);
c('PY 07:00 to 15:00 minus 45 min -> 7 h 15 min = 7.25 h', '07:00', '15:00', 45, '7 h 15 min', 7.25, 435);
c('PY/ISO very large: 00:00 to 23:59 -> 23 h 59 min = 23.9833 h', '00:00', '23:59', 0, '23 h 59 min', 23.9833, 1439);
c('PY zero: 12:00 to 12:00 -> 0 h', '12:00', '12:00', 0, '0 h 0 min', 0, 0);
c('PY 06:10 to 14:20 minus 20 min -> 7 h 50 min = 7.8333 h', '06:10', '14:20', 20, '7 h 50 min', 7.8333, 470);
c('PY one minute: 09:00 to 09:01 -> 0.0167 h', '09:00', '09:01', 0, '0 h 1 min', 0.0167, 1);
t('Headline shows h:mm and decimal: 8:15 (8.25 hours)', () => assert.equal(calculate({ start: '08:30', end: '17:15', breakMin: 30 }).headline.display.text, '8:15 (8.25 hours)'));
t('Overnight and same-time notes appear', () => {
  assert.ok(calculate({ start: '22:00', end: '06:00', breakMin: 0 }).notes.some((n) => /next day/.test(n)));
  assert.ok(calculate({ start: '12:00', end: '12:00', breakMin: 0 }).notes.some((n) => /0 hours/.test(n)));
});
t('Blank, invalid times and a break longer than the shift give a message, never throw', () => {
  for (const o of [{ start: '', end: '' }, { start: '09:00', end: '' }, { start: '24:00', end: '10:00' }, { start: '09:00', end: '10:00', breakMin: 61 }, {}]) {
    const r = calculate(o); assert.equal(r.headline.display.text, '–'); assert.ok(r.summary.length > 10);
  }
});
console.log(`${pass} passed`);
