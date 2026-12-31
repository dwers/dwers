// Military time converter: 12-hour (am/pm) to 24-hour military time and back, from typed text such as '7:45 pm',
// '1945', '19:45', 'noon' or 'midnight', with how each is said aloud. Spoken rules from Today's Military and
// timeanddate.com. Pure ES module, no imports.

// ---- shared helpers (copied into each converter; engines may not import each other's private code) ----
const SIGS = ['4', '6', '8', '10', '12', '15'];
const SIG_OPTS = SIGS.map((s) => ({ value: s, label: `${s} significant figures` }));
const sigOf = (s) => (SIGS.includes(String(s)) ? Number(s) : 8);
// Read a number box: '' / null / non-numbers give NaN (so "missing" can be told apart from 0).
const readNum = (x) => {
  if (x === '' || x === null || x === undefined || typeof x === 'boolean') return NaN;
  if (typeof x === 'number') return x;
  const s = String(x).trim().replace(/[,\s]/g, '');
  return s ? Number(s) : NaN;
};
// Format to `sig` significant figures with no float noise; very large or tiny values in "× 10^n" form.
function fmt(x, sig = 8) {
  if (!Number.isFinite(x)) return '–';
  if (x === 0) return '0';
  const a = Math.abs(x);
  if (a >= 1e15 || a < 1e-6) {
    const [m, e] = x.toExponential(sig - 1).split('e');
    const mm = m.includes('.') ? m.replace(/0+$/, '').replace(/\.$/, '') : m;
    return `${mm} × 10^${Number(e)}`;
  }
  const r = Number(x.toPrecision(sig));
  const dec = Math.max(0, sig - 1 - Math.floor(Math.log10(Math.abs(r))));
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: Math.min(dec, 20) }).format(r);
}
const missing = (label, summary) => ({ headline: { label, amount: 0, display: { text: '–' } }, gross: null, lines: [], summary, notes: [] });
const cap0 = (s) => s.charAt(0).toUpperCase() + s.slice(1);

const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty'];
const word = (n) => (n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? `-${ONES[n % 10]}` : ''));
const p2 = (n) => String(n).padStart(2, '0');

// Military: leading zero spoken, "hundred" for whole hours, "zero" before single-digit minutes, then "hours".
function sayMilitary(h, m) {
  if (h === 0 && m === 0) return 'zero hundred hours';
  const hh = h < 10 ? `zero ${word(h)}` : word(h);
  const mm = m === 0 ? 'hundred' : m < 10 ? `zero ${word(m)}` : word(m);
  return `${hh} ${mm} hours`;
}
function say12(h, m) {
  if (h === 12 && m === 0) return 'twelve noon';
  if (h === 0 && m === 0) return 'twelve midnight';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  const ap = h < 12 ? 'a.m.' : 'p.m.';
  return m === 0 ? `${word(h12)} o'clock ${ap}` : `${word(h12)} ${m < 10 ? `oh ${word(m)}` : word(m)} ${ap}`;
}
const fmt12 = (h, m) => `${h % 12 === 0 ? 12 : h % 12}:${p2(m)} ${h < 12 ? 'AM' : 'PM'}`;
const part = (h) => (h < 5 ? 'night' : h < 12 ? 'morning' : h < 17 ? 'afternoon' : h < 21 ? 'evening' : 'night');

