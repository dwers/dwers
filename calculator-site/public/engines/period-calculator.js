// Period calculator: start and end dates of the next 6 periods from the first day of the last period, the usual
// cycle length and the usual period length. All date maths on whole UTC days from 'YYYY-MM-DD' strings, so daylight
// saving can never shift a day. Pure ES module, no imports.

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

const NOTE = 'This is general information, not medical advice. If your periods change or stop, or you are worried, talk to a doctor or nurse.';

export const META = {
  id: 'period-calculator',
  category: 'health-and-fitness',
  title: 'Period Calculator: Predict Your Next 6 Periods',
  short: 'Next period',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Predict the start and end dates of your next 6 periods from the first day of your last period, your cycle length and how long your period lasts.',
  checked: '2026-12-31',
  sources: [
    { label: 'NHS: Fertility in the menstrual cycle (cycles of 21 to 35 days, periods of 2 to 7 days, ovulation 10 to 16 days before a period)', url: 'https://www.nhs.uk/conditions/periods/fertility-in-the-menstrual-cycle/' },
    { label: 'NHS: Periods (when to see a GP)', url: 'https://www.nhs.uk/conditions/periods/' },
    { label: 'NHS: Stopped or missed periods', url: 'https://www.nhs.uk/conditions/stopped-or-missed-periods/' },
    { label: 'NHS: Doing a pregnancy test (from the first day of a missed period)', url: 'https://www.nhs.uk/pregnancy/trying-for-a-baby/doing-a-pregnancy-test/' },
    { label: 'Wilcox, Dunson, Baird (NIH/NIEHS), BMJ 2000: The timing of the fertile window', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC27529' },
  ],
  assumptions: [
    'Every cycle is the length you enter, counted from the first day of one period to the first day of the next.',
    'Each period lasts the number of days you enter, counting the first day as day 1.',
    'The ovulation estimate is 14 days before the next period, the middle of the NHS range of 10 to 16 days.',
  ],
  method: [
    'Next period starts = first day of last period + cycle length; each later one adds another cycle length.',
    'Period ends = start date + period length - 1 day.',
    'Estimated ovulation = next period start - 14 days.',
  ],
  faq: [
    { q: 'How long is a normal cycle?', a: 'The average is about 28 days, but anything from 21 to 35 days is common (NHS). Count from the first day of one period to the first day of the next.' },
    { q: 'How long does a period usually last?', a: 'Around 2 to 7 days, according to the NHS. Many people bleed more heavily in the first couple of days.' },
    { q: 'My period is late. Could I be pregnant?', a: 'It is possible if you have had sex. Most pregnancy tests work from the first day of a missed period. Periods can also be late or missed because of stress, breastfeeding, sudden weight loss, a lot of exercise, hormonal contraception or the run-up to the menopause, and cycles often vary by a few days. The NHS suggests seeing a GP if you miss three periods in a row and are not pregnant.' },
    { q: 'Why are the dates not exact?', a: 'Few cycles are exactly the same length every month. The dates are an average guide; tracking a few months of periods gives you a better idea of your own pattern.' },
  ],
  guide: 'Predicting your period is simple arithmetic: add your usual cycle length to the first day of your last period. A cycle is counted from the first day of bleeding to the day before the next period starts, so a period on 1 March in a 28-day cycle means the next one should start on 29 March.\n\nEnter the first day of your last period, your usual cycle length and how many days your period usually lasts. The calculator lists the next six periods with start and end dates, and gives an estimate of ovulation for the next cycle. If you do not know your cycle length, 28 days is the average, and the NHS says cycles from 21 to 35 days and periods lasting 2 to 7 days are common.\n\nCycles vary, especially in the first years after periods start, after having a baby, around the menopause, and when you are stressed or unwell. If your cycle often changes by more than a few days, use the average of your last few cycles and expect the later dates in the table to be less accurate.\n\nThe NHS says bleeding between periods or after sex should be checked by a doctor, and that changes in your periods, such as them becoming irregular or longer, are worth getting looked at. If a period is late and you could be pregnant, most home tests work from the first day of the missed period.',
};

export const INPUTS = [
  { id: 'date', label: 'First day of last period', type: 'date', default: '2027-01-01', main: true },
  { id: 'cycle', label: 'Usual cycle length (days)', type: 'number', default: 28, min: 20, max: 45, step: 1 },
  { id: 'length', label: 'Period length (days)', type: 'number', default: 5, min: 1, max: 10, step: 1 },
  { id: 'asof', label: 'Today', type: 'date', default: '2027-01-01', today: true, advanced: true, help: 'Used to tell you if a predicted period has already passed.' },
];

export function calculate(v) {
  const d = dayNum(v.date);
  if (d === null) return { headline: { label: 'Next period starts', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary: 'Enter the first day of your last period to see your next periods.', notes: [NOTE] };
  const notes = [];
  let cycle = Number(v.cycle), len = Number(v.length);
  if (v.cycle === '' || v.cycle == null || !Number.isFinite(cycle) || cycle === 0) cycle = 28;
  else if (cycle < 20 || cycle > 45) { notes.push(`A cycle of ${cycle} days is outside the 20 to 45 days this calculator handles, so 28 days was used.`); cycle = 28; }
  else cycle = Math.round(cycle);
  if (v.length === '' || v.length == null || !Number.isFinite(len) || len === 0) len = 5;
  else if (len < 1 || len > 10) { notes.push(`A period length of ${len} days is outside the 1 to 10 days this calculator handles, so 5 days was used.`); len = 5; }
  else len = Math.round(len);
  if (cycle < 21 || cycle > 35) notes.push('Cycles shorter than 21 or longer than 35 days are outside the usual range (NHS); it can be worth mentioning to a doctor.');
  if (len > 7) notes.push('Periods usually last 2 to 7 days (NHS). Bleeding for longer than usual is worth mentioning to a doctor or nurse.');

  const rows = [];
  for (let i = 1; i <= 6; i++) {
    const s = d + i * cycle, e = s + len - 1;
    rows.push([String(i), longDate(s), longDate(e), `${shortDate(s - 14 - 5)} – ${shortDate(s - 14)}`]);
  }
  const next = d + cycle;
  const lines = [
    { id: 'end', label: 'Next period ends', amount: 0, kind: 'info', text: longDate(next + len - 1) },
    { id: 'ovulation', label: 'Estimated ovulation before it', amount: 0, kind: 'info', text: longDate(next - 14) },
    { id: 'lastend', label: 'Last period ended (estimate)', amount: 0, kind: 'info', text: longDate(d + len - 1) },
    { id: 'sixth', label: '6th period starts', amount: 0, kind: 'info', text: longDate(d + 6 * cycle) },
  ];
  const asof = dayNum(v.asof);
  if (asof !== null && asof > next) {
    const late = asof - next;
    lines.unshift({ id: 'late', label: 'Days since the next period was due', amount: late, kind: 'info', unit: late === 1 ? 'day' : 'days' });
    notes.unshift(late >= 7 && late < cycle
      ? `By these dates your next period was due ${plural(late, 'day', 'days')} ago. If it has not started and you could be pregnant, a home test can tell you; otherwise cycles do vary. If you have had a period since, enter its first day instead.`
      : `The next predicted period (${shortDate(next)}) is before today. If you have had a period since, enter its first day for up-to-date dates.`);
  }
  return {
    headline: { label: 'Next period starts', amount: 0, display: { text: longDate(next) } },
    gross: null,
    lines,
    summary: `With a ${cycle}-day cycle, your next period should start on ${longDate(next)} and end around ${longDate(next + len - 1)}.`,
    notes: [...notes, 'Dates assume every cycle is the same length; real cycles often vary by a few days.', NOTE],
    table: { title: 'Your next 6 periods', columns: ['Period', 'Starts', 'Ends', 'Fertile window before it'], rows },
    iso: { next: toIso(next) },
  };
}
