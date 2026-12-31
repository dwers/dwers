// Tests for engines/due-date-calculator.js. Run: node tests/due-date-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [ACOG] ACOG Committee Opinion 700 https://www.healthcare.uiowa.edu/familymedicine/fpinfo/OB/OB2017/ACOG%20redating%20gestational%20age.pdf
//         EDD = LMP + 280 days; "for a day-5 embryo, the EDD would be 261 days from the embryo replacement date";
//         "the EDD for a day-3 embryo would be 263 days from the embryo replacement date".
//  [CC]   Cleveland Clinic https://my.clevelandclinic.org/health/articles/10043-calculating-your-estimated-due-date :
//         LMP February 1 -> due November 8; conception + 266 days (38 weeks); IVF day-5 + 261, day-3 + 263.
//  [PERI] Perinatology.com https://www.perinatology.com/calculators/Due-Date.htm : corrected LMP = LMP + (cycle length - 28);
//         IVF: conception = transfer - embryo age, EDD = conception + 266 (independent cross-check of ACOG's 261/263).
//  [NICHD] https://www.nichd.nih.gov/ncmhep/initiatives/know-your-terms/health-care-providers : early term 37w, full term 39w-40w6d, postterm 42w.
//  [PY]   python3 datetime, command pasted on the case.
// Tolerance: none (whole days).
import assert from 'node:assert/strict';
import { calculate } from '../engines/due-date-calculator.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => r.lines.find((l) => l.id === id);
const calc = (o) => calculate({ method: 'lmp', date: '2026-12-01', cycle: 28, asof: '2027-01-01', ...o });

t('CC: LMP 1 Feb 2027 -> Monday, 8 November 2027', () => {
  // python3 -c "from datetime import date,timedelta as T;print(date(2027,2,1)+T(280))" -> 2027-11-08
  const r = calc({ date: '2027-02-01' });
  assert.equal(r.headline.display.text, 'Monday, 8 November 2027');
});
t('ACOG + PY: LMP 1 Dec 2026 -> 7 Sep 2027; as of 1 Jan 2027 -> 4 weeks 3 days', () => {
  // python3 -c "from datetime import date,timedelta as T;print(date(2026,12,1)+T(280),(date(2027,1,1)-date(2026,12,1)).days)" -> 2027-09-07 31
  const r = calc({});
  assert.equal(r.iso.due, '2027-09-07');
  assert.equal(line(r, 'weeks').text, '4 weeks 3 days');
});
t('PERI: 40-day cycle -> 12 days later, 19 Sep 2027', () => {
  // python3 -c "from datetime import date,timedelta as T;print(date(2026,12,1)+T(12+280))" -> 2027-09-19
  assert.equal(calc({ cycle: 40 }).iso.due, '2027-09-19');
});
t('PERI: 21-day cycle -> 7 days earlier, 31 Aug 2027', () => {
  // python3 -c "from datetime import date,timedelta as T;print(date(2026,12,1)-T(7)+T(280))" -> 2027-08-31
  assert.equal(calc({ cycle: 21 }).iso.due, '2027-08-31');
});
t('CC: conception 10 Jan 2027 + 266 -> 3 Oct 2027', () => {
  // python3 -c "from datetime import date,timedelta as T;print(date(2027,1,10)+T(266))" -> 2027-10-03
  assert.equal(calc({ method: 'conception', date: '2027-01-10' }).iso.due, '2027-10-03');
});
t('ACOG: day-3 embryo transfer 3 Mar 2027 + 263 -> 21 Nov 2027', () => {
  // python3 -c "from datetime import date,timedelta as T;print(date(2027,3,3)+T(263))" -> 2027-11-21
  const r = calc({ method: 'ivf3', date: '2027-03-03' });
  assert.equal(r.iso.due, '2027-11-21');
  assert.equal(r.iso.conception, '2027-02-28');
});
t('ACOG + PERI: day-5 embryo transfer 3 Mar 2027 + 261 = (transfer - 5) + 266 -> 19 Nov 2027', () => {
  // python3 -c "from datetime import date,timedelta as T;print(date(2027,3,3)+T(261), date(2027,3,3)-T(5)+T(266))" -> 2027-11-19 2027-11-19
  assert.equal(calc({ method: 'ivf5', date: '2027-03-03' }).iso.due, '2027-11-19');
});
t('NICHD + PY: key dates for LMP 1 Dec 2026', () => {
  // python3 -c "from datetime import date,timedelta as T;s=date(2026,12,1);print([s+T(n) for n in (98,196,259,273,286,294)])"
  //   -> 2027-03-09 2027-06-15 2027-08-17 2027-08-31 2027-09-13 2027-09-21
  const r = calc({});
  assert.equal(line(r, 'tri2').text, 'Tuesday, 9 March 2027');
  assert.equal(line(r, 'tri3').text, 'Tuesday, 15 June 2027');
  assert.equal(line(r, 'early').text, 'Tuesday, 17 August 2027');
  assert.equal(line(r, 'full').text, '31 Aug 2027 – 13 Sep 2027');
  assert.equal(line(r, 'post').text, 'Tuesday, 21 September 2027');
});
t('PY leap day: LMP 29 Feb 2024 -> 5 Dec 2024; day-3 transfer 20 May 2028 -> 7 Feb 2029', () => {
  // python3 -c "from datetime import date,timedelta as T;print(date(2024,2,29)+T(280), date(2028,5,20)+T(263))" -> 2024-12-05 2029-02-07
  assert.equal(calc({ date: '2024-02-29' }).iso.due, '2024-12-05');
  assert.equal(calc({ method: 'ivf3', date: '2028-05-20' }).iso.due, '2029-02-07');
});
t('Blank, impossible and text dates give a dash, never throw', () => {
  for (const date of ['', '2027-13-01', '2027-02-29', 'soon', undefined]) {
    const r = calc({ date });
    assert.equal(r.headline.display.text, '–');
    assert.match(r.summary, /Enter the first day of your last period/);
  }
  assert.match(calc({ method: 'ivf5', date: '' }).summary, /embryo transfer date/);
});
t('Cycle 0 or blank -> 28 days; cycle 99 -> 28 days with a note; blank as-of drops the weeks line', () => {
  assert.equal(calc({ cycle: 0 }).iso.due, '2027-09-07');
  assert.equal(calc({ cycle: '' }).iso.due, '2027-09-07');
  const r = calc({ cycle: 99 });
  assert.equal(r.iso.due, '2027-09-07'); assert.ok(r.notes.some((n) => /outside the 20 to 45/.test(n)));
  assert.equal(line(calc({ asof: '' }), 'weeks'), undefined);
});
t('Medical-advice note present', () => assert.ok(calc({}).notes.some((n) => /not medical advice/.test(n) && /doctor or midwife/.test(n))));

console.log(`${pass} passed`);
