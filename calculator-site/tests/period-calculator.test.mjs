// Tests for engines/period-calculator.js. Run: node tests/period-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [NHS] https://www.nhs.uk/conditions/periods/fertility-in-the-menstrual-cycle/ : average cycle about 28 days, 21 to 35 normal;
//        periods last around 2 to 7 days; ovulation around 10 to 16 days before the next period.
//  [PY]  python3 datetime: python3 -c "from datetime import date,timedelta as T;d=date(2027,1,1);c,l=28,5;
//        print([(d+T(i*c),d+T(i*c+l-1),(d+T(i*c)).strftime('%A')) for i in (1,6)])"  (and c,l = 31,4 / 24,7)
//        -> 28,5: 2027-01-29..02-02 Friday; 2027-06-18..06-22 Friday. 31,4: 2027-02-01..02-04 Monday; 2027-07-06..07-09 Tuesday.
//           24,7: 2027-01-25..01-31 Monday; 2027-05-25..05-31 Tuesday.
// Tolerance: none (whole days).
import assert from 'node:assert/strict';
import { calculate } from '../engines/period-calculator.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => r.lines.find((l) => l.id === id);
const calc = (o) => calculate({ date: '2027-01-01', cycle: 28, length: 5, asof: '2027-01-01', ...o });

t('PY: 28-day cycle, 5-day period -> next Friday 29 Jan to Tuesday 2 Feb 2027', () => {
  const r = calc({});
  assert.equal(r.headline.display.text, 'Friday, 29 January 2027');
  assert.equal(line(r, 'end').text, 'Tuesday, 2 February 2027');
});
t('PY: 28/5 sixth period 18-22 Jun 2027', () => {
  const row = calc({}).table.rows[5];
  assert.equal(row[1], 'Friday, 18 June 2027'); assert.equal(row[2], 'Tuesday, 22 June 2027');
});
t('PY: 31-day cycle, 4-day period -> 1-4 Feb 2027; sixth 6-9 Jul 2027', () => {
  const r = calc({ cycle: 31, length: 4 });
  assert.equal(r.iso.next, '2027-02-01');
  assert.equal(r.table.rows[5][1], 'Tuesday, 6 July 2027'); assert.equal(r.table.rows[5][2], 'Friday, 9 July 2027');
});
t('PY: 24-day cycle, 7-day period -> 25-31 Jan 2027; sixth 25-31 May 2027', () => {
  const r = calc({ cycle: 24, length: 7 });
  assert.equal(line(r, 'end').text, 'Sunday, 31 January 2027');
  assert.equal(r.table.rows[5][1], 'Tuesday, 25 May 2027');
});
t('NHS example in guide: 1 Mar 2027 + 28 -> 29 Mar 2027', () => {
  // python3 -c "from datetime import date,timedelta as T;print(date(2027,3,1)+T(28))" -> 2027-03-29
  assert.equal(calc({ date: '2027-03-01', asof: '2027-03-01' }).iso.next, '2027-03-29');
});
t('PY leap: 9 Feb 2028, 20-day cycle, 3 days -> 29 Feb to 2 Mar 2028; 2nd 20 Mar 2028', () => {
  // python3 -c "from datetime import date,timedelta as T;d=date(2028,2,9);print(d+T(20),d+T(22),d+T(40))" -> 2028-02-29 2028-03-02 2028-03-20
  const r = calc({ date: '2028-02-09', cycle: 20, length: 3, asof: '2028-02-09' });
  assert.equal(r.iso.next, '2028-02-29'); assert.equal(line(r, 'end').text, 'Thursday, 2 March 2028');
  assert.equal(r.table.rows[1][1], 'Monday, 20 March 2028');
});
t('NHS: ovulation estimate 14 days before the next period -> Friday, 15 January 2027', () => assert.equal(line(calc({}), 'ovulation').text, 'Friday, 15 January 2027'));
t('Late period: today 8 Feb 2027 is 10 days after 29 Jan -> late line and note', () => {
  // python3 -c "from datetime import date;print((date(2027,2,8)-date(2027,1,29)).days)" -> 10
  const r = calc({ asof: '2027-02-08' });
  assert.equal(line(r, 'late').amount, 10); assert.ok(r.notes.some((n) => /home test/.test(n)));
});
t('Six rows exactly; 1-day period ends the same day it starts', () => {
  const r = calc({ length: 1 });
  assert.equal(r.table.rows.length, 6); assert.equal(r.table.rows[0][1], r.table.rows[0][2]);
});
t('Blank or bad date -> dash; blank/0 cycle and length -> 28 and 5; 90-day cycle and 15-day period fall back with notes', () => {
  assert.equal(calc({ date: '' }).headline.display.text, '–');
  assert.equal(calc({ date: '2027-06-31' }).headline.display.text, '–');
  assert.equal(calc({ cycle: '', length: '' }).iso.next, '2027-01-29');
  assert.equal(line(calc({ cycle: 0, length: 0 }), 'end').text, 'Tuesday, 2 February 2027');
  const r = calc({ cycle: 90, length: 15 });
  assert.equal(r.iso.next, '2027-01-29'); assert.equal(r.notes.filter((n) => /was used/.test(n)).length, 2);
});
t('Medical-advice note present', () => assert.ok(calc({}).notes.some((n) => /not medical advice/.test(n))));

console.log(`${pass} passed`);
