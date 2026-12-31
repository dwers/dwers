// Time card calculator: Monday-Sunday start, end and unpaid break; total and decimal hours; regular vs overtime (over
// 40 a week, or over 8 a day and 40 a week); pay at an hourly rate with an overtime multiplier (1.5x by default).
// Pure ES module.

const CURRENCIES = [
  { value: 'USD', label: 'US dollar ($)' }, { value: 'GBP', label: 'British pound (£)' }, { value: 'CAD', label: 'Canadian dollar (C$)' },
  { value: 'AUD', label: 'Australian dollar (A$)' }, { value: 'EUR', label: 'Euro (€)' }, { value: 'PKR', label: 'Pakistani rupee (Rs)' },
  { value: 'INR', label: 'Indian rupee (₹)' },
];
const LOC = { USD: 'en-US', GBP: 'en-GB', CAD: 'en-CA', AUD: 'en-AU', EUR: 'en-IE', PKR: 'en-PK', INR: 'en-IN' };
const curOf = (c) => (LOC[c] ? c : 'USD');
const fmt = (n, cur) => new Intl.NumberFormat(LOC[cur], { style: 'currency', currency: cur, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number.isFinite(n) ? n : 0);
const nf = (n, dg = 2) => new Intl.NumberFormat('en-US', { maximumFractionDigits: dg }).format(n);
const pad = (n) => String(n).padStart(2, '0');
const hmm = (min) => `${Math.floor(min / 60)}:${pad(Math.round(min % 60))}`;
function parseTime(s) {
  const m = /^\s*(\d{1,2}):(\d{2})\s*$/.exec(String(s ?? ''));
  if (!m) return null;
  const h = +m[1], mi = +m[2];
  if (h > 23 || mi > 59) return null;
  return h * 60 + mi;
}
const DAYS = [['mon', 'Monday'], ['tue', 'Tuesday'], ['wed', 'Wednesday'], ['thu', 'Thursday'], ['fri', 'Friday'], ['sat', 'Saturday'], ['sun', 'Sunday']];

const err = (msg, cur) => ({ headline: { label: 'Total hours', amount: 0, display: { text: '–' } }, currency: cur, gross: null, lines: [], summary: msg, notes: [] });

export const META = {
  id: 'time-card-calculator',
  category: 'dates-and-time',
  title: 'Time Card Calculator: Weekly Hours, Overtime and Pay',
  short: 'Time card',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Enter start, end and break times for each day to total your week in hours and decimal hours, split regular and overtime, and work out pay.',
  checked: '2026-12-31',
  sources: [
    { label: 'U.S. Department of Labor Fact Sheet #23: Overtime Pay Requirements of the FLSA (time and one-half over 40 hours in a workweek)', url: 'https://www.dol.gov/whd/regs/compliance/whdfs23.htm' },
    { label: 'California Labor Commissioner: Overtime FAQ (1.5x over 8 hours in a workday or 40 in a workweek)', url: 'https://dir.ca.gov/dlse/FAQ_overtime.htm' },
    { label: 'U.S. Department of Labor Fact Sheet #22: Hours Worked under the FLSA (rest and meal breaks)', url: 'https://www.dol.gov/agencies/whd/fact-sheets/22-flsa-hours-worked' },
  ],
  assumptions: [
    'Only days with both a start and an end time are counted. If the end is earlier than the start, the shift ends the next morning.',
    'Breaks are unpaid minutes taken off that day. Short paid rest breaks should not be entered.',
    'Weekly overtime follows the US federal rule: hours over 40 in the workweek at the overtime rate (1.5x by default).',
    'The daily option counts hours over 8 in a day as overtime, plus any regular hours over 40 in the week. It does not apply California double time (over 12 a day, or the seventh day in a row), so check your own rules.',
    'Pay is before tax and uses the exact minutes; the result is rounded to the cent for display.',
  ],
  method: [
    'For each day: minutes = end - start (+24 hours if overnight) - unpaid break.',
    'Total hours = all counted minutes / 60, shown as h:mm and decimal hours.',
    'Weekly rule: overtime = total hours above 40; regular = the rest.',
    'Daily rule: overtime = hours above 8 on each day, plus regular hours above 40 for the week.',
    'Pay = regular hours x rate + overtime hours x rate x overtime multiplier.',
  ],
  faq: [
    { q: 'When do I get overtime?', a: 'Under the US Fair Labor Standards Act, non-exempt employees get at least time and a half for hours over 40 in a workweek. Federal law has no daily limit, but some states, such as California, also pay overtime for hours over 8 in a day. Other countries set their own rules or leave it to the contract.' },
    { q: 'Should I take breaks off?', a: 'Only unpaid ones. The US Department of Labor treats short rest breaks (usually 20 minutes or less) as paid work time, while meal periods of usually 30 minutes or more, when you are fully relieved of duty, are not counted.' },
    { q: 'Why decimal hours?', a: 'Pay is hours x rate, and that needs hours as a number. 37 h 45 min is 37.75 hours, because 45 minutes is three quarters of an hour.' },
    { q: 'Does my week have to start on Monday?', a: 'No. The FLSA lets an employer fix any 7-day workweek. Enter each of your seven working days in order in the boxes; only the total matters for weekly overtime.' },
  ],
  guide: 'This time card calculator adds up a week of shifts. For each day you worked, enter the start time, the end time and any unpaid break in minutes. Leave days you did not work empty; only days with both times filled in are counted. Overnight shifts are fine: an end time earlier than the start is read as the next morning.\n\nThe result gives the week\'s total as hours and minutes and as decimal hours, which is what most payroll systems use. It then splits the total into regular and overtime hours. By default, overtime is any time over 40 hours in the week, the rule in the US Fair Labor Standards Act. You can switch to counting time over 8 hours in a day as overtime as well, as California and some employers do, or turn overtime off.\n\nIf you enter an hourly rate, the calculator also works out gross pay: regular hours at the normal rate, plus overtime hours at the overtime multiplier, which is 1.5 (time and a half) unless you change it. Pay is before any tax or deductions.\n\nA table shows each day\'s hours, so you can check them against your own time sheet. Rules on breaks, rounding of clock times and overtime vary by country, state and contract, so treat the result as a check and follow your employer\'s policy.',
};

export const INPUTS = [
  { id: 'otRule', label: 'Overtime counted', type: 'select', default: 'week40', main: true, options: [
    { value: 'week40', label: 'Over 40 hours a week' },
    { value: 'day8', label: 'Over 8 hours a day (and over 40 a week)' },
    { value: 'none', label: 'No overtime' },
  ] },
  ...DAYS.flatMap(([k, name], i) => [
    { id: k + 'Start', label: `${name} start`, type: 'time', default: i < 5 ? '09:00' : '' },
    { id: k + 'End', label: `${name} end`, type: 'time', default: i < 5 ? '17:30' : '' },
    { id: k + 'Break', label: `${name} unpaid break (minutes)`, type: 'number', default: 0, min: 0, step: 5 },
  ]),
  { id: 'rate', label: 'Hourly rate (optional)', type: 'money', default: 20, min: 0, step: 0.25 },
  { id: 'otMult', label: 'Overtime rate multiplier', type: 'number', default: 1.5, min: 1, max: 5, step: 0.25, advanced: true },
  { id: 'currency', label: 'Currency', type: 'select', default: 'USD', options: CURRENCIES, advanced: true },
];

export function calculate(v) {
  const cur = curOf(v.currency);
  const rule = ['week40', 'day8', 'none'].includes(v.otRule) ? v.otRule : 'week40';
  const notes = [];
  const rows = [];
  let total = 0, dailyOt = 0, counted = 0;
  for (const [k, name] of DAYS) {
    const rs = String(v[k + 'Start'] ?? '').trim(), re = String(v[k + 'End'] ?? '').trim();
    if (!rs && !re) continue;
    const s = parseTime(rs), e = parseTime(re);
    if (s === null || e === null) { notes.push(`${name} was skipped: it needs both a valid start and end time.`); continue; }
    let span = e - s; if (span < 0) span += 1440;
    let brk = Number(v[k + 'Break']); if (!Number.isFinite(brk) || brk < 0) brk = 0;
    if (brk > span) { notes.push(`${name} was skipped: the break is longer than the shift.`); continue; }
    const mins = span - brk;
    const ot = rule === 'day8' ? Math.max(0, mins - 480) : 0;
    total += mins; dailyOt += ot; counted++;
    rows.push([name, `${pad(Math.floor(s / 60))}:${pad(s % 60)}`, `${pad(Math.floor(e / 60))}:${pad(e % 60)}${e < s ? ' (+1 day)' : ''}`, `${nf(brk, 0)} min`, `${hmm(mins)} (${nf(mins / 60)})`]);
  }
  if (!counted) return err('Enter a start and end time for at least one day to total your hours.', cur);
  let otMin;
  if (rule === 'none') otMin = 0;
  else if (rule === 'week40') otMin = Math.max(0, total - 2400);
  else otMin = dailyOt + Math.max(0, (total - dailyOt) - 2400);
  const regMin = total - otMin;
  let rate = Number(v.rate); if (!Number.isFinite(rate) || rate < 0) rate = 0;
  let mult = Number(v.otMult); if (!Number.isFinite(mult) || mult < 1) { if (Number.isFinite(mult) && mult !== 0) notes.push('The overtime multiplier must be at least 1, so 1.5 was used.'); mult = 1.5; }
  const regH = regMin / 60, otH = otMin / 60, totH = total / 60;
  const regPay = regH * rate, otPay = otH * rate * mult, pay = regPay + otPay;
  const lines = [
    { id: 'total', label: 'Total hours (h:mm)', amount: 0, kind: 'info', text: `${hmm(total)} (${counted} ${counted === 1 ? 'day' : 'days'})` },
    { id: 'decimal', label: 'Total decimal hours', amount: Math.round(totH * 1e4) / 1e4, kind: 'info', unit: 'hours' },
    { id: 'regular', label: 'Regular hours', amount: Math.round(regH * 1e4) / 1e4, kind: 'info', unit: 'hours' },
    { id: 'overtime', label: 'Overtime hours', amount: Math.round(otH * 1e4) / 1e4, kind: 'info', unit: 'hours' },
  ];
  if (rate > 0) {
    lines.push(
      { id: 'regPay', label: `Regular pay (${fmt(rate, cur)}/h)`, amount: regPay, kind: 'other' },
      { id: 'otPay', label: `Overtime pay (${nf(mult)}x = ${fmt(rate * mult, cur)}/h)`, amount: otPay, kind: 'other' },
      { id: 'pay', label: 'Total gross pay', amount: pay, kind: 'info' },
    );
  }
  const ruleTxt = rule === 'week40' ? 'over 40 hours a week' : rule === 'day8' ? 'over 8 hours a day or 40 a week' : 'no overtime';
  return {
    headline: { label: 'Total hours', amount: totH, display: { text: `${hmm(total)} (${nf(totH)} hours)` } },
    currency: cur,
    gross: null,
    lines,
    summary: `${counted} ${counted === 1 ? 'day' : 'days'} add up to ${hmm(total)}, or ${nf(totH)} hours: ${nf(regH)} regular and ${nf(otH)} overtime (${ruleTxt})${rate > 0 ? `, for gross pay of ${fmt(pay, cur)}` : ''}.`,
    notes,
    table: { title: 'Hours by day', columns: ['Day', 'Start', 'End', 'Break', 'Hours'], rows },
  };
}
