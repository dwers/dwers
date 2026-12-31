// Date calculator: add or subtract years, months, weeks and days to a date, with the weekday of the result. Years and
// months go first (a missing day such as 31 February becomes the last day of the month), then weeks and days.
// Integer day counts on the proleptic Gregorian calendar (no Date objects). Pure ES module.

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
const pad = (n, w = 2) => String(n).padStart(w, '0');
const iso = (o) => `${pad(o.y, 4)}-${pad(o.m)}-${pad(o.d)}`;
const nf = (n) => new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(n);
const plural = (n, w) => `${nf(n)} ${w}${Math.abs(n) === 1 ? '' : 's'}`;
const int = (x) => { const n = Number(x); return Number.isFinite(n) ? Math.trunc(n) : 0; };
const MAXN = 100000;

const err = (msg) => ({ headline: { label: 'New date', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary: msg, notes: [] });

export const META = {
  id: 'date-calculator',
  category: 'dates-and-time',
  title: 'Date Calculator: Add or Subtract Days, Weeks, Months, Years',
  short: 'Add to a date',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Add or subtract years, months, weeks and days from any date and see the new date and its day of the week. Month-end dates handled clearly.',
  checked: '2026-12-31',
  sources: [
    { label: 'timeanddate.com: Date Duration Calculator help (larger units first; a month from 31 January lands on 28 February)', url: 'https://www.timeanddate.com/date/duration-help.html' },
    { label: 'Markus Kuhn: A summary of the international standard date notation ISO 8601', url: 'https://fits.gsfc.nasa.gov/iso-time.html' },
  ],
  assumptions: [
    'Dates are on the Gregorian calendar (leap year every 4 years, except century years not divisible by 400), extended backwards before 1582.',
    'Years and months are added first, then weeks and days. If the day does not exist in the new month, the last day of that month is used, so 31 January + 1 month = 28 February (29 February in a leap year).',
    'Whole numbers only: any fraction typed in a box is dropped. Each box is limited to 100,000, and results must fall between the years 1 and 9999.',
  ],
  method: [
    'Months to move = years x 12 + months (negative when subtracting).',
    'Move that many calendar months, keeping the day of the month, or the last day of the month when that day does not exist.',
    'Then move weeks x 7 + days calendar days.',
    'The day of the week comes from the count of days since a known date (1 January 1970 was a Thursday).',
  ],
  faq: [
    { q: 'What is 31 January plus one month?', a: 'There is no 31 February, so the answer is the last day of February: 28 February, or 29 February in a leap year. The same happens for any 29th, 30th or 31st that a month does not have.' },
    { q: 'Is adding 4 weeks the same as adding a month?', a: 'No. Four weeks are always 28 days, while a month is 28 to 31 days. Adding a month keeps the same day number, so 15 March + 1 month is 15 April (31 days later), but 15 March + 4 weeks is 12 April.' },
    { q: 'Why can adding then subtracting a month give a different date?', a: 'Because the end of the month is squeezed. 31 March - 1 month is 28 February, and 28 February + 1 month is 28 March, not 31 March.' },
    { q: 'Does the calculator count leap years?', a: 'Yes. It uses the Gregorian rule: 2024 and 2028 are leap years, 2100 is not, and 2000 was.' },
  ],
  guide: 'Use this date calculator to find the date a number of days, weeks, months or years before or after another date, such as a notice period, a payment due date, a contract end date or a countdown. The answer shows the new date, its day of the week and how many calendar days away it is.\n\nThe order of the steps matters. Years and months are applied first because they move along the calendar: one month after 10 June is 10 July, whatever the month length. Weeks and days are then counted day by day. This is the order timeanddate.com describes for its date tools too, so 31 January + 1 month + 1 day is 1 March in a common year.\n\nMonth ends need a rule, because 31 April and 30 February do not exist. Here the result moves back to the last real day of that month. A note tells you when this has happened so you can check it against your own contract or rule.\n\nTo count the days between two dates instead, use the days between dates calculator. For working days only, without weekends or public holidays, use the business days calculator.',
};

export const INPUTS = [
  { id: 'start', label: 'Start date', type: 'date', default: '2027-01-31', main: true },
  { id: 'op', label: 'Add or subtract', type: 'select', default: 'add', options: [{ value: 'add', label: 'Add (+)' }, { value: 'subtract', label: 'Subtract (−)' }] },
  { id: 'years', label: 'Years', type: 'number', default: 0, min: 0, step: 1 },
  { id: 'months', label: 'Months', type: 'number', default: 0, min: 0, step: 1 },
  { id: 'weeks', label: 'Weeks', type: 'number', default: 0, min: 0, step: 1 },
  { id: 'days', label: 'Days', type: 'number', default: 0, min: 0, step: 1 },
];

export function calculate(v) {
  const s = parseDate(v.start);
  if (!s) return err(String(v.start ?? '').trim() ? 'That start date is not a valid date. Use a real date such as 2027-01-31.' : 'Enter a start date, then the years, months, weeks or days to add or subtract.');
  const sign = v.op === 'subtract' ? -1 : 1;
  const raw = { years: Number(v.years), months: Number(v.months), weeks: Number(v.weeks), days: Number(v.days) };
  const n = {}; const notes = [];
  for (const k of Object.keys(raw)) {
    n[k] = int(raw[k]);
    if (Number.isFinite(raw[k]) && raw[k] !== n[k]) notes.push(`${k[0].toUpperCase() + k.slice(1)} must be a whole number, so ${raw[k]} was counted as ${n[k]}.`);
    if (Math.abs(n[k]) > MAXN) return err(`Please keep ${k} to ${nf(MAXN)} or less.`);
  }
  const totalMonths = sign * (n.years * 12 + n.months);
  const totalDays = sign * (n.weeks * 7 + n.days);
  // Step 1: months.
  const t = s.y * 12 + (s.m - 1) + totalMonths, y = Math.floor(t / 12), m = t - y * 12 + 1;
  if (y < 1 || y > 9999) return err('The result falls outside the years 1 to 9999. Use a smaller number.');
  const clamped = s.d > dim(y, m);
  const mid = { y, m, d: clamped ? dim(y, m) : s.d };
  if (clamped) notes.push(`${s.d} ${MONTHS[m - 1]} ${y} does not exist, so the month step lands on the last day of the month, ${mid.d} ${MONTHS[m - 1]} ${y}.`);
  // Step 2: days.
  const zr = toDays(mid) + totalDays;
  const r = fromDays(zr);
  if (r.y < 1 || r.y > 9999) return err('The result falls outside the years 1 to 9999. Use a smaller number.');
  const diff = zr - toDays(s);
  const doy = zr - toDays({ y: r.y, m: 1, d: 1 }) + 1;
  const parts = [];
  if (n.years) parts.push(plural(n.years, 'year'));
  if (n.months) parts.push(plural(n.months, 'month'));
  if (n.weeks) parts.push(plural(n.weeks, 'week'));
  if (n.days) parts.push(plural(n.days, 'day'));
  const what = parts.length ? parts.join(', ') : 'nothing';
  return {
    headline: { label: 'New date', amount: diff, display: { text: fmtDate(r) } },
    gross: null,
    lines: [
      { id: 'date', label: 'New date', amount: 0, kind: 'info', text: iso(r) },
      { id: 'weekday', label: 'Day of the week', amount: 0, kind: 'info', text: DAYS[weekday(zr)] },
      { id: 'start', label: 'Start date', amount: 0, kind: 'info', text: fmtDate(s) },
      { id: 'diff', label: 'Calendar days from start', amount: diff, kind: 'info', unit: Math.abs(diff) === 1 ? 'day' : 'days' },
      { id: 'doy', label: 'Day of the year', amount: doy, kind: 'info', text: `Day ${doy} of ${isLeap(r.y) ? 366 : 365}` },
    ],
    summary: `${fmtDate(s)} ${sign < 0 ? 'minus' : 'plus'} ${what} is ${fmtDate(r)} (${plural(Math.abs(diff), 'day')} ${diff < 0 ? 'earlier' : 'later'}).`,
    notes,
  };
}
