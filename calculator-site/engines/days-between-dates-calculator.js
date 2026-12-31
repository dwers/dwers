// Days between dates: calendar days between two dates (optionally counting the end date), shown as weeks + days,
// months + days, years, and the number of weekdays (Mon-Fri) and weekend days. Integer day counts on the proleptic
// Gregorian calendar (no Date objects). Pure ES module.

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const isLeap = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
const dim = (y, m) => (m === 2 ? (isLeap(y) ? 29 : 28) : [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1]);
function parseDate(s) {
  const m = /^\s*(\d{4})-(\d{2})-(\d{2})\s*$/.exec(String(s ?? ''));
  if (!m) return null;
  const y = +m[1], mo = +m[2], d = +m[3];
  if (y < 1 || mo < 1 || mo > 12 || d < 1 || d > dim(y, mo)) return null;
  return { y, m: mo, d };
}
function toDays({ y, m, d }) {
  y -= m <= 2 ? 1 : 0;
  const era = Math.floor(y / 400), yoe = y - era * 400, mp = (m + 9) % 12;
  const doy = Math.floor((153 * mp + 2) / 5) + d - 1;
  return era * 146097 + yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy - 719468;
}
function fromDays(z) {
  z += 719468;
  const era = Math.floor(z / 146097), doe = z - era * 146097;
  const yoe = Math.floor((doe - Math.floor(doe / 1460) + Math.floor(doe / 36524) - Math.floor(doe / 146096)) / 365);
  const doy = doe - (365 * yoe + Math.floor(yoe / 4) - Math.floor(yoe / 100));
  const mp = Math.floor((5 * doy + 2) / 153), d = doy - Math.floor((153 * mp + 2) / 5) + 1, m = mp < 10 ? mp + 3 : mp - 9;
  return { y: yoe + era * 400 + (m <= 2 ? 1 : 0), m, d };
}
const weekday = (z) => (((z + 4) % 7) + 7) % 7;
const fmtDate = (o) => `${DAYS[weekday(toDays(o))]}, ${o.d} ${MONTHS[o.m - 1]} ${o.y}`;
const nf = (n, dg = 0) => new Intl.NumberFormat('en-US', { maximumFractionDigits: dg }).format(n);
const plural = (n, w) => `${nf(n)} ${w}${n === 1 ? '' : 's'}`;
function addMonths(o, n) {
  const t = o.y * 12 + (o.m - 1) + n, y = Math.floor(t / 12), m = t - y * 12 + 1;
  return { y, m, d: Math.min(o.d, dim(y, m)) };
}
// Weekdays (Mon-Fri) among the n days starting at day number z0.
function weekdaysFrom(z0, n) {
  let w = Math.floor(n / 7) * 5;
  for (let i = 0, wd = weekday(z0 + Math.floor(n / 7) * 7); i < n % 7; i++, wd = (wd + 1) % 7) if (wd !== 0 && wd !== 6) w++;
  return w;
}

