// Business days calculator: working days (Monday-Friday) between two dates, or the date a number of working days after
// or before a date, optionally leaving out US federal holidays (5 U.S.C. 6103, with OPM observed dates) or bank holidays
// in England and Wales (Easter by the anonymous Gregorian algorithm). Integer day counts, no Date objects. Pure ES module.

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
const isWeekend = (z) => { const w = weekday(z); return w === 0 || w === 6; };
const D = (y, m, d) => toDays({ y, m, d });
const pad = (n, w = 2) => String(n).padStart(w, '0');
const iso = (z) => { const o = fromDays(z); return `${pad(o.y, 4)}-${pad(o.m)}-${pad(o.d)}`; };
const fmt = (z) => { const o = fromDays(z); return `${DAYS[weekday(z)]}, ${o.d} ${MONTHS[o.m - 1]} ${o.y}`; };
const nf = (n) => new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(n);
const plural = (n, w) => `${nf(n)} ${w}${n === 1 ? '' : 's'}`;
// nth weekday (0 = Sunday) of a month; n = -1 for the last one.
function nthDow(y, m, dow, n) {
  if (n > 0) { const f = D(y, m, 1); return f + ((dow - weekday(f) + 7) % 7) + 7 * (n - 1); }
  const l = D(y, m, dim(y, m)); return l - ((weekday(l) - dow + 7) % 7);
}
// Easter Sunday, anonymous Gregorian algorithm (Meeus/Jones/Butcher).
export function easter(Y) {
  const a = Y % 19, b = Math.floor(Y / 100), c = Y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
  return { y: Y, m: month, d: day };
}

export const US_FROM = 2011; // first year checked against OPM's published lists (2011 to 2030)
export const EW_FROM = 2020; // first year checked against GOV.UK (2020 press release; full list 2021 to 2029)

// US federal holidays for legal year y, with observed dates (Saturday -> Friday before, Sunday -> Monday after).
export function usHolidays(y) {
  const obs = (z) => (weekday(z) === 6 ? z - 1 : weekday(z) === 0 ? z + 1 : z);
  const fixed = (m, d, name) => { const z = D(y, m, d), o = obs(z); return { z: o, name: o === z ? name : `${name} (observed)` }; };
  const list = [
    fixed(1, 1, 'New Year\'s Day'),
    { z: nthDow(y, 1, 1, 3), name: 'Birthday of Martin Luther King, Jr.' },
    { z: nthDow(y, 2, 1, 3), name: 'Washington\'s Birthday' },
    { z: nthDow(y, 5, 1, -1), name: 'Memorial Day' },
  ];
  if (y >= 2021) list.push(fixed(6, 19, 'Juneteenth National Independence Day'));
  list.push(fixed(7, 4, 'Independence Day'), { z: nthDow(y, 9, 1, 1), name: 'Labor Day' }, { z: nthDow(y, 10, 1, 2), name: 'Columbus Day' },
    fixed(11, 11, 'Veterans Day'), { z: nthDow(y, 11, 4, 4), name: 'Thanksgiving Day' }, fixed(12, 25, 'Christmas Day'));
  return list;
}
// England and Wales bank holidays for year y (Banking and Financial Dealings Act 1971 pattern, as listed on GOV.UK).
export function ewHolidays(y) {
  const list = [];
  const nyd = D(y, 1, 1);
  list.push(isWeekend(nyd) ? { z: nyd + (weekday(nyd) === 6 ? 2 : 1), name: 'New Year\'s Day (substitute day)' } : { z: nyd, name: 'New Year\'s Day' });
  const ez = toDays(easter(y));
  list.push({ z: ez - 2, name: 'Good Friday' }, { z: ez + 1, name: 'Easter Monday' });
  if (y === 2020) list.push({ z: D(2020, 5, 8), name: 'Early May bank holiday (VE Day)' });
  else list.push({ z: nthDow(y, 5, 1, 1), name: 'Early May bank holiday' });
  if (y === 2022) list.push({ z: D(2022, 6, 2), name: 'Spring bank holiday' }, { z: D(2022, 6, 3), name: 'Platinum Jubilee bank holiday' });
  else list.push({ z: nthDow(y, 5, 1, -1), name: 'Spring bank holiday' });
  if (y === 2023) list.push({ z: D(2023, 5, 8), name: 'Bank holiday for the coronation of King Charles III' });
  list.push({ z: nthDow(y, 8, 1, -1), name: 'Summer bank holiday' });
  if (y === 2022) list.push({ z: D(2022, 9, 19), name: 'Bank holiday for the State Funeral of Queen Elizabeth II' });
  const xmas = D(y, 12, 25), wx = weekday(xmas);
  if (wx === 6) list.push({ z: xmas + 2, name: 'Christmas Day (substitute day)' }, { z: xmas + 3, name: 'Boxing Day (substitute day)' });
  else if (wx === 0) list.push({ z: xmas + 1, name: 'Boxing Day' }, { z: xmas + 2, name: 'Christmas Day (substitute day)' });
  else if (wx === 5) list.push({ z: xmas, name: 'Christmas Day' }, { z: xmas + 3, name: 'Boxing Day (substitute day)' });
  else list.push({ z: xmas, name: 'Christmas Day' }, { z: xmas + 1, name: 'Boxing Day' });
  return list;
}

