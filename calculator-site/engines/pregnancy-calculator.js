// Pregnancy calculator: how many weeks and days pregnant, the trimester and the due date, worked out from the first day of
// the last period (adjusted for cycle length), a known due date or a conception date, as of a chosen date.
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
  id: 'pregnancy-calculator',
  category: 'health-and-fitness',
  title: 'Pregnancy Calculator: How Many Weeks Pregnant Am I?',
  short: 'Pregnancy weeks',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'See how many weeks and days pregnant you are, your trimester and due date, from your last period, due date or conception date, with a week-by-week guide.',
  checked: '2026-12-31',
  sources: [
    { label: 'ACOG Committee Opinion No. 700: Methods for Estimating the Due Date (PubMed record)', url: 'https://pubmed.ncbi.nlm.nih.gov/28426621/' },
    { label: 'ACOG Committee Opinion No. 700, full text (University of Iowa copy)', url: 'https://www.healthcare.uiowa.edu/familymedicine/fpinfo/OB/OB2017/ACOG%20redating%20gestational%20age.pdf' },
    { label: 'Perinatology.com: Due date calculator, cycle-length correction and conception method', url: 'https://www.perinatology.com/calculators/Due-Date.htm' },
    { label: 'Cleveland Clinic: Calculating your estimated due date (Naegele example, conception + 266 days)', url: 'https://my.clevelandclinic.org/health/articles/10043-calculating-your-estimated-due-date' },
    { label: 'NHS: Due date calculator (pregnancy normally lasts 37 to 42 weeks)', url: 'https://www.nhs.uk/pregnancy/finding-out/due-date-calculator/' },
    { label: 'NIH NICHD: Know your terms (early, full, late and postterm)', url: 'https://www.nichd.nih.gov/ncmhep/initiatives/know-your-terms/health-care-providers' },
    { label: 'NHS: Ultrasound scans in pregnancy', url: 'https://www.nhs.uk/pregnancy/your-pregnancy-care/ultrasound-scans/' },
    { label: 'NHS: Doing a pregnancy test', url: 'https://www.nhs.uk/pregnancy/trying-for-a-baby/doing-a-pregnancy-test/' },
    { label: 'CDC: Vaccinating pregnant patients (Tdap timing)', url: 'https://www.cdc.gov/pertussis/pregnant/hcp/pregnant-patients.html' },
    { label: 'AAFP: Prenatal care, an evidence-based approach (ACOG timing for glucose and group B strep screening)', url: 'https://www.aafp.org/pubs/afp/issues/2023/0800/prenatal-care.html' },
  ],
  assumptions: [
    'Pregnancy is counted from the first day of the last period, so the due date is 280 days (40 weeks) after it (ACOG).',
    'For cycles that are not 28 days long, the last-period date is moved by (cycle length - 28) days before adding 280 days, because ovulation usually comes about 14 days before the next period.',
    'A conception date is treated as 2 weeks of pregnancy, so the due date is 266 days after conception.',
    'Trimesters follow ACOG: first up to 13 weeks 6 days, second 14 weeks 0 days to 27 weeks 6 days, third from 28 weeks 0 days.',
    'Milestone timings are typical ranges from ACOG, CDC and the NHS; your own care plan may differ.',
  ],
  method: [
    'Start of pregnancy dating = first day of last period + (cycle length - 28) days; or due date - 280 days; or conception date - 14 days.',
    'Due date = start of dating + 280 days.',
    'Weeks pregnant = whole days from the start of dating to the as-of date, split into weeks and days.',
    'Trimester: 0 to 13 weeks 6 days is the first, 14 to 27 weeks 6 days the second, 28 weeks on the third.',
  ],
  faq: [
    { q: 'Why does pregnancy start before conception?', a: 'Doctors count from the first day of your last period because that date is usually known, while the exact day of conception is not. Conception usually happens about two weeks later, so at conception you are already counted as about 2 weeks pregnant.' },
    { q: 'How accurate is a due date?', a: 'It is an estimate. Pregnancy normally lasts 37 to 42 weeks from the first day of the last period (NHS), so the due date is the middle of a range, not a deadline. ACOG notes that an early ultrasound is the most accurate way to date a pregnancy, and your care team may change your due date after it.' },
    { q: 'What is full term?', a: 'Full term is 39 weeks 0 days to 40 weeks 6 days. Early term is 37 weeks to 38 weeks 6 days, late term is 41 weeks to 41 weeks 6 days, and from 42 weeks a pregnancy is postterm.' },
    { q: 'Which trimester am I in?', a: 'The first trimester runs to 13 weeks 6 days, the second from 14 weeks to 27 weeks 6 days, and the third from 28 weeks until birth.' },
  ],
  guide: 'Pregnancy is measured in weeks and days from the first day of your last period, not from conception. That is why someone who conceived two weeks ago is already called 4 weeks pregnant. By convention the due date is 280 days, or 40 weeks, after that first day, as the American College of Obstetricians and Gynecologists (ACOG) describes.\n\nIf your cycle is longer or shorter than 28 days, ovulation probably came later or earlier than day 14, so this calculator moves the start date by the difference. A 35-day cycle moves the due date 7 days later. If you already have a due date from your doctor or midwife, choose that option; if you know the conception date, the due date is 266 days after it.\n\nThe as-of date starts at today, but you can change it to see how far along you will be on a future date, such as a holiday or an appointment. The week-by-week table shows the dates of each week of pregnancy and the usual times for things like the dating scan, the mid-pregnancy anatomy scan, glucose screening, the whooping cough (Tdap) vaccine and group B strep testing.\n\nEvery pregnancy is different and these dates are estimates. Your doctor or midwife gives the dating that counts, usually from an early ultrasound, and will tell you when each test is right for you. If anything worries you, contact them; you never need a calculator to ask for help.',
};