const err = (msg) => ({ headline: { label: 'Days between', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary: msg, notes: [] });

export const META = {
  id: 'days-between-dates-calculator',
  category: 'dates-and-time',
  title: 'Days Between Dates Calculator (with Weekdays and Weekends)',
  short: 'Days between dates',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Count the days between two dates, with or without the end date, as weeks, months and years, plus how many are weekdays and weekend days.',
  checked: '2026-12-31',
  sources: [
    { label: 'timeanddate.com: Date Duration Calculator help (end date excluded unless you include it; 1st to 4th = 3 days, or 4 with the end date)', url: 'https://www.timeanddate.com/date/duration-help.html' },
    { label: 'Markus Kuhn: A summary of the international standard date notation ISO 8601 (weeks run Monday to Sunday)', url: 'https://fits.gsfc.nasa.gov/iso-time.html' },
  ],
  assumptions: [
    'The start date is counted and the end date is not, unless you tick "Count the end date too", which adds one day.',
    'Dates are on the Gregorian calendar, extended backwards before 1582.',
    'Weekend days are Saturday and Sunday. Public holidays are not taken out; use the business days calculator for that.',
    'Years in decimal use the average Gregorian year of 365.2425 days.',
    'If the end date is before the start date, the two are swapped and the count is the same.',
  ],
  method: [
    'Days = end date - start date, counted as whole calendar days (+1 if the end date is counted).',
    'Weeks and days = days / 7 and the remainder.',
    'Months and days = the most whole calendar months from the start date that fit, then the days left; a 31st with no matching day uses the last day of the month.',
    'Weekdays = 5 for every full week, plus the Monday to Friday days in the part week left over; weekend days are the rest.',
  ],
  faq: [
    { q: 'Should I count the end date?', a: 'It depends on what you are counting. For "how long until" or the length of a loan, leave it off: Monday to Tuesday is 1 day. For an event or a hotel booking that includes both the first and last day, tick it: 1 to 4 March is then 4 days.' },
    { q: 'How many days are in a year?', a: 'A common year has 365 days and a leap year 366. Over the 400-year Gregorian cycle the average is 365.2425 days, which is what the decimal years figure uses.' },
    { q: 'Why does the months figure look odd near month ends?', a: 'Months have different lengths. From 31 January to 1 March in a common year is 1 month and 1 day, and so is 28 January to 1 March, because one month after either lands on 28 February.' },
    { q: 'Are public holidays left out of the weekday count?', a: 'No, weekdays here are simply Monday to Friday. The business days calculator can also take out US federal holidays or bank holidays in England and Wales.' },
  ],
  guide: 'This calculator counts the days from one date to another. Enter a start date and an end date, and it gives the number of calendar days, the same span as weeks and days, months and days, and years, and splits the days into weekdays and weekend days.\n\nBy default the start date counts and the end date does not, the way you would count nights in a hotel or days until a deadline: from 1 March to 4 March is 3 days. Tick "Count the end date too" when both the first and last day belong to the period, such as a festival or a period of leave, and the same dates give 4 days.\n\nMonths are counted the way people say them: from 15 January to 20 March is 2 months and 5 days. When the start is the 29th, 30th or 31st, a month that is too short uses its last day, so 31 January plus one month is 28 February in a common year. Total days are always exact and include leap days.\n\nWeekdays are Monday to Friday and weekend days are Saturday and Sunday, worked out from the calendar without stepping through each day, so even long spans are instant. Public holidays are not removed here; for working days use the business days calculator.',
};

export const INPUTS = [
  { id: 'start', label: 'Start date', type: 'date', default: '2027-01-01', main: true },
  { id: 'end', label: 'End date', type: 'date', default: '2027-12-31', required: true },
  { id: 'includeEnd', label: 'Count the end date too (+1 day)', type: 'checkbox', default: false },
];

export function calculate(v) {
  let s = parseDate(v.start), e = parseDate(v.end);
  if (!s) return err(String(v.start ?? '').trim() ? 'That start date is not a valid date.' : 'Enter a start date and an end date.');
  if (!e) return err(String(v.end ?? '').trim() ? 'That end date is not a valid date.' : 'Enter an end date.');
  const notes = [];
  if (toDays(e) < toDays(s)) { [s, e] = [e, s]; notes.push('The end date was before the start date, so the dates were swapped.'); }
  const inc = v.includeEnd === true;
  const zs = toDays(s);
  const days = toDays(e) - zs + (inc ? 1 : 0);
  // Months + days on the counted span [start, start + days).
  const zEnd = zs + days;
  let M = (fromDays(zEnd).y - s.y) * 12 + (fromDays(zEnd).m - s.m);
  if (M < 0) M = 0;
  while (M > 0 && toDays(addMonths(s, M)) > zEnd) M--;
  while (toDays(addMonths(s, M + 1)) <= zEnd) M++;
  const mDays = zEnd - toDays(addMonths(s, M));
  const yrs = Math.floor(M / 12), mos = M % 12;
  const wk = weekdaysFrom(zs, days), we = days - wk;
  const ymd = `${plural(yrs, 'year')}, ${plural(mos, 'month')}, ${plural(mDays, 'day')}`;
  if (s.d > 28) notes.push(`Months are counted from the ${s.d}${s.d === 31 ? "st" : "th"}; a month without that day uses its last day.`);
  return {
    headline: { label: inc ? 'Days, counting the end date' : 'Days between', amount: days, display: { amount: days, unit: days === 1 ? 'day' : 'days', digits: 0 } },
    gross: null,
    lines: [
      { id: 'days', label: 'Calendar days', amount: days, kind: 'info', unit: days === 1 ? 'day' : 'days' },
      { id: 'weeks', label: 'Weeks and days', amount: 0, kind: 'info', text: `${plural(Math.floor(days / 7), 'week')}, ${plural(days % 7, 'day')}` },
      { id: 'months', label: 'Months and days', amount: 0, kind: 'info', text: `${plural(M, 'month')}, ${plural(mDays, 'day')}` },
      { id: 'ymd', label: 'Years, months and days', amount: 0, kind: 'info', text: ymd },
      { id: 'years', label: 'Years (365.2425-day average)', amount: Math.round((days / 365.2425) * 1e4) / 1e4, kind: 'info', unit: 'years' },
      { id: 'weekdays', label: 'Weekdays (Mon–Fri)', amount: wk, kind: 'info', unit: 'days' },
      { id: 'weekend', label: 'Weekend days (Sat–Sun)', amount: we, kind: 'info', unit: 'days' },
      { id: 'hours', label: 'Hours', amount: days * 24, kind: 'info', unit: 'hours' },
    ],
    summary: `From ${fmtDate(s)} to ${fmtDate(e)} is ${plural(days, 'day')}${inc ? ' counting both dates' : ''}: ${plural(Math.floor(days / 7), 'week')} and ${plural(days % 7, 'day')}, of which ${nf(wk)} are weekdays and ${nf(we)} weekend days.`,
    notes,
  };
}
