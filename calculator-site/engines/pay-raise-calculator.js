// Pay raise calculator: new pay from a percentage or fixed-amount raise, or the raise percentage from old and new pay.
// Hourly and annual pay are linked by hours a week x weeks a year (40 x 52 = 2,080 by default, editable).
// Pure ES module, no imports.

const CURRENCIES = [
  { value: 'USD', label: 'US dollar ($)' }, { value: 'GBP', label: 'British pound (£)' }, { value: 'CAD', label: 'Canadian dollar (C$)' },
  { value: 'AUD', label: 'Australian dollar (A$)' }, { value: 'EUR', label: 'Euro (€)' }, { value: 'PKR', label: 'Pakistani rupee (Rs)' },
  { value: 'INR', label: 'Indian rupee (₹)' },
];
const LOC = { USD: 'en-US', GBP: 'en-GB', CAD: 'en-CA', AUD: 'en-AU', EUR: 'en-IE', PKR: 'en-PK', INR: 'en-IN' };
const curOf = (c) => (LOC[c] ? c : 'USD');
const fmt = (n, cur) => new Intl.NumberFormat(LOC[cur], { style: 'currency', currency: cur, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number.isFinite(n) ? n : 0);
const nf = (n, d = 2) => new Intl.NumberFormat('en-US', { maximumFractionDigits: d }).format(n);
const pc = (x) => `${nf(x, 2)}%`;
const readNum = (x) => {
  if (x === '' || x === null || x === undefined || typeof x === 'boolean') return NaN;
  if (typeof x === 'number') return x;
  const s = String(x).trim().replace(/[,\s%]/g, '');
  return s ? Number(s) : NaN;
};
const TABLE_RATES = [2, 3, 3.5, 4, 5, 10];

const dash = (label, msg, cur, notes = []) => ({ headline: { label, amount: 0, display: { text: '–' } }, currency: cur, gross: null, lines: [], summary: msg, notes });

export const META = {
  id: 'pay-raise-calculator',
  category: 'everyday',
  title: 'Pay Raise Calculator: New Salary or Hourly Rate and Raise %',
  short: 'Pay raise calculator',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'Work out your new hourly or annual pay after a percentage or fixed raise, or the raise percentage between your old and new pay.',
  checked: '2026-12-31',
  sources: [
    { label: 'ADP: How to calculate a percentage raise ($65,000 with a 4% raise = $67,600)', url: 'https://www.adp.com/resources/articles-and-insights/articles/c/calculate-percentage-raise.aspx' },
    { label: 'Inch Calculator: Pay raise calculator (formulas, worked examples and raise chart)', url: 'https://www.inchcalculator.com/pay-raise-calculator/' },
    { label: 'US OPM: Computing hourly rates of pay using the 2,087-hour divisor (2,080 hours = 52 weeks of 40 hours)', url: 'https://www.opm.gov/policy-data-oversight/pay-leave/pay-administration/fact-sheets/computing-hourly-rates-of-pay-using-the-2087-hour-divisor/' },
  ],
  assumptions: [
    'Hourly and annual pay are linked by hours a week x weeks a year, 40 x 52 = 2,080 hours by default. Change them to match your job; US federal pay, for example, uses 2,087 hours a year.',
    'A fixed raise is entered in the same basis as your current pay (per hour or per year).',
    'Figures are gross pay before tax and other deductions. Overtime, bonuses and benefits are not included.',
    'Monthly pay is annual pay ÷ 12; weekly pay is hourly pay x hours a week.',
  ],
  method: [
    'Percentage raise: new pay = current pay x (1 + raise % ÷ 100); raise = new − current.',
    'Fixed raise: new pay = current pay + raise; raise % = raise ÷ current pay x 100.',
    'From two pays: raise % = (new pay − current pay) ÷ current pay x 100.',
    'Annual pay = hourly pay x hours a week x weeks a year, and the other way round.',
  ],
  faq: [
    { q: 'How do I work out a 3% raise?', a: 'Multiply your pay by 1.03. $20 an hour becomes $20.60, and a $50,000 salary becomes $51,500.' },
    { q: 'How do I find my raise percentage?', a: 'Subtract your old pay from your new pay, divide by your old pay and multiply by 100. Going from $41,600 to $42,848 is $1,248 ÷ $41,600 = 3%.' },
    { q: 'Does a raise keep up with inflation?', a: 'Only if the percentage is at least the inflation rate over the same year. A 3% raise when prices rise 3.5% is a small cut in what your pay can buy.' },
    { q: 'Why 2,080 hours?', a: 'It is 40 hours a week for 52 weeks, the usual way to turn a full-time salary into an hourly rate. Change the hours and weeks if you work part time or unpaid weeks.' },
  ],
  guide: 'A percentage raise is worked out on your current pay. Turn the percentage into a decimal and multiply: a 4% raise on $65,000 is $65,000 x 0.04 = $2,600, so the new salary is $67,600. The quicker way is to multiply by 1 plus the rate, $65,000 x 1.04.\n\nIf you are offered a fixed amount instead, such as $1.50 more an hour or $3,000 a year, add it to your pay and the calculator shows what percentage that is. You can also enter your old and new pay to find the percentage you were given.\n\nPay can be entered per hour or per year. The calculator links the two with hours a week x weeks a year, 40 x 52 = 2,080 hours by default, so $20 an hour is $41,600 a year. Part-time staff, and anyone with unpaid weeks, should change these. Some employers use a different count: the US federal government, for example, divides annual pay by 2,087 hours.\n\nThe table shows your new pay at some common raise rates for comparison. All figures are gross; what you take home after a raise also depends on income tax, social security and pension contributions, which can take a share of each extra dollar or pound.',
};

export const INPUTS = [
  { id: 'mode', label: 'What do you know?', type: 'select', default: 'percent', options: [{ value: 'percent', label: 'Raise as a percentage' }, { value: 'amount', label: 'Raise as an amount' }, { value: 'new', label: 'Old and new pay (find the %)' }] },
  { id: 'payType', label: 'Pay is', type: 'select', default: 'annual', options: [{ value: 'annual', label: 'Per year (salary)' }, { value: 'hourly', label: 'Per hour' }] },
  { id: 'pay', label: 'Current pay', type: 'money', default: 50000, min: 0, step: 0.01, main: true, help: 'Per year or per hour, as chosen above.' },
  { id: 'raisePct', label: 'Raise (%)', type: 'percent', default: 3, min: -100, max: 1000, step: 0.1, help: 'For "Raise as a percentage".' },
  { id: 'raiseAmt', label: 'Raise amount', type: 'money', default: 1500, min: 0, step: 0.01, help: 'For "Raise as an amount", per year or per hour as above.' },
  { id: 'newPay', label: 'New pay', type: 'money', default: 52000, min: 0, step: 0.01, help: 'For "Old and new pay".' },
  { id: 'hoursWeek', label: 'Hours a week', type: 'number', default: 40, min: 0, max: 168, step: 0.5, advanced: true },
  { id: 'weeksYear', label: 'Weeks a year', type: 'number', default: 52, min: 0, max: 53, step: 1, advanced: true },
  { id: 'currency', label: 'Currency', type: 'select', default: 'USD', options: CURRENCIES, advanced: true },
];

export function calculate(v) {
  const cur = curOf(v.currency);
  const mode = ['percent', 'amount', 'new'].includes(v.mode) ? v.mode : 'percent';
  const hourly = v.payType === 'hourly';
  const label = mode === 'new' ? 'Raise' : hourly ? 'New hourly pay' : 'New annual pay';
  const old = readNum(v.pay);
  if (!Number.isFinite(old) || old <= 0) return dash(label, 'Enter your current pay.', cur);
  const notes = [];
  let hw = readNum(v.hoursWeek), wy = readNum(v.weeksYear);
  if (!Number.isFinite(hw) || hw <= 0) { hw = 40; if (String(v.hoursWeek ?? '').trim() !== '') notes.push('Hours a week must be above 0; 40 used.'); }
  if (!Number.isFinite(wy) || wy <= 0) { wy = 52; if (String(v.weeksYear ?? '').trim() !== '') notes.push('Weeks a year must be above 0; 52 used.'); }
  if (hw > 168) { hw = 168; notes.push('Hours a week capped at 168.'); }
  if (wy > 53) { wy = 53; notes.push('Weeks a year capped at 53.'); }
  const H = hw * wy;
  let neu;
  if (mode === 'percent') {
    const r = readNum(v.raisePct);
    if (!Number.isFinite(r)) return dash(label, 'Enter the raise percentage.', cur);
    if (r < -100) return dash(label, 'A pay cut cannot be more than 100%.', cur);
    neu = old * (1 + r / 100);
  } else if (mode === 'amount') {
    const a = readNum(v.raiseAmt);
    if (!Number.isFinite(a)) return dash(label, 'Enter the raise amount.', cur);
    neu = old + a;
    if (neu < 0) return dash(label, 'The raise amount makes the new pay negative.', cur);
  } else {
    const n = readNum(v.newPay);
    if (!Number.isFinite(n) || n < 0) return dash(label, 'Enter your new pay as well as your current pay.', cur);
    neu = n;
  }
  const pct = (neu - old) / old * 100;
  const toAnnual = (x) => (hourly ? x * H : x);
  const toHourly = (x) => (hourly ? x : x / H);
  const oldA = toAnnual(old), newA = toAnnual(neu), oldH = toHourly(old), newH = toHourly(neu);
  if (pct < 0) notes.push(`This is a pay cut of ${pc(-pct)}.`);
  if (pct > 100) notes.push('A raise of more than 100%: check the figures.');
  const lines = [
    { id: 'oldAnnual', label: 'Current pay per year', amount: oldA, kind: 'info' },
    { id: 'newAnnual', label: 'New pay per year', amount: newA, kind: 'info' },
    { id: 'raiseAnnual', label: pct < 0 ? 'Cut per year' : 'Raise per year', amount: Math.abs(newA - oldA), kind: 'other' },
    { id: 'newMonthly', label: 'New pay per month', amount: newA / 12, kind: 'info' },
    { id: 'raiseMonthly', label: pct < 0 ? 'Cut per month' : 'Raise per month', amount: Math.abs(newA - oldA) / 12, kind: 'info' },
    { id: 'oldHourly', label: 'Current pay per hour', amount: oldH, kind: 'info' },
    { id: 'newHourly', label: 'New pay per hour', amount: newH, kind: 'info' },
    { id: 'newWeekly', label: `New pay per week (${nf(hw)} hours)`, amount: newH * hw, kind: 'info' },
    { id: 'raisePct', label: 'Raise percentage', amount: pct, kind: 'info', unit: '%' },
  ];
  const basis = `${nf(hw)} hours x ${nf(wy)} weeks = ${nf(H)} hours a year`;
  const summary = mode === 'new'
    ? `Going from ${fmt(old, cur)} to ${fmt(neu, cur)} ${hourly ? 'an hour' : 'a year'} is a ${pct < 0 ? 'cut' : 'raise'} of ${pc(Math.abs(pct))}, or ${fmt(Math.abs(newA - oldA), cur)} a year (${basis}).`
    : `Your pay goes from ${fmt(old, cur)} to ${fmt(neu, cur)} ${hourly ? 'an hour' : 'a year'}, a ${pct < 0 ? 'cut' : 'raise'} of ${pc(Math.abs(pct))}: ${fmt(newA, cur)} a year, or ${fmt(newH, cur)} an hour (${basis}).`;
  const headline = mode === 'new' ? { label, amount: pct, display: { amount: pct, unit: '%', digits: 2 } } : { label, amount: neu };
  const rows = TABLE_RATES.map((r) => [`${nf(r, 1)}%`, fmt(oldH * (1 + r / 100), cur), fmt(oldA * (1 + r / 100), cur), fmt(oldA * r / 100, cur)]);
  return {
    headline,
    currency: cur,
    gross: null,
    lines,
    summary,
    notes,
    table: { title: 'New pay at common raise rates', columns: ['Raise', 'Per hour', 'Per year', 'Extra per year'], rows },
  };
}
