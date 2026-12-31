// Time calculator: add or subtract days, hours, minutes and seconds to a clock time, or add / subtract two durations.
// Everything is worked in whole seconds. Pure ES module.

const nf = (n, dg = 0) => new Intl.NumberFormat('en-US', { maximumFractionDigits: dg }).format(n);
const pad = (n) => String(n).padStart(2, '0');
const num = (x) => { const n = Number(x); return Number.isFinite(n) ? n : 0; };
const MAXV = 1e9;

function parseTime(s) {
  const m = /^\s*(\d{1,2}):(\d{2})(?::(\d{2}))?\s*$/.exec(String(s ?? ''));
  if (!m) return null;
  const h = +m[1], mi = +m[2], se = m[3] ? +m[3] : 0;
  if (h > 23 || mi > 59 || se > 59) return null;
  return h * 3600 + mi * 60 + se;
}
// Clock text for seconds after midnight (0..86399): 24-hour and 12-hour.
const clock24 = (t) => { const h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), s = t % 60; return `${pad(h)}:${pad(m)}${s ? ':' + pad(s) : ''}`; };
const clock12 = (t) => { const h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), s = t % 60; return `${h % 12 === 0 ? 12 : h % 12}:${pad(m)}${s ? ':' + pad(s) : ''} ${h < 12 ? 'AM' : 'PM'}`; };
// Duration text: 1 day 2 h 3 min 4 s
function durText(sec) {
  if (sec === 0) return '0 s';
  const neg = sec < 0; let x = Math.abs(sec);
  const d = Math.floor(x / 86400); x -= d * 86400;
  const h = Math.floor(x / 3600); x -= h * 3600;
  const m = Math.floor(x / 60); const s = x - m * 60;
  const p = [];
  if (d) p.push(`${nf(d)} ${d === 1 ? 'day' : 'days'}`);
  if (h) p.push(`${h} h`);
  if (m) p.push(`${m} min`);
  if (s) p.push(`${s} s`);
  return (neg ? '−' : '') + p.join(' ');
}
const hms = (sec) => { const neg = sec < 0, x = Math.abs(sec); const h = Math.floor(x / 3600), m = Math.floor((x % 3600) / 60), s = x % 60; return `${neg ? '−' : ''}${nf(h)}:${pad(m)}:${pad(s)}`; };

