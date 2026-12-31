// Tests for engines/sleep-calculator.js. Run: node tests/sleep-calculator.test.mjs
// Method (NHLBI 80-100 min cycles -> 90 min; Cleveland Clinic 10-20 min to fall asleep -> 15 min; sources opened 2026-12-31).
// Expected times come from a separate python3 datetime computation:
//   python3 -c "from datetime import datetime as D, timedelta as T
//   def f(s,lat,n,mode): t=D(2000,1,2,int(s[:2]),int(s[3:])); d=T(minutes=lat+90*n); return (t+d if mode=='bed' else t-d).strftime('%H:%M')
//   print([f('07:00',15,n,'wake') for n in (6,5,4,3)])"
// Each array is for 6, 5, 4, 3 cycles. Exact match (whole minutes).
import assert from 'node:assert/strict';
import { calculate } from '../engines/sleep-calculator.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const hhmm = (s) => (s || '').slice(0, 5);
const run = (o) => calculate({ time: '07:00', mode: 'wake', latency: 15, ...o });
const c = (name, o, exp) => t(name, () => {
  const r = run(o);
  [6, 5, 4, 3].forEach((n, i) => assert.equal(hhmm(r.lines.find((l) => l.id === `c${n}`).text), exp[i], `${n} cycles`));
  assert.equal(hhmm(r.headline.display.text), exp[1], 'headline is 5 cycles');
});

c('wake 07:00, 15 min -> bed 21:45 / 23:15 / 00:45 / 02:15', {}, ['21:45', '23:15', '00:45', '02:15']);
c('wake 06:30, 15 min', { time: '06:30' }, ['21:15', '22:45', '00:15', '01:45']);
c('bed 23:00, 15 min -> wake 08:15 / 06:45 / 05:15 / 03:45', { time: '23:00', mode: 'bed' }, ['08:15', '06:45', '05:15', '03:45']);
c('bed 00:00 with 0 min to fall asleep (zero)', { time: '00:00', mode: 'bed', latency: 0 }, ['09:00', '07:30', '06:00', '04:30']);
c('wake 00:00 with 0 min wraps to the previous afternoon', { time: '00:00', latency: 0 }, ['15:00', '16:30', '18:00', '19:30']);
c('bed 22:45, 30 min to fall asleep', { time: '22:45', mode: 'bed', latency: 30 }, ['08:15', '06:45', '05:15', '03:45']);
c('wake 05:15, 120 min (the cap)', { time: '05:15', latency: 120 }, ['18:15', '19:45', '21:15', '22:45']);
c('very large latency 500 is capped at 120', { time: '05:15', latency: 500 }, ['18:15', '19:45', '21:15', '22:45']);
c('blank latency falls back to 15 (noon wake-up)', { time: '12:00', latency: '' }, ['02:45', '04:15', '05:45', '07:15']);
t('12-hour form shown too: 23:15 (11:15 pm)', () => assert.equal(run({}).headline.display.text, '23:15 (11:15 pm)'));
t('7+ hours note (CDC, AASM) and not-medical-advice note', () => { const n = run({}).notes.join(' '); assert.match(n, /7 or more hours/); assert.match(n, /not medical advice/); });
t('table marks 5 and 6 cycles as 7+ hours only', () => assert.deepEqual(run({}).table.rows.map((r) => r[3]), ['No', 'No', 'No', 'No', 'Yes', 'Yes']));
t('blank or bad time gives a message', () => {
  for (const time of ['', '25:00', '7am', '12:60']) { const r = run({ time }); assert.equal(r.headline.display.text, '–'); assert.match(r.summary, /Enter the time/); }
});

console.log(`${pass} passed`);
