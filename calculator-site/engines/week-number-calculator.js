// Week number calculator: ISO 8601 week and week-year of a date, the dates of a chosen ISO week, and the US-style week
// number (weeks start on Sunday, week 1 is the week with 1 January). Integer day counts, no Date objects. Pure ES module.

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
const weekday = (z) => (((z + 4) % 7) + 7) % 7; // 0 = Sunday
const isoDow = (z) => ((weekday(z) + 6) % 7) + 1; // 1 = Monday
function isoWeek(z) { const th = z - isoDow(z) + 4; const y = fromDays(th).y; return { y, w: Math.floor((th - toDays({ y, m: 1, d: 1 })) / 7) + 1, d: isoDow(z) }; }
const isoWeeksIn = (y) => isoWeek(toDays({ y, m: 12, d: 28 })).w;
const isoMonday = (y, w) => { const j4 = toDays({ y, m: 1, d: 4 }); return j4 - isoDow(j4) + 1 + 7 * (w - 1); };
// US style: weeks Sunday-Saturday, week 1 = the week holding 1 January (so week 1 and the last week are often partial).
const usWeek = (z) => { const y = fromDays(z).y, j1 = toDays({ y, m: 1, d: 1 }); return { y, w: Math.floor((z - j1 + weekday(j1)) / 7) + 1 }; };
const usWeeksIn = (y) => usWeek(toDays({ y, m: 12, d: 31 })).w;
const pad = (n, w = 2) => String(n).padStart(w, '0');
const fmtDate = (o) => `${DAYS[weekday(toDays(o))]}, ${o.d} ${MONTHS[o.m - 1]} ${o.y}`;
const short = (z) => { const o = fromDays(z); return `${DAYS[weekday(z)].slice(0, 3)} ${o.d} ${MONTHS[o.m - 1].slice(0, 3)} ${o.y}`; };

