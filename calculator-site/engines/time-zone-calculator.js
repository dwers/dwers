// Time zone calculator: convert a date and time from one IANA time zone to another with Intl.DateTimeFormat and its
// timeZone option, showing both UTC offsets and whether daylight saving time is in effect. Pure ES module; the only
// Date objects are built from a fixed timestamp (never "now").

export const ZONES = [
  ['UTC', 'UTC (Coordinated Universal Time)'],
  ['Pacific/Honolulu', 'Honolulu, Hawaii'],
  ['America/Anchorage', 'Anchorage, Alaska'],
  ['America/Los_Angeles', 'Los Angeles (US Pacific)'],
  ['America/Vancouver', 'Vancouver'],
  ['America/Phoenix', 'Phoenix, Arizona'],
  ['America/Denver', 'Denver (US Mountain)'],
  ['America/Chicago', 'Chicago (US Central)'],
  ['America/Mexico_City', 'Mexico City'],
  ['America/New_York', 'New York (US Eastern)'],
  ['America/Toronto', 'Toronto'],
  ['America/Bogota', 'Bogotá'],
  ['America/Halifax', 'Halifax (Atlantic)'],
  ['America/St_Johns', 'St. John\'s, Newfoundland'],
  ['America/Santiago', 'Santiago'],
  ['America/Argentina/Buenos_Aires', 'Buenos Aires'],
  ['America/Sao_Paulo', 'São Paulo'],
  ['Europe/London', 'London'],
  ['Europe/Dublin', 'Dublin'],
  ['Europe/Lisbon', 'Lisbon'],
  ['Africa/Lagos', 'Lagos'],
  ['Europe/Paris', 'Paris'],
  ['Europe/Berlin', 'Berlin'],
  ['Europe/Madrid', 'Madrid'],
  ['Europe/Rome', 'Rome'],
  ['Europe/Amsterdam', 'Amsterdam'],
  ['Africa/Johannesburg', 'Johannesburg'],
  ['Africa/Cairo', 'Cairo'],
  ['Europe/Athens', 'Athens'],
  ['Europe/Istanbul', 'Istanbul'],
  ['Europe/Moscow', 'Moscow'],
  ['Africa/Nairobi', 'Nairobi'],
  ['Asia/Riyadh', 'Riyadh'],
  ['Asia/Dubai', 'Dubai'],
  ['Asia/Karachi', 'Karachi'],
  ['Asia/Kolkata', 'Mumbai, Delhi (India)'],
  ['Asia/Kathmandu', 'Kathmandu'],
  ['Asia/Dhaka', 'Dhaka'],
  ['Asia/Bangkok', 'Bangkok'],
  ['Asia/Jakarta', 'Jakarta'],
  ['Asia/Singapore', 'Singapore'],
  ['Asia/Shanghai', 'Beijing, Shanghai (China)'],
  ['Asia/Hong_Kong', 'Hong Kong'],
  ['Asia/Manila', 'Manila'],
  ['Asia/Seoul', 'Seoul'],
  ['Asia/Tokyo', 'Tokyo'],
  ['Australia/Perth', 'Perth'],
  ['Australia/Adelaide', 'Adelaide'],
  ['Australia/Brisbane', 'Brisbane'],
  ['Australia/Sydney', 'Sydney, Melbourne'],
  ['Pacific/Auckland', 'Auckland'],
];
const NAME = Object.fromEntries(ZONES);
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const isLeap = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
const dim = (y, m) => (m === 2 ? (isLeap(y) ? 29 : 28) : [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1]);
const pad = (n) => String(n).padStart(2, '0');
const MIN_Y = 1970, MAX_Y = 2100;

