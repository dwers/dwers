// Tests for engines/day-of-the-week-calculator.js. Run: node tests/day-of-the-week-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [ISO] Markus Kuhn ISO 8601 summary https://fits.gsfc.nasa.gov/iso-time.html : 1995-02-04 is day 35 (1995-035);
//        1996-12-31 is 1997-W01-2; 1976 "starts with a Thursday"; 1999 "starts with a Friday"; 1900 not leap, 2000 leap.
//  [OPM] OPM 2027 federal holidays https://www.opm.gov/policy-data-oversight/pay-leave/federal-holidays/ :
//        "Monday, May 31" Memorial Day (last Monday of May), "Thursday, November 25" Thanksgiving (4th Thursday).
//  [PY]  Separate python3 computation, script /tmp/chk/dow.py (python3 -I): date.strftime('%A'), timetuple().tm_yday,
//        date.isocalendar(), (day-1)//7+1. Output pasted in each case.
// Tolerance: exact.
import assert from 'node:assert/strict';
import { calculate } from '../engines/day-of-the-week-calculator.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const L = (r, id) => r.lines.find((l) => l.id === id) || {};
const c = (name, date, wd, doy, iso) => t(name, () => {
  const r = calculate({ date }); assert.equal(r.headline.display.text, wd);
  if (doy) assert.equal(L(r, 'doy').amount, doy);
  if (iso) assert.ok(L(r, 'iso').text.startsWith(iso), `iso ${L(r, 'iso').text} vs ${iso}`);
});

c('PY 4 Jul 2027 -> Sunday, day 185, 2027-W26-7', '2027-07-04', 'Sunday', 185, '2027-W26-7');
c('ISO/PY 4 Feb 1995 -> Saturday, day 35 (1995-035), 1995-W05-6', '1995-02-04', 'Saturday', 35, '1995-W05-6');
t('ISO ordinal date text 1995-035', () => assert.match(L(calculate({ date: '1995-02-04' }), 'doy').text, /1995-035/));
c('ISO/PY 31 Dec 1996 -> Tuesday, day 366, 1997-W01-2', '1996-12-31', 'Tuesday', 366, '1997-W01-2');
c('ISO 1 Jan 1976 -> Thursday', '1976-01-01', 'Thursday', 1, '1976-W01-4');
c('ISO/PY 1 Jan 1999 -> Friday, 1998-W53-5', '1999-01-01', 'Friday', 1, '1998-W53-5');
c('PY 1 Jan 2027 -> Friday, 2026-W53-5; 400 years later the same weekday', '2027-01-01', 'Friday', 1, '2026-W53-5');
c('PY 1 Jan 2427 -> Friday', '2427-01-01', 'Friday', 1, '2426-W53-5');
c('ISO/PY leap day 29 Feb 2000 -> Tuesday, day 60', '2000-02-29', 'Tuesday', 60, '2000-W09-2');
c('ISO/PY 1 Mar 1900 (not leap) -> Thursday, day 60', '1900-03-01', 'Thursday', 60, '1900-W09-4');
c('PY earliest 1 Jan 0001 -> Monday, 0001-W01-1', '0001-01-01', 'Monday', 1, '0001-W01-1');
c('PY latest 31 Dec 9999 -> Friday, day 365, 9999-W52-5', '9999-12-31', 'Friday', 365, '9999-W52-5');
t('OPM 31 May 2027 is the 5th (last) Monday of May; 25 Nov 2027 the 4th Thursday of November', () => {
  assert.equal(L(calculate({ date: '2027-05-31' }), 'nth').text, 'The 5th (last) Monday of May 2027');
  assert.equal(L(calculate({ date: '2027-11-25' }), 'nth').text, 'The 4th (last) Thursday of November 2027'); // PY: (date(2027,11,25)+timedelta(7)).month -> 12, so it is also the last
});
t('PY days left and leap flags: 2026-12-31 has 0 left, 2027-07-04 has 180 left', () => {
  assert.equal(L(calculate({ date: '2026-12-31' }), 'left').amount, 0); assert.equal(L(calculate({ date: '2027-07-04' }), 'left').amount, 180);
  assert.match(L(calculate({ date: '2000-02-29' }), 'leap').text, /^Yes/); assert.match(L(calculate({ date: '1900-03-01' }), 'leap').text, /^No/);
});
t('Blank and invalid dates give a message, never throw', () => {
  for (const d of ['', '1900-02-29', '2027-00-10', 'tomorrow', '0000-01-01', undefined]) { const r = calculate({ date: d }); assert.equal(r.headline.display.text, '–'); assert.ok(r.summary.length > 10); }
});
console.log(`${pass} passed`);
