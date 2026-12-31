// Due date calculator: estimated due date from the first day of the last period (280 days, adjusted for cycle length),
// a conception date (266 days) or an IVF embryo transfer date (day-3: 263 days, day-5: 261 days), as set out by ACOG.
// All date maths is done on whole UTC days from 'YYYY-MM-DD' strings, so daylight saving can never shift a day.
// Pure ES module, no imports.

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

const NOTE = 'This is general information, not medical advice. Your doctor or midwife gives the dating that counts, usually from an early ultrasound scan.';

export const META = {
  id: 'due-date-calculator',
  category: 'health-and-fitness',
  title: 'Due Date Calculator (Last Period, Conception or IVF)',
  short: 'Due date',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Estimate your baby\'s due date from your last period and cycle length, a conception date, or an IVF day-3 or day-5 embryo transfer date, the ACOG way.',
  checked: '2026-12-31',
  sources: [
    { label: 'ACOG Committee Opinion No. 700: Methods for Estimating the Due Date (PubMed record)', url: 'https://pubmed.ncbi.nlm.nih.gov/28426621/' },
    { label: 'ACOG Committee Opinion No. 700, full text (University of Iowa copy)', url: 'https://www.healthcare.uiowa.edu/familymedicine/fpinfo/OB/OB2017/ACOG%20redating%20gestational%20age.pdf' },
    { label: 'Cleveland Clinic: Calculating your estimated due date', url: 'https://my.clevelandclinic.org/health/articles/10043-calculating-your-estimated-due-date' },
    { label: 'Perinatology.com: Due date calculator (cycle-length correction)', url: 'https://www.perinatology.com/calculators/Due-Date.htm' },
    { label: 'NIH NICHD: Know your terms (early, full, late and postterm)', url: 'https://www.nichd.nih.gov/ncmhep/initiatives/know-your-terms/health-care-providers' },
    { label: 'NHS: Due date calculator (pregnancy usually lasts 37 to 42 weeks)', url: 'https://www.nhs.uk/pregnancy/finding-out/due-date-calculator/' },
  ],
  assumptions: [
    'Last period: due date = first day of last period + 280 days, moved by (cycle length - 28) days for cycles that are not 28 days.',
    'Conception: due date = conception date + 266 days (38 weeks).',
    'IVF: due date = transfer date + 263 days for a day-3 embryo, or + 261 days for a day-5 embryo (ACOG).',
    'Week counts are gestational age, measured from the (adjusted) first day of the last period.',
  ],
  method: [
    'Last period: due date = first day of last period + (cycle length - 28) + 280 days.',
    'Conception: due date = conception + 266 days.',
    'IVF transfer: due date = transfer + 263 days (day-3 embryo) or + 261 days (day-5 embryo).',
    'Weeks pregnant on the as-of date = days since (due date - 280 days), split into weeks and days.',
  ],
  faq: [
    { q: 'How is a due date worked out?', a: 'By convention it is 280 days, or 40 weeks, after the first day of your last period. That assumes a 28-day cycle with ovulation around day 14, so this calculator moves the date for longer or shorter cycles.' },
    { q: 'How do you date an IVF pregnancy?', a: 'ACOG says the IVF dates should set the due date: 263 days after a day-3 embryo transfer, or 261 days after a day-5 embryo transfer. The embryo\'s age is taken off so that the dating matches a pregnancy counted from a last period.' },
    { q: 'Will my due date change?', a: 'It can. Your doctor or midwife may change it after an early ultrasound if the scan and your period dates disagree by more than a set amount. IVF dates are usually kept because they are exact.' },
    { q: 'How likely is birth on the due date?', a: 'Not very: the due date is the middle of a range. Pregnancy normally lasts 37 to 42 weeks from the first day of the last period, and full term is 39 weeks to 40 weeks 6 days.' },
  ],
  guide: 'A due date is an estimate of when you reach 40 weeks of pregnancy. Pregnancy is counted from the first day of your last period, so the standard rule, used by the American College of Obstetricians and Gynecologists (ACOG), is to add 280 days to that date. This is the same as the older rule of adding a year and seven days and taking away three months.\n\nThe 280-day rule assumes a 28-day cycle. With a longer cycle you probably ovulated later, so the due date is later by the same number of days; with a shorter cycle it is earlier. If you know when you conceived, the due date is 266 days, or 38 weeks, after conception.\n\nFor IVF the dates are known exactly. ACOG advises using the transfer date and the age of the embryo: add 263 days to a day-3 embryo transfer or 261 days to a day-5 (blastocyst) transfer.\n\nThe result also shows the key dates around your due date: when you reach the second and third trimesters, early term at 37 weeks, full term at 39 weeks and 42 weeks. Most babies arrive in the weeks either side of the due date rather than on it. Your doctor or midwife will confirm or adjust the date, usually at your first scan, and their dating is the one to use.',
};

