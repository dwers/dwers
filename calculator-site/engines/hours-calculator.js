// Hours calculator: hours and minutes from a start time to an end time (crossing midnight when the end is earlier),
// minus an unpaid break, as h:mm and decimal hours. Pure ES module.

const nf = (n, dg = 2) => new Intl.NumberFormat('en-US', { maximumFractionDigits: dg }).format(n);
const pad = (n) => String(n).padStart(2, '0');
function parseTime(s) {
  const m = /^\s*(\d{1,2}):(\d{2})\s*$/.exec(String(s ?? ''));
  if (!m) return null;
  const h = +m[1], mi = +m[2];
  if (h > 23 || mi > 59) return null;
  return h * 60 + mi;
}
const clock12 = (t) => { const h = Math.floor(t / 60), m = t % 60; return `${h % 12 === 0 ? 12 : h % 12}:${pad(m)} ${h < 12 ? 'AM' : 'PM'}`; };
const hmm = (min) => `${Math.floor(min / 60)}:${pad(min % 60)}`;
const hmText = (min) => `${Math.floor(min / 60)} h ${min % 60} min`;

const err = (msg) => ({ headline: { label: 'Hours worked', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary: msg, notes: [] });

export const META = {
  id: 'hours-calculator',
  category: 'dates-and-time',
  title: 'Hours Calculator: Time Between Two Times, Minus Breaks',
  short: 'Hours between times',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Work out the hours and minutes between a start and end time, overnight shifts included, minus an unpaid break, as h:mm and decimal hours.',
  checked: '2026-12-31',
  sources: [
    { label: 'Markus Kuhn: A summary of the international standard date notation ISO 8601 (24-hour clock; 00:00 starts the day, 24:00 ends it)', url: 'https://fits.gsfc.nasa.gov/iso-time.html' },
    { label: 'U.S. Department of Labor Fact Sheet #22: Hours Worked under the FLSA (rest breaks and meal periods)', url: 'https://www.dol.gov/agencies/whd/fact-sheets/22-flsa-hours-worked' },
  ],
  assumptions: [
    'Times are entered on the 24-hour clock to the minute. If the end time is earlier than the start time, the shift is taken to end the next day.',
    'The same start and end time counts as 0 hours, not 24.',
    'The break is unpaid time taken off the total, in minutes. Whether a break must be paid depends on your employer and local law.',
    'A day change for daylight saving time is not taken into account (an overnight shift on that night is an hour longer or shorter).',
  ],
  method: [
    'Minutes worked = end time - start time in minutes; if that is negative, add 24 x 60 = 1,440 minutes (overnight).',
    'Subtract the unpaid break in minutes.',
    'h:mm = whole hours and the minutes left; decimal hours = minutes / 60 (for example 7 h 45 min = 7.75 hours).',
  ],
  faq: [
    { q: 'How do I convert minutes to decimal hours?', a: 'Divide the minutes by 60. 15 minutes is 0.25 hours, 30 minutes 0.5 and 45 minutes 0.75, so 8 h 45 min is 8.75 hours. Decimal hours are what you multiply by an hourly rate.' },
    { q: 'What if my shift goes past midnight?', a: 'Just enter the times. If the end time is earlier than the start, such as 22:00 to 06:00, the calculator assumes you finished the next morning and gives 8 hours.' },
    { q: 'Should breaks be taken off?', a: 'Only unpaid breaks. In the US, the Department of Labor says short rest breaks (usually 20 minutes or less) count as work time, while genuine meal periods (usually 30 minutes or more) when you are fully relieved of duty need not be paid.' },
    { q: 'How do I total a whole week?', a: 'Use the time card calculator, which takes a start, end and break for each day and adds them up, including overtime.' },
  ],
  guide: 'This hours calculator finds how long you worked, or how long anything lasted, between a start time and an end time. Enter the times on the 24-hour clock, take off any unpaid break in minutes, and you get the answer both as hours and minutes (h:mm) and as decimal hours.\n\nDecimal hours are what payroll uses. A shift from 08:30 to 17:15 with a 30-minute lunch is 8 h 15 min, which is 8.25 decimal hours, because 15 minutes is a quarter of an hour. Multiply decimal hours, not h:mm, by an hourly rate to get pay.\n\nOvernight shifts work without any extra step. When the end time is earlier than the start time, the calculator assumes the end is on the next day, so 22:00 to 06:00 is 8 hours. If the start and end are the same, the result is 0; a full 24-hour shift is better entered as two parts.\n\nThe break box is for unpaid time only. Under US federal rules, short rest breaks are normally paid work time and bona fide meal periods are not, but other countries and employers have their own rules. For a weekly time sheet with overtime, use the time card calculator.',
};

export const INPUTS = [
  { id: 'start', label: 'Start time', type: 'time', default: '09:00', main: true },
  { id: 'end', label: 'End time', type: 'time', default: '17:30', required: true },
  { id: 'breakMin', label: 'Unpaid break (minutes)', type: 'number', default: 0, min: 0, step: 5 },
];

export function calculate(v) {
  const s = parseTime(v.start), e = parseTime(v.end);
  if (s === null) return err(String(v.start ?? '').trim() ? 'That start time is not valid. Use the 24-hour form, such as 08:30.' : 'Enter a start time and an end time.');
  if (e === null) return err(String(v.end ?? '').trim() ? 'That end time is not valid. Use the 24-hour form, such as 17:15.' : 'Enter an end time.');
  const notes = [];
  let span = e - s;
  const overnight = span < 0;
  if (overnight) { span += 1440; notes.push('The end time is earlier than the start time, so the shift is taken to end the next day.'); }
  if (span === 0) notes.push('Start and end are the same, so this counts as 0 hours. For a 24-hour shift, enter it as two parts.');
  let brk = Number(v.breakMin);
  if (!Number.isFinite(brk) || brk < 0) brk = 0;
  if (brk !== Math.round(brk)) { notes.push(`The break was rounded to ${Math.round(brk)} minutes.`); brk = Math.round(brk); }
  if (brk > span) return err(`The break (${brk} minutes) is longer than the time between start and end (${hmText(span)}). Check the times and the break.`);
  const worked = span - brk;
  const dec = worked / 60;
  return {
    headline: { label: 'Hours worked', amount: dec, display: { text: `${hmm(worked)} (${nf(dec)} hours)` } },
    gross: null,
    lines: [
      { id: 'hmm', label: 'Hours and minutes', amount: 0, kind: 'info', text: hmText(worked) },
      { id: 'decimal', label: 'Decimal hours', amount: Math.round(dec * 1e4) / 1e4, kind: 'info', unit: 'hours' },
      { id: 'minutes', label: 'Total minutes', amount: worked, kind: 'info', unit: 'minutes' },
      { id: 'span', label: 'Start to end, before the break', amount: 0, kind: 'info', text: hmText(span) },
      { id: 'break', label: 'Unpaid break', amount: brk, kind: 'info', unit: 'minutes' },
      { id: 'times', label: 'Times', amount: 0, kind: 'info', text: `${clock12(s)} to ${clock12(e)}${overnight ? ' (next day)' : ''}` },
    ],
    summary: `From ${pad(Math.floor(s / 60))}:${pad(s % 60)} to ${pad(Math.floor(e / 60))}:${pad(e % 60)}${overnight ? ' the next day' : ''}${brk ? ` minus a ${brk}-minute break` : ''} is ${hmText(worked)}, or ${nf(dec)} decimal hours.`,
    notes,
  };
}