const err = (msg) => ({ headline: { label: 'Result', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary: msg, notes: [] });

export const META = {
  id: 'time-calculator',
  category: 'dates-and-time',
  title: 'Time Calculator: Add or Subtract Hours, Minutes and Seconds',
  short: 'Time calculator',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Add or subtract days, hours, minutes and seconds to a time of day, or add and subtract two durations, with the answer in h:mm:ss and decimal hours.',
  checked: '2026-12-31',
  sources: [
    { label: 'Markus Kuhn: A summary of the international standard date notation ISO 8601 (24-hour hh:mm:ss time of day; 00:00 is midnight at the start of a day)', url: 'https://fits.gsfc.nasa.gov/iso-time.html' },
  ],
  assumptions: [
    'A day is 24 hours, an hour 60 minutes and a minute 60 seconds. Daylight saving changes and leap seconds are ignored.',
    'Times of day use the 24-hour clock (00:00 is midnight at the start of the day); the 12-hour form is also shown.',
    'Decimal entries are allowed (1.5 hours = 1 h 30 min) and the total is rounded to the nearest second.',
    'Each box is limited to 1,000,000,000.',
  ],
  method: [
    'Every value is turned into seconds: days x 86,400 + hours x 3,600 + minutes x 60 + seconds.',
    'Time of day: start time in seconds after midnight, plus or minus the amount; whole days that pass are shown as days later or earlier, and the rest is the new clock time.',
    'Durations: first duration plus or minus the second, then split back into days, hours, minutes and seconds, and also shown as decimal hours and total minutes.',
  ],
  faq: [
    { q: 'What time is it 8 hours after 7:30 PM?', a: 'Choose "Add to a time of day", enter 19:30 and 8 hours: the answer is 03:30 (3:30 AM) the next day.' },
    { q: 'How do I add up several durations?', a: 'Add two at a time: put the first in the first duration boxes and the second in the amount boxes, then carry the result into the first boxes and add the next one.' },
    { q: 'How do I turn hours and minutes into decimal hours?', a: 'Divide the minutes by 60 and add them to the hours. 7 h 45 min is 7 + 45/60 = 7.75 hours. The result shows decimal hours for every duration.' },
    { q: 'Does it allow for daylight saving time?', a: 'No. It treats every day as exactly 24 hours. On the night the clocks change, real elapsed time is an hour more or less than the clock difference.' },
  ],
  guide: 'This time calculator does two jobs. It can start from a time of day, such as 09:15, and tell you the clock time a number of days, hours, minutes and seconds later or earlier. Or it can work with two durations, such as 3 h 40 min and 2 h 35 min, and add them or take one from the other.\n\nFor a time of day, the answer gives the new time on the 24-hour clock and the 12-hour clock, and says how many days later or earlier it falls. Adding 30 hours to 22:00 gives 04:00 two days later, because 22:00 plus 2 hours is midnight and 28 more hours is one more day and 4 hours.\n\nFor durations, the answer is split into days, hours, minutes and seconds, and is also given as h:mm:ss, decimal hours and total minutes, which is handy for timesheets, travel times and race splits. A subtraction can go below zero; the result then shows with a minus sign.\n\nEverything is worked in whole seconds, using 60 seconds to the minute, 60 minutes to the hour and 24 hours to the day. Clock changes for daylight saving are not taken into account. To find the hours between a start and finish time, try the hours calculator.',
};

const D = (pre, lab) => [
  { id: pre + 'Days', label: `${lab}: days`, type: 'number', default: 0, min: 0, step: 1 },
  { id: pre + 'Hours', label: `${lab}: hours`, type: 'number', default: 0, min: 0, step: 1 },
  { id: pre + 'Minutes', label: `${lab}: minutes`, type: 'number', default: 0, min: 0, step: 1 },
  { id: pre + 'Seconds', label: `${lab}: seconds`, type: 'number', default: 0, min: 0, step: 1 },
];
export const INPUTS = [
  { id: 'mode', label: 'What do you want to do?', type: 'select', default: 'timeAdd', main: true, options: [
    { value: 'timeAdd', label: 'Add to a time of day' },
    { value: 'timeSub', label: 'Subtract from a time of day' },
    { value: 'durAdd', label: 'Add two durations' },
    { value: 'durSub', label: 'Subtract a duration from another' },
  ] },
  { id: 'startTime', label: 'Time of day (for the time-of-day options)', type: 'time', default: '09:00' },
  ...D('a', 'First duration'),
  ...D('b', 'Amount to add or subtract'),
];

export function calculate(v) {
  const mode = ['timeAdd', 'timeSub', 'durAdd', 'durSub'].includes(v.mode) ? v.mode : 'timeAdd';
  const notes = [];
  const secs = (pre) => {
    let raw = 0;
    for (const [k, f] of [['Days', 86400], ['Hours', 3600], ['Minutes', 60], ['Seconds', 1]]) {
      const x = num(v[pre + k]);
      if (Math.abs(x) > MAXV) return null;
      raw += x * f;
    }
    const r = Math.round(raw);
    if (Math.abs(r - raw) > 1e-6) notes.push(`${nf(raw, 3)} seconds was rounded to ${nf(r)} seconds.`);
    return r;
  };
  const b = secs('b');
  if (b === null) return err('Please keep each box to 1,000,000,000 or less.');
  const sign = mode === 'timeSub' || mode === 'durSub' ? -1 : 1;

  if (mode === 'timeAdd' || mode === 'timeSub') {
    const st = parseTime(v.startTime);
    if (st === null) return err(String(v.startTime ?? '').trim() ? 'That time of day is not valid. Use the 24-hour form, such as 09:30 or 21:45.' : 'Enter a time of day, then the days, hours, minutes or seconds to add or subtract.');
    const total = st + sign * b;
    const dayOff = Math.floor(total / 86400), tod = total - dayOff * 86400;
    const dayTxt = dayOff === 0 ? 'the same day' : dayOff === 1 ? 'the next day' : dayOff === -1 ? 'the day before' : dayOff > 0 ? `${nf(dayOff)} days later` : `${nf(-dayOff)} days earlier`;
    return {
      headline: { label: 'New time', amount: tod / 3600, display: { text: `${clock24(tod)} (${clock12(tod)}), ${dayTxt}` } },
      gross: null,
      lines: [
        { id: 'time24', label: 'New time (24-hour)', amount: 0, kind: 'info', text: clock24(tod) },
        { id: 'time12', label: 'New time (12-hour)', amount: 0, kind: 'info', text: clock12(tod) },
        { id: 'dayOffset', label: 'Days later (+) or earlier (−)', amount: dayOff, kind: 'info', unit: Math.abs(dayOff) === 1 ? 'day' : 'days' },
        { id: 'start', label: 'Start time', amount: 0, kind: 'info', text: `${clock24(st)} (${clock12(st)})` },
        { id: 'change', label: sign < 0 ? 'Time subtracted' : 'Time added', amount: 0, kind: 'info', text: durText(b) },
      ],
      summary: `${clock24(st)} ${sign < 0 ? 'minus' : 'plus'} ${durText(b)} is ${clock24(tod)} (${clock12(tod)}) ${dayTxt}.`,
      notes,
    };
  }
  const a = secs('a');
  if (a === null) return err('Please keep each box to 1,000,000,000 or less.');
  const total = a + sign * b;
  return {
    headline: { label: sign < 0 ? 'Difference' : 'Total time', amount: total / 3600, display: { text: durText(total) } },
    gross: null,
    lines: [
      { id: 'dhms', label: 'Days, hours, minutes, seconds', amount: 0, kind: 'info', text: durText(total) },
      { id: 'hms', label: 'As h:mm:ss', amount: 0, kind: 'info', text: hms(total) },
      { id: 'hours', label: 'Decimal hours', amount: Math.round((total / 3600) * 1e4) / 1e4, kind: 'info', unit: 'hours' },
      { id: 'minutes', label: 'Total minutes', amount: Math.round((total / 60) * 100) / 100, kind: 'info', unit: 'minutes' },
      { id: 'seconds', label: 'Total seconds', amount: total, kind: 'info', unit: 'seconds' },
      { id: 'first', label: 'First duration', amount: 0, kind: 'info', text: durText(a) },
      { id: 'second', label: sign < 0 ? 'Subtracted' : 'Added', amount: 0, kind: 'info', text: durText(b) },
    ],
    summary: `${durText(a)} ${sign < 0 ? 'minus' : 'plus'} ${durText(b)} is ${durText(total)} (${nf(total / 3600, 4)} hours).`,
    notes: total < 0 ? [...notes, 'The second duration is longer than the first, so the result is negative.'] : notes,
  };
}
