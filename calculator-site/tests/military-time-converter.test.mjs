// Tests for engines/military-time-converter.js. Run: node tests/military-time-converter.test.mjs
// Sources (opened 2026-12-31):
//  [TM]  Today's Military https://www.todaysmilitary.com/life-in-the-military/customs-practices/alphabet-time :
//        four digits, no colon; 9:00 a.m. = 0900; 3:12 p.m. = 1512; 0930 "zero nine thirty hours"; 0709 "zero seven zero nine hours";
//        1100 "eleven hundred hours"; 12:00 A.M. = 0000 "Zero-Hundred Hours"; 1200 "Twelve-Hundred Hours"; 1330 "Thirteen-Thirty Hours".
//  [TAD] timeanddate.com https://www.timeanddate.com/time/military-time.html : 1:00 am = 0100; 0530 "zero five thirty hours";
//        never "thousand" for 1000; 0000 and 2400 = 12:00 am (midnight); 1200 = 12:00 pm (noon); 1:00 pm = 13:00; 11 pm = 23:00.
// Exact string comparisons.
import assert from 'node:assert/strict';
import { calculate } from '../engines/military-time-converter.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const line = (r, id) => (r.lines.find((l) => l.id === id) || {}).text;
const c = (name, input, head, mil, sayMil, h12) => t(name, () => {
  const r = calculate({ value: input });
  assert.equal(r.headline.display.text, head);
  if (mil) assert.equal(line(r, 'military'), mil);
  if (sayMil) assert.equal(line(r, 'say_mil'), sayMil);
  if (h12) assert.equal(line(r, 'h12'), h12);
});

c('TM 9:00 am = 0900', '9:00 am', '0900', '0900', 'zero nine hundred hours');
c('TM 3:12 pm = 1512', '3:12 pm', '1512', '1512', 'fifteen twelve hours');
c('TM 0930 said "zero nine thirty hours"', '0930', '9:30 AM', '0930', 'zero nine thirty hours', '9:30 AM');
c('TM 0709 said "zero seven zero nine hours"', '0709', '7:09 AM', '0709', 'zero seven zero nine hours');
c('TM 1100 said "eleven hundred hours"', '1100', '11:00 AM', '1100', 'eleven hundred hours');
c('TM 12:00 am = 0000 "zero hundred hours"', '12:00 am', '0000', '0000', 'zero hundred hours');
c('TM 1200 = noon, "twelve hundred hours"', '1200', '12:00 PM', '1200', 'twelve hundred hours');
c('TM 1330 said "thirteen thirty hours"', '13:30', '1:30 PM', '1330', 'thirteen thirty hours');
c('TAD 1:00 am = 0100', '1am', '0100', '0100', 'zero one hundred hours');
c('TAD 0530 said "zero five thirty hours"', '0530', '5:30 AM', '0530', 'zero five thirty hours');
c('TAD 1000 is "ten hundred hours", never thousand', '1000', '10:00 AM', '1000', 'ten hundred hours');
c('TAD 11 pm = 2300', '11 PM', '2300', '2300', 'twenty-three hundred hours');
c('TAD 2400 = 12:00 am (midnight, end of day)', '2400', '12:00 AM', '2400', 'twenty-four hundred hours');
c('brief example 7:45 pm = 1945 "nineteen forty-five hours"', '7:45 pm', '1945', '1945', 'nineteen forty-five hours');
c('brief example 1945 = 7:45 PM', '1945', '7:45 PM', '1945', 'nineteen forty-five hours', '7:45 PM');
c('noon word', 'noon', '1200', '1200');
c('midnight word', 'midnight', '0000', '0000', 'zero hundred hours');
c('p.m. spelling', '7:45 p.m.', '1945', '1945');
c('compact 745pm', '745pm', '1945', '1945');
c('11:59 PM = 2359', '11:59 PM', '2359', '2359', 'twenty-three fifty-nine hours');
t('12-hour spoken form: 1945 -> "seven forty-five p.m.", 0709 -> "seven oh nine a.m."', () => {
  assert.equal(line(calculate({ value: '1945' }), 'say_12'), 'seven forty-five p.m.');
  assert.equal(line(calculate({ value: '0709' }), 'say_12'), 'seven oh nine a.m.');
});
t('7:45 with no am/pm is read as 24-hour and says so', () => { const r = calculate({ value: '7:45' }); assert.equal(r.headline.display.text, '7:45 AM'); assert.match(r.notes.join(' '), /24-hour/); });
t('blank input gives a friendly message', () => { const r = calculate({ value: '' }); assert.equal(r.headline.display.text, '–'); assert.match(r.summary, /Enter a time/); });
t('bad inputs give friendly messages, never throw', () => {
  for (const s of ['13 pm', '2560', '1975', 'abc', '0 am', 'x'.repeat(200), null, undefined, 1945]) { const r = calculate({ value: s }); assert.equal(typeof r.summary, 'string'); }
  assert.match(calculate({ value: '13 pm' }).summary, /1 to 12/);
  assert.match(calculate({ value: '1975' }).summary, /00 to 59/);
});
t('number value 1945 (not a string) still works', () => assert.equal(calculate({ value: 1945 }).headline.display.text, '7:45 PM'));

console.log(`${pass} passed`);
