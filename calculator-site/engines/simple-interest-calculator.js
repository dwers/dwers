// Simple interest calculator: interest = principal x rate x time, with time in years, months or days and a 365 or 360-day
// year for day counts. Pure ES module, no imports.

const CURRENCIES = [
  { value: 'USD', label: 'US dollar ($)' }, { value: 'GBP', label: 'British pound (£)' }, { value: 'CAD', label: 'Canadian dollar (C$)' },
  { value: 'AUD', label: 'Australian dollar (A$)' }, { value: 'EUR', label: 'Euro (€)' },
];
const LOC = { USD: 'en-US', GBP: 'en-GB', CAD: 'en-CA', AUD: 'en-AU', EUR: 'en-IE' };
const curOf = (c) => (LOC[c] ? c : 'USD');
const fmt = (n, cur) => new Intl.NumberFormat(LOC[cur], { style: 'currency', currency: cur, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number.isFinite(n) ? n : 0);
const num = (x) => (Number.isFinite(Number(x)) ? Number(x) : 0);

export const META = {
  id: 'simple-interest-calculator',
  category: 'mortgages-and-loans',
  title: 'Simple Interest Calculator (Years, Months or Days)',
  short: 'Simple interest',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'Work out simple interest and the total to repay or receive, for any time in years, months or days, with a 365 or 360-day year.',
  checked: '2026-12-31',
  sources: [
    { label: 'Calculator.net: Simple Interest Calculator (independent check of the default example)', url: 'https://www.calculator.net/simple-interest-calculator.html' },
  ],
  assumptions: [
    'Interest is charged only on the original principal, never on interest already earned (no compounding).',
    'For a time in days, the yearly rate is divided by 365 (actual/365) or 360 (actual/360, used by many banks for commercial loans and money markets).',
    'A monthly rate is treated as one twelfth of a yearly rate.',
  ],
  method: [
    'Time in years = years, or months / 12, or days / 365 (or 360).',
    'Interest = principal x yearly rate x time in years.',
    'Total = principal + interest; daily interest = principal x yearly rate / 365 (or 360).',
  ],
  faq: [
    { q: 'What is the difference between simple and compound interest?', a: 'Simple interest is charged only on the original amount. Compound interest is also charged on interest already added, so it grows faster. Over one year at 5%, $10,000 earns $500 either way with yearly compounding, but over 10 years simple interest gives $5,000 and yearly compounding $6,288.95.' },
    { q: 'Why would a lender use a 360-day year?', a: 'It is a banking convention (actual/360). Dividing the yearly rate by 360 instead of 365 makes each day\'s interest slightly larger, so over a full year you pay about 1.4% more interest than the stated rate suggests.' },
    { q: 'Where is simple interest used?', a: 'Car loans and many personal loans charge simple interest on the balance between payments, as do some short-term business loans, Treasury bills and certificates of deposit that pay interest out instead of reinvesting it.' },
  ],
  guide: 'Simple interest is the easiest kind of interest to work out: multiply the amount by the yearly rate and by the time in years. Borrow $10,000 at 6% for 18 months and the interest is $10,000 x 0.06 x 1.5 = $900, so you repay $10,900.\n\nThe interest never earns interest of its own, which is what separates it from compound interest. That makes simple interest cheaper for borrowers and less rewarding for savers over long periods, but for short periods the two are close.\n\nFor periods measured in days, the day-count convention matters. Most consumer products divide the yearly rate by 365. Many commercial loans, lines of credit and money-market instruments divide by 360, which raises the interest slightly. Choose the basis your agreement uses.\n\nThis calculator gives the interest, the total and the interest per day. Use the amortization or loan calculator for loans that you repay in installments, and a compound interest calculator for savings that reinvest their interest.',
};

export const INPUTS = [
  { id: 'principal', label: 'Principal', type: 'money', default: 20000, min: 0, step: 100, main: true },
  { id: 'rate', label: 'Interest rate', type: 'percent', default: 3, min: 0, max: 100, step: 0.01 },
  { id: 'rateUnit', label: 'Rate is', type: 'select', default: 'year', options: [{ value: 'year', label: 'Per year' }, { value: 'month', label: 'Per month' }] },
  { id: 'time', label: 'Time', type: 'number', default: 10, min: 0, step: 1 },
  { id: 'timeUnit', label: 'Time is in', type: 'select', default: 'years', options: [{ value: 'years', label: 'Years' }, { value: 'months', label: 'Months' }, { value: 'days', label: 'Days' }] },
  { id: 'basis', label: 'Days in a year (for days)', type: 'select', default: '365', options: [{ value: '365', label: '365 (actual/365)' }, { value: '360', label: '360 (actual/360, banking)' }], advanced: true },
  { id: 'currency', label: 'Currency', type: 'select', default: 'USD', options: CURRENCIES, advanced: true },
];

export function calculate(v) {
  const cur = curOf(v.currency);
  const P = Math.max(0, num(v.principal));
  const rate = Math.max(0, num(v.rate)) / 100;
  const yearly = v.rateUnit === 'month' ? rate * 12 : rate;
  const basis = String(v.basis) === '360' ? 360 : 365;
  const time = Math.max(0, num(v.time));
  const unit = ['years', 'months', 'days'].includes(v.timeUnit) ? v.timeUnit : 'years';
  const years = unit === 'years' ? time : unit === 'months' ? time / 12 : time / basis;
  const interest = P * yearly * years;
  const total = P + interest;
  const daily = P * yearly / basis;
  const rows = [];
  if (years > 0 && Math.ceil(years - 1e-9) <= 60) {
    for (let y = 1; y <= Math.ceil(years - 1e-9); y++) { const ty = Math.min(y, years); rows.push([String(y), fmt(P * yearly * (ty - (y - 1)), cur), fmt(P * yearly * ty, cur), fmt(P + P * yearly * ty, cur)]); }
  }
  const tTxt = `${+time.toFixed(4)} ${unit === 'years' ? (time === 1 ? 'year' : 'years') : unit === 'months' ? (time === 1 ? 'month' : 'months') : (time === 1 ? 'day' : 'days')}`;
  return {
    headline: { label: 'Interest', amount: interest },
    currency: cur,
    gross: total > 0 ? total : null,
    lines: [
      { id: 'principal', label: 'Principal', amount: P, kind: 'other' },
      { id: 'interest', label: 'Interest', amount: interest, kind: 'loan' },
      { id: 'total', label: 'Total (principal + interest)', amount: total, kind: 'info' },
      { id: 'daily', label: `Interest per day (${basis}-day year)`, amount: daily, kind: 'info' },
    ],
    summary: `${fmt(P, cur)} at ${+(rate * 100).toFixed(4)}% ${v.rateUnit === 'month' ? 'a month' : 'a year'} simple interest for ${tTxt} earns ${fmt(interest, cur)}, for a total of ${fmt(total, cur)}.`,
    notes: unit === 'days' ? [`Time of ${tTxt} counted as ${+(years).toFixed(6)} of a ${basis}-day year.`] : [],
    table: rows.length > 1 ? { title: 'Interest by year', columns: ['Year', 'Interest that year', 'Interest so far', 'Balance'], rows } : undefined,
  };
}
