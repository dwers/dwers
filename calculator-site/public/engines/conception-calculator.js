// Conception calculator: the likely conception (ovulation) date and fertile window, worked back from a due date or
// forward from the first day of the last period and the usual cycle length. All date maths on whole UTC days from
// 'YYYY-MM-DD' strings, so daylight saving can never shift a day. Pure ES module, no imports.

const DAY = 86400000;
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const WDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MON3 = MONTHS.map((m) => m.slice(0, 3));

// 'YYYY-MM-DD' -> whole days since 1970-01-01 (UTC), or null when blank or not a real date.
function dayNum(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s == null ? '' : s).trim());
  if (!m) return null;
  const y = +m[1], mo = +m[2], d = +m[3];
  if (y < 1900 || y > 2200 || mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  const ms = Date.UTC(y, mo - 1, d);
  const dt = new Date(ms);
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
  return Math.round(ms / DAY);
}
const toIso = (n) => new Date(n * DAY).toISOString().slice(0, 10);
const longDate = (n) => { const d = new Date(n * DAY); return `${WDAYS[d.getUTCDay()]}, ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`; };
const shortDate = (n) => { const d = new Date(n * DAY); return `${d.getUTCDate()} ${MON3[d.getUTCMonth()]} ${d.getUTCFullYear()}`; };
const wd = (days) => { const w = Math.floor(days / 7), d = days - w * 7; return `${w} ${w === 1 ? 'week' : 'weeks'} ${d} ${d === 1 ? 'day' : 'days'}`; };
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

const NOTE = 'This is general information, not medical advice. It cannot prove when, or with whom, a pregnancy began; your doctor or midwife gives the dating that counts, usually from an early scan.';

