// IRR calculator: internal rate of return and net present value of yearly cash flows typed as a list
// (year 0 first). IRR by Newton's method from a 10% guess, with a bracket-and-bisection fallback; every IRR found
// between -99% and 1,000% is listed when the flows change sign more than once. Pure ES module, no imports.

const CURRENCIES = [
  { value: 'USD', label: 'US dollar ($)' }, { value: 'GBP', label: 'British pound (£)' }, { value: 'CAD', label: 'Canadian dollar (C$)' },
  { value: 'AUD', label: 'Australian dollar (A$)' }, { value: 'EUR', label: 'Euro (€)' }, { value: 'PKR', label: 'Pakistani rupee (Rs)' },
  { value: 'INR', label: 'Indian rupee (₹)' },
];
const LOC = { USD: 'en-US', GBP: 'en-GB', CAD: 'en-CA', AUD: 'en-AU', EUR: 'en-IE', PKR: 'en-PK', INR: 'en-IN' };
const curOf = (c) => (LOC[c] ? c : 'USD');
const fmt = (n, cur) => new Intl.NumberFormat(LOC[cur], { style: 'currency', currency: cur, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number.isFinite(n) ? n : 0);
const pct = (r, dg = 2) => { let x = r * 100; if (Math.abs(x) < 0.5 * Math.pow(10, -dg)) x = 0; return new Intl.NumberFormat('en-US', { minimumFractionDigits: dg, maximumFractionDigits: dg }).format(x) + '%'; };
const isBlank = (x) => x === '' || x === null || x === undefined || (typeof x === 'string' && x.trim() === '');

const MAX_FLOWS = 101; // year 0 to year 100
const SCAN_LO = -0.99;
const SCAN_HI = 10; // 1,000%

export const META = {
  id: 'irr-calculator',
  category: 'savings-and-investing',
  title: 'IRR Calculator: Internal Rate of Return and NPV',
  short: 'IRR and NPV',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Find the internal rate of return (IRR) and net present value (NPV) of yearly cash flows, with a warning when there could be more than one IRR.',
  checked: '2026-12-31',
  sources: [
    { label: 'Microsoft Support: IRR function (definition, worked example of a business costing $70,000, results -2.1%, 8.7% and -44.4%)', url: 'https://support.microsoft.com/en-gb/office/irr-function-64925eaa-9988-495b-b290-3ad0c163c1bc' },
    { label: 'Microsoft Support: NPV function (worked examples $1,188.44, $1,922.06 and -$3,749.47)', url: 'https://support.microsoft.com/en-us/office/npv-function-8672cb67-2576-4d07-b67b-ac28acf2a568' },
    { label: 'Calculator.net: IRR Calculator (example $40,000 then $10,000, $20,000, $30,000 gives 19.438%; alternating signs can give more than one IRR)', url: 'https://www.calculator.net/irr-calculator.html' },
  ],
  assumptions: [
    'The first number is the cash flow today (year 0) and is not discounted; each following number is one year later. Money paid out is negative, money received is positive.',
    'Cash flows are taken to happen once a year, at the same point in each year.',
    'The IRR shown is the one found by Newton\'s method starting from a 10% guess (as spreadsheets do by default); if that fails, the rate is found by bisection between -99% and 1,000%.',
    'When the flows change sign more than once there can be several IRRs, or none; all those found between -99% and 1,000% are listed.',
    'Up to 101 cash flows (year 0 to year 100) are used.',
  ],
  method: [
    'NPV = sum of each cash flow / (1 + discount rate) ^ year, with year 0 for the first flow.',
    'The IRR is the rate that makes the NPV exactly zero.',
    'Newton\'s method starts at 10% and repeats r = r - NPV(r) / NPV\'(r) until the change is below 0.0000000001 (up to 100 steps).',
    'If Newton\'s method does not settle, the calculator scans -99% to 1,000% for a change in the sign of the NPV and halves that interval until the rate is pinned down.',
  ],
  faq: [
    { q: 'What does the IRR tell me?', a: 'It is the yearly return the project earns on the money tied up in it. If the IRR is higher than the return you need (your cost of borrowing or what you could earn elsewhere), the NPV at that rate is positive and the project adds value.' },
    { q: 'Why does my spreadsheet give a different NPV?', a: 'The spreadsheet NPV function treats its first value as one year away. This calculator treats the first value as today, like adding the year-0 cost outside the function, which is how most textbooks define NPV. To match a spreadsheet that discounts every value, start your list with 0.' },
    { q: 'Why can there be more than one IRR?', a: 'If the cash flows switch from negative to positive and back again (for example a big clean-up cost at the end), the NPV can cross zero more than once, so two or more rates give an NPV of zero. In that case judge the project by its NPV at your own discount rate.' },
    { q: 'Can the IRR be negative?', a: 'Yes. If the money you get back adds up to less than you put in, the IRR is below zero. If they add up to exactly the same, the IRR is 0%.' },
  ],
  guide: 'The internal rate of return is the discount rate at which a series of cash flows is worth exactly nothing today: the present value of the money coming in equals the present value of the money going out. It works like an interest rate earned on the money you have tied up in the project, so it lets you compare projects of different sizes and lengths.\n\nType your cash flows in order, starting with today. Money you pay out is negative and money you receive is positive. For a business that costs 70,000 and then earns 12,000, 15,000, 18,000, 21,000 and 26,000 over five years, type -70000, 12000, 15000, 18000, 21000, 26000. The IRR is about 8.7%. Use 0 for a year with no cash flow.\n\nThe net present value uses your own discount rate instead, usually the return you could get elsewhere or your cost of borrowing. A positive NPV means the project beats that return; a negative one means it falls short. The table shows how much each year\'s flow is worth today.\n\nThere is no formula for the IRR, so it is found by trial: Newton\'s method from a 10% starting guess, and a slower but sure bisection search if that fails. When the flows change sign more than once, for example a final clean-up or decommissioning cost, there may be two or more IRRs, or none at all. The calculator lists every one it finds between -99% and 1,000% and warns you; in that case rely on the NPV.',
};

export const INPUTS = [
  { id: 'flows', label: 'Cash flows, year 0 first', type: 'text', default: '-70000, 12000, 15000, 18000, 21000, 26000', placeholder: 'e.g. -70000, 12000, 15000, 18000, 21000, 26000', main: true, help: 'Paid out is negative. Separate with commas, spaces or new lines; no thousands separators.' },
  { id: 'rate', label: 'Discount rate for NPV', type: 'percent', default: 8, min: -99, max: 1000, step: 0.1 },
  { id: 'currency', label: 'Currency', type: 'select', default: 'USD', options: CURRENCIES, advanced: true },
];

const npv = (r, c) => { let s = 0; const b = 1 + r; let d = 1; for (let t = 0; t < c.length; t++) { s += c[t] / d; d *= b; } return s; };
const dnpv = (r, c) => { let s = 0; const b = 1 + r; for (let t = 1; t < c.length; t++) s -= t * c[t] / Math.pow(b, t + 1); return s; };

function newton(c, scale) {
  let r = 0.1;
  for (let i = 0; i < 100; i++) {
    const f = npv(r, c); const d = dnpv(r, c);
    if (!Number.isFinite(f) || !Number.isFinite(d) || d === 0) return null;
    let nr = r - f / d;
    if (!Number.isFinite(nr)) return null;
    if (nr <= -1) nr = (r - 1) / 2; // stay above -100%
    if (Math.abs(nr - r) < 1e-10) { const fv = npv(nr, c); return Number.isFinite(fv) && Math.abs(fv) <= scale * 1e-7 ? nr : null; }
    r = nr;
  }
  return null;
}

function bisect(c, a, b) {
  let fa = npv(a, c);
  for (let i = 0; i < 200; i++) {
    const m = (a + b) / 2; const fm = npv(m, c);
    if (fm === 0) return m;
    if (fa * fm < 0) b = m; else { a = m; fa = fm; }
    if (b - a < 1e-13) break;
  }
  return (a + b) / 2;
}

// All roots between -99% and 1,000%, scanning on a log scale of (1 + r) so rates near -100% are covered well.
function allRoots(c) {
  const n = 4000; const x0 = Math.log(1 + SCAN_LO); const x1 = Math.log(1 + SCAN_HI);
  const out = []; let pr = SCAN_LO; let pf = npv(pr, c);
  for (let i = 1; i <= n; i++) {
    const r = Math.exp(x0 + (x1 - x0) * i / n) - 1; const f = npv(r, c);
    if (pf === 0) out.push(pr); else if (pf * f < 0) out.push(bisect(c, pr, r));
    pr = r; pf = f;
  }
  if (pf === 0) out.push(pr);
  return out;
}

function parse(text) {
  const toks = String(text).replace(/[$£€₹]|Rs\.?|C\$|A\$/g, ' ').split(/[,;\s]+/).filter((s) => s !== '');
  const out = [];
  for (const t of toks) {
    if (!/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(t)) return { error: `"${t.slice(0, 20)}" is not a number. Type plain numbers such as -70000, 12000 with no thousands separators.` };
    out.push(Number(t));
  }
  return { flows: out };
}

const empty = (summary, cur, lines = [], notes = []) => ({ headline: { label: 'IRR', amount: 0, display: { text: '–' } }, currency: cur, gross: null, lines, summary, notes });

export function calculate(v) {
  const cur = curOf(v.currency);
  if (isBlank(v.flows)) return empty('Type your cash flows, starting with today\'s (year 0), to work out the IRR.', cur);
  const p = parse(v.flows);
  if (p.error) return empty(p.error, cur);
  const notes = [];
  let c = p.flows;
  if (c.length > MAX_FLOWS) { notes.push(`Only the first ${MAX_FLOWS} cash flows (year 0 to year ${MAX_FLOWS - 1}) were used.`); c = c.slice(0, MAX_FLOWS); }
  if (c.length < 2) return empty('Type at least two cash flows: one for today and at least one for a later year.', cur);
  if (c.some((x) => !Number.isFinite(x) || Math.abs(x) > 1e15)) return empty('A cash flow is too large. Keep each one below 1,000,000,000,000,000.', cur);
  let rate = Number(v.rate);
  if (isBlank(v.rate) || !Number.isFinite(rate)) rate = 0;
  if (rate <= -99.99) { notes.push('The discount rate must be above -100%, so 0% was used.'); rate = 0; }
  const r = rate / 100;
  const npvAt = npv(r, c);
  const inflow = c.filter((x) => x > 0).reduce((a, b) => a + b, 0);
  const outflow = c.filter((x) => x < 0).reduce((a, b) => a - b, 0);
  const net = inflow - outflow;
  const signs = c.filter((x) => x !== 0).map(Math.sign);
  let changes = 0; for (let i = 1; i < signs.length; i++) if (signs[i] !== signs[i - 1]) changes++;
  const lines = [
    { id: 'npv', label: `NPV at ${pct(r, 2)}`, amount: npvAt, kind: 'info' },
    { id: 'in', label: 'Total received', amount: inflow, kind: 'info' },
    { id: 'out', label: 'Total paid out', amount: outflow, kind: 'info' },
    { id: 'net', label: 'Net cash (no discounting)', amount: net, kind: 'info' },
    { id: 'years', label: 'Years after today', amount: c.length - 1, kind: 'info', unit: c.length - 1 === 1 ? 'year' : 'years' },
  ];
  const rows = [];
  let cum = 0;
  for (let t = 0; t < c.length && t <= 60; t++) { const df = Math.pow(1 + r, -t); const pv = c[t] * df; cum += pv; rows.push([String(t), fmt(c[t], cur), df.toFixed(4), fmt(pv, cur), fmt(cum, cur)]); }
  if (c.length > 61) notes.push('The table shows years 0 to 60 only.');
  const table = { title: `Present value at ${pct(r, 2)}`, columns: ['Year', 'Cash flow', 'Discount factor', 'Present value', 'Running NPV'], rows };
  if (inflow === 0 || outflow === 0) {
    return { ...empty(`There is no IRR because the cash flows need at least one negative (paid out) and one positive (received) amount. NPV at ${pct(r, 2)}: ${fmt(npvAt, cur)}.`, cur, lines, notes), table };
  }
  const scale = c.reduce((a, b) => a + Math.abs(b), 0);
  let irr = newton(c, scale);
  const roots = allRoots(c);
  let how = 'Newton';
  if (irr === null) {
    how = 'bisection';
    if (roots.length) irr = roots.reduce((best, x) => (Math.abs(x - 0.1) < Math.abs(best - 0.1) ? x : best), roots[0]);
  }
  if (changes > 1) {
    const others = roots.filter((x) => irr === null || Math.abs(x - irr) > 1e-7);
    notes.unshift(`The cash flows change sign ${changes} times, so there may be more than one IRR, or none.` + (roots.length > 1 ? ` Rates that give an NPV of zero: ${roots.slice(0, 6).map((x) => pct(x, 2)).join(', ')}.` : others.length ? ` Another rate that gives an NPV of zero: ${pct(others[0], 2)}.` : '') + ' Judge the project by its NPV.');
  }
  if (irr === null) {
    return { ...empty(`No IRR was found between -99% and 1,000% for these cash flows. NPV at ${pct(r, 2)}: ${fmt(npvAt, cur)}.`, cur, lines, notes), table };
  }
  if (Math.abs(irr) < 1e-12) irr = 0;
  if (how === 'bisection') notes.push('Newton\'s method did not settle from a 10% guess, so the IRR was found by bisection.');
  lines.splice(0, 0, { id: 'irr', label: 'Internal rate of return', amount: irr * 100, kind: 'info', unit: '%' });
  const verdict = npvAt > 0 ? 'beats' : npvAt < 0 ? 'falls short of' : 'exactly matches';
  return {
    headline: { label: 'IRR', amount: irr * 100, display: { amount: irr * 100, unit: '%', digits: 2 } },
    currency: cur,
    gross: null,
    lines,
    summary: `These cash flows have an IRR of ${pct(irr, 2)} a year. With a discount rate of ${pct(r, 2)} the NPV is ${fmt(npvAt, cur)}, so the project ${verdict} that return.`,
    notes,
    table,
  };
}