export const INPUTS = [
  { id: 'method', label: 'Work out from', type: 'select', default: 'lmp', options: [
    { value: 'lmp', label: 'First day of last period' },
    { value: 'conception', label: 'Conception date' },
    { value: 'ivf3', label: 'IVF transfer, day-3 embryo' },
    { value: 'ivf5', label: 'IVF transfer, day-5 embryo' },
  ] },
  { id: 'date', label: 'Date (last period, conception or transfer)', type: 'date', default: '2026-12-01', main: true, help: 'The date that matches your choice above.' },
  { id: 'cycle', label: 'Usual cycle length (days)', type: 'number', default: 28, min: 20, max: 45, step: 1, help: 'Only used with the last-period option. 28 if you are not sure.' },
  { id: 'asof', label: 'Weeks pregnant as of', type: 'date', default: '2027-01-01', today: true, advanced: true },
];

const DAYS_TO_DUE = { conception: 266, ivf3: 263, ivf5: 261 };
const LABEL = { lmp: 'the first day of your last period', conception: 'the conception date', ivf3: 'the embryo transfer date', ivf5: 'the embryo transfer date' };

export function calculate(v) {
  const method = ['lmp', 'conception', 'ivf3', 'ivf5'].includes(v.method) ? v.method : 'lmp';
  const d = dayNum(v.date);
  if (d === null) return { headline: { label: 'Estimated due date', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary: `Enter ${LABEL[method]} to see your estimated due date.`, notes: [NOTE] };
  const notes = [];
  let cycle = 28;
  if (method === 'lmp') {
    const c = Number(v.cycle);
    if (v.cycle === '' || v.cycle == null || !Number.isFinite(c) || c === 0) cycle = 28;
    else if (c < 20 || c > 45) { notes.push(`A cycle of ${c} days is outside the 20 to 45 days this calculator handles, so 28 days was used. Ask your doctor or midwife about dating by scan.`); cycle = 28; }
    else cycle = Math.round(c);
    if (cycle < 21 || cycle > 35) notes.push('Cycles shorter than 21 or longer than 35 days make dates from the last period less reliable; an early scan dates the pregnancy more accurately.');
  }
  const due = method === 'lmp' ? d + (cycle - 28) + 280 : d + DAYS_TO_DUE[method];
  const start = due - 280;
  const conception = method === 'ivf3' ? d - 3 : method === 'ivf5' ? d - 5 : start + 14;
  const lines = [
    { id: 'conception', label: method.startsWith('ivf') ? 'Equivalent conception date (egg retrieval)' : 'Likely conception date', amount: 0, kind: 'info', text: longDate(conception) },
    { id: 'start', label: method === 'lmp' && cycle === 28 ? 'Pregnancy dated from' : 'Pregnancy dated from (matching last-period date)', amount: 0, kind: 'info', text: longDate(start) },
    { id: 'tri2', label: 'Second trimester starts (14 weeks)', amount: 0, kind: 'info', text: longDate(start + 98) },
    { id: 'tri3', label: 'Third trimester starts (28 weeks)', amount: 0, kind: 'info', text: longDate(start + 196) },
    { id: 'early', label: 'Early term (37 weeks)', amount: 0, kind: 'info', text: longDate(start + 259) },
    { id: 'full', label: 'Full term (39 weeks to 40 weeks 6 days)', amount: 0, kind: 'info', text: `${shortDate(start + 273)} – ${shortDate(start + 286)}` },
    { id: 'post', label: '42 weeks (postterm)', amount: 0, kind: 'info', text: longDate(start + 294) },
  ];
  const asof = dayNum(v.asof);
  let now = '';
  if (asof !== null) {
    const ga = asof - start;
    if (ga >= 0 && ga <= 44 * 7) {
      lines.unshift({ id: 'weeks', label: `Weeks pregnant on ${shortDate(asof)}`, amount: ga / 7, kind: 'info', text: wd(ga) });
      now = ` On ${shortDate(asof)} you are ${wd(ga)} pregnant.`;
    }
  }
  const how = method === 'lmp' ? `280 days after the first day of your last period${cycle !== 28 ? `, moved ${plural(Math.abs(cycle - 28), 'day', 'days')} ${cycle > 28 ? 'later' : 'earlier'} for a ${cycle}-day cycle` : ''}` : method === 'conception' ? '266 days after conception' : `${DAYS_TO_DUE[method]} days after a day-${method === 'ivf3' ? 3 : 5} embryo transfer`;
  return {
    headline: { label: 'Estimated due date', amount: 0, display: { text: longDate(due) } },
    gross: null,
    lines,
    summary: `Your estimated due date is ${longDate(due)}, ${how}.${now}`,
    notes: [...notes, 'Most babies are born between 37 and 42 weeks; the due date marks 40 weeks.', NOTE],
    iso: { due: toIso(due), start: toIso(start), conception: toIso(conception) },
  };
}