export const INPUTS = [
  { id: 'method', label: 'I know my', type: 'select', default: 'lmp', options: [
    { value: 'lmp', label: 'First day of last period' },
    { value: 'due', label: 'Due date' },
    { value: 'conception', label: 'Conception date' },
  ] },
  { id: 'date', label: 'Date (last period, due date or conception)', type: 'date', default: '2026-11-01', main: true, help: 'The date that matches your choice above.' },
  { id: 'cycle', label: 'Usual cycle length (days)', type: 'number', default: 28, min: 20, max: 45, step: 1, help: 'Only used with the last-period option. 28 if you are not sure.' },
  { id: 'asof', label: 'As of', type: 'date', default: '2027-01-01', today: true },
];

// Milestones by completed weeks of pregnancy [from, to] (inclusive).
const MILESTONES = [
  [0, 0, 'First day of last period: dating starts here'],
  [2, 2, 'Ovulation and conception usually happen around now'],
  [4, 4, 'Period due: most home tests work from the first day of a missed period (NHS)'],
  [6, 10, 'Good time for a first prenatal visit'],
  [11, 13, 'Dating scan, usually 11 to 14 weeks (NHS)'],
  [14, 14, 'Second trimester begins; dating scan window ends'],
  [18, 21, 'Mid-pregnancy anatomy scan, about 18 to 22 weeks (ACOG; NHS 18 to 21)'],
  [22, 22, 'Anatomy scan window ends'],
  [24, 28, 'Glucose screening for gestational diabetes, 24 to 28 weeks (ACOG)'],
  [27, 36, 'Whooping cough (Tdap) vaccine, ideally 27 to 36 weeks (CDC)'],
  [28, 28, 'Third trimester begins'],
  [36, 37, 'Group B strep swab, 36 to 37 weeks (ACOG)'],
  [37, 37, 'Early term begins'],
  [39, 39, 'Full term begins'],
  [40, 40, 'Due date (40 weeks 0 days)'],
  [41, 41, 'Late term begins'],
  [42, 42, 'Postterm: 42 weeks and beyond'],
];

