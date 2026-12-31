// Payback period calculator: simple and discounted payback from an initial cost and yearly cash flows typed as a list
// (or one amount repeated every year). Part years are interpolated (cash arriving evenly through the year) or counted
// as whole years (cash at year end). Pure ES module, no imports.

const CURRENCIES = [
  { value: 'USD', label: 'US dollar ($)' }, { value: 'GBP', label: 'British pound (£)' }, { value: 'CAD', label: 'Canadian dollar (C$)' },
  { value: 'AUD', label: 'Australian dollar (A$)' }, { value: 'EUR', label: 'Euro (€)' }, { value: 'PKR', label: 'Pakistani rupee (Rs)' },
  { value: 'INR', label: 'Indian rupee (₹)' },
];
const LOC = { USD: 'en-US', GBP: 'en-GB', CAD: 'en-CA', AUD: 'en-AU', EUR: 'en-IE', PKR: 'en-PK', INR: 'en-IN' };
const curOf = (c) => (LOC[c] ? c : 'USD');
const fmt = (n, cur) => new Intl.NumberFormat(LOC[cur], { style: 'currency', currency: cur, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number.isFinite(n) ? n : 0);
const nf = (n, dg = 2) => new Intl.NumberFormat('en-US', { maximumFractionDigits: dg }).format(Number.isFinite(n) ? n : 0);
const isBlank = (x) => x === '' || x === null || x === undefined || (typeof x === 'string' && x.trim() === '');
const MAX_YEARS = 100;

export const META = {
  id: 'payback-period-calculator',
  category: 'savings-and-investing',
  title: 'Payback Period Calculator: Simple and Discounted',
  short: 'Payback period',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'Work out how many years it takes to get an investment back, both from plain cash flows and from cash flows discounted at your required return.',
  checked: '2026-12-31',
  sources: [
    { label: 'ACCA: Discounted payback (technical article; simple payback 2 years 3 months, year-end payback 3 years, discounted payback at 10%)', url: 'https://www.accaglobal.com/gb/en/student/exam-support-resources/foundation-level-study-resources/ffm/ffm-technical-articles/discounted-payback.html' },
    { label: 'Calculator.net: Payback Period Calculator ($100 cost, $20 a year: payback 5 years; discounted at 10%: 7.27 years by its log formula)', url: 'https://www.calculator.net/payback-period' },
  ],
  assumptions: [
    'The initial cost is paid today (year 0). The cash flows you type are for year 1, year 2 and so on.',
    'With "Evenly through the year", part years are found by straight-line interpolation within the year the cost is recovered, as in the ACCA article. With "At the end of each year", the payback is the whole number of years.',
    'Discounted payback discounts each year\'s cash flow by (1 + rate) ^ year, treating it as received at the end of that year, and interpolates inside the recovery year in the same way.',
    'If you type one amount, it is used for every year, up to 100 years. A list is used as typed, up to 100 years.',
    'Payback is the first time the running total reaches zero; if a later negative flow pushes it below zero again, a note says so.',
  ],
  method: [
    'Running total = - cost + cash flows so far.',
    'Payback = years before the recovery year + (amount still to recover at the start of that year / that year\'s cash flow).',
    'Discounted payback does the same with each cash flow divided by (1 + rate) ^ year.',
    'Months = the part year x 12, rounded to the nearest month.',
  ],
  faq: [
    { q: 'What is a good payback period?', a: 'There is no single answer. Firms set their own limit, often a few years, and reject projects that take longer. Payback is a quick measure of risk and liquidity, not of profit, because it ignores everything after the cost is recovered.' },
    { q: 'Why is discounted payback longer?', a: 'Money received later is worth less today, so each year\'s cash flow counts for less once discounted and it takes longer to cover the cost. The higher the discount rate, the bigger the gap.' },
    { q: 'Why does another calculator give 7.27 years and this one 7.28?', a: 'For an even yearly cash flow some calculators use a formula that assumes money arrives continuously. This calculator discounts each year\'s cash flow as a single end-of-year amount and interpolates inside the year, the method taught in accounting courses. The two differ slightly.' },
  ],
  guide: 'The payback period is how long it takes for the cash an investment brings in to cover what it cost. If a machine costs 40,000 and saves 17,500 a year, the running total is -22,500 after one year, -5,000 after two and +12,500 after three. It pays back during year three: 5,000 still to go divided by 17,500 is 0.29 of a year, about 3 months, so the payback is 2 years and 3 months.\n\nIf the money only arrives at the end of each year, you count whole years, and the answer is 3 years. Choose the timing that fits your project.\n\nThe discounted payback period works the same way but first converts each year\'s cash flow to today\'s money using your required return, the discount rate. At 10%, 17,500 received in one year is worth 15,909 today, in two years 14,463 and in three years 13,148. The cost is only recovered near the end of year three. Discounted payback is always at least as long as simple payback, and is a fairer test because it allows for the time value of money.\n\nType the cash flows for year 1 onwards, separated by commas, or a single amount if it is the same every year. Payback ignores what happens after the cost is recovered, so use it alongside NPV or IRR when comparing projects.',
};

export const INPUTS = [
  { id: 'cost', label: 'Initial cost', type: 'money', default: 40000, min: 0, step: 100, main: true },
  { id: 'flows', label: 'Cash flows from year 1', type: 'text', default: '17500, 17500, 17500', placeholder: 'e.g. 17500, 17500, 17500 (or one amount for every year)', required: true, help: 'Separate with commas, spaces or new lines; no thousands separators.' },
  { id: 'rate', label: 'Discount rate', type: 'percent', default: 10, min: 0, max: 100, step: 0.1 },
  { id: 'timing', label: 'Cash comes in', type: 'select', default: 'even', options: [{ value: 'even', label: 'Evenly through the year' }, { value: 'end', label: 'At the end of each year' }] },
  { id: 'currency', label: 'Currency', type: 'select', default: 'USD', options: CURRENCIES, advanced: true },
];

function parse(text) {
  const toks = String(text).replace(/[$£€₹]|Rs\.?|C\$|A\$/g, ' ').split(/[,;\s]+/).filter((s) => s !== '');
  const out = [];
  for (const t of toks) {
    if (!/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(t)) return { error: `"${t.slice(0, 20)}" is not a number. Type plain numbers such as 17500, 17500 with no thousands separators.` };
    out.push(Number(t));
  }
  return { flows: out };
}

// years to payback from a list of per-year amounts (already discounted or not); null if never reached
function payback(cost, amounts, even) {
  let cum = -cost;
  if (cum >= 0) return { years: 0, year: 0 };
  for (let i = 0; i < amounts.length; i++) {
    const next = cum + amounts[i];
    if (next >= -1e-9 * Math.max(1, cost)) {
      const frac = amounts[i] > 0 ? Math.min(1, Math.max(0, -cum / amounts[i])) : 1;
      return { years: even ? i + frac : i + 1, year: i + 1 };
    }
    cum = next;
  }
  return null;
}

function ym(y) {
  let whole = Math.floor(y + 1e-9); let m = Math.round((y - whole) * 12);
  if (m === 12) { whole += 1; m = 0; }
  const a = `${whole} ${whole === 1 ? 'year' : 'years'}`;
  return m ? `${a} ${m} ${m === 1 ? 'month' : 'months'}` : a;
}

const empty = (summary, cur, notes = []) => ({ headline: { label: 'Payback period', amount: 0, display: { text: '–' } }, currency: cur, gross: null, lines: [], summary, notes });

export function calculate(v) {
  const cur = curOf(v.currency);
  if (isBlank(v.cost)) return empty('Enter the initial cost to work out the payback period.', cur);
  const cost = Number(v.cost);
  if (!Number.isFinite(cost) || cost < 0) return empty('The initial cost must be zero or a positive amount.', cur);
  if (cost > 1e15) return empty('The initial cost is too large. Keep it below 1,000,000,000,000,000.', cur);
  if (isBlank(v.flows)) return empty('Type the cash flows for year 1 onwards, or one amount for every year.', cur);
  const p = parse(v.flows);
  if (p.error) return empty(p.error, cur);
  if (!p.flows.length) return empty('Type the cash flows for year 1 onwards, or one amount for every year.', cur);
  if (p.flows.some((x) => Math.abs(x) > 1e15)) return empty('A cash flow is too large. Keep each one below 1,000,000,000,000,000.', cur);
  const notes = [];
  const repeat = p.flows.length === 1;
  let flows = repeat ? Array(MAX_YEARS).fill(p.flows[0]) : p.flows;
  if (flows.length > MAX_YEARS) { notes.push(`Only the first ${MAX_YEARS} years were used.`); flows = flows.slice(0, MAX_YEARS); }
  let rate = Number(v.rate);
  if (isBlank(v.rate) || !Number.isFinite(rate)) rate = 0;
  if (rate < 0) { notes.push('A negative discount rate was treated as 0%.'); rate = 0; }
  const r = rate / 100;
  const even = v.timing !== 'end';
  const disc = flows.map((c, i) => c / Math.pow(1 + r, i + 1));
  const sp = payback(cost, flows, even);
  const dp = payback(cost, disc, even);
  const spanTxt = repeat ? `${MAX_YEARS} years` : `the ${flows.length} ${flows.length === 1 ? 'year' : 'years'} typed`;
  // later dips
  if (sp) { let cum = -cost; for (let i = 0; i < flows.length; i++) { cum += flows[i]; if (i + 1 > sp.year && cum < -1e-9) { notes.push(`The running total falls below zero again in year ${i + 1}, so the cost is not fully recovered for good at the payback point.`); break; } } }
  const npv = -cost + disc.reduce((a, b) => a + b, 0);
  // table: up to the later of the two paybacks (or all typed years), max 60 rows
  const shown = repeat ? Math.min(MAX_YEARS, Math.max(sp ? sp.year : 0, dp ? dp.year : 0) || 10) : flows.length;
  const rows = [['0', fmt(-cost, cur), fmt(-cost, cur), fmt(-cost, cur), fmt(-cost, cur)]];
  let cum = -cost; let dcum = -cost;
  for (let i = 0; i < shown && i < 60; i++) { cum += flows[i]; dcum += disc[i]; rows.push([String(i + 1), fmt(flows[i], cur), fmt(cum, cur), fmt(disc[i], cur), fmt(dcum, cur)]); }
  if (shown > 60) notes.push('The table shows years 0 to 60 only.');
  const table = { title: 'Running totals by year', columns: ['Year', 'Cash flow', 'Running total', `Discounted at ${nf(rate)}%`, 'Discounted running total'], rows };
  const lines = [
    { id: 'simple', label: 'Simple payback', amount: sp ? sp.years : 0, kind: 'info', ...(sp ? { unit: 'years' } : { text: `Not within ${spanTxt}` }) },
    { id: 'simpleYm', label: 'Simple payback (years and months)', amount: 0, kind: 'info', text: sp ? ym(sp.years) : '–' },
    { id: 'discounted', label: `Discounted payback at ${nf(rate)}%`, amount: dp ? dp.years : 0, kind: 'info', ...(dp ? { unit: 'years' } : { text: `Not within ${spanTxt}` }) },
    { id: 'discountedYm', label: 'Discounted payback (years and months)', amount: 0, kind: 'info', text: dp ? ym(dp.years) : '–' },
    { id: 'npv', label: `NPV of ${repeat ? `${MAX_YEARS} years` : 'all flows'} at ${nf(rate)}%`, amount: npv, kind: 'info' },
  ];
  if (!even) notes.push('Cash is counted at the end of each year, so payback is a whole number of years.');
  const dTxt = dp ? `${nf(dp.years)} years (${ym(dp.years)})` : `not reached within ${spanTxt}`;
  if (!sp) {
    return { headline: { label: 'Payback period', amount: 0, display: { text: 'Not reached' } }, currency: cur, gross: null, lines, summary: `The cash flows do not cover the ${fmt(cost, cur)} cost within ${spanTxt}.`, notes, table };
  }
  return {
    headline: { label: 'Payback period', amount: sp.years, display: { amount: sp.years, unit: sp.years === 1 ? 'year' : 'years', digits: 2 } },
    currency: cur,
    gross: null,
    lines,
    summary: `A ${fmt(cost, cur)} cost is paid back in ${nf(sp.years)} years (${ym(sp.years)}). Discounted at ${nf(rate)}%, the payback is ${dTxt}.`,
    notes,
    table,
  };
}
