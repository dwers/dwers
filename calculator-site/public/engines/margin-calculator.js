// Margin calculator: profit margin, markup, cost and selling price from any two of them (cost and price, or one of them
// with a margin or markup percentage). Pure ES module, no imports.

const CURRENCIES = [
  { value: 'USD', label: 'US dollar ($)' }, { value: 'GBP', label: 'British pound (£)' }, { value: 'CAD', label: 'Canadian dollar (C$)' },
  { value: 'AUD', label: 'Australian dollar (A$)' }, { value: 'EUR', label: 'Euro (€)' }, { value: 'PKR', label: 'Pakistani rupee (Rs)' },
  { value: 'INR', label: 'Indian rupee (₹)' },
];
const LOC = { USD: 'en-US', GBP: 'en-GB', CAD: 'en-CA', AUD: 'en-AU', EUR: 'en-IE', PKR: 'en-PK', INR: 'en-IN' };
const curOf = (c) => (LOC[c] ? c : 'USD');
const fmt = (n, cur) => new Intl.NumberFormat(LOC[cur], { style: 'currency', currency: cur, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number.isFinite(n) ? n : 0);
const isBlank = (x) => x === '' || x === null || x === undefined || !Number.isFinite(Number(x));
const pc = (x) => `${+(x * 100).toFixed(2)}%`;

const MODES = [
  { value: 'cp', label: 'Cost and selling price' },
  { value: 'cm', label: 'Cost and margin %' },
  { value: 'ck', label: 'Cost and markup %' },
  { value: 'pm', label: 'Selling price and margin %' },
  { value: 'pk', label: 'Selling price and markup %' },
];

export const META = {
  id: 'margin-calculator',
  category: 'business',
  title: 'Margin Calculator: Profit Margin, Markup, Cost and Price',
  short: 'Margin and markup',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'Find profit margin, markup, cost or selling price from any two of them, and see why a 25% markup is only a 20% margin.',
  checked: '2026-12-31',
  sources: [
    { label: 'Toronto Metropolitan University (Ted Rogers School): Margins vs Markups', url: 'https://www.torontomu.ca/content/dam/tedrogersschool/success/resources/MKT100_MKT300_Margins_vs_Markups.pdf' },
    { label: 'AccountingCoach: Gross margin and markup', url: 'https://accountingcoach.com/blog/gross-margin-markup' },
    { label: 'Calculator.net Margin Calculator (independent check)', url: 'https://www.calculator.net/margin-calculator.html' },
  ],
  assumptions: [
    'Cost is the cost of the item to you (for example the purchase or production cost per unit), and price is what the customer pays before any sales tax or VAT.',
    'Margin here is gross margin on one item; it does not take off overheads such as rent or wages.',
    'A margin must be below 100%, and a markup above -100%; a negative figure means selling at a loss.',
  ],
  method: [
    'Profit = selling price - cost.',
    'Margin = profit / selling price.',
    'Markup = profit / cost.',
    'Price from cost and margin = cost / (1 - margin); price from cost and markup = cost x (1 + markup).',
    'Cost from price and margin = price x (1 - margin); cost from price and markup = price / (1 + markup).',
    'Converting: markup = margin / (1 - margin) and margin = markup / (1 + markup).',
  ],
  faq: [
    { q: 'What is the difference between margin and markup?', a: 'Both use the same profit, but margin divides it by the selling price and markup divides it by the cost. An item that costs $8 and sells for $10 has a $2 profit: a 20% margin but a 25% markup.' },
    { q: 'What markup do I need for a 30% margin?', a: 'Markup = margin / (1 - margin) = 0.30 / 0.70 = 42.86%. So mark the cost up by about 42.9% to keep 30% of the selling price.' },
    { q: 'Can a margin be 100% or more?', a: 'No. A 100% margin would mean the item cost nothing. Markup has no upper limit: a 300% markup is a 75% margin.' },
  ],
  guide: 'Margin and markup both describe the profit on an item, but they measure it against different numbers, and mixing them up is a common and costly pricing mistake. Margin is profit as a share of the selling price. Markup is profit as a share of the cost. For an item bought for $10 and sold for $15, the profit is $5, which is a 33.33% margin but a 50% markup.\n\nPick what you know: cost and price, or one of them with a margin or markup percentage. The calculator fills in the rest, including the profit per item and the matching percentage on the other basis.\n\nRetailers often think in markup because it starts from the cost they paid, while accounts and investors look at margin because it shows how much of each sale is kept. To hit a target margin, divide the cost by one minus the margin: a $40 item at a 20% target margin sells for $40 / 0.8 = $50, not $48.\n\nThese are gross figures for a single item. Overheads, discounts, returns and sales tax or VAT are not included, so your net profit margin will be lower.',
};

export const INPUTS = [
  { id: 'known', label: 'What you know', type: 'select', default: 'cp', main: true, options: MODES },
  { id: 'cost', label: 'Cost', type: 'money', default: 120, min: 0, step: 1 },
  { id: 'price', label: 'Selling price', type: 'money', default: 160, min: 0, step: 1, help: 'Price before sales tax or VAT.' },
  { id: 'margin', label: 'Margin', type: 'percent', default: 25, max: 99.99, step: 0.5, blank: true },
  { id: 'markup', label: 'Markup', type: 'percent', default: 33.33, step: 0.5, blank: true },
  { id: 'currency', label: 'Currency', type: 'select', default: 'USD', options: CURRENCIES, advanced: true },
];

export function solve(known, { cost, price, margin, markup }) {
  // margin and markup as fractions. Returns { cost, price } or { error }.
  switch (known) {
    case 'cm': if (margin >= 1) return { error: 'A margin must be below 100%.' }; return { cost, price: cost / (1 - margin) };
    case 'ck': if (markup <= -1) return { error: 'A markup must be above -100%.' }; return { cost, price: cost * (1 + markup) };
    case 'pm': if (margin >= 1) return { error: 'A margin must be below 100%.' }; return { price, cost: price * (1 - margin) };
    case 'pk': if (markup <= -1) return { error: 'A markup must be above -100%.' }; return { price, cost: price / (1 + markup) };
    default: return { cost, price };
  }
}

export function calculate(v) {
  const cur = curOf(v.currency);
  const known = MODES.some((m) => m.value === v.known) ? v.known : 'cp';
  const need = { cp: ['cost', 'price'], cm: ['cost', 'margin'], ck: ['cost', 'markup'], pm: ['price', 'margin'], pk: ['price', 'markup'] }[known];
  const names = { cost: 'the cost', price: 'the selling price', margin: 'the margin %', markup: 'the markup %' };
  const blank = (summary) => ({ headline: { label: known === 'cp' ? 'Profit margin' : known[0] === 'c' ? 'Selling price' : 'Cost', amount: 0, display: { text: '–' } }, currency: cur, gross: null, lines: [], summary, notes: [] });
  const missing = need.filter((k) => isBlank(v[k]) || (['cost', 'price'].includes(k) && Number(v[k]) <= 0));
  if (missing.length) return blank(`Enter ${missing.map((k) => names[k]).join(' and ')} (above zero for money amounts).`);

  const s = solve(known, { cost: Number(v.cost), price: Number(v.price), margin: Number(v.margin) / 100, markup: Number(v.markup) / 100 });
  if (s.error) return blank(s.error);
  const { cost, price } = s;
  const profit = price - cost;
  const margin = profit / price;
  const markup = profit / cost;
  const notes = [];
  if (profit < 0) notes.push('The selling price is below cost, so this item makes a loss.');
  if (known === 'cp' || known === 'cm' || known === 'pm') notes.push(`A ${pc(margin)} margin is the same as a ${pc(markup)} markup on cost.`);
  else notes.push(`A ${pc(markup)} markup on cost is the same as a ${pc(margin)} margin on price.`);

  let headline;
  if (known === 'cp') headline = { label: 'Profit margin', amount: profit, display: { amount: margin * 100, unit: '%', digits: 2 } };
  else if (known[0] === 'c') headline = { label: 'Selling price', amount: price };
  else headline = { label: 'Cost', amount: cost };

  return {
    headline,
    currency: cur,
    gross: null,
    lines: [
      { id: 'cost', label: 'Cost', amount: cost, kind: 'info' },
      { id: 'price', label: 'Selling price', amount: price, kind: 'info' },
      { id: 'profit', label: 'Profit per item', amount: profit, kind: 'info' },
      { id: 'margin', label: 'Margin (profit / price)', amount: margin * 100, kind: 'info', unit: '%' },
      { id: 'markup', label: 'Markup (profit / cost)', amount: markup * 100, kind: 'info', unit: '%' },
    ],
    summary: `Cost ${fmt(cost, cur)} and selling price ${fmt(price, cur)} give a profit of ${fmt(profit, cur)}: a ${pc(margin)} margin and a ${pc(markup)} markup.`,
    notes,
  };
}