function blank(summary, notes = []) {
  return { headline: { label: 'Weeks pregnant', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary, notes: [...notes, NOTE] };
}

export function calculate(v) {
  const method = ['lmp', 'due', 'conception'].includes(v.method) ? v.method : 'lmp';
  const d = dayNum(v.date);
  const what = method === 'lmp' ? 'the first day of your last period' : method === 'due' ? 'your due date' : 'the conception date';
  if (d === null) return blank(`Enter ${what} to see how far along you are.`);
  const notes = [];
  let cycle = Number(v.cycle);
  if (method === 'lmp') {
    if (!Number.isFinite(cycle) || cycle === 0 || v.cycle === '' || v.cycle == null) cycle = 28;
    else if (cycle < 20 || cycle > 45) { notes.push(`A cycle of ${cycle} days is outside the 20 to 45 days this calculator handles, so 28 days was used. Ask your doctor or midwife to date the pregnancy by scan.`); cycle = 28; }
    else cycle = Math.round(cycle);
    if (cycle < 21 || cycle > 35) notes.push('Cycles shorter than 21 or longer than 35 days make dates from the last period less reliable; an early scan dates the pregnancy more accurately.');
  }
  const start = method === 'lmp' ? d + (cycle - 28) : method === 'due' ? d - 280 : d - 14;
  const due = start + 280;
  const conception = start + 14;
  let asof = dayNum(v.asof);
  if (asof === null) { asof = null; }

  const lines = [
    { id: 'due', label: 'Estimated due date', amount: 0, kind: 'info', text: longDate(due) },
    { id: 'conception', label: 'Likely conception date', amount: 0, kind: 'info', text: longDate(conception) },
  ];
  if (method === 'lmp' && cycle !== 28) lines.push({ id: 'adjusted', label: `Last period adjusted for a ${cycle}-day cycle`, amount: 0, kind: 'info', text: longDate(start) });
  if (method !== 'lmp') lines.push({ id: 'lmp', label: 'Matching last-period date (28-day cycle)', amount: 0, kind: 'info', text: longDate(start) });

  if (asof === null) {
    const r = blank(`Your estimated due date is ${longDate(due)}. Enter an as-of date to see how many weeks pregnant you are.`, notes);
    r.headline = { label: 'Estimated due date', amount: 0, display: { text: longDate(due) } };
    r.lines = lines;
    return r;
  }
  const ga = asof - start;
  if (ga < 0) {
    const r = blank(`The as-of date is before ${method === 'lmp' && cycle !== 28 ? 'the adjusted start of your last period' : 'the start of pregnancy dating'} (${longDate(start)}), so there is no pregnancy week to show yet. Your estimated due date would be ${longDate(due)}.`, notes);
    r.lines = lines;
    return r;
  }
  if (ga > 44 * 7) {
    const r = blank(`The as-of date is ${wd(ga)} after the start of pregnancy dating, which is past the length of any pregnancy. Please check the dates. The estimated due date was ${longDate(due)}.`, notes);
    r.lines = lines;
    return r;
  }
  const weeks = Math.floor(ga / 7), days = ga % 7;
  const tri = ga <= 97 ? 1 : ga <= 195 ? 2 : 3;
  const triTxt = ['first', 'second', 'third'][tri - 1];
  const toGo = due - asof;
  const term = ga < 259 ? 'Preterm (before 37 weeks)' : ga < 273 ? 'Early term (37 weeks to 38 weeks 6 days)' : ga < 287 ? 'Full term (39 weeks to 40 weeks 6 days)' : ga < 294 ? 'Late term (41 weeks to 41 weeks 6 days)' : 'Postterm (42 weeks or more)';
  lines.unshift(
    { id: 'trimester', label: 'Trimester', amount: tri, kind: 'info', text: `${triTxt[0].toUpperCase()}${triTxt.slice(1)} trimester` },
    { id: 'days', label: 'Days pregnant', amount: ga, kind: 'info', unit: 'days' },
    { id: 'togo', label: toGo >= 0 ? 'Days until due date' : 'Days past due date', amount: Math.abs(toGo), kind: 'info', unit: 'days' },
    { id: 'progress', label: 'Progress to 40 weeks', amount: Math.min(100, Math.round(ga / 280 * 1000) / 10), kind: 'info', unit: '%' },
    { id: 'stage', label: 'Stage', amount: 0, kind: 'info', text: term },
  );
  if (ga < 14) notes.push('In the first two weeks of pregnancy dating, conception has usually not happened yet: weeks are counted from the last period.');
  if (ga >= 294) notes.push('From 42 weeks a pregnancy is called postterm. If this is your situation, keep in close touch with your doctor or midwife.');
  else if (toGo < 0) notes.push('You are past your estimated due date. Many pregnancies go past it; your care team will talk with you about monitoring and next steps.');

  const rows = [];
  for (let w = 0; w <= 42; w++) {
    const s = start + w * 7;
    const ms = MILESTONES.filter(([a, b]) => w >= a && w <= b).map((m) => m[2]);
    const t = w <= 13 ? '1st' : w <= 27 ? '2nd' : '3rd';
    rows.push([`${w}${w === weeks ? ' (now)' : ''}`, `${shortDate(s)} – ${shortDate(s + 6)}`, t, ms.join('; ') || '–']);
  }
  const summary = `As of ${longDate(asof)} you are ${wd(ga)} pregnant, in the ${triTxt} trimester. Your estimated due date is ${longDate(due)}${toGo > 0 ? `, ${plural(toGo, 'day', 'days')} away` : toGo === 0 ? ', which is today' : `, ${plural(-toGo, 'day', 'days')} ago`}.`;
  return {
    headline: { label: 'Weeks pregnant', amount: ga / 7, display: { text: wd(ga) } },
    gross: null,
    lines,
    summary,
    notes: [...notes, 'Dates follow ACOG: due date = 280 days after the first day of the last period.', NOTE],
    table: { title: 'Week by week (weeks completed)', columns: ['Week', 'Dates', 'Trimester', 'Milestones'], rows },
    iso: { due: toIso(due), start: toIso(start), conception: toIso(conception) },
  };
}
