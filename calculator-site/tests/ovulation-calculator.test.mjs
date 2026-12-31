// Tests for engines/ovulation-calculator.js. Run: node tests/ovulation-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [NHS]    https://www.nhs.uk/conditions/periods/fertility-in-the-menstrual-cycle/ : ovulation around 10 to 16 days before the
//           next period; average cycle about 28 days, fertility around day 14 of a 28-day cycle.
//  [WILCOX] BMJ 2000 https://pmc.ncbi.nlm.nih.gov/articles/PMC27529 : fertile window = 5 days before ovulation + ovulation day.
//  [CC]     Cleveland Clinic https://my.clevelandclinic.org/health/articles/10043-calculating-your-estimated-due-date : conception + 266 = due.
//  [PY]     python3 datetime: python3 -c "from datetime import date,timedelta as T;d=date(2027,1,1);c,l=28,14;
//           print([(d+T(i*c+c-l-5),d+T(i*c+c-l),d+T(i*c+c)) for i in (0,5)])"  (and c,l = 32,14 / 25,14 / 28,12)
// Tolerance: none (whole days).
import assert from 'node:assert/strict';
import { calculate } from '../engines/ovulation-calculator.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => r.lines.find((l) => l.id === id);
const calc = (o) => calculate({ date: '2027-01-01', cycle: 28, luteal: 14, ...o });

t('NHS + PY: 28-day cycle from 1 Jan 2027 -> ovulation 15 Jan (14 days after), window 10-15 Jan, next period 29 Jan', () => {
  const r = calc({});
  assert.equal(r.iso.ovulation, '2027-01-15');
  assert.equal(line(r, 'after').amount, 14);
  assert.equal(line(r, 'window').text, '10 Jan 2027 – 15 Jan 2027');
  assert.equal(r.iso.next, '2027-01-29');
});
t('PY: 28-day cycle, 6th cycle -> window 30 May - 4 Jun 2027, next period 18 Jun', () => {
  const row = calc({}).table.rows[5];
  assert.deepEqual(row, ['6', '21 May 2027', '30 May 2027 – 4 Jun 2027', '4 Jun 2027', '14', '18 Jun 2027']);
});
t('PY: 32-day cycle -> ovulation 19 Jan; 6th cycle ovulation 28 Jun 2027', () => {
  const r = calc({ cycle: 32 });
  assert.equal(r.iso.ovulation, '2027-01-19');
  assert.equal(r.table.rows[5][3], '28 Jun 2027');
  assert.equal(r.table.rows[5][5], '12 Jul 2027');
});
t('PY: 25-day cycle -> ovulation 12 Jan; 6th cycle window 12-17 May 2027', () => {
  const r = calc({ cycle: 25 });
  assert.equal(r.iso.ovulation, '2027-01-12');
  assert.equal(r.table.rows[5][2], '12 May 2027 – 17 May 2027');
});
t('NHS: 12-day luteal phase -> ovulation 17 Jan 2027', () => assert.equal(calc({ luteal: 12 }).iso.ovulation, '2027-01-17'));
t('WILCOX 1995 (chance highest on ovulation day): best days = last 3 days of the window', () => assert.equal(line(calc({}), 'peak').text, '13 Jan 2027 – 15 Jan 2027'));
t('CC + PY: due date if conceived = ovulation + 266 -> Friday, 8 October 2027', () => {
  // python3 -c "from datetime import date,timedelta as T;d=date(2027,1,15)+T(266);print(d,d.strftime('%A'))" -> 2027-10-08 Friday
  assert.equal(line(calc({}), 'due').text, 'Friday, 8 October 2027');
});
t('PY: 4th cycle start from 10 Feb 2027 = 5 May, ovulation 19 May 2027', () => {
  // python3 -c "from datetime import date,timedelta as T;print(date(2027,2,10)+T(84),date(2027,2,10)+T(98))" -> 2027-05-05 2027-05-19
  const r = calc({ date: '2027-02-10' });
  assert.equal(r.table.rows[3][1], '5 May 2027'); assert.equal(r.table.rows[3][3], '19 May 2027');
});
t('Six rows exactly', () => assert.equal(calc({}).table.rows.length, 6));
t('Blank or bad date -> dash; blank or zero cycle -> 28; 60-day cycle and 20-day luteal fall back with notes', () => {
  assert.equal(calc({ date: '' }).headline.display.text, '–');
  assert.equal(calc({ date: '2027-02-31' }).headline.display.text, '–');
  assert.equal(calc({ cycle: '' }).iso.ovulation, '2027-01-15');
  assert.equal(calc({ cycle: 0, luteal: 0 }).iso.ovulation, '2027-01-15');
  const r = calc({ cycle: 60, luteal: 20 });
  assert.equal(r.iso.ovulation, '2027-01-15'); assert.equal(r.notes.filter((n) => /was used/.test(n)).length, 2);
});
t('Not-contraception note present', () => assert.ok(calc({}).notes.some((n) => /not medical advice/.test(n) && /avoid pregnancy/.test(n))));

console.log(`${pass} passed`);
