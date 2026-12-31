// Break-even calculator: break-even units and sales from fixed costs, price and variable cost per unit; units for a
// target profit (optionally after tax); contribution margin; profit and margin of safety at an expected volume.
// Pure ES module, no imports.

const CURRENCIES = [
  { value: 'USD', label: 'US dollar ($)' }, { value: 'GBP', label: 'British pound (£)' }, { value: 'CAD', label: 'Canadian dollar (C$)' },
  { value: 'AUD', label: 'Australian dollar (A$)' }, { value: 'EUR', label: 'Euro (€)' }, { value: 'PKR', label: 'Pakistani rupee (Rs)' },
  { value: 'INR', label: 'Indian rupee (₹)' },
];
const LOC = { USD: 'en-US', GBP: 'en-GB', CAD: 'en-CA', AUD: 'en-AU', EUR: 'en-IE', PKR: 'en-PK', INR: 'en-IN' };
const curOf = (c) => (LOC[c] ? c : 'USD');
const fmt = (n, cur) => new Intl.NumberFormat(LOC[cur], { style: 'currency', currency: cur, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number.isFinite(n) ? n : 0);
const num = (x) => (Number.isFinite(Number(x)) ? Number(x) : 0);
const nf = (n, d = 2) => new Intl.NumberFormat('en-US', { maximumFractionDigits: d }).format(n);
const upUnits = (u) => Math.max(0, Math.ceil(u - 1e-9));

export const META = {
  id: 'break-even-calculator',
  category: 'business',
  title: 'Break-Even Calculator: Units, Sales and Target Profit',
  short: 'Break-even point',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'Find the break-even point in units and sales, the units needed for a target profit, and the contribution margin per unit.',
  checked: '2026-12-31',
  sources: [
    { label: 'OpenStax Principles of Managerial Accounting, 3.2 Calculate a break-even point in units and dollars', url: 'https://openstax.org/books/principles-managerial-accounting/pages/3-2-calculate-a-break-even-point-in-units-and-dollars' },
  ],
  assumptions: [
    'Price and variable cost per unit stay the same at every volume, and fixed costs do not change within the range of sales considered.',
    'Every unit made is sold; there is one product (or a fixed sales mix treated as one average unit).',
    'Whole units: the break-even and target units are rounded up to the next whole unit, since part of a unit cannot be sold.',
    'For an after-tax target, profit before tax = after-tax target / (1 - tax rate).',
  ],
  method: [
    'Contribution margin per unit = price - variable cost per unit.',
    'Contribution margin ratio = contribution margin per unit / price.',
    'Break-even units = fixed costs / contribution margin per unit.',
    'Break-even sales = fixed costs / contribution margin ratio (= break-even units x price).',
    'Units for a target profit = (fixed costs + target profit before tax) / contribution margin per unit.',
    'Profit at a volume = units x contribution margin per unit - fixed costs; margin of safety = expected sales - break-even sales.',
  ],
  faq: [
    { q: 'What is contribution margin?', a: 'It is what each unit leaves after its own variable costs, to pay fixed costs and then make profit. A $100 item with $20 of variable cost has an $80 contribution margin, or 80% of the price.' },
    { q: 'What if my price is below my variable cost?', a: 'Then every sale loses money before fixed costs are even counted, so there is no break-even point. Raise the price or cut the variable cost per unit.' },
    { q: 'What counts as a fixed cost?', a: 'Costs that do not change with how much you sell in the period, such as rent, salaries, insurance and loan payments. Materials, sales commissions and shipping per order are variable costs.' },
  ],
  guide: "The break-even point is the sales level at which revenue exactly covers costs, so profit is zero. Below it you make a loss; above it, each extra sale adds profit. Enter your fixed costs for a period (for example a month), the selling price per unit and the variable cost per unit.\n\nThe key figure is the contribution margin: price minus variable cost. It is what each unit contributes towards fixed costs. Divide fixed costs by it to get break-even units. A birdbath that sells for $100 and costs $20 to make contributes $80, so $18,000 of monthly fixed costs needs 225 sales, or $22,500 of revenue, to break even.\n\nAdd a target profit to see how many units you need to reach it. If your target is after tax, enter your tax rate too, and the calculator grosses the target up first. Enter expected unit sales to see the profit or loss at that volume and your margin of safety, which is how far sales could fall before you start losing money.\n\nBreak-even analysis is a simple model. Real prices may fall with discounts, variable costs may change with volume, and fixed costs can step up when you grow, so recheck the numbers when those change.",
};

export const INPUTS = [
  { id: 'fixed', label: 'Fixed costs', type: 'money', default: 18000, min: 0, step: 100, main: true, help: 'For the period, e.g. a month: rent, salaries, insurance.' },
  { id: 'price', label: 'Selling price per unit', type: 'money', default: 100, min: 0, step: 1, required: true },
  { id: 'variable', label: 'Variable cost per unit', type: 'money', default: 20, min: 0, step: 1, help: 'Materials, direct labour, commission per unit.' },
  { id: 'target', label: 'Target profit', type: 'money', default: 16000, min: 0, step: 100 },
  { id: 'taxRate', label: 'Tax rate (if target is after tax)', type: 'percent', default: 0, min: 0, max: 99, step: 1, advanced: true, help: 'Leave at 0 if the target profit is before tax.' },
  { id: 'units', label: 'Expected units sold', type: 'number', default: 300, min: 0, step: 1, blank: true, advanced: true },
  { id: 'currency', label: 'Currency', type: 'select', default: 'USD', options: CURRENCIES, advanced: true },
];

export function calculate(v) {
  const cur = curOf(v.currency);
  const fixed = num(v.fixed);
  const price = num(v.price);
  const variable = Math.max(0, num(v.variable));
  const target = Math.max(0, num(v.target));
  const tax = Math.min(0.99, Math.max(0, num(v.taxRate) / 100));
  const unitsIn = v.units === '' || v.units === null || v.units === undefined ? null : Math.max(0, num(v.units));
  const blank = (summary, lines = []) => ({ headline: { label: 'Break-even point', amount: 0, display: { text: '–' } }, currency: cur, gross: null, lines, summary, notes: [] });
  if (v.fixed === '' || v.fixed === undefined || v.fixed === null || fixed < 0) return blank('Enter your fixed costs for the period.');
  if (!(price > 0)) return blank('Enter the selling price per unit.');
  const cm = price - variable;
  const cmr = cm / price;
  if (!(cm > 0)) return blank(`The price (${fmt(price, cur)}) does not cover the variable cost (${fmt(variable, cur)}), so every sale loses money and there is no break-even point.`, [{ id: 'cm', label: 'Contribution margin per unit', amount: cm, kind: 'info' }]);

  const beUnits = fixed / cm;
  const beSales = fixed / cmr;
  const preTax = target / (1 - tax);
  const tUnits = (fixed + preTax) / cm;
  const notes = [];
  const lines = [
    { id: 'cm', label: 'Contribution margin per unit', amount: cm, kind: 'info' },
    { id: 'cmr', label: 'Contribution margin ratio', amount: cmr * 100, kind: 'info', unit: '%' },
    { id: 'beUnits', label: 'Break-even units (exact)', amount: beUnits, kind: 'info', unit: 'units' },
    { id: 'beSales', label: 'Break-even sales', amount: beSales, kind: 'info' },
  ];
  if (target > 0) {
    if (tax > 0) lines.push({ id: 'preTax', label: 'Profit needed before tax', amount: preTax, kind: 'info' });
    lines.push({ id: 'tUnits', label: 'Units for the target profit', amount: upUnits(tUnits), kind: 'info', unit: 'units' });
    lines.push({ id: 'tSales', label: 'Sales for the target profit', amount: tUnits * price, kind: 'info' });
    if (Math.abs(tUnits - Math.round(tUnits)) > 1e-9) notes.push(`Exactly ${nf(tUnits)} units reach the target, so ${nf(upUnits(tUnits), 0)} whole units are needed.`);
  }
  if (unitsIn !== null) {
    const profit = unitsIn * cm - fixed;
    const sales = unitsIn * price;
    lines.push({ id: 'profitAt', label: `Profit at ${nf(unitsIn)} units`, amount: profit, kind: 'info' });
    lines.push({ id: 'safety', label: 'Margin of safety (sales above break-even)', amount: sales - beSales, kind: 'info' });
    if (sales > 0) lines.push({ id: 'safetyPct', label: 'Margin of safety ratio', amount: (sales - beSales) / sales * 100, kind: 'info', unit: '%' });
    if (profit < 0) notes.push(`At ${nf(unitsIn)} units you make a loss of ${fmt(-profit, cur)}.`);
  }
  if (Math.abs(beUnits - Math.round(beUnits)) > 1e-9) notes.push(`Break-even is ${nf(beUnits)} units, so you need to sell ${nf(upUnits(beUnits), 0)} whole units to cover fixed costs.`);
  if (fixed === 0) notes.push('With no fixed costs, every sale makes a profit from the first unit.');

  // Table: profit at volumes around break-even.
  const step = Math.max(1, Math.ceil(Math.max(beUnits, tUnits || 0, unitsIn || 0) / 8));
  const rows = [];
  for (let i = 0; i <= 10; i++) { const u = i * step; rows.push([nf(u, 0), fmt(u * price, cur), fmt(u * variable + fixed, cur), fmt(u * cm - fixed, cur)]); }

  return {
    headline: { label: 'Break-even point', amount: beSales, display: { amount: upUnits(beUnits), unit: upUnits(beUnits) === 1 ? 'unit' : 'units', digits: 0 } },
    currency: cur,
    gross: null,
    lines,
    summary: `With fixed costs of ${fmt(fixed, cur)} and a contribution margin of ${fmt(cm, cur)} a unit (${+(cmr * 100).toFixed(2)}%), you break even at ${nf(beUnits)} units, or ${fmt(beSales, cur)} of sales${target > 0 ? `; a profit of ${fmt(target, cur)}${tax > 0 ? ' after tax' : ''} needs ${nf(upUnits(tUnits), 0)} units` : ''}.`,
    notes,
    table: { title: 'Profit at different sales volumes', columns: ['Units', 'Revenue', 'Total costs', 'Profit'], rows },
  };
}