export const META = {
  id: 'conception-calculator',
  category: 'health-and-fitness',
  title: 'Conception Calculator: When Did I Conceive?',
  short: 'Conception date',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Estimate your likely conception date and fertile window from your due date or the first day of your last period and cycle length.',
  checked: '2026-12-31',
  sources: [
    { label: 'ACOG Committee Opinion No. 700: Methods for Estimating the Due Date (PubMed record)', url: 'https://pubmed.ncbi.nlm.nih.gov/28426621/' },
    { label: 'Cleveland Clinic: Calculating your estimated due date (conception = due date - 266 days)', url: 'https://my.clevelandclinic.org/health/articles/10043-calculating-your-estimated-due-date' },
    { label: 'Perinatology.com: Due date calculator (LMP about conception - 14 days; cycle correction)', url: 'https://www.perinatology.com/calculators/Due-Date.htm' },
    { label: 'NHS: Fertility in the menstrual cycle (ovulation 10 to 16 days before the next period; sperm up to 7 days)', url: 'https://www.nhs.uk/conditions/periods/fertility-in-the-menstrual-cycle/' },
    { label: 'Wilcox, Dunson, Baird (NIH/NIEHS), BMJ 2000: The timing of the fertile window', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC27529' },
  ],
  assumptions: [
    'Conception is taken as the day of ovulation, about 14 days before the next period would have started.',
    'From a due date, conception = due date - 266 days (38 weeks).',
    'From a last period, ovulation = first day of last period + (cycle length - 14) days.',
    'The fertile window is the 5 days before ovulation plus ovulation day, as in the NIH study by Wilcox and colleagues.',
    'The possible range uses the NHS figure that ovulation happens 10 to 16 days before the next period.',
  ],
  method: [
    'Most likely conception date = due date - 266 days, or first day of last period + cycle length - 14 days.',
    'Fertile window = from 5 days before that date to that date.',
    'Possible range = 16 to 10 days before the next period would have been due.',
  ],
  faq: [
    { q: 'Can I tell the exact day I conceived?', a: 'Usually not. Sperm can live in the body for several days (the NHS says up to 7), so sex on any day of the fertile window can lead to conception on the day of ovulation. Ovulation timing also varies from cycle to cycle.' },
    { q: 'Why is conception about two weeks after my period?', a: 'In a 28-day cycle, ovulation usually happens around day 14. The time from ovulation to the next period is fairly steady at about 10 to 16 days, so in longer cycles ovulation comes later and in shorter cycles earlier.' },
    { q: 'Can an ultrasound date conception?', a: 'An early ultrasound measures the baby and is the most accurate way to date a pregnancy (ACOG). It still gives an estimate rather than the exact day.' },
  ],
  guide: 'Conception happens when an egg is fertilised, which can only be in a short time around ovulation. Doctors date pregnancy from the first day of the last period, and ovulation usually comes about two weeks later, so a due date is 280 days after that period and 266 days after conception.\n\nThis calculator works either way. From a due date it counts back 266 days. From the first day of your last period it adds your cycle length and takes off 14 days, because the gap between ovulation and the next period is fairly constant at about 14 days, while the first part of the cycle varies more.\n\nThe fertile window shown is the six days ending on ovulation day. Research by Allen Wilcox and colleagues at the US National Institutes of Health found that pregnancy almost always follows sex in this window, because sperm can survive for several days while the egg lasts only a short time. The possible range uses the NHS guide that ovulation happens 10 to 16 days before the next period.\n\nThese are estimates for curiosity and planning. They cannot tell you exactly when a pregnancy started, and they should never be used to settle questions about paternity. If you need firm dates, your doctor or midwife can date the pregnancy by ultrasound.',
};

export const INPUTS = [
  { id: 'method', label: 'I know my', type: 'select', default: 'due', options: [
    { value: 'due', label: 'Due date' },
    { value: 'lmp', label: 'First day of last period' },
  ] },
  { id: 'date', label: 'Date (due date or last period)', type: 'date', default: '2027-09-01', main: true, help: 'The date that matches your choice above.' },
  { id: 'cycle', label: 'Usual cycle length (days)', type: 'number', default: 28, min: 20, max: 45, step: 1, help: 'Only used with the last-period option. 28 if you are not sure.' },
];

export function calculate(v) {
  const method = v.method === 'lmp' ? 'lmp' : 'due';
  const d = dayNum(v.date);
  if (d === null) return { headline: { label: 'Likely conception date', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary: `Enter ${method === 'due' ? 'your due date' : 'the first day of your last period'} to estimate when you conceived.`, notes: [NOTE] };
  const notes = [];
  let cycle = 28;
  if (method === 'lmp') {
    const c = Number(v.cycle);
    if (v.cycle === '' || v.cycle == null || !Number.isFinite(c) || c === 0) cycle = 28;
    else if (c < 20 || c > 45) { notes.push(`A cycle of ${c} days is outside the 20 to 45 days this calculator handles, so 28 days was used.`); cycle = 28; }
    else cycle = Math.round(c);
    if (cycle < 21 || cycle > 35) notes.push('With cycles shorter than 21 or longer than 35 days, ovulation is harder to predict, so treat these dates as very rough.');
  }
  const nextPeriod = method === 'lmp' ? d + cycle : d - 280 + 28;
  const conception = nextPeriod - 14;
  const due = conception + 266;
  const lines = [
    { id: 'window', label: 'Fertile window (6 days)', amount: 0, kind: 'info', text: `${shortDate(conception - 5)} – ${shortDate(conception)}` },
    { id: 'range', label: 'Possible ovulation range (10 to 16 days before the next period)', amount: 0, kind: 'info', text: `${shortDate(nextPeriod - 16)} – ${shortDate(nextPeriod - 10)}` },
    { id: 'due', label: method === 'due' ? 'Your due date' : 'Estimated due date', amount: 0, kind: 'info', text: longDate(due) },
  ];
  if (method === 'lmp') lines.push({ id: 'next', label: 'Next period would have been due', amount: 0, kind: 'info', text: longDate(nextPeriod) });
  else lines.push({ id: 'lmp', label: 'Matching first day of last period (28-day cycle)', amount: 0, kind: 'info', text: longDate(d - 280) });
  return {
    headline: { label: 'Likely conception date', amount: 0, display: { text: longDate(conception) } },
    gross: null,
    lines,
    summary: `You most likely conceived around ${longDate(conception)}. Sex in the fertile window from ${shortDate(conception - 5)} to ${shortDate(conception)} is most likely to have led to the pregnancy.`,
    notes: [...notes, 'Sperm can survive up to about 7 days (NHS), so conception may follow sex several days earlier.', NOTE],
    iso: { conception: toIso(conception), due: toIso(due) },
  };
}
