// Age calculator: exact age between a birth date and an "as of" date in years, months and days, plus totals and the next
// birthday. All date maths is integer day counts on the proleptic Gregorian calendar (no Date objects). Pure ES module.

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
// Days since 1970-01-01 (H. Hinnant's days_from_civil), valid for any Gregorian date.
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
const weekday = (z) => (((z + 4) % 7) + 7) % 7; // 0 = Sunday
const fmtDate = (o) => `${DAYS[weekday(toDays(o))]}, ${o.d} ${MONTHS[o.m - 1]} ${o.y}`;
const nf = (n, dg = 0) => new Intl.NumberFormat('en-US', { maximumFractionDigits: dg }).format(n);
const plural = (n, w) => `${nf(n)} ${w}${n === 1 ? '' : 's'}`;

// Add whole months to a date. When the day does not exist in the target month (29-31), 'end' uses the last day of that
// month (31 Jan + 1 month = 28/29 Feb) and 'next' uses the first day of the following month (= 1 March).
function addMonths(o, n, policy) {
  const t = o.y * 12 + (o.m - 1) + n, y = Math.floor(t / 12), m = t - y * 12 + 1;
  if (o.d <= dim(y, m)) return { y, m, d: o.d };
  if (policy === 'next') return m === 12 ? { y: y + 1, m: 1, d: 1 } : { y, m: m + 1, d: 1 };
  return { y, m, d: dim(y, m) };
}