// Holidays (weekday dates) between day numbers z0..z1 inclusive, sorted.
function holidaysIn(region, z0, z1) {
  if (region !== 'us' && region !== 'ew') return { list: [], early: false };
  const y0 = fromDays(z0).y, y1 = fromDays(z1).y, from = region === 'us' ? US_FROM : EW_FROM;
  const out = []; let early = false;
  for (let y = Math.max(1, y0 - 1); y <= Math.min(9999, y1 + 1); y++) {
    if (y < from) { if (y >= y0) early = true; continue; }
    for (const h of region === 'us' ? usHolidays(y) : ewHolidays(y)) if (h.z >= z0 && h.z <= z1 && !isWeekend(h.z)) out.push(h);
  }
  out.sort((a, b) => a.z - b.z);
  return { list: out, early };
}
function weekdaysBetween(z0, z1) { // inclusive
  if (z1 < z0) return 0;
  const n = z1 - z0 + 1; let w = Math.floor(n / 7) * 5;
  for (let i = 0, wd = weekday(z0); i < n % 7; i++, wd = (wd + 1) % 7) if (wd !== 0 && wd !== 6) w++;
  return w;
}
const MAXN = 100000;
const REG = { none: 'weekends only', us: 'US federal holidays', ew: 'England and Wales bank holidays' };