const err = (msg) => ({ headline: { label: 'Week number', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary: msg, notes: [] });

export const META = {
  id: 'week-number-calculator',
  category: 'dates-and-time',
  title: 'Week Number Calculator: ISO 8601 and US Week Numbers',
  short: 'Week number',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Find the ISO 8601 week number and week-year of any date, the dates of any ISO week, and the US week number where weeks start on Sunday.',
  checked: '2026-12-31',
  sources: [
    { label: 'Markus Kuhn: A summary of the international standard date notation ISO 8601 (week 01 holds the first Thursday; 1996-12-31 is 1997-W01-2)', url: 'https://fits.gsfc.nasa.gov/iso-time.html' },
    { label: 'Microsoft, The Old New Thing: US week numbering (week 1 starts on 1 January, weeks start on Sunday)', url: 'https://devblogs.microsoft.com/oldnewthing/20160311-00/?p=93144' },
    { label: 'timeanddate.com: Week number help (US calendars usually start the week on Sunday)', url: 'https://www.timeanddate.com/date/weeknumber-help.html' },
  ],
  assumptions: [
    'ISO 8601 weeks run Monday to Sunday. Week 1 is the week with the year\'s first Thursday (the same as the week holding 4 January), and a year has 52 or 53 ISO weeks.',
    'The ISO week-year can differ from the calendar year for a few days around New Year: 29 to 31 December can be in week 1 of the next year, and 1 to 3 January in week 52 or 53 of the previous year.',
    'US-style weeks run Sunday to Saturday and week 1 is the week holding 1 January, counted within the calendar year, so week 1 and the last week (53 or 54) are often short.',
    'Dates use the Gregorian calendar for the years 1 to 9999.',
  ],
  method: [
    'ISO week: find the Thursday of the date\'s Monday-to-Sunday week; its year is the ISO week-year, and the week number is 1 + (days from 1 January of that year to the Thursday) / 7, rounded down.',
    'ISO week dates: the Monday of week 1 is the Monday on or before 4 January; week n starts 7 x (n - 1) days later.',
    'US week number = 1 + (day of the year - 1 + weekday of 1 January, with Sunday = 0) / 7, rounded down.',
  ],
  faq: [
    { q: 'Why is 1 January sometimes in week 53?', a: 'In ISO 8601 a week belongs to the year that holds its Thursday. 1 January 2027 is a Friday, so its week (Monday 28 December 2026 to Sunday 3 January 2027) has its Thursday in 2026 and is week 53 of 2026. ISO week 1 of 2027 starts on Monday 4 January.' },
    { q: 'Which years have 53 ISO weeks?', a: 'Years that start on a Thursday, and leap years that start on a Wednesday. 2026 has 53 ISO weeks; the next is 2032.' },
    { q: 'How are US week numbers different?', a: 'In the US style, weeks start on Sunday and week 1 is simply the week with 1 January in it, even if that is only one day. So the same date can have a different number: Sunday 3 January 2027 is ISO week 53 of 2026 but US week 2 of 2027.' },
    { q: 'How do I find the dates of a week?', a: 'Enter an ISO week number, and a week-year if it is not the year of the date above, in the boxes under More options. The calculator shows the Monday and Sunday of that week.' },
  ],
  guide: 'Week numbers are used for planning, shipping, payroll and school calendars. This calculator gives the week number of any date in the two common systems, and can list the dates in any ISO week.\n\nThe international standard, ISO 8601, is used across Europe and in many businesses worldwide. Weeks start on Monday, and week 1 is the week that contains the first Thursday of the year, which is always the week that contains 4 January. Every ISO week therefore has seven days, and a year has either 52 or 53 of them. Because whole weeks are kept together, the ISO week-year can be different from the calendar year for a few days at New Year; that is why dates are often written like 2026-W53-5.\n\nThe US style is simpler but less tidy. Weeks run Sunday to Saturday, and week 1 is the week with 1 January in it, however short. The rest are counted in order, so the last week of December is week 53, or 54 in a leap year starting on a Saturday, and it is often only part of a week.\n\nTo see the dates of a particular ISO week, open More options and enter the week number and, if needed, the week-year. You get the Monday that starts the week and the Sunday that ends it. Check which system your organisation uses before relying on a week number in a contract or deadline.',
};

export const INPUTS = [
  { id: 'date', label: 'Date', type: 'date', default: '2027-01-01', today: true, main: true },
  { id: 'system', label: 'Show week number as', type: 'select', default: 'iso', options: [{ value: 'iso', label: 'ISO 8601 (Monday start)' }, { value: 'us', label: 'US (Sunday start, week 1 has 1 January)' }] },
  { id: 'findWeek', label: 'Find the dates of ISO week number', type: 'number', default: 1, min: 0, max: 53, step: 1, blank: true, advanced: true, help: 'Optional: 1 to 53.' },
  { id: 'findYear', label: 'Week-year for that week', type: 'number', default: 2027, min: 0, max: 9999, step: 1, blank: true, advanced: true, help: 'Optional: leave empty to use the ISO week-year of the date above.' },
];

export function calculate(v) {
  const o = parseDate(v.date);
  if (!o) return err(String(v.date ?? '').trim() ? 'That is not a valid date. Use a real date between the years 1 and 9999.' : 'Enter a date to see its week number.');
  const z = toDays(o);
  const iw = isoWeek(z), uw = usWeek(z);
  const mon = z - iw.d + 1, sun = mon + 6;
  const usStart = Math.max(z - weekday(z), toDays({ y: o.y, m: 1, d: 1 })), usEnd = Math.min(z - weekday(z) + 6, toDays({ y: o.y, m: 12, d: 31 }));
  const isoTxt = `${pad(iw.y, 4)}-W${pad(iw.w)}-${iw.d}`;
  const us = v.system === 'us';
  const notes = [];
  const lines = [
    { id: 'isoWeek', label: 'ISO week number', amount: iw.w, kind: 'info', text: `Week ${iw.w} of ${iw.y}` },
    { id: 'isoDate', label: 'ISO week date', amount: 0, kind: 'info', text: isoTxt },
    { id: 'isoYear', label: 'ISO week-year', amount: iw.y, kind: 'info', text: String(iw.y) },
    { id: 'isoRange', label: 'ISO week runs', amount: 0, kind: 'info', text: `${short(mon)} to ${short(sun)}` },
    { id: 'isoWeeks', label: `ISO weeks in ${iw.y}`, amount: isoWeeksIn(iw.y), kind: 'info', unit: 'weeks' },
    { id: 'usWeek', label: 'US week number', amount: uw.w, kind: 'info', text: `Week ${uw.w} of ${uw.y}` },
    { id: 'usRange', label: 'US week runs', amount: 0, kind: 'info', text: `${short(usStart)} to ${short(usEnd)}${usEnd - usStart < 6 ? ' (part week)' : ''}` },
    { id: 'usWeeks', label: `US weeks in ${o.y}`, amount: usWeeksIn(o.y), kind: 'info', unit: 'weeks' },
  ];
  if (iw.y !== o.y) notes.push(`${o.d} ${MONTHS[o.m - 1]} ${o.y} belongs to ISO week-year ${iw.y}, because its Monday-to-Sunday week has its Thursday in ${iw.y}.`);
  // Optional lookup of an ISO week's dates.
  const fw = Math.trunc(Number(v.findWeek) || 0);
  let fy = Math.trunc(Number(v.findYear) || 0);
  if (fw) {
    if (!fy) fy = iw.y;
    if (fy < 2 || fy > 9998) notes.push('The week-year to look up must be between 2 and 9998.');
    else if (fw < 1 || fw > isoWeeksIn(fy)) notes.push(`${fy} has ${isoWeeksIn(fy)} ISO weeks, so week ${fw} does not exist.`);
    else {
      const m1 = isoMonday(fy, fw);
      lines.push({ id: 'lookup', label: `Dates of ISO week ${fw} of ${fy}`, amount: 0, kind: 'info', text: `${short(m1)} to ${short(m1 + 6)}` });
    }
  }
  return {
    headline: us
      ? { label: 'US week number', amount: uw.w, display: { text: `Week ${uw.w}` } }
      : { label: 'ISO week number', amount: iw.w, display: { text: `Week ${iw.w}${iw.y !== o.y ? ` of ${iw.y}` : ''}` } },
    gross: null,
    lines,
    summary: us
      ? `${fmtDate(o)} is in US week ${uw.w} of ${o.y} (Sunday-to-Saturday weeks) and ISO week ${iw.w} of ${iw.y}.`
      : `${fmtDate(o)} is in ISO week ${iw.w} of ${iw.y} (${isoTxt}), which runs from ${short(mon)} to ${short(sun)}. In US numbering it is week ${uw.w}.`,
    notes,
  };
}