const FMT = new Map();
function fmtFor(tz) {
  if (!FMT.has(tz)) FMT.set(tz, new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric', weekday: 'short' }));
  return FMT.get(tz);
}
// Wall-clock fields of a UTC instant (ms) in a zone.
function wall(tz, ms) {
  const p = {}; for (const x of fmtFor(tz).formatToParts(new Date(ms))) p[x.type] = x.value;
  return { y: +p.year, m: +p.month, d: +p.day, h: +p.hour % 24, mi: +p.minute, s: +p.second };
}
// UTC offset in minutes of a zone at a UTC instant.
function offsetMin(tz, ms) { const w = wall(tz, ms); return Math.round((Date.UTC(w.y, w.m - 1, w.d, w.h, w.mi, w.s) - Math.floor(ms / 1000) * 1000) / 60000); }
function zoneName(tz, ms) {
  try { const p = new Intl.DateTimeFormat('en-US', { timeZone: tz, timeZoneName: 'long' }).formatToParts(new Date(ms)).find((x) => x.type === 'timeZoneName'); return p ? p.value : ''; } catch { return ''; }
}
// Local wall time -> UTC ms. Gap (time skipped by a clock change): use the offset in force before the change.
// Overlap (time repeated): use the earlier instant (the first time the clock shows it).
function toUtc(tz, y, m, d, h, mi) {
  const L = Date.UTC(y, m - 1, d, h, mi);
  const oA = offsetMin(tz, L - 12 * 3600e3), oB = offsetMin(tz, L + 12 * 3600e3);
  const valid = [...new Set([oA, oB])].map((o) => L - o * 60000).filter((u) => { const w = wall(tz, u); return w.h === h && w.mi === mi && w.d === d; }).sort((a, b) => a - b);
  if (valid.length === 0) return { utc: L - oA * 60000, gap: true, overlap: false };
  return { utc: valid[0], gap: false, overlap: valid.length > 1 };
}
const offTxt = (o) => `UTC${o < 0 ? '−' : '+'}${pad(Math.floor(Math.abs(o) / 60))}:${pad(Math.abs(o) % 60)}`;
function dstInfo(tz, ms, y) {
  const o = offsetMin(tz, ms), jan = offsetMin(tz, Date.UTC(y, 0, 1, 12)), jul = offsetMin(tz, Date.UTC(y, 6, 1, 12));
  if (jan === jul) return { o, dst: false, observes: false };
  return { o, dst: o > Math.min(jan, jul), observes: true };
}
const wallTxt = (tz, ms) => { const w = wall(tz, ms); const wd = DAYS[new Date(Date.UTC(w.y, w.m - 1, w.d)).getUTCDay()]; return { w, txt: `${wd}, ${w.d} ${MONTHS[w.m - 1]} ${w.y}, ${pad(w.h)}:${pad(w.mi)}` }; };
const dstTxt = (i, name) => (!i.observes ? 'No daylight saving this year' : i.dst ? `Yes, daylight saving time${name ? ` (${name})` : ''}` : `No, standard time${name ? ` (${name})` : ''}`);

const err = (msg) => ({ headline: { label: 'Converted time', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary: msg, notes: [] });

export const META = {
  id: 'time-zone-calculator',
  category: 'dates-and-time',
  title: 'Time Zone Converter: Convert Times Between Cities',
  short: 'Time zone converter',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Convert a date and time between 50 major world time zones, with each place\'s UTC offset and whether daylight saving time applies on that date.',
  checked: '2026-12-31',
  sources: [
    { label: 'IANA Time Zone Database (tz), the data behind every IANA zone name', url: 'https://www.iana.org/time-zones' },
    { label: 'MDN: Intl.DateTimeFormat() constructor, timeZone and timeZoneName options', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat/DateTimeFormat' },
    { label: 'timeanddate.com: Daylight saving time changes, first half of 2027', url: 'https://www.timeanddate.com/time/dst/2027a.html' },
  ],
  assumptions: [
    'Offsets and daylight saving rules come from the time zone data built into your browser (the IANA tz database). Governments sometimes change their rules at short notice, so an out-of-date browser can be wrong for future dates.',
    'Dates from 1970 to 2100 are supported; the tz database is designed to be accurate from 1970 onwards.',
    'If the time does not exist in the "from" zone because the clocks went forward, the time just after the change is used. If it happens twice because the clocks went back, the first one (still on daylight saving time) is used. A note tells you when this happens.',
    'Daylight saving is shown as in effect when the zone\'s offset is ahead of its smaller offset of 1 January and 1 July that year.',
  ],
  method: [
    'The date and time are read as a wall-clock time in the "from" zone and turned into one exact moment in UTC, using that zone\'s offset at that moment.',
    'That moment is then shown as a wall-clock time in the "to" zone with Intl.DateTimeFormat and its timeZone option.',
    'Each zone\'s UTC offset is its wall-clock time minus UTC at that moment; the difference between the two places is the "to" offset minus the "from" offset.',
  ],
  faq: [
    { q: 'Why does the time difference change during the year?', a: 'Because places start and end daylight saving on different dates, or not at all. New York is 5 hours behind London most of the year, but in 2027 only 4 hours behind from 14 to 27 March, after the US clocks change and before the UK ones do.' },
    { q: 'What is UTC?', a: 'Coordinated Universal Time, the world reference time. Time zones are written as offsets from it, such as UTC−05:00 for New York in winter or UTC+05:30 for India. London is on UTC+00:00 in winter.' },
    { q: 'What happens at the moment the clocks change?', a: 'When clocks go forward an hour of local time is skipped, so 02:30 on that night does not exist in New York; the calculator uses the time just after the change. When they go back an hour is repeated, and the calculator uses the first one.' },
    { q: 'Do all places use whole-hour offsets?', a: 'No. India is UTC+05:30, Nepal UTC+05:45, Newfoundland UTC−03:30 in winter, and Adelaide UTC+09:30 or +10:30. They are all in the list.' },
  ],
  guide: 'This time zone converter turns a date and time in one place into the matching date and time somewhere else. Choose the city you are converting from and the city you are converting to, enter the local date and time, and you get the converted time, the UTC offset of both places on that date, the time difference between them and whether either is on daylight saving time.\n\nThe date matters as much as the time. Offsets change when a place starts or ends daylight saving time, and countries do this on different days. In 2027 the United States moves its clocks forward on 14 March and the United Kingdom and the European Union on 28 March, so for two weeks the gap between New York and London is 4 hours instead of the usual 5. Places in the southern hemisphere, such as Sydney and Santiago, change their clocks in the opposite season, and many places never change at all.\n\nZones are given by their official IANA names, such as America/New_York, and the conversion uses your browser\'s built-in time zone data from the IANA database through the standard Intl.DateTimeFormat feature. That data is updated with browser updates, so keep your browser current for dates in the future.\n\nThe table under the result shows the same moment in every listed city, which is handy for planning a call or a meeting across several countries.',
};

const OPTS = ZONES.map(([value, label]) => ({ value, label: `${label} – ${value}` }));
export const INPUTS = [
  { id: 'date', label: 'Date', type: 'date', default: '2027-01-01', today: true, main: true },
  { id: 'time', label: 'Time (24-hour)', type: 'time', default: '09:00', required: true },
  { id: 'from', label: 'From time zone', type: 'select', default: 'America/New_York', options: OPTS },
  { id: 'to', label: 'To time zone', type: 'select', default: 'Europe/London', options: OPTS },
];

export function calculate(v) {
  const dm = /^\s*(\d{4})-(\d{2})-(\d{2})\s*$/.exec(String(v.date ?? ''));
  if (!dm) return err(String(v.date ?? '').trim() ? 'That date is not valid. Use a date such as 2027-03-14.' : 'Enter a date and a time to convert.');
  const y = +dm[1], m = +dm[2], d = +dm[3];
  if (m < 1 || m > 12 || d < 1 || d > dim(y, m)) return err('That date is not valid. Use a date such as 2027-03-14.');
  if (y < MIN_Y || y > MAX_Y) return err(`Please choose a date between ${MIN_Y} and ${MAX_Y}.`);
  const tm = /^\s*(\d{1,2}):(\d{2})\s*$/.exec(String(v.time ?? ''));
  if (!tm || +tm[1] > 23 || +tm[2] > 59) return err(String(v.time ?? '').trim() ? 'That time is not valid. Use the 24-hour form, such as 14:30.' : 'Enter a time to convert.');
  const h = +tm[1], mi = +tm[2];
  const from = NAME[v.from] ? v.from : 'America/New_York', to = NAME[v.to] ? v.to : 'Europe/London';
  let r;
  try {
    r = toUtc(from, y, m, d, h, mi);
  } catch {
    return err('Your browser could not load time zone data for this conversion. Please update your browser and try again.');
  }
  const notes = [];
  const fromWall = wallTxt(from, r.utc), toWall = wallTxt(to, r.utc);
  if (r.gap) notes.push(`${pad(h)}:${pad(mi)} does not exist in ${NAME[from]} on that date because the clocks went forward, so ${pad(fromWall.w.h)}:${pad(fromWall.w.mi)} was used.`);
  if (r.overlap) notes.push(`${pad(h)}:${pad(mi)} happens twice in ${NAME[from]} on that date because the clocks went back; the first one (daylight saving time) was used.`);
  const fi = dstInfo(from, r.utc, y), ti = dstInfo(to, r.utc, toWall.w.y);
  const diff = ti.o - fi.o;
  const diffTxt = diff === 0 ? 'Same time' : `${NAME[to]} is ${Math.floor(Math.abs(diff) / 60)}${Math.abs(diff) % 60 ? `:${pad(Math.abs(diff) % 60)}` : ''} ${Math.abs(diff) === 60 ? 'hour' : 'hours'} ${diff > 0 ? 'ahead of' : 'behind'} ${NAME[from]}`;
  const dayShift = Math.round((Date.UTC(toWall.w.y, toWall.w.m - 1, toWall.w.d) - Date.UTC(fromWall.w.y, fromWall.w.m - 1, fromWall.w.d)) / 864e5);
  const u = new Date(r.utc);
  const utcTxt = `${u.getUTCFullYear()}-${pad(u.getUTCMonth() + 1)}-${pad(u.getUTCDate())} ${pad(u.getUTCHours())}:${pad(u.getUTCMinutes())} UTC`;
  const rows = ZONES.map(([tz, label]) => { const w = wallTxt(tz, r.utc); return [label, `${pad(w.w.h)}:${pad(w.w.mi)}`, `${DAYS[new Date(Date.UTC(w.w.y, w.w.m - 1, w.w.d)).getUTCDay()].slice(0, 3)} ${w.w.d} ${MONTHS[w.w.m - 1].slice(0, 3)}`, offTxt(offsetMin(tz, r.utc))]; });
  return {
    headline: { label: `Time in ${NAME[to]}`, amount: toWall.w.h + toWall.w.mi / 60, display: { text: toWall.txt } },
    gross: null,
    lines: [
      { id: 'toTime', label: `${NAME[to]} (${to})`, amount: 0, kind: 'info', text: toWall.txt },
      { id: 'fromTime', label: `${NAME[from]} (${from})`, amount: 0, kind: 'info', text: fromWall.txt },
      { id: 'utc', label: 'Same moment in UTC', amount: 0, kind: 'info', text: utcTxt },
      { id: 'fromOffset', label: `${NAME[from]} UTC offset`, amount: fi.o / 60, kind: 'info', text: offTxt(fi.o) },
      { id: 'toOffset', label: `${NAME[to]} UTC offset`, amount: ti.o / 60, kind: 'info', text: offTxt(ti.o) },
      { id: 'diff', label: 'Time difference', amount: diff / 60, kind: 'info', text: diffTxt },
      { id: 'fromDst', label: `Daylight saving in ${NAME[from]}?`, amount: fi.dst ? 1 : 0, kind: 'info', text: dstTxt(fi, zoneName(from, r.utc)) },
      { id: 'toDst', label: `Daylight saving in ${NAME[to]}?`, amount: ti.dst ? 1 : 0, kind: 'info', text: dstTxt(ti, zoneName(to, r.utc)) },
      { id: 'dayShift', label: 'Calendar day', amount: dayShift, kind: 'info', text: dayShift === 0 ? 'Same day' : dayShift > 0 ? `${dayShift} day later` : `${-dayShift} day earlier` },
    ],
    summary: `${pad(fromWall.w.h)}:${pad(fromWall.w.mi)} on ${fromWall.txt.split(', ').slice(0, 2).join(', ')} in ${NAME[from]} (${offTxt(fi.o)}) is ${toWall.txt} in ${NAME[to]} (${offTxt(ti.o)}).`,
    notes,
    table: { title: 'The same moment around the world', columns: ['City', 'Time', 'Date', 'UTC offset'], rows },
  };
}