// Parse typed text -> { h, m, kind: '12' | '24', end24?: true, note? } or { error }.
function parse(raw) {
  const s0 = String(raw ?? '').trim().toLowerCase();
  if (!s0) return { error: 'Enter a time, such as 7:45 pm or 1945.' };
  if (s0.length > 40) return { error: 'That is too long to be a time. Try something like 7:45 pm or 1945.' };
  const s = s0.replace(/\s+/g, ' ').replace(/\b(hours|hrs|hr)\b\.?/g, '').trim();
  if (/^(12 ?)?noon$|^midday$/.test(s)) return { h: 12, m: 0, kind: '12' };
  if (/^(12 ?)?midnight$/.test(s)) return { h: 0, m: 0, kind: '12' };
  let r = s.match(/^(\d{1,2})(?:[:.h]?(\d{2}))? ?([ap])\.? ?m?\.?$/);
  if (r) {
    const h = Number(r[1]), m = r[2] === undefined ? 0 : Number(r[2]);
    if (h < 1 || h > 12) return { error: `"${raw}" has an hour of ${h}. With am or pm the hour must be 1 to 12; for 24-hour time leave out am/pm.` };
    if (m > 59) return { error: `"${raw}" has ${m} minutes; minutes must be 00 to 59.` };
    return { h: (h % 12) + (r[3] === 'p' ? 12 : 0), m, kind: '12' };
  }
  r = s.match(/^(\d{1,2})[:.h](\d{2})$/) || s.match(/^(\d{1,2})(\d{2})$/);
  let note;
  if (!r && /^\d{1,2}$/.test(s)) { r = [s, s, '00']; note = `Read "${String(raw).trim()}" as ${p2(Number(s))}00, a whole hour on the 24-hour clock. Add am or pm if you meant 12-hour time.`; }
  if (r) {
    const h = Number(r[1]), m = Number(r[2]);
    if (h === 24 && m === 0) return { h: 0, m: 0, kind: '24', end24: true };
    if (h > 23) return { error: `"${raw}" has an hour of ${h}; on the 24-hour clock hours run from 00 to 23 (2400 is allowed for midnight at the end of a day).` };
    if (m > 59) return { error: `"${raw}" has ${m} minutes; minutes must be 00 to 59.` };
    if (!note && h >= 1 && h <= 12 && /[:.h]/.test(s) && h < 10 && !/^0/.test(s)) note = `Read "${String(raw).trim()}" as 24-hour time (${p2(h)}${p2(m)}, morning). Add pm if you meant the evening.`;
    return { h, m, kind: '24', note };
  }
  return { error: `"${String(raw).slice(0, 30)}" is not a time I can read. Try 7:45 pm, 7pm, 1945, 19:45, noon or midnight.` };
}

export const META = {
  id: 'military-time-converter',
  category: 'conversions',
  title: 'Military Time Converter (12-Hour to 24-Hour and Back)',
  short: 'Military time converter',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Convert 12-hour am/pm time to 24-hour military time and back, and see how it is said aloud, such as nineteen forty-five hours.',
  checked: '2026-12-31',
  sources: [
    { label: "Today's Military (US Department of Defense): Military alphabet and time", url: 'https://www.todaysmilitary.com/life-in-the-military/customs-practices/alphabet-time' },
    { label: 'timeanddate.com: Military time, the 24-hour clock', url: 'https://www.timeanddate.com/time/military-time.html' },
  ],
  assumptions: [
    'Text with am or pm is read as 12-hour time and turned into 24-hour time; text without it (1945, 19:45) is read as 24-hour time and turned into 12-hour time.',
    '12:00 am is midnight (0000) and 12:00 pm is noon (1200). 2400 is accepted as midnight at the end of a day.',
    'Military time is written as four digits with no colon; it is said with the leading zero, "hundred" for whole hours and "hours" at the end.',
    'Times are clock readings only: no time zone or date is applied.',
  ],
  method: [
    'For am times, keep the hour (12 am becomes 00); for pm times, add 12 to the hour (12 pm stays 12).',
    'For 24-hour times from 13 to 23, subtract 12 and add pm; 00 becomes 12 am; 01 to 11 are am and 12 is pm.',
    'Spoken military time: hour digits (with "zero" for a leading 0), then the minutes, or "hundred" for a whole hour, then "hours".',
  ],
  faq: [
    { q: 'What is 7:45 pm in military time?', a: '1945, said "nineteen forty-five hours". Add 12 to any pm hour from 1 to 11.' },
    { q: 'Is midnight 0000 or 2400?', a: 'Midnight at the start of a day is 0000 (zero hundred hours). 2400 is sometimes used for midnight at the end of a day, but the clock then rolls over to 0000.' },
    { q: 'How do you say 0900 in military time?', a: '"Zero nine hundred hours". The leading zero is spoken, and whole hours use "hundred", never "thousand".' },
    { q: 'What is 1300 in normal time?', a: '1:00 pm. Subtract 12 from any hour from 13 to 23.' },
  ],
  guide: 'Type a time in either style and the converter works out the other. Times with am or pm, like 7:45 pm, 7pm or 12 am, are turned into 24-hour military time. Times without am or pm, like 1945, 19:45 or 0700, are turned into the 12-hour clock. You can also type noon or midnight.\n\nMilitary time counts the hours of the day from 00 to 23, so there is no need for am and pm. Morning hours keep their number with a leading zero: 9:00 am is 0900. After noon you keep counting, so 1:00 pm is 1300 and 11:30 pm is 2330. Midnight is 0000 and noon is 1200. Military time is written as four digits without a colon, although many countries write the same 24-hour time with a colon, as 19:45.\n\nSaying it aloud follows a few simple rules. Speak the leading zero, so 0930 is "zero nine thirty hours". Whole hours use the word hundred, so 1100 is "eleven hundred hours" and 0000 is "zero hundred hours"; you never say thousand. Minutes under 10 also get a zero: 0709 is "zero seven zero nine hours". The word hours goes at the end.\n\nIf you type a time like 7:45 with no am or pm, it is read as 24-hour time, which means 0745 in the morning. Add pm to get the evening time instead.',
};