const err = (msg) => ({ headline: { label: 'Working days', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary: msg, notes: [] });

export const META = {
  id: 'business-days-calculator',
  category: 'dates-and-time',
  title: 'Business Days Calculator: Working Days Between Dates',
  short: 'Business days',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Count working days between two dates, or find the date N business days ahead or back, skipping weekends and US federal or UK bank holidays.',
  checked: '2026-12-31',
  sources: [
    { label: '5 U.S.C. 6103: Holidays (legal public holidays; Saturday holidays observed on the Friday before)', url: 'https://www.govinfo.gov/content/pkg/USCODE-2023-title5/html/USCODE-2023-title5-partIII-subpartE-chap61-subchapI-sec6103.htm' },
    { label: 'OPM: Federal Holidays (2027 list; Sunday holidays observed on the Monday after, Executive Order 11582)', url: 'https://www.opm.gov/policy-data-oversight/pay-leave/federal-holidays/' },
    { label: 'GOV.UK: UK bank holidays (England and Wales, 2021 to 2029)', url: 'https://www.gov.uk/bank-holidays' },
    { label: 'GOV.UK: 2020 May bank holiday moved to mark the 75th anniversary of VE Day', url: 'https://www.gov.uk/government/news/2020-may-bank-holiday-will-be-moved-to-mark-75th-anniversary-of-ve-day' },
    { label: 'Privy Council: Proclamation of 2027 bank holidays for England, Wales and Northern Ireland', url: 'https://privycouncil.independent.gov.uk/wp-content/uploads/2026/07/2026-07-08-Proclamation-England-Wales-and-Northern-Ireland-Bank-Holiday.pdf' },
    { label: 'Computus: anonymous Gregorian algorithm (Meeus/Jones/Butcher) for the date of Easter', url: 'https://en.wikipedia.org/wiki/Computus' },
  ],
  assumptions: [
    'Working days are Monday to Friday. In "between" mode both the start and end dates are counted when they are working days, unless you untick them.',
    'For "after" and "before", the start date itself is not counted: 1 working day after a Friday is the next Monday.',
    'US holidays are the 11 legal public holidays in 5 U.S.C. 6103 on the dates federal employees get off: a Saturday holiday moves to the Friday before and a Sunday holiday to the Monday after (so New Year\'s Day 2028 is taken on Friday 31 December 2027). Juneteenth counts from 2021. Inauguration Day (Washington DC area only) and one-off closures by executive order are not included.',
    'US holidays are taken out from 2011 onwards (the years checked against OPM\'s lists); England and Wales bank holidays from 2020 onwards. Earlier dates count weekends only, and the result says so.',
    'England and Wales bank holidays follow the usual pattern, with substitute weekdays when a holiday falls at a weekend, Easter from the anonymous Gregorian algorithm, and the special days GOV.UK lists for 2020, 2022 and 2023. Future one-off bank holidays announced later are not included. Scotland and Northern Ireland have different bank holidays.',
  ],
  method: [
    'Weekdays between two dates = 5 for every full week, plus the Monday to Friday days in the part week left over.',
    'Holidays that fall on a weekday in the range are taken away, each date once.',
    'For N days after or before, the calculator steps one day at a time from the start, counting only weekdays that are not holidays, until it reaches N.',
    'Easter Sunday is worked out with the anonymous Gregorian algorithm; Good Friday is 2 days before and Easter Monday 1 day after.',
  ],
  faq: [
    { q: 'Are the start and end dates counted?', a: 'In "between" mode, yes by default, because a period like Monday 4 to Friday 8 January 2027 is usually 5 working days. Untick either box to leave it out. For "N working days after", the start date is day 0, so 1 working day after a Monday is the Tuesday.' },
    { q: 'What happens when a US holiday falls on a weekend?', a: 'Federal employees get the Friday before a Saturday holiday and the Monday after a Sunday holiday. In 2027, Juneteenth is taken on Friday 18 June, Independence Day on Monday 5 July and Christmas on Friday 24 December, and New Year\'s Day 2028 on Friday 31 December 2027.' },
    { q: 'How many working days are there in 2027?', a: 'There are 261 weekdays in 2027. Taking out England and Wales bank holidays leaves 253; taking out US federal holidays (including 31 December, the observed New Year\'s Day 2028) leaves 249.' },
    { q: 'Do private employers follow federal holidays?', a: 'Not necessarily. The federal list sets days off for federal employees and many banks, but private employers choose their own holidays. Use the weekends-only option if your workplace stays open.' },
  ],
  guide: 'This business days calculator answers two questions: how many working days are there between two dates, and what date is a set number of working days after or before a date. Working days are Monday to Friday, and you can also skip public holidays for the United States or for England and Wales.\n\nUS federal holidays come from the law that sets them, 5 U.S.C. 6103, using the dates the Office of Personnel Management gives federal staff off. When a holiday lands on a Saturday the Friday before is the day off, and when it lands on a Sunday it is the Monday after, so a holiday can even fall in the previous year: New Year\'s Day 2028 is observed on Friday 31 December 2027.\n\nBank holidays in England and Wales follow a fixed pattern: New Year\'s Day, Good Friday, Easter Monday, the first and last Mondays in May, the last Monday in August, Christmas Day and Boxing Day, with a substitute weekday when one falls at a weekend. Easter moves every year and is calculated with a long-standing published method, the anonymous Gregorian algorithm. Special one-off bank holidays, such as the 2022 Platinum Jubilee and the 2023 coronation, are included where GOV.UK lists them.\n\nThe holidays taken out are listed under the result so you can check them. Many employers, courts and banks have their own closing days, so always check deadlines that matter against the rules that apply to you.',
};

export const INPUTS = [
  { id: 'start', label: 'Start date', type: 'date', default: '2027-01-04', main: true },
  { id: 'mode', label: 'What do you want to find?', type: 'select', default: 'between', options: [
    { value: 'between', label: 'Working days between two dates' },
    { value: 'after', label: 'The date N working days after' },
    { value: 'before', label: 'The date N working days before' },
  ] },
  { id: 'end', label: 'End date (for "between")', type: 'date', default: '2027-12-31' },
  { id: 'n', label: 'Number of working days (for "after" / "before")', type: 'number', default: 10, min: 0, step: 1, blank: true },
  { id: 'holidays', label: 'Also skip public holidays', type: 'select', default: 'none', options: [
    { value: 'none', label: 'No, weekends only' },
    { value: 'us', label: 'US federal holidays' },
    { value: 'ew', label: 'England and Wales bank holidays' },
  ] },
  { id: 'countStart', label: 'Count the start date ("between")', type: 'checkbox', default: true, advanced: true },
  { id: 'countEnd', label: 'Count the end date ("between")', type: 'checkbox', default: true, advanced: true },
];

export function calculate(v) {
  const s = parseDate(v.start);
  if (!s) return err(String(v.start ?? '').trim() ? 'That start date is not a valid date.' : 'Enter a start date.');
  const region = ['us', 'ew'].includes(v.holidays) ? v.holidays : 'none';
  const mode = ['between', 'after', 'before'].includes(v.mode) ? v.mode : 'between';
  const zs = toDays(s);
  const notes = [];
  const earlyNote = () => notes.push(`${region === 'us' ? 'US federal holidays are' : 'England and Wales bank holidays are'} only taken out from ${region === 'us' ? US_FROM : EW_FROM}; earlier dates in the range count weekends only.`);
  const table = (list) => (list.length ? { title: 'Holidays taken out', columns: ['Date', 'Holiday'], rows: list.slice(0, 60).map((h) => [fmt(h.z), h.name]) } : undefined);

  if (mode === 'between') {
    const e = parseDate(v.end);
    if (!e) return err(String(v.end ?? '').trim() ? 'That end date is not a valid date.' : 'Enter an end date to count the working days between.');
    let z0 = zs, z1 = toDays(e);
    if (z1 < z0) { [z0, z1] = [z1, z0]; notes.push('The end date was before the start date, so the dates were swapped.'); }
    const cs = v.countStart !== false, ce = v.countEnd !== false;
    const a = cs ? z0 : z0 + 1, b = ce ? z1 : z1 - 1;
    const wk = weekdaysBetween(a, b);
    const { list, early } = b >= a ? holidaysIn(region, a, b) : { list: [], early: false };
    if (early) earlyNote();
    const work = wk - list.length;
    const cal = Math.max(0, b - a + 1);
    if (list.length > 60) notes.push(`Only the first 60 of ${nf(list.length)} holidays are listed.`);
    return {
      headline: { label: 'Working days', amount: work, display: { amount: work, unit: work === 1 ? 'working day' : 'working days', digits: 0 } },
      gross: null,
      lines: [
        { id: 'work', label: 'Working days', amount: work, kind: 'info', unit: 'days' },
        { id: 'weekdays', label: 'Weekdays (Mon–Fri)', amount: wk, kind: 'info', unit: 'days' },
        { id: 'holidays', label: 'Holidays on weekdays', amount: list.length, kind: 'info', unit: 'days' },
        { id: 'weekend', label: 'Weekend days', amount: cal - wk, kind: 'info', unit: 'days' },
        { id: 'calendar', label: 'Calendar days counted', amount: cal, kind: 'info', unit: 'days' },
        { id: 'range', label: 'Dates', amount: 0, kind: 'info', text: `${fmt(z0)} to ${fmt(z1)}${cs && ce ? ', both counted' : cs ? ', end date not counted' : ce ? ', start date not counted' : ', neither end counted'}` },
      ],
      summary: `From ${fmt(z0)} to ${fmt(z1)} there ${work === 1 ? 'is' : 'are'} ${plural(work, 'working day')} (${REG[region]}${list.length ? `, ${plural(list.length, 'holiday')} taken out` : ''}).`,
      notes,
      table: table(list),
    };
  }

  // after / before
  const raw = Number(v.n);
  let n = Number.isFinite(raw) ? Math.trunc(Math.abs(raw)) : 0;
  if (Number.isFinite(raw) && raw !== Math.trunc(raw)) notes.push(`Working days must be a whole number, so ${raw} was counted as ${n}.`);
  if (n > MAXN) return err(`Please keep the number of working days to ${nf(MAXN)} or less.`);
  const dir = mode === 'before' ? -1 : 1;
  const cache = new Map();
  const isHol = (z) => {
    if (region === 'none') return null;
    const y = fromDays(z).y;
    for (const yy of [y - 1, y, y + 1]) {
      if (!cache.has(yy)) cache.set(yy, yy < (region === 'us' ? US_FROM : EW_FROM) || yy < 1 || yy > 9999 ? [] : region === 'us' ? usHolidays(yy) : ewHolidays(yy));
    }
    for (const yy of [y - 1, y, y + 1]) { const h = cache.get(yy).find((x) => x.z === z); if (h) return h; }
    return null;
  };
  let z = zs, count = 0; const skipped = [];
  while (count < n) {
    z += dir;
    const o = fromDays(z);
    if (o.y < 1 || o.y > 9999) return err('The result falls outside the years 1 to 9999.');
    if (isWeekend(z)) continue;
    const h = isHol(z);
    if (h) { skipped.push(h); continue; }
    count++;
  }
  const span = Math.abs(z - zs);
  const fy = fromDays(Math.min(z, zs)).y;
  if (region !== 'none' && fy < (region === 'us' ? US_FROM : EW_FROM)) earlyNote();
  if (n === 0 && (isWeekend(zs) || isHol(zs))) notes.push('The start date is not itself a working day.');
  if (skipped.length > 60) notes.push(`Only the first 60 of ${nf(skipped.length)} holidays are listed.`);
  if (dir < 0) skipped.reverse();
  return {
    headline: { label: dir > 0 ? `${nf(n)} working days after` : `${nf(n)} working days before`, amount: span, display: { text: fmt(z) } },
    gross: null,
    lines: [
      { id: 'date', label: 'Result date', amount: 0, kind: 'info', text: iso(z) },
      { id: 'calendar', label: 'Calendar days from start', amount: span, kind: 'info', unit: 'days' },
      { id: 'holidays', label: 'Holidays skipped', amount: skipped.length, kind: 'info', unit: 'days' },
      { id: 'start', label: 'Start date (not counted)', amount: 0, kind: 'info', text: fmt(zs) },
    ],
    summary: `${plural(n, 'working day')} ${dir > 0 ? 'after' : 'before'} ${fmt(zs)} is ${fmt(z)}, ${plural(span, 'calendar day')} ${dir > 0 ? 'later' : 'earlier'} (${REG[region]}).`,
    notes,
    table: table(skipped),
  };
}
