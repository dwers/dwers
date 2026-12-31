// CAGR calculator: compound annual growth rate from a start value, an end value and a number of years (or two dates,
// counted as days / 365), and the end value reached at a given CAGR. Pure ES module, no imports.

const CURRENCIES = [
  { value: 'USD', label: 'US dollar ($)' }, { value: 'GBP', label: 'British pound (£)' }, { value: 'CAD', label: 'Canadian dollar (C$)' },
  { value: 'AUD', label: 'Australian dollar (A$)' }, { value: 'EUR', label: 'Euro (€)' }, { value: 'PKR', label: 'Pakistani rupee (Rs)' },
  { value: 'INR', label: 'Indian rupee (₹)' },
];
const LOC = { USD: 'en-US', GBP: 'en-GB', CAD: 'en-CA', AUD: 'en-AU', EUR: 'en-IE', PKR: 'en-PK', INR: 'en-IN' };
const curOf = (c) => (LOC[c] ? c : 'USD');
const fmt = (n, cur) => new Intl.NumberFormat(LOC[cur], { style: 'currency', currency: cur, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number.isFinite(n) ? n : 0);
const nf = (n, dg = 2) => new Intl.NumberFormat('en-US', { maximumFractionDigits: dg }).format(Number.isFinite(n) ? n : 0);
const pct = (x, dg = 2) => { const y = Math.abs(x) < 0.5 * Math.pow(10, -dg) ? 0 : x; return new Intl.NumberFormat('en-US', { minimumFractionDigits: dg, maximumFractionDigits: dg }).format(y) + '%'; };
const isBlank = (x) => x === '' || x === null || x === undefined || (typeof x === 'string' && x.trim() === '');
const val = (x) => (isBlank(x) ? null : Number.isFinite(Number(x)) ? Number(x) : NaN);
const MAX_YEARS = 1000;

function dayNum(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || '').trim());
  if (!m) return null;
  const y = +m[1], mo = +m[2], d = +m[3];
  const t = Date.UTC(y, mo - 1, d);
  const chk = new Date(t);
  if (chk.getUTCFullYear() !== y || chk.getUTCMonth() !== mo - 1 || chk.getUTCDate() !== d) return null;
  return t / 86400000;
}

export const META = {
  id: 'cagr-calculator',
  category: 'savings-and-investing',
  title: 'CAGR Calculator: Compound Annual Growth Rate',
  short: 'CAGR',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'Work out the compound annual growth rate between a start and end value over years or between two dates, or the end value a CAGR would reach.',
  checked: '2026-12-31',
  sources: [
    { label: 'Corporate Finance Institute: What is CAGR? (formula; $1,000 up 25% then down 25%)', url: 'https://corporatefinanceinstitute.com/resources/valuation/what-is-cagr' },
    { label: 'Wall Street Prep: CAGR (formula; $20.0m to $32.5m in 5 years is 10.2%; $10m at 3% for 5 years)', url: 'https://www.wallstreetprep.com/knowledge/cagr-compound-annual-growth-rate/' },
    { label: 'Inch Calculator: CAGR Calculator (Dow Jones 19,881.76 to 36,338.30 in 5 years is 12.8189%; simple growth 16.5544%)', url: 'https://www.inchcalculator.com/cagr-calculator/' },
    { label: 'Microsoft Support: XIRR function (payments between dates are discounted on a 365-day year)', url: 'https://support.microsoft.com/en-us/excel/xirr-function' },
  ],
  assumptions: [
    'CAGR assumes the value grew at one steady rate, compounded once a year, with no money added or taken out along the way.',
    'When both dates are filled in they are used instead of the number of years, counting years as days between the dates / 365, the same day count as the spreadsheet XIRR function.',
    'The start value must be above zero and the end value zero or above; a CAGR cannot be worked out when the value changes sign.',
  ],
  method: [
    'CAGR = (end value / start value) ^ (1 / years) - 1.',
    'End value = start value x (1 + CAGR) ^ years.',
    'Years from dates = days between the dates / 365.',
    'Simple average growth = (end value / start value - 1) / years, shown for comparison.',
  ],
  faq: [
    { q: 'How is CAGR different from the average yearly return?', a: 'The plain average of yearly returns ignores compounding. If $1,000 rises 25% and then falls 25%, the average return is 0%, but you end with $937.50, which is a CAGR of about -3.17% a year. CAGR always takes you from the true start value to the true end value.' },
    { q: 'Should I use CAGR if I added money along the way?', a: 'No. Deposits and withdrawals change the value without being growth, so CAGR overstates or understates the return. Use an IRR or money-weighted return calculator with dated cash flows instead.' },
    { q: 'Can I use a part year?', a: 'Yes. Type a number of years such as 2.5, or enter the two dates. For periods under a year the CAGR is an annualised rate, which can look very large or very small compared with the actual change.' },
  ],
  guide: 'The compound annual growth rate is the steady yearly rate that would take a value from where it started to where it ended over a given time. It smooths out the ups and downs along the way into one number, which makes it easy to compare investments, revenue growth or prices over different periods.\n\nThe formula divides the end value by the start value, takes the root for the number of years and subtracts one. A portfolio that grew from 10,000 to 19,500 over five years has a CAGR of (19,500 / 10,000) ^ (1/5) - 1, which is 14.29% a year. By comparison, the simple average growth of 95% divided by five years is 19% a year, which overstates the return because it ignores compounding.\n\nYou can give the time as a number of years, including part years, or as a start date and an end date. With dates, the calculator counts the days between them and divides by 365.\n\nSwitch the mode to work out the other way round: give a start value, a CAGR and a number of years, and it shows the end value and a year-by-year path. This is useful for projections, such as how much 10 million would be after five years of 3% growth.\n\nCAGR tells you nothing about how bumpy the ride was, and it is misleading when money was added or taken out. For those cases, an IRR calculation with dated cash flows is the better tool.',
};

