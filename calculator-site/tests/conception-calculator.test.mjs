// Tests for engines/conception-calculator.js. Run: node tests/conception-calculator.test.mjs
// Sources (opened 2026-12-31):
//  [CC]   Cleveland Clinic https://my.clevelandclinic.org/health/articles/10043-calculating-your-estimated-due-date :
//         conception + 266 days = due date, so conception = due date - 266; LMP 1 Feb -> due 8 Nov.
//  [PERI] Perinatology.com https://www.perinatology.com/calculators/Due-Date.htm : LMP is about conception - 14 days.
//  [NHS]  https://www.nhs.uk/conditions/periods/fertility-in-the-menstrual-cycle/ : ovulation 10 to 16 days before the next period.
//  [WILCOX] BMJ 2000 https://pmc.ncbi.nlm.nih.gov/articles/PMC27529 : fertile window = 5 days before ovulation + ovulation day.
//  [PY]   python3 datetime, command pasted on the case.
// Tolerance: none (whole days).
import assert from 'node:assert/strict';
import { calculate } from '../engines/conception-calculator.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => r.lines.find((l) => l.id === id);
const calc = (o) => calculate({ method: 'due', date: '2027-09-01', cycle: 28, ...o });

t('CC: due 1 Sep 2027 -> conception 9 Dec 2026 (-266)', () => {
  // python3 -c "from datetime import date,timedelta as T;print(date(2027,9,1)-T(266))" -> 2026-12-09
  const r = calc({});
  assert.equal(r.iso.conception, '2026-12-09');
  assert.equal(r.headline.display.text, 'Wednesday, 9 December 2026');
});
t('WILCOX + PY: fertile window 4 Dec - 9 Dec 2026', () => assert.equal(line(calc({}), 'window').text, '4 Dec 2026 – 9 Dec 2026'));
t('NHS + PY: possible ovulation range = due - 268 to due - 262 -> 7 Dec - 13 Dec 2026', () => {
  // python3 -c "from datetime import date,timedelta as T;d=date(2027,9,1);print(d-T(268),d-T(262))" -> 2026-12-07 2026-12-13
  assert.equal(line(calc({}), 'range').text, '7 Dec 2026 – 13 Dec 2026');
});
t('CC round trip: due 8 Nov 2027 -> conception 15 Feb 2027 = LMP 1 Feb + 14 (PERI)', () => {
  // python3 -c "from datetime import date,timedelta as T;print(date(2027,11,8)-T(266))" -> 2027-02-15
  assert.equal(calc({ date: '2027-11-08' }).iso.conception, '2027-02-15');
  assert.equal(calc({ method: 'lmp', date: '2027-02-01' }).iso.conception, '2027-02-15');
});
t('PY: LMP 5 Jan 2027, 28-day cycle -> 19 Jan 2027, due 12 Oct 2027', () => {
  // python3 -c "from datetime import date,timedelta as T;l=date(2027,1,5);print(l+T(14),l+T(14+266))" -> 2027-01-19 2027-10-12
  const r = calc({ method: 'lmp', date: '2027-01-05' });
  assert.equal(r.iso.conception, '2027-01-19'); assert.equal(r.iso.due, '2027-10-12');
});
t('PY: LMP 5 Jan 2027, 35-day cycle -> 26 Jan 2027', () => {
  // python3 -c "from datetime import date,timedelta as T;print(date(2027,1,5)+T(35-14))" -> 2027-01-26
  assert.equal(calc({ method: 'lmp', date: '2027-01-05', cycle: 35 }).iso.conception, '2027-01-26');
});
t('NHS + PY: LMP 5 Jan 2027, 24-day cycle -> 15 Jan; range 13-19 Jan 2027', () => {
  // python3 -c "from datetime import date,timedelta as T;l=date(2027,1,5);print(l+T(10),l+T(24-16),l+T(24-10))" -> 2027-01-15 2027-01-13 2027-01-19
  const r = calc({ method: 'lmp', date: '2027-01-05', cycle: 24 });
  assert.equal(r.iso.conception, '2027-01-15');
  assert.equal(line(r, 'range').text, '13 Jan 2027 – 19 Jan 2027');
});
t('PY leap: LMP 1 Mar 2028 -> 15 Mar 2028; LMP 20 Feb 2028, 30-day cycle -> 7 Mar 2028', () => {
  // python3 -c "from datetime import date,timedelta as T;print(date(2028,3,1)+T(14),date(2028,2,20)+T(16))" -> 2028-03-15 2028-03-07
  assert.equal(calc({ method: 'lmp', date: '2028-03-01' }).iso.conception, '2028-03-15');
  assert.equal(calc({ method: 'lmp', date: '2028-02-20', cycle: 30 }).iso.conception, '2028-03-07');
});
t('Blank and invalid dates give a dash, never throw', () => {
  for (const date of ['', '2027-04-31', 'x']) assert.equal(calc({ date }).headline.display.text, '–');
  assert.match(calc({ method: 'lmp', date: '' }).summary, /last period/);
});
t('Cycle 0 -> 28; cycle 70 -> 28 with a note; cycle ignored for the due-date method', () => {
  assert.equal(calc({ method: 'lmp', date: '2027-01-05', cycle: 0 }).iso.conception, '2027-01-19');
  const r = calc({ method: 'lmp', date: '2027-01-05', cycle: 70 });
  assert.equal(r.iso.conception, '2027-01-19'); assert.ok(r.notes.some((n) => /outside/.test(n)));
  assert.equal(calc({ cycle: 40 }).iso.conception, '2026-12-09');
});
t('Medical-advice and no-proof note present', () => assert.ok(calc({}).notes.some((n) => /not medical advice/.test(n) && /doctor or midwife/.test(n))));

console.log(`${pass} passed`);
