// Day of the week calculator: weekday of any Gregorian date, its day of the year, ISO 8601 week and more.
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
const weekday = (z) => (((z + 4) % 7) + 7) % 7; // 0 = Sunday
const isoDow = (z) => ((weekday(z) + 6) % 7) + 1; // 1 = Monday ... 7 = Sunday
function isoWeek(z) { const th = z - isoDow(z) + 4; const y = fromDays(th).y; return { y, w: Math.floor((th - toDays({ y, m: 1, d: 1 })) / 7) + 1, d: isoDow(z) }; }
const pad = (n, w = 2) => String(n).padStart(w, '0');
const fmtDate = (o) => `${DAYS[weekday(toDays(o))]}, ${o.d} ${MONTHS[o.m - 1]} ${o.y}`;
const ord = (n) => n + (n % 10 === 1 && n % 100 !== 11 ? 'st' : n % 10 === 2 && n % 100 !== 12 ? 'nd' : n % 10 === 3 && n % 100 !== 13 ? 'rd' : 'th');

const err = (msg) => ({ headline: { label: 'Day of the week', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary: msg, notes: [] });

export const META = {
  id: 'day-of-the-week-calculator',
  category: 'dates-and-time',
  title: 'Day of the Week Calculator for Any Date',
  short: 'Day of the week',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Find the day of the week for any date from year 1 to 9999, with the day of the year, ISO week number and whether it is a leap year.',
  checked: '2026-12-31',
  sources: [
    { label: 'Markus Kuhn: A summary of the international standard date notation ISO 8601 (leap years, day-of-year and week dates)', url: 'https://fits.gsfc.nasa.gov/iso-time.html' },
  ],
  assumptions: [
    'Dates use the Gregorian calendar: a leap year every 4 years, except years divisible by 100 unless also divisible by 400 (1900 was not a leap year, 2000 was).',
    'Dates before a country switched to the Gregorian calendar are shown on the Gregorian calendar extended backwards, so they may not match old records written in the Julian calendar.',
    'ISO weeks run Monday to Sunday, and week 1 is the week with the year\'s first Thursday.',
  ],
  method: [
    'The date is turned into a count of days from 1 January 1970, which was a Thursday; the remainder after dividing by 7 gives the weekday.',
    'Day of the year counts 1 January as day 1, to 365 (366 in a leap year).',
    'The ISO week is the week of the Thursday in the same Monday-to-Sunday week, counted from the week that holds 4 January.',
  ],
  faq: [
    { q: 'What day of the week was I born on?', a: 'Enter your date of birth. The calculator works for any date from year 1 to 9999 on the Gregorian calendar, which is the calendar used for civil dates almost everywhere today.' },
    { q: 'How does the weekday repeat?', a: 'The Gregorian calendar repeats exactly every 400 years, which is 146,097 days or exactly 20,871 weeks. So 1 January 2427 falls on the same weekday as 1 January 2027 (a Friday).' },
    { q: 'What is the ISO week date?', a: 'It writes a date as year, week and weekday, such as 2027-W01-1 for Monday 4 January 2027. Days near New Year can belong to the previous or next ISO year: 31 December 1996 was 1997-W01-2.' },
    { q: 'What is the day of the year?', a: 'The number of the day counted from 1 January, also written as an ordinal date. 4 February 1995 is day 35, written 1995-035.' },
  ],
  guide: 'This calculator tells you the day of the week for any date, whether it is a birthday, a historic event or a date far in the future. Enter a date between the years 1 and 9999 and you get the weekday, the day of the year, the ISO week date, and a few handy facts such as whether the year is a leap year and which weekday of the month it is.\n\nThe weekday is found by counting days. Every date is turned into a number of days from a fixed starting point, 1 January 1970, which was a Thursday. Because the week has seven days, the remainder after dividing by 7 gives the weekday. The leap-year rule is built in: a year divisible by 4 is a leap year, except century years, which are leap years only when divisible by 400.\n\nThe ISO 8601 week date is used in business and in much of Europe. Weeks start on Monday, and week 1 is the week that contains the first Thursday of the year, which is the same as the week containing 4 January. That means 29, 30 or 31 December can be in week 1 of the next year, and 1 to 3 January can be in week 52 or 53 of the year before.\n\nVery old dates are shown on the Gregorian calendar extended backwards. Countries moved from the Julian calendar to the Gregorian one at different times, so a date in an old document may need converting first.',
};

export const INPUTS = [
  { id: 'date', label: 'Date', type: 'date', default: '2027-07-04', main: true },
];

export function calculate(v) {
  const o = parseDate(v.date);
  if (!o) return err(String(v.date ?? '').trim() ? 'That is not a valid date. Use a real date between the years 1 and 9999, such as 2027-07-04.' : 'Enter a date to see its day of the week.');
  const z = toDays(o);
  const wd = DAYS[weekday(z)];
  const doy = z - toDays({ y: o.y, m: 1, d: 1 }) + 1;
  const len = isLeap(o.y) ? 366 : 365;
  const iw = isoWeek(z);
  const nth = Math.floor((o.d - 1) / 7) + 1;
  const isLast = o.d + 7 > dim(o.y, o.m);
  const nthTxt = `The ${ord(nth)}${isLast && nth >= 4 ? ' (last)' : ''} ${wd} of ${MONTHS[o.m - 1]} ${o.y}`;
  const isoTxt = `${pad(iw.y, 4)}-W${pad(iw.w)}-${iw.d}`;
  return {
    headline: { label: 'Day of the week', amount: weekday(z), display: { text: wd } },
    gross: null,
    lines: [
      { id: 'date', label: 'Date', amount: 0, kind: 'info', text: fmtDate(o) },
      { id: 'doy', label: 'Day of the year', amount: doy, kind: 'info', text: `Day ${doy} of ${len} (${pad(o.y, 4)}-${pad(doy, 3)})` },
      { id: 'left', label: 'Days left in the year', amount: len - doy, kind: 'info', unit: len - doy === 1 ? 'day' : 'days' },
      { id: 'iso', label: 'ISO week date', amount: iw.w, kind: 'info', text: `${isoTxt} (week ${iw.w} of ${iw.y})` },
      { id: 'nth', label: 'In the month', amount: nth, kind: 'info', text: nthTxt },
      { id: 'leap', label: 'Leap year?', amount: 0, kind: 'info', text: isLeap(o.y) ? `Yes, ${o.y} has 366 days` : `No, ${o.y} has 365 days` },
      { id: 'weekend', label: 'Weekday or weekend', amount: 0, kind: 'info', text: weekday(z) === 0 || weekday(z) === 6 ? 'Weekend' : 'Weekday' },
    ],
    summary: `${o.d} ${MONTHS[o.m - 1]} ${o.y} is a ${wd}, day ${doy} of the year and ISO week ${iw.w} of ${iw.y} (${isoTxt}).`,
    notes: o.y < 1950 ? ['Dates this early are shown on the Gregorian calendar extended backwards; a record written in the Julian calendar may give a different date.'] : [],
  };
}