const err = (msg) => ({ headline: { label: 'Age', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary: msg, notes: [] });

export const META = {
  id: 'age-calculator',
  category: 'dates-and-time',
  title: 'Age Calculator: Exact Age in Years, Months and Days',
  short: 'Age',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Find your exact age in years, months and days on any date, with totals in months, weeks, days and hours and the day of your next birthday.',
  checked: '2026-12-31',
  sources: [
    { label: 'timeanddate.com: Date Duration Calculator help (years, then months, then days; a month from 31 January lands on the last day of February)', url: 'https://www.timeanddate.com/date/duration-help.html' },
    { label: 'Markus Kuhn: A summary of the international standard date notation ISO 8601 (Gregorian calendar, YYYY-MM-DD)', url: 'https://fits.gsfc.nasa.gov/iso-time.html' },
  ],
  assumptions: [
    'Dates are on the Gregorian calendar, with a leap year every 4 years except century years not divisible by 400 (so 2000 was a leap year and 1900 was not). Dates before 1582 use the same calendar extended backwards.',
    'Age is counted in whole calendar days; the time of day you were born and time zones are ignored, and total hours are whole days x 24.',
    'People born on 29 February have their birthday on 28 February in common years unless you choose 1 March. The same choice is used when a birth day such as the 31st does not exist in a month.',
  ],
  method: [
    'Whole years and months are the largest number of calendar months you can add to the birth date without passing the "as of" date; 12 months make a year.',
    'Days are the days left from that last monthly anniversary to the "as of" date.',
    'Total days are the calendar days between the two dates; total weeks are days / 7, and total hours are days x 24.',
    'The next birthday is the first anniversary after the "as of" date, with its day of the week.',
  ],
  faq: [
    { q: 'When does someone born on 29 February have a birthday?', a: 'In leap years on 29 February. In other years there is no single rule: many people celebrate on 28 February and others on 1 March, and the date that counts for a legal age can differ by country. This calculator uses 28 February unless you pick 1 March.' },
    { q: 'Why can two people born three days apart show the same months and days?', a: 'Months have different lengths, so counting in months is not exact. From 28 January or 31 January to 1 March in a common year are both 1 month and 1 day, because a month added to either lands on 28 February. Total days are always exact.' },
    { q: 'Does this count leap days?', a: 'Yes. Total days, weeks and hours count every real calendar day between the two dates, including each 29 February.' },
    { q: 'How do I find someone\'s age on a past or future date?', a: 'Change the "as of" date. It starts as today, but any date after the birth date works, so you can check an age on a deadline, a wedding day or a retirement date.' },
  ],
  guide: 'This age calculator counts the exact time from a date of birth to today or any other date. The main answer is in years, months and days, the way people normally state an age, and the same span is also given as a total number of months, weeks, days and hours.\n\nYears and months are counted from the birth date forward. If you were born on 15 May 1990, you turn 36 on 15 May 2026, and each later 15th adds a month. If a month has no matching day, such as the 31st in a 30-day month, the anniversary falls on the last day of that month. Total days are exact calendar days, so leap days are included.\n\nLeap-day birthdays need a rule. In a common year there is no 29 February, so the calculator moves the birthday to 28 February by default, or to 1 March if you choose. Rules for the legal date differ from place to place, so pick the one that matters for your purpose.\n\nThe next birthday line gives the date and the day of the week of your next birthday, the number of days to go and the age you will turn. Hours are whole days times 24, because the time of day you were born is not entered.',
};

export const INPUTS = [
  { id: 'birth', label: 'Date of birth', type: 'date', default: '1990-05-15', main: true },
  { id: 'asOf', label: 'Age on this date', type: 'date', default: '2027-01-01', today: true, help: 'Starts as today; change it to see an age on another date.' },
  { id: 'leapRule', label: 'Birthday on 29 February counts in other years on', type: 'select', default: 'feb28', advanced: true, options: [{ value: 'feb28', label: '28 February' }, { value: 'mar1', label: '1 March' }] },
];

export function calculate(v) {
  const b = parseDate(v.birth);
  if (!b) return err(String(v.birth ?? '').trim() ? 'That date of birth is not a valid date. Use a real date such as 1990-05-15.' : 'Enter a date of birth to see the age.');
  const a = parseDate(v.asOf);
  if (!a) return err('Enter the date you want the age on (it normally starts as today).');
  const policy = v.leapRule === 'mar1' ? 'next' : 'end';
  const zb = toDays(b), za = toDays(a);
  if (za < zb) return err(`The "as of" date (${fmtDate(a)}) is before the date of birth (${fmtDate(b)}). Pick a later date.`);

  // Largest total months M with birth + M months <= as-of date.
  let M = (a.y - b.y) * 12 + (a.m - b.m);
  if (M < 0) M = 0;
  while (M > 0 && toDays(addMonths(b, M, policy)) > za) M--;
  while (toDays(addMonths(b, M + 1, policy)) <= za) M++;
  const years = Math.floor(M / 12), months = M % 12;
  const days = za - toDays(addMonths(b, M, policy));
  const total = za - zb;

  // Next birthday strictly after the as-of date.
  const nextAnniv = addMonths(b, (years + 1) * 12, policy);
  const isBirthday = days === 0 && months === 0 && years > 0;
  const toGo = toDays(nextAnniv) - za;
  const leapBorn = b.m === 2 && b.d === 29;
  const ageTxt = `${plural(years, 'year')}, ${plural(months, 'month')}, ${plural(days, 'day')}`;
  const notes = [];
  if (leapBorn) notes.push(`Born on 29 February: in common years the birthday is counted on ${policy === 'next' ? '1 March' : '28 February'}. You can change this under More options.`);
  else if (b.d > 28) notes.push(`In months with no day ${b.d}, the monthly anniversary is counted on ${policy === 'next' ? 'the 1st of the next month' : 'the last day of the month'}.`);
  if (isBirthday) notes.push(`Happy birthday: you turn ${years} on this date.`);
  notes.push('Hours are whole days x 24; the time of day of birth is not included.');

  return {
    headline: { label: 'Age', amount: years, display: { text: ageTxt } },
    gross: null,
    lines: [
      { id: 'years', label: 'Age in whole years', amount: years, kind: 'info', unit: years === 1 ? 'year' : 'years' },
      { id: 'ymd', label: 'Years, months and days', amount: 0, kind: 'info', text: ageTxt },
      { id: 'months', label: 'Total months', amount: M, kind: 'info', text: `${plural(M, 'month')}, ${plural(days, 'day')}` },
      { id: 'weeks', label: 'Total weeks', amount: 0, kind: 'info', text: `${plural(Math.floor(total / 7), 'week')}, ${plural(total % 7, 'day')}` },
      { id: 'days', label: 'Total days', amount: total, kind: 'info', unit: 'days' },
      { id: 'hours', label: 'Total hours (approx.)', amount: total * 24, kind: 'info', unit: 'hours' },
      { id: 'born', label: 'Born on', amount: 0, kind: 'info', text: fmtDate(b) },
      { id: 'next', label: 'Next birthday', amount: 0, kind: 'info', text: fmtDate(nextAnniv) },
      { id: 'togo', label: 'Days until next birthday', amount: toGo, kind: 'info', unit: 'days' },
      { id: 'turning', label: 'Age at next birthday', amount: years + 1, kind: 'info', unit: 'years' },
    ],
    summary: `On ${fmtDate(a)}, someone born on ${fmtDate(b)} is ${ageTxt} old (${nf(total)} days). The next birthday is ${fmtDate(nextAnniv)}, in ${plural(toGo, 'day')}.`,
    notes,
  };
}
