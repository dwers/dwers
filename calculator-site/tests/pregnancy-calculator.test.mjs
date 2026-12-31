// Tests for engines/pregnancy-calculator.js. Run: node tests/pregnancy-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [ACOG] ACOG Committee Opinion 700 https://www.healthcare.uiowa.edu/familymedicine/fpinfo/OB/OB2017/ACOG%20redating%20gestational%20age.pdf
//         "By convention, the EDD is 280 days after the first day of the LMP"; first trimester up to 13 6/7 weeks,
//         second 14 0/7 to 27 6/7, third 28 0/7 and beyond.
//  [CC]   Cleveland Clinic https://my.clevelandclinic.org/health/articles/10043-calculating-your-estimated-due-date :
//         period starting February 1 -> due date November 8; conception + 266 days.
//  [PERI] Perinatology.com https://www.perinatology.com/calculators/Due-Date.htm : corrected LMP = LMP + (cycle length - 28).
//  [PY]   python3 datetime check of each date, command pasted on the case.
// Tolerance: none (whole days).
import assert from 'node:assert/strict';
import { calculate } from '../engines/pregnancy-calculator.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => r.lines.find((l) => l.id === id);
const calc = (o) => calculate({ method: 'lmp', date: '2026-11-01', cycle: 28, asof: '2027-01-01', ...o });

t('CC: LMP 1 Feb 2027, 28-day cycle -> due Monday, 8 November 2027', () => {
  // [PY] python3 -c "from datetime import date,timedelta as T;d=date(2027,2,1)+T(280);print(d,d.strftime('%A'))" -> 2027-11-08 Monday
  const r = calc({ date: '2027-02-01', asof: '2027-02-01' });
  assert.equal(r.iso.due, '2027-11-08');
  assert.equal(line(r, 'due').text, 'Monday, 8 November 2027');
  assert.equal(r.headline.display.text, '0 weeks 0 days');
});
t('ACOG + PY: LMP 1 Nov 2026 as of 1 Jan 2027 -> 8 weeks 5 days, first trimester, due 8 Aug 2027', () => {
  // python3 -c "from datetime import date,timedelta as T;print((date(2027,1,1)-date(2026,11,1)).days, date(2026,11,1)+T(280))" -> 61 2027-08-08
  const r = calc({});
  assert.equal(r.headline.display.text, '8 weeks 5 days');
  assert.equal(line(r, 'days').amount, 61);
  assert.equal(r.iso.due, '2027-08-08');
  assert.equal(line(r, 'trimester').text, 'First trimester');
  assert.equal(line(r, 'togo').amount, 219); // 280 - 61
});
t('PERI: 35-day cycle moves the due date 7 days later -> 15 Aug 2027', () => {
  // python3 -c "from datetime import date,timedelta as T;print(date(2026,11,1)+T(7)+T(280))" -> 2027-08-15
  const r = calc({ cycle: 35 });
  assert.equal(r.iso.due, '2027-08-15');
  assert.equal(r.headline.display.text, '7 weeks 5 days'); // 61 - 7 = 54 days
});
t('PERI: 24-day cycle moves the due date 4 days earlier -> 4 Aug 2027', () => {
  // python3 -c "from datetime import date,timedelta as T;print(date(2026,11,1)-T(4)+T(280))" -> 2027-08-04
  assert.equal(calc({ cycle: 24 }).iso.due, '2027-08-04');
});
t('ACOG: known due date 30 Jun 2027, as of 1 Jan 2027 -> 100 days = 14 weeks 2 days, second trimester', () => {
  // python3 -c "from datetime import date;print(280-(date(2027,6,30)-date(2027,1,1)).days)" -> 100
  const r = calc({ method: 'due', date: '2027-06-30' });
  assert.equal(r.headline.display.text, '14 weeks 2 days');
  assert.equal(line(r, 'trimester').text, 'Second trimester');
  assert.equal(r.iso.due, '2027-06-30');
});
t('CC: conception 1 Dec 2026 -> due 24 Aug 2027 (+266); as of 1 Mar 2027 -> 14 weeks 6 days', () => {
  // python3 -c "from datetime import date,timedelta as T;c=date(2026,12,1);print(c+T(266),(date(2027,3,1)-(c-T(14))).days)" -> 2027-08-24 104
  const r = calc({ method: 'conception', date: '2026-12-01', asof: '2027-03-01' });
  assert.equal(r.iso.due, '2027-08-24');
  assert.equal(r.headline.display.text, '14 weeks 6 days');
});
t('ACOG trimester edges: 13w6d first, 14w0d second, 27w6d second, 28w0d third', () => {
  // python3 -c "from datetime import date,timedelta as T;b=date(2027,1,1);print([b+T(n) for n in (97,98,195,196)])"
  const tri = (asof) => line(calc({ date: '2027-01-01', asof }), 'trimester').text;
  assert.equal(tri('2027-04-08'), 'First trimester');
  assert.equal(tri('2027-04-09'), 'Second trimester');
  assert.equal(tri('2027-07-15'), 'Second trimester');
  assert.equal(tri('2027-07-16'), 'Third trimester');
});
t('PY leap year: LMP 1 Jun 2027 -> due 7 Mar 2028 (crosses 29 Feb 2028)', () => {
  // python3 -c "from datetime import date,timedelta as T;print(date(2027,6,1)+T(280))" -> 2028-03-07
  assert.equal(calc({ date: '2027-06-01', asof: '2027-06-01' }).iso.due, '2028-03-07');
});
t('PY daylight saving: LMP 14 Mar 2027 as of 7 Nov 2027 -> 238 days = 34 weeks 0 days, due 19 Dec 2027', () => {
  // python3 -c "from datetime import date,timedelta as T;print(date(2027,3,14)+T(280),(date(2027,11,7)-date(2027,3,14)).days)" -> 2027-12-19 238
  const r = calc({ date: '2027-03-14', asof: '2027-11-07' });
  assert.equal(r.headline.display.text, '34 weeks 0 days');
  assert.equal(r.iso.due, '2027-12-19');
});
t('Blank and impossible dates give a friendly dash, never throw', () => {
  for (const date of ['', '2027-02-30', 'abc', null]) {
    const r = calc({ date });
    assert.equal(r.headline.display.text, '–');
    assert.match(r.summary, /Enter the first day of your last period/);
  }
});
t('As-of date before the period -> dash with explanation; far future -> dash', () => {
  const r = calc({ asof: '2026-10-01' });
  assert.equal(r.headline.display.text, '–'); assert.match(r.summary, /before/);
  const r2 = calc({ asof: '2030-01-01' });
  assert.equal(r2.headline.display.text, '–'); assert.match(r2.summary, /check the dates/);
});
t('Cycle blank or 0 uses 28; cycle 60 falls back to 28 with a note', () => {
  assert.equal(calc({ cycle: '' }).iso.due, '2027-08-08');
  assert.equal(calc({ cycle: 0 }).iso.due, '2027-08-08');
  const r = calc({ cycle: 60 });
  assert.equal(r.iso.due, '2027-08-08'); assert.ok(r.notes.some((n) => /outside the 20 to 45/.test(n)));
});
t('Week table: 43 rows, current week marked, medical-advice note present', () => {
  const r = calc({});
  assert.equal(r.table.rows.length, 43);
  assert.equal(r.table.rows[8][0], '8 (now)');
  assert.equal(r.table.rows[0][1], '1 Nov 2026 – 7 Nov 2026');
  assert.ok(r.notes.some((n) => /not medical advice/.test(n) && /doctor or midwife/.test(n)));
});

console.log(`${pass} passed`);
