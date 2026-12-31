// Ovulation calculator: estimated ovulation day and fertile window for 6 cycles, from the first day of the last period,
// the usual cycle length and a luteal phase of about 14 days. All date maths on whole UTC days from 'YYYY-MM-DD'
// strings, so daylight saving can never shift a day. Pure ES module, no imports.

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

const NOTE = 'This is general information, not medical advice, and it is not a reliable way to avoid pregnancy. For help getting pregnant, or with contraception, talk to a doctor, nurse or midwife.';

export const META = {
  id: 'ovulation-calculator',
  category: 'health-and-fitness',
  title: 'Ovulation Calculator: Fertile Days for the Next 6 Cycles',
  short: 'Ovulation',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Find your likely ovulation day and fertile window for the next 6 cycles from the first day of your last period and your cycle length.',
  checked: '2026-12-31',
  sources: [
    { label: 'NHS: Fertility in the menstrual cycle (ovulation 10 to 16 days before the next period)', url: 'https://www.nhs.uk/conditions/periods/fertility-in-the-menstrual-cycle/' },
    { label: 'Wilcox, Dunson, Baird (NIH/NIEHS), BMJ 2000: The timing of the fertile window', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC27529' },
    { label: 'Wilcox, Weinberg, Baird, NEJM 1995: Timing of sexual intercourse in relation to ovulation (abstract)', url: 'https://carta.anthropogeny.org/libraries/bibliography/timing-sexual-intercourse-relation-ovulation-effects-probability-conception' },
    { label: 'Perinatology.com: Due date calculator (ovulation about 14 days before the next period; cycle correction)', url: 'https://www.perinatology.com/calculators/Due-Date.htm' },
    { label: 'NHS: Infertility (when to see a GP)', url: 'https://www.nhs.uk/conditions/infertility/' },
    { label: 'ACOG Committee Opinion No. 700 (due date = 280 days after the last period)', url: 'https://pubmed.ncbi.nlm.nih.gov/28426621/' },
  ],
  assumptions: [
    'Each cycle is the same length as the one you enter.',
    'Ovulation is about 14 days before the next period (the luteal phase); you can change this between 10 and 16 days, the range the NHS gives.',
    'The fertile window is the 5 days before ovulation plus ovulation day (Wilcox and colleagues, NIH).',
    'Real cycles vary, so the dates are estimates, not predictions.',
  ],
  method: [
    'Next period = period start + cycle length.',
    'Ovulation = next period - luteal phase (14 days unless you change it).',
    'Fertile window = from 5 days before ovulation to ovulation day; the chance of pregnancy rises towards ovulation day.',
    'Repeat for 6 cycles.',
  ],
  faq: [
    { q: 'When do I ovulate?', a: 'Usually about 14 days before your next period starts, not 14 days after the last one. In a 28-day cycle that is around 14 days after your period starts; in a 32-day cycle around 18 days; in a 25-day cycle around 11 days.' },
    { q: 'What are my most fertile days?', a: 'The fertile window is about six days: the five days before ovulation and ovulation day itself. In an NIH study the chance of pregnancy rose from about 10% for sex five days before ovulation to about 33% for sex on ovulation day.' },
    { q: 'Can I use this to avoid pregnancy?', a: 'No. Ovulation can move from cycle to cycle, even in regular cycles, and sperm can survive several days. Calendar dates alone are not reliable contraception; a doctor or nurse can help you choose a method.' },
    { q: 'What if my cycles are irregular?', a: 'Then dates from a calculator are less useful. Ovulation tests, tracking your temperature or cervical mucus, or advice from a doctor will tell you more. The NHS suggests seeing a doctor if you have not conceived after a year of trying, or sooner if you are 36 or over or already think there may be a fertility problem.' },
  ],
  guide: 'Ovulation is when an ovary releases an egg. It usually happens about 14 days before your next period starts. The NHS gives a range of 10 to 16 days. The first half of the cycle is the part that varies most, which is why people with longer cycles ovulate later.\n\nEnter the first day of your last period and how long your cycle usually is, counted from the first day of one period to the first day of the next. The calculator adds your cycle length to find the next period, takes off 14 days to estimate ovulation, and repeats this for six cycles. If you know your luteal phase is shorter or longer, for example from ovulation tests, you can change it under More options.\n\nYour fertile window is the six days ending on ovulation day. A study by Allen Wilcox and colleagues at the US National Institutes of Health found that almost all pregnancies came from sex in this window, and that the best chances were in the last few days of it. Because sperm can survive for several days, having sex every two or three days through the cycle also covers the window without needing exact dates.\n\nEven regular cycles shift a little, so treat the table as a guide. It is not a safe way to prevent pregnancy. If you have been trying to conceive for a year, or for less time if you are 36 or older, or your periods are very irregular, a doctor can help.',
};

export const INPUTS = [
  { id: 'date', label: 'First day of last period', type: 'date', default: '2027-01-01', main: true },
  { id: 'cycle', label: 'Usual cycle length (days)', type: 'number', default: 28, min: 20, max: 45, step: 1 },
  { id: 'luteal', label: 'Luteal phase (days)', type: 'number', default: 14, min: 10, max: 16, step: 1, advanced: true, help: 'Days from ovulation to the next period. 14 if you are not sure.' },
];

export function calculate(v) {
  const d = dayNum(v.date);
  if (d === null) return { headline: { label: 'Next ovulation', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary: 'Enter the first day of your last period to see your fertile days.', notes: [NOTE] };
  const notes = [];
  let cycle = Number(v.cycle), luteal = Number(v.luteal);
  if (v.cycle === '' || v.cycle == null || !Number.isFinite(cycle) || cycle === 0) cycle = 28;
  else if (cycle < 20 || cycle > 45) { notes.push(`A cycle of ${cycle} days is outside the 20 to 45 days this calculator handles, so 28 days was used.`); cycle = 28; }
  else cycle = Math.round(cycle);
  if (v.luteal === '' || v.luteal == null || !Number.isFinite(luteal) || luteal === 0) luteal = 14;
  else if (luteal < 10 || luteal > 16) { notes.push(`A luteal phase of ${luteal} days is outside the usual 10 to 16 days, so 14 days was used.`); luteal = 14; }
  else luteal = Math.round(luteal);
  if (cycle < 21 || cycle > 35) notes.push('Cycles shorter than 21 or longer than 35 days are outside the usual range; ovulation may be harder to predict, and it is worth mentioning to a doctor.');

  const rows = [];
  let first = null;
  for (let i = 0; i < 6; i++) {
    const start = d + i * cycle, next = start + cycle, ov = next - luteal;
    if (!first) first = { start, next, ov };
    rows.push([String(i + 1), shortDate(start), `${shortDate(ov - 5)} – ${shortDate(ov)}`, shortDate(ov), String(ov - start), shortDate(next)]);
  }
  const { next, ov } = first;
  const lines = [
    { id: 'window', label: 'Fertile window', amount: 0, kind: 'info', text: `${shortDate(ov - 5)} – ${shortDate(ov)}` },
    { id: 'peak', label: 'Best days (last 3 days of the window)', amount: 0, kind: 'info', text: `${shortDate(ov - 2)} – ${shortDate(ov)}` },
    { id: 'after', label: 'Days after your period started', amount: ov - d, kind: 'info', unit: 'days' },
    { id: 'next', label: 'Next period expected', amount: 0, kind: 'info', text: longDate(next) },
    { id: 'test', label: 'Pregnancy test from (missed period)', amount: 0, kind: 'info', text: longDate(next) },
    { id: 'due', label: 'Due date if you conceive this cycle', amount: 0, kind: 'info', text: longDate(ov + 266) },
  ];
  return {
    headline: { label: 'Ovulation (this cycle)', amount: 0, display: { text: longDate(ov) } },
    gross: null,
    lines,
    summary: `With a ${cycle}-day cycle, you will most likely ovulate around ${longDate(ov)} (${ov - d} days after your period started). Your fertile window is ${shortDate(ov - 5)} to ${shortDate(ov)}.`,
    notes: [...notes, 'Dates assume every cycle is the same length; ovulation can shift by a few days from cycle to cycle.', NOTE],
    table: { title: 'Fertile days for the next 6 cycles', columns: ['Cycle', 'Period starts', 'Fertile window', 'Ovulation', 'Days after period start', 'Next period'], rows },
    iso: { ovulation: toIso(ov), next: toIso(next) },
  };
}