export const INPUTS = [
  { id: 'value', label: 'Time', type: 'text', default: '7:45 pm', placeholder: 'e.g. 7:45 pm or 1945', main: true },
];

export function calculate(v) {
  const p = parse(v.value);
  if (p.error) return missing('Converted time', p.error);
  const { h, m } = p;
  const mil = `${p.end24 ? '24' : p2(h)}${p2(m)}`;
  const t24 = `${p.end24 ? '24' : p2(h)}:${p2(m)}`;
  const t12 = fmt12(h, m);
  const sayM = p.end24 ? 'twenty-four hundred hours' : sayMilitary(h, m);
  const say = say12(h, m);
  const to24 = p.kind === '12';
  const notes = [];
  if (p.note) notes.push(p.note);
  if (p.end24) notes.push('2400 is midnight at the end of a day; the next minute is 0001 on the following day. Most clocks show it as 0000.');
  if (h === 0 && m === 0 && !p.end24) notes.push('Midnight at the start of the day is 0000 (12:00 AM).');
  if (h === 12 && m === 0) notes.push('Noon is 1200 (12:00 PM).');
  const lines = [
    { id: 'military', label: 'Military time', amount: 0, kind: 'info', text: mil },
    { id: 'h24', label: '24-hour clock', amount: 0, kind: 'info', text: t24 },
    { id: 'h12', label: '12-hour clock', amount: 0, kind: 'info', text: t12 },
    { id: 'say_mil', label: 'Said aloud (military)', amount: 0, kind: 'info', text: sayM },
    { id: 'say_12', label: 'Said aloud (12-hour)', amount: 0, kind: 'info', text: say },
    { id: 'minutes', label: 'Minutes after midnight', amount: 0, kind: 'info', text: String(p.end24 ? 1440 : h * 60 + m) },
    { id: 'part', label: 'Part of the day', amount: 0, kind: 'info', text: p.end24 ? 'midnight (end of day)' : h === 0 && m === 0 ? 'midnight' : h === 12 && m === 0 ? 'noon' : part(h) },
  ];
  return {
    headline: { label: to24 ? 'Military (24-hour) time' : '12-hour time', amount: Number(mil), display: { text: to24 ? mil : t12 } },
    gross: null,
    lines,
    summary: to24 ? `${t12} is ${mil} in military time, said "${sayM}".` : `${mil} (${t24}) is ${t12}, said "${say}"; in military style "${sayM}".`,
    notes,
  };
}