export const INPUTS = [
  { id: 'mode', label: 'Work out', type: 'select', default: 'rate', options: [{ value: 'rate', label: 'CAGR from start and end values' }, { value: 'end', label: 'End value from a CAGR' }] },
  { id: 'start', label: 'Start value', type: 'money', default: 10000, min: 0, step: 100, main: true },
  { id: 'end', label: 'End value (to find the CAGR)', type: 'money', default: 19500, min: 0, step: 100 },
  { id: 'cagr', label: 'CAGR (to find the end value)', type: 'percent', default: 7, min: -100, max: 1000, step: 0.1 },
  { id: 'years', label: 'Number of years', type: 'number', default: 5, min: 0, step: 0.5, blank: true, help: 'Or fill in both dates below.' },
  { id: 'startDate', label: 'Start date (optional)', type: 'date', default: '' },
  { id: 'endDate', label: 'End date (optional)', type: 'date', default: '' },
  { id: 'currency', label: 'Currency', type: 'select', default: 'USD', options: CURRENCIES, advanced: true },
];

const empty = (label, summary, cur) => ({ headline: { label, amount: 0, display: { text: '–' } }, currency: cur, gross: null, lines: [], summary, notes: [] });

function pathTable(start, g, years, cur) {
  const n = Math.ceil(years - 1e-9);
  if (n < 1 || n > 60) return undefined;
  const rows = [['0', fmt(start, cur)]];
  for (let y = 1; y <= n; y++) { const ty = Math.min(y, years); rows.push([y === n && ty !== y ? nf(ty, 4) : String(y), fmt(start * Math.pow(1 + g, ty), cur)]); }
  return { title: 'Value at a steady CAGR', columns: ['Year', 'Value'], rows };
}

