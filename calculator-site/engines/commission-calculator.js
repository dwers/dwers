// Commission calculator: flat-rate or tiered (up to 4 tiers, each rate applied only to the sales inside its tier) sales
// commission, plus an optional base salary for the same period. Pure ES module, no imports.

const CURRENCIES = [
  { value: 'USD', label: 'US dollar ($)' }, { value: 'GBP', label: 'British pound (£)' }, { value: 'CAD', label: 'Canadian dollar (C$)' },
  { value: 'AUD', label: 'Australian dollar (A$)' }, { value: 'EUR', label: 'Euro (€)' }, { value: 'PKR', label: 'Pakistani rupee (Rs)' },
  { value: 'INR', label: 'Indian rupee (₹)' },
];
const LOC = { USD: 'en-US', GBP: 'en-GB', CAD: 'en-CA', AUD: 'en-AU', EUR: 'en-IE', PKR: 'en-PK', INR: 'en-IN' };
const curOf = (c) => (LOC[c] ? c : 'USD');
const fmt = (n, cur) => new Intl.NumberFormat(LOC[cur], { style: 'currency', currency: cur, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number.isFinite(n) ? n : 0);
const num = (x) => (Number.isFinite(Number(x)) ? Number(x) : 0);
const isBlank = (x) => x === '' || x === null || x === undefined || !Number.isFinite(Number(x)) || Number(x) <= 0;
const pc = (x) => `${+x.toFixed(4)}%`;
const PERIODS = { month: { label: 'month', perYear: 12 }, quarter: { label: 'quarter', perYear: 4 }, year: { label: 'year', perYear: 1 }, week: { label: 'week', perYear: 52 } };

export const META = {
  id: 'commission-calculator',
  category: 'business',
  title: 'Commission Calculator: Flat Rate, Tiered Rates and Base Salary',
  short: 'Sales commission',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'Work out sales commission at a flat rate or up to four tiered rates, plus base salary, with the commission earned in each tier.',
  checked: '2026-12-31',
  sources: [
    { label: 'Calculator.net Commission Calculator (worked examples and tiered formula)', url: 'https://www.calculator.net/commission-calculator.html' },
    { label: 'Salary.com: How to administer tiered commission', url: 'https://www.salary.com/resources/how-to/administer-tiered-commission' },
    { label: 'Salesforce: Tiered commission structures', url: 'https://www.salesforce.com/blog/tiered-commission-structures/' },
  ],
  assumptions: [
    'Tiered rates are marginal: each rate applies only to the part of sales inside its tier, like tax brackets. Some plans instead pay one rate on all sales once a level is reached; this calculator does not model that.',
    'Sales, limits and base salary are all for the same period (for example a month).',
    'Commission is before tax, and before any draws, clawbacks or caps in your plan.',
  ],
  method: [
    'Flat rate: commission = sales x rate.',
    'Tiered: commission = tier 1 rate x sales up to the first limit + tier 2 rate x sales between the first and second limits + ... + the last rate x sales above the last limit.',
    'Total pay = base salary + commission; effective rate = commission / sales.',
  ],
  faq: [
    { q: 'How does tiered commission work?', a: 'Each rate covers one slice of sales. With 3% up to $20,000, 5% from $20,000 to $25,000 and 10% above, sales of $27,000 earn $600 + $250 + $200 = $1,050.' },
    { q: 'Is tiered commission the same as a bonus for hitting quota?', a: 'Not always. Marginal tiers pay the higher rate only on sales above each limit. Some plans instead switch every sale to the higher rate once you pass quota. Check which kind your plan uses.' },
    { q: 'Is commission taxed differently?', a: 'Commission is normally taxed as ordinary pay. In some countries employers withhold tax on it at a flat supplemental rate, but the final tax is settled when you file.' },
  ],
  guide: 'Commission rewards sales. With a flat rate, you earn the same percentage on every sale: $500,000 in sales at 3% pays $15,000. Enter a base salary as well if your plan pays one, using the same period as your sales.\n\nTiered plans pay more as sales grow. This calculator treats tiers like tax brackets, so each rate only applies to the slice of sales inside its tier. Enter the upper limit of each tier and its rate. Leave a limit empty to make that tier the last one, and its rate then covers everything above the previous limit. You can set up to four tiers; the fourth rate covers sales above the third limit.\n\nThe results show your commission, your total pay with base salary, your effective commission rate and a tier-by-tier breakdown, so you can see how much each extra sale is worth at the margin. Pick the period your figures cover to also see a yearly equivalent.\n\nPlans vary. Some pay the higher rate on all sales once a target is reached, some cap commission, and some deduct draws or returns. Check your own plan document for these rules.',
};

export const INPUTS = [
  { id: 'sales', label: 'Sales', type: 'money', default: 27000, min: 0, step: 100, main: true },
  { id: 'base', label: 'Base salary for the same period', type: 'money', default: 0, min: 0, step: 100 },
  { id: 'period', label: 'Period', type: 'select', default: 'month', options: [{ value: 'month', label: 'Month' }, { value: 'quarter', label: 'Quarter' }, { value: 'year', label: 'Year' }, { value: 'week', label: 'Week' }] },
  { id: 'structure', label: 'Commission type', type: 'select', default: 'flat', options: [{ value: 'flat', label: 'Flat rate' }, { value: 'tiered', label: 'Tiered rates' }] },
  { id: 'rate', label: 'Flat commission rate', type: 'percent', default: 5, min: 0, max: 100, step: 0.25 },
  { id: 'limit1', label: 'Tier 1 up to', type: 'money', default: 20000, min: 0, step: 1000 },
  { id: 'rate1', label: 'Tier 1 rate', type: 'percent', default: 3, min: 0, max: 100, step: 0.25 },
  { id: 'limit2', label: 'Tier 2 up to', type: 'money', default: 25000, min: 0, step: 1000, help: 'Leave empty if tier 2 is the last tier.' },
  { id: 'rate2', label: 'Tier 2 rate', type: 'percent', default: 5, min: 0, max: 100, step: 0.25 },
  { id: 'limit3', label: 'Tier 3 up to', type: 'money', default: 50000, min: 0, step: 1000, help: 'Leave empty if tier 3 is the last tier.' },
  { id: 'rate3', label: 'Tier 3 rate', type: 'percent', default: 10, min: 0, max: 100, step: 0.25 },
  { id: 'rate4', label: 'Tier 4 rate (above tier 3)', type: 'percent', default: 12, min: 0, max: 100, step: 0.25 },
  { id: 'currency', label: 'Currency', type: 'select', default: 'USD', options: CURRENCIES, advanced: true },
];

// tiers: [{ upTo: number|Infinity, rate: fraction }], limits increasing. Returns per-tier slices.
export function tieredCommission(sales, tiers) {
  let from = 0;
  const out = [];
  for (const t of tiers) {
    const amt = Math.max(0, Math.min(sales, t.upTo) - from);
    out.push({ from, to: t.upTo, rate: t.rate, sales: amt, commission: amt * t.rate });
    from = t.upTo;
    if (from === Infinity) break;
  }
  return out;
}

export function calculate(v) {
  const cur = curOf(v.currency);
  const sales = num(v.sales);
  const base = Math.max(0, num(v.base));
  const period = PERIODS[v.period] ? v.period : 'month';
  const P = PERIODS[period];
  const tiered = v.structure === 'tiered';
  const blank = (summary) => ({ headline: { label: 'Total pay', amount: 0, display: { text: '–' } }, currency: cur, gross: null, lines: [], summary, notes: [] });
  if (!(sales >= 0) || v.sales === '' || v.sales === undefined || v.sales === null) return blank('Enter your sales for the period.');
  if (sales < 0) return blank('Sales cannot be negative.');

  const notes = [];
  let commission = 0;
  let table;
  let slices = [];
  if (!tiered) {
    commission = sales * Math.max(0, num(v.rate)) / 100;
  } else {
    const tiers = [];
    const lims = [v.limit1, v.limit2, v.limit3];
    const rates = [v.rate1, v.rate2, v.rate3, v.rate4].map((r) => Math.max(0, num(r)) / 100);
    let prev = 0;
    for (let i = 0; i < 4; i++) {
      if (i === 3 || isBlank(lims[i])) { tiers.push({ upTo: Infinity, rate: rates[i] }); break; }
      const L = Number(lims[i]);
      if (L <= prev) return blank(`Each tier limit must be higher than the one before (tier ${i + 1} limit is not above ${fmt(prev, cur)}).`);
      tiers.push({ upTo: L, rate: rates[i] }); prev = L;
    }
    slices = tieredCommission(sales, tiers);
    commission = slices.reduce((a, s) => a + s.commission, 0);
    table = {
      title: 'Commission by tier',
      columns: ['Tier', 'Sales range', 'Rate', 'Sales in tier', 'Commission'],
      rows: slices.map((s, i) => [String(i + 1), s.to === Infinity ? `Over ${fmt(s.from, cur)}` : `${fmt(s.from, cur)} – ${fmt(s.to, cur)}`, pc(s.rate * 100), fmt(s.sales, cur), fmt(s.commission, cur)]),
    };
    const active = slices.filter((s) => s.sales > 0).pop() || slices[0];
    notes.push(`Each extra ${fmt(100, cur)} of sales now earns ${fmt(100 * active.rate, cur)} (tier ${slices.indexOf(active) + 1} rate).`);
    if (tiers.length === 1) notes.push('No tier limits entered, so the tier 1 rate applies to all sales.');
  }
  const total = base + commission;
  const eff = sales > 0 ? commission / sales : 0;
  const lines = [
    { id: 'base', label: 'Base salary', amount: base, kind: 'other' },
    { id: 'commission', label: tiered ? 'Commission (tiered)' : 'Commission', amount: commission, kind: 'other' },
    { id: 'effective', label: 'Effective commission rate', amount: eff * 100, kind: 'info', unit: '%' },
    { id: 'yearly', label: `Total pay over a year (${P.perYear} x this ${P.label})`, amount: total * P.perYear, kind: 'info' },
  ];
  if (period === 'year') lines.pop();
  if (sales === 0) notes.push('With no sales, pay is the base salary only.');
  return {
    headline: { label: `Total pay this ${P.label}`, amount: total },
    currency: cur,
    gross: null,
    lines,
    summary: `Sales of ${fmt(sales, cur)} earn ${fmt(commission, cur)} in commission (${+(eff * 100).toFixed(2)}% overall)${base > 0 ? `, which with a base salary of ${fmt(base, cur)} makes ${fmt(total, cur)}` : ''} this ${P.label}.`,
    notes,
    table,
  };
}
