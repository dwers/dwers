// Average return calculator: arithmetic and geometric (compound) average of yearly returns typed as a list, and the
// money-weighted (dollar-weighted) annual return of an account from its start and end values and dated deposits and
// withdrawals (the XIRR method, 365-day year). Pure ES module, no imports.

const CURRENCIES = [
  { value: 'USD', label: 'US dollar ($)' }, { value: 'GBP', label: 'British pound (£)' }, { value: 'CAD', label: 'Canadian dollar (C$)' },
  { value: 'AUD', label: 'Australian dollar (A$)' }, { value: 'EUR', label: 'Euro (€)' }, { value: 'PKR', label: 'Pakistani rupee (Rs)' },
  { value: 'INR', label: 'Indian rupee (₹)' },
];
const LOC = { USD: 'en-US', GBP: 'en-GB', CAD: 'en-CA', AUD: 'en-AU', EUR: 'en-IE', PKR: 'en-PK', INR: 'en-IN' };
const curOf = (c) => (LOC[c] ? c : 'USD');
const fmt = (n, cur) => new Intl.NumberFormat(LOC[cur], { style: 'currency', currency: cur, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number.isFinite(n) ? n : 0);
const num = (x) => (x === '' || x == null ? NaN : Number(x));
const pct = (x, d = 4) => `${+(x * 100).toFixed(d)}%`;
const MAX_ITEMS = 200;

/** Parse a list of returns in percent: "10, -5.5, 20%" (commas, semicolons, spaces or new lines). */
export function parseReturns(text) {
  const parts = String(text ?? '').split(/[\s,;]+/).map((s) => s.replace(/%$/, '')).filter((s) => s !== '');
  const vals = []; const bad = [];
  for (const p of parts) { const n = Number(p); if (Number.isFinite(n)) vals.push(n / 100); else bad.push(p); }
  return { vals, bad };
}

/** Days since 1970-01-01 for 'YYYY-MM-DD' (or NaN). */
export function dayNum(s) {
  const m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(String(s ?? '').trim());
  if (!m) return NaN;
  const y = +m[1]; const mo = +m[2]; const d = +m[3];
  const t = Date.UTC(y, mo - 1, d);
  const chk = new Date(t);
  if (chk.getUTCFullYear() !== y || chk.getUTCMonth() !== mo - 1 || chk.getUTCDate() !== d) return NaN;
  return t / 86400000;
}

/** Parse dated cash flows: entries "YYYY-MM-DD amount" separated by new lines or semicolons. */
export function parseFlows(text) {
  const items = String(text ?? '').split(/[;\n]+/).map((s) => s.trim()).filter(Boolean);
  const flows = []; const bad = [];
  for (const it of items) {
    const m = /^(\d{4}-\d{1,2}-\d{1,2})\s*[:=,]?\s*([+-]?\s*[\d,]*\.?\d+)$/.exec(it);
    const day = m ? dayNum(m[1]) : NaN;
    const amt = m ? Number(m[2].replace(/[\s,]/g, '')) : NaN;
    if (Number.isFinite(day) && Number.isFinite(amt)) flows.push({ day, amount: amt, date: m[1] }); else bad.push(it);
  }
  return { flows, bad };
}

/** Annual rate r solving sum cf_i / (1 + r)^(t_i / 365) = 0. Newton, then bisection. Returns NaN if none. */
export function xirr(cfs) {
  const f = (r) => cfs.reduce((s, c) => s + c.v / Math.pow(1 + r, c.t / 365), 0);
  const df = (r) => cfs.reduce((s, c) => s - (c.t / 365) * c.v / Math.pow(1 + r, c.t / 365 + 1), 0);
  let r = 0.1;
  for (let k = 0; k < 100; k++) {
    const y = f(r); const d = df(r);
    if (!Number.isFinite(y) || !Number.isFinite(d) || d === 0) break;
    const nr = r - y / d;
    if (!Number.isFinite(nr) || nr <= -1) break;
    if (Math.abs(nr - r) < 1e-12) return nr;
    r = nr;
  }
  // bisection on a bracket found by scanning
  const grid = [-0.999999, -0.99, -0.9, -0.75, -0.5, -0.25, -0.1, 0, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 100, 1000, 1e4, 1e5];
  for (let i = 0; i < grid.length - 1; i++) {
    let a = grid[i]; let b = grid[i + 1]; let fa = f(a); const fb = f(b);
    if (!Number.isFinite(fa) || !Number.isFinite(fb)) continue;
    if (fa === 0) return a;
    if (fa * fb > 0) continue;
    for (let k = 0; k < 300; k++) { const m = (a + b) / 2; const fm = f(m); if (fa * fm <= 0) b = m; else { a = m; fa = fm; } if (b - a < 1e-14 * Math.max(1, Math.abs(a))) break; }
    return (a + b) / 2;
  }
  return NaN;
}

export const META = {
  id: 'average-return-calculator',
  category: 'savings-and-investing',
  title: 'Average Return Calculator: Arithmetic, Geometric and Money-Weighted',
  short: 'Average return',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'Average a list of yearly returns (simple and compound), or find the money-weighted yearly return of an account with dated deposits and withdrawals.',
  checked: '2026-12-31',
  sources: [
    { label: 'U.S. SEC, Form N-1A filing (Institutional Investor Trust): average annual total return P(1 + T)^n = ERV', url: 'https://www.sec.gov/Archives/edgar/data/0001493561/000149356110000007/iit100903n1a.htm' },
    { label: 'Nasdaq glossary: dollar-weighted rate of return (the internal rate of return of the cash flows)', url: 'https://www.nasdaq.com/glossary/d/dollar-weighted-rate-of-return' },
    { label: 'Microsoft Support: XIRR function (365-day year and worked example, 37.34%)', url: 'https://support.microsoft.com/en-us/office/xirr-function-de1242ec-6477-445b-b11b-a303ad9adc9d' },
  ],
  assumptions: [
    'Returns in the list are whole-period (usually yearly) returns in percent, entered in order; each one is applied to the value at the end of the period before.',
    'The money-weighted return counts days between dates and uses a 365-day year, the same convention as the XIRR function in spreadsheets.',
    'Deposits are entered as positive amounts and withdrawals as negative amounts, each on its own line or separated by semicolons, for example 2025-03-01 5000.',
    'Lists are limited to 200 entries.',
  ],
  method: [
    'Arithmetic average = sum of returns / number of returns.',
    'Geometric (compound) average = ((1 + r1) x (1 + r2) x ... x (1 + rn))^(1/n) - 1, the steady yearly rate that gives the same end value. The SEC uses this form, P(1 + T)^n = ERV, for a fund\'s average annual total return.',
    'Money-weighted return = the yearly rate r that makes start value + every deposit, each grown at r to the end date, minus every withdrawal grown the same way, equal the end value. It is the internal rate of return of the account\'s cash flows, solved by Newton\'s method with a bisection fallback.',
  ],
  faq: [
    { q: 'Why is the geometric average lower than the arithmetic average?', a: 'Because ups and downs do not cancel out. A 50% gain followed by a 50% loss averages 0% arithmetically, but $100 becomes $150 and then $75, a geometric average of about -13.4% a year. The geometric figure is the one that matches what really happened to your money.' },
    { q: 'What is a money-weighted return?', a: 'It measures your own result, taking into account when and how much you added or withdrew. It is the internal rate of return of your account\'s cash flows. A time-weighted return, used for fund performance, strips out the effect of your deposits and withdrawals.' },
    { q: 'Can the money-weighted return be very different from the fund\'s return?', a: 'Yes. If you added a lot of money just before a fall, your money-weighted return will be worse than the fund\'s published return, even though you held the same fund.' },
  ],
  guide: 'There is more than one way to average investment returns, and the choice matters. The arithmetic average simply adds the yearly returns and divides by the number of years. The geometric, or compound, average finds the single steady rate that would turn your starting amount into the same ending amount. Fund documents filed with the U.S. Securities and Exchange Commission report average annual total return in this compound form.\n\nFor example, returns of 10%, -5% and 20% have an arithmetic average of 8.33% but a geometric average of 7.83%, because $10,000 grows to $12,540 over the three years. The bigger the swings, the bigger the gap between the two averages.\n\nIf you added or took out money along the way, the list of yearly returns does not tell you how your own account did. Switch to the dated cash flow option, enter the starting value and date, each deposit or withdrawal with its date, and the ending value and date. The calculator finds the money-weighted (dollar-weighted) annual return, which is the internal rate of return of those flows, counting days on a 365-day year like a spreadsheet\'s XIRR function.\n\nReturns here are before tax and, unless your figures already include them, before fees.',
};

export const INPUTS = [
  { id: 'start', label: 'Starting value', type: 'money', default: 10000, min: 0, step: 100, allowZero: true, help: 'For a list of returns this only sets the ending value shown; enter 0 if you just want the averages.' },
  { id: 'mode', label: 'Work out', type: 'select', default: 'list', main: true, options: [{ value: 'list', label: 'Average of yearly returns (list)' }, { value: 'flows', label: 'Money-weighted return (dated cash flows)' }] },
  { id: 'returns', label: 'Yearly returns in % (for a list)', type: 'text', default: '', placeholder: 'e.g. 10, -5, 20' },
  { id: 'startDate', label: 'Start date (for cash flows)', type: 'date', default: '' },
  { id: 'endDate', label: 'End date (for cash flows)', type: 'date', default: '' },
  { id: 'end', label: 'Ending value (for cash flows)', type: 'money', default: 12000, min: 0, step: 100 },
  { id: 'flows', label: 'Deposits (+) and withdrawals (-) with dates', type: 'text', default: '', placeholder: 'e.g. 2025-03-01 5000; 2025-09-15 -2000' },
  { id: 'currency', label: 'Currency', type: 'select', default: 'USD', options: CURRENCIES, advanced: true },
];

const empty = (cur, msg) => ({ headline: { label: 'Average return', amount: 0, display: { text: '–' } }, currency: cur, gross: null, lines: [], summary: msg, notes: [] });

function listMode(v, cur) {
  const start = num(v.start);
  const { vals: all, bad } = parseReturns(v.returns);
  if (!all.length) return empty(cur, 'Type your yearly returns in percent, separated by commas, e.g. 10, -5, 20.');
  const notes = [];
  if (bad.length) notes.push(`Ignored entries that are not numbers: ${bad.slice(0, 5).join(', ')}${bad.length > 5 ? ' ...' : ''}.`);
  const vals = all.slice(0, MAX_ITEMS);
  if (all.length > MAX_ITEMS) notes.push(`Only the first ${MAX_ITEMS} returns are used.`);
  const n = vals.length;
  const arith = vals.reduce((s, r) => s + r, 0) / n;
  let growth = 1; const rows = []; const P = start > 0 ? start : 0;
  vals.forEach((r, k) => { growth *= Math.max(0, 1 + r); if (rows.length < 60) rows.push([String(k + 1), pct(r, 2), P > 0 ? fmt(P * growth, cur) : `${+(growth).toFixed(6)}x`]); });
  if (vals.some((r) => r <= -1)) notes.push('A return of -100% or worse wipes out the investment, so the compound average is -100%.');
  const geo = growth > 0 ? Math.pow(growth, 1 / n) - 1 : -1;
  const sd = n > 1 ? Math.sqrt(vals.reduce((s, r) => s + (r - arith) ** 2, 0) / (n - 1)) : 0;
  if (n > 60) notes.push('The table shows the first 60 years.');
  const lines = [
    { id: 'arith', label: 'Arithmetic average', amount: +(arith * 100).toFixed(6), unit: '%', kind: 'info' },
    { id: 'geo', label: 'Geometric (compound) average', amount: +(geo * 100).toFixed(6), unit: '%', kind: 'info' },
    { id: 'cum', label: 'Cumulative return', amount: +((growth - 1) * 100).toFixed(6), unit: '%', kind: 'info' },
    { id: 'count', label: 'Number of returns', amount: n, unit: 'years', kind: 'info' },
    { id: 'sd', label: 'Standard deviation (sample)', amount: +(sd * 100).toFixed(6), unit: '%', kind: 'info' },
  ];
  if (P > 0) lines.push({ id: 'endValue', label: 'Ending value', amount: P * growth, kind: 'info' });
  return {
    headline: { label: 'Geometric average return', amount: +(geo * 100).toFixed(6), display: { amount: +(geo * 100).toFixed(4), unit: '%', digits: 4 } },
    currency: cur, gross: null, lines,
    summary: `Over ${n} ${n === 1 ? 'year' : 'years'} the compound (geometric) average is ${pct(geo, 2)} a year, against a simple (arithmetic) average of ${pct(arith, 2)}${P > 0 ? `; ${fmt(P, cur)} becomes ${fmt(P * growth, cur)}` : ''}.`,
    notes,
    table: { title: 'Value by year', columns: ['Year', 'Return', P > 0 ? 'Value' : 'Growth'], rows },
  };
}

function flowMode(v, cur) {
  const start = num(v.start); const end = num(v.end);
  const d0 = dayNum(v.startDate); const d1 = dayNum(v.endDate);
  if (!(start >= 0) || !Number.isFinite(start)) return empty(cur, 'Enter the starting value.');
  if (!Number.isFinite(d0) || !Number.isFinite(d1)) return empty(cur, 'Enter the start date and the end date.');
  if (d1 <= d0) return empty(cur, 'The end date must be after the start date.');
  if (!Number.isFinite(end) || end < 0) return empty(cur, 'Enter the ending value.');
  const { flows: allFlows, bad } = parseFlows(v.flows);
  const notes = [];
  if (bad.length) notes.push(`Ignored entries not in the form "YYYY-MM-DD amount": ${bad.slice(0, 3).join('; ')}${bad.length > 3 ? ' ...' : ''}.`);
  const flows = allFlows.slice(0, MAX_ITEMS);
  if (allFlows.length > MAX_ITEMS) notes.push(`Only the first ${MAX_ITEMS} cash flows are used.`);
  const outside = flows.filter((f) => f.day < d0 || f.day > d1);
  if (outside.length) return empty(cur, `Every deposit or withdrawal must fall between the start and end dates (check ${outside[0].date}).`);
  // investor's view: money put in is negative, money taken out (and the end value) is positive
  const cfs = [{ t: 0, v: -start }, ...flows.map((f) => ({ t: f.day - d0, v: -f.amount })), { t: d1 - d0, v: end }];
  const pos = cfs.some((c) => c.v > 0); const neg = cfs.some((c) => c.v < 0);
  if (!pos || !neg) return empty(cur, 'Money must both go in (starting value or deposits) and come out (withdrawals or ending value) to work out a return.');
  const r = xirr(cfs);
  const dep = flows.filter((f) => f.amount > 0).reduce((s, f) => s + f.amount, 0);
  const wd = -flows.filter((f) => f.amount < 0).reduce((s, f) => s + f.amount, 0);
  const gain = end + wd - start - dep;
  const years = (d1 - d0) / 365;
  let signs = 0; const nz = cfs.filter((c) => c.v !== 0).sort((a, b) => a.t - b.t);
  for (let i = 1; i < nz.length; i++) if (Math.sign(nz[i].v) !== Math.sign(nz[i - 1].v)) signs++;
  if (signs > 1) notes.push('Your cash flows change direction more than once, so more than one rate can fit; the rate shown is the one found nearest to 10%.');
  if (!Number.isFinite(r)) return { ...empty(cur, 'No return could be found for these figures. Check the amounts, signs and dates.'), notes };
  const period = Math.pow(1 + r, years) - 1;
  return {
    headline: { label: 'Money-weighted return (per year)', amount: +(r * 100).toFixed(6), display: { amount: +(r * 100).toFixed(4), unit: '%', digits: 4 } },
    currency: cur, gross: null,
    lines: [
      { id: 'annual', label: 'Money-weighted return a year', amount: +(r * 100).toFixed(6), unit: '%', kind: 'info' },
      { id: 'period', label: 'Return over the whole period', amount: +(period * 100).toFixed(6), unit: '%', kind: 'info' },
      { id: 'years', label: 'Length of period', amount: +years.toFixed(4), unit: 'years', kind: 'info' },
      { id: 'deposits', label: 'Total deposits', amount: dep, kind: 'info' },
      { id: 'withdrawals', label: 'Total withdrawals', amount: wd, kind: 'info' },
      { id: 'gain', label: 'Gain or loss in money', amount: gain, kind: 'info' },
    ],
    summary: `From ${fmt(start, cur)} to ${fmt(end, cur)}${flows.length ? ` with ${flows.length} deposit${flows.length === 1 ? '' : 's'} or withdrawal${flows.length === 1 ? '' : 's'}` : ''} over ${+years.toFixed(2)} years, your money-weighted return is ${pct(r, 2)} a year (${gain >= 0 ? 'gain' : 'loss'} of ${fmt(Math.abs(gain), cur)}).`,
    notes,
    table: { title: 'Cash flows', columns: ['Date', 'Amount', 'Type'], rows: [[String(v.startDate), fmt(start, cur), 'Starting value'], ...flows.slice(0, 58).sort((a, b) => a.day - b.day).map((f) => [f.date, fmt(Math.abs(f.amount), cur), f.amount >= 0 ? 'Deposit' : 'Withdrawal']), [String(v.endDate), fmt(end, cur), 'Ending value']] },
  };
}

export function calculate(v) {
  const cur = curOf(v.currency);
  return v.mode === 'flows' ? flowMode(v, cur) : listMode(v, cur);
}