export function calculate(v) {
  const cur = curOf(v.currency);
  const mode = v.mode === 'end' ? 'end' : 'rate';
  const hl = mode === 'end' ? 'End value' : 'CAGR';
  const start = val(v.start);
  if (start === null) return empty(hl, 'Enter the start value.', cur);
  if (Number.isNaN(start) || start <= 0) return empty(hl, 'The start value must be more than zero.', cur);
  if (start > 1e15) return empty(hl, 'The start value is too large. Keep it below 1,000,000,000,000,000.', cur);
  const notes = [];
  let years; let span = '';
  const sd = isBlank(v.startDate) ? null : dayNum(v.startDate);
  const ed = isBlank(v.endDate) ? null : dayNum(v.endDate);
  if ((!isBlank(v.startDate) && sd === null) || (!isBlank(v.endDate) && ed === null)) return empty(hl, 'A date is not valid. Use a real date such as 2027-01-31.', cur);
  if (sd !== null && ed !== null) {
    if (ed <= sd) return empty(hl, 'The end date must be after the start date.', cur);
    years = (ed - sd) / 365;
    span = `${nf(ed - sd, 0)} days (${nf(years, 4)} years)`;
    if (!isBlank(v.years)) notes.push('The two dates were used instead of the number of years.');
  } else {
    if (sd !== null || ed !== null) notes.push('Only one date was filled in, so the number of years was used.');
    const y = val(v.years);
    if (y === null) return empty(hl, 'Enter the number of years, or both dates.', cur);
    if (Number.isNaN(y) || y <= 0) return empty(hl, 'The number of years must be more than zero.', cur);
    years = y;
    span = `${nf(years, 4)} ${years === 1 ? 'year' : 'years'}`;
  }
  if (years > MAX_YEARS) return empty(hl, `Keep the time to ${nf(MAX_YEARS, 0)} years or less.`, cur);
  if (mode === 'end') {
    let g = val(v.cagr);
    if (g === null || Number.isNaN(g)) return empty(hl, 'Enter the CAGR to work out the end value.', cur);
    if (g < -100) return empty(hl, 'The CAGR cannot be below -100%.', cur);
    g /= 100;
    const endV = start * Math.pow(1 + g, years);
    if (!Number.isFinite(endV) || endV > 1e30) return empty(hl, 'The end value is too large to show. Use a lower CAGR or fewer years.', cur);
    return {
      headline: { label: 'End value', amount: endV },
      currency: cur,
      gross: null,
      lines: [
        { id: 'end', label: 'End value', amount: endV, kind: 'info' },
        { id: 'gain', label: 'Change in value', amount: endV - start, kind: 'info' },
        { id: 'growth', label: 'Total growth', amount: (endV / start - 1) * 100, kind: 'info', unit: '%' },
        { id: 'years', label: 'Years', amount: years, kind: 'info', unit: 'years' },
      ],
      summary: `${fmt(start, cur)} growing at ${pct(g * 100)} a year for ${span} reaches ${fmt(endV, cur)}.`,
      notes,
      table: pathTable(start, g, years, cur),
    };
  }
  const endV = val(v.end);
  if (endV === null) return empty(hl, 'Enter the end value to work out the CAGR.', cur);
  if (Number.isNaN(endV) || endV < 0) return empty(hl, 'The end value must be zero or more. CAGR cannot be worked out when the value turns negative.', cur);
  if (endV > 1e15) return empty(hl, 'The end value is too large. Keep it below 1,000,000,000,000,000.', cur);
  const g = Math.pow(endV / start, 1 / years) - 1;
  const total = endV / start - 1;
  const simple = total / years;
  if (years < 1) notes.push('The time is under a year, so the CAGR is an annualised rate and can look much larger or smaller than the actual change.');
  const lines = [
    { id: 'cagr', label: 'CAGR', amount: g * 100, kind: 'info', unit: '%' },
    { id: 'growth', label: 'Total growth', amount: total * 100, kind: 'info', unit: '%' },
    { id: 'gain', label: 'Change in value', amount: endV - start, kind: 'info' },
    { id: 'simple', label: 'Simple average growth a year', amount: simple * 100, kind: 'info', unit: '%' },
    { id: 'years', label: 'Years', amount: years, kind: 'info', unit: 'years' },
  ];
  if (g > 0) lines.push({ id: 'double', label: 'Years to double at this CAGR', amount: Math.log(2) / Math.log(1 + g), kind: 'info', unit: 'years' });
  return {
    headline: { label: 'CAGR', amount: g * 100, display: { amount: g * 100, unit: '%', digits: 2 } },
    currency: cur,
    gross: null,
    lines,
    summary: `Going from ${fmt(start, cur)} to ${fmt(endV, cur)} over ${span} is a compound annual growth rate of ${pct(g * 100)} a year (total growth ${pct(total * 100)}).`,
    notes,
    table: pathTable(start, g, years, cur),
  };
}
