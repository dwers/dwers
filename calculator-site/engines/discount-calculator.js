// Discount calculator: sale price from a price and % off (with an optional extra % off taken from the already reduced
// price), or the % off from an original and a sale price; optional sales tax on the price you pay. Pure ES module.

const CURRENCIES = [
  { value: 'USD', label: 'US dollar ($)' }, { value: 'GBP', label: 'British pound (£)' }, { value: 'CAD', label: 'Canadian dollar (C$)' },
  { value: 'AUD', label: 'Australian dollar (A$)' }, { value: 'EUR', label: 'Euro (€)' }, { value: 'PKR', label: 'Pakistani rupee (Rs)' },
  { value: 'INR', label: 'Indian rupee (₹)' },
];
const LOC = { USD: 'en-US', GBP: 'en-GB', CAD: 'en-CA', AUD: 'en-AU', EUR: 'en-IE', PKR: 'en-PK', INR: 'en-IN' };
const curOf = (c) => (LOC[c] ? c : 'USD');
const fmt = (n, cur) => new Intl.NumberFormat(LOC[cur], { style: 'currency', currency: cur, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number.isFinite(n) ? n : 0);
const readNum = (x) => {
  if (x === '' || x === null || x === undefined || typeof x === 'boolean') return NaN;
  if (typeof x === 'number') return x;
  const s = String(x).trim().replace(/[,\s%]/g, '');
  return s ? Number(s) : NaN;
};
const pc = (x) => `${new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(x)}%`;
const rate = (x) => { const n = readNum(x); return Number.isFinite(n) && n > 0 ? n : 0; };

const dash = (label, msg, cur) => ({ headline: { label, amount: 0, display: { text: '–' } }, currency: cur, gross: null, lines: [], summary: msg, notes: [] });

export const META = {
  id: 'discount-calculator',
  category: 'everyday',
  title: 'Discount Calculator: Sale Price, % Off and Extra % Off',
  short: 'Discount calculator',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'Find the sale price and savings from a percentage off, the percent off between two prices, stacked extra discounts and the price with sales tax.',
  checked: '2026-12-31',
  sources: [
    { label: 'CalculatorSoup: Discount Calculator (formulas and worked examples)', url: 'https://www.calculatorsoup.com/calculators/financial/discount-calculator.php' },
    { label: 'calculate.co.nz: Discount Stacking Calculator ($100, 20% then 10% off = $72, 28% in total)', url: 'https://www.calculate.co.nz/discount-stacking-calculator.php' },
  ],
  assumptions: [
    'An extra % off is taken from the already reduced price, the way shops apply "an extra 10% off sale prices". Two discounts are never simply added.',
    'Sales tax is added to the price you pay after all discounts. Where prices already include tax (VAT or GST in many countries), leave the tax at 0.',
    'Prices are not rounded to the cent along the way; shops may round each step, which can move the final price by a cent.',
  ],
  method: [
    'Sale price = price x (1 − discount ÷ 100), then x (1 − extra discount ÷ 100) if there is one.',
    'Total discount = 1 − (1 − first) x (1 − extra), shown as a percent; savings = price − sale price.',
    'Percent off from two prices = (original − sale) ÷ original x 100.',
    'Price with tax = sale price x (1 + tax rate ÷ 100).',
  ],
  faq: [
    { q: 'Is 20% off plus an extra 10% off the same as 30% off?', a: 'No. The extra 10% comes off the already reduced price, so $100 becomes $80 and then $72. That is 28% off in total, not 30%.' },
    { q: 'Does the order of two discounts matter?', a: 'Not for percentages: 10% then 20% gives the same price as 20% then 10%. It does matter when one discount is a fixed amount, such as $10 off.' },
    { q: 'How do I find the original price from a sale price?', a: 'Divide the sale price by 1 minus the discount. A $40 item at 20% off was originally $40 ÷ 0.8 = $50.' },
  ],
  guide: 'A percentage discount takes a share off the price. Multiply the price by the discount and divide by 100 to get the saving, then subtract it: $120 at 25% off saves $30, so you pay $90. Or multiply by 1 minus the rate: $120 x 0.75 = $90.\n\nWhen a shop offers an extra percentage off sale prices, the second discount works on the reduced price, not the original one. A $100 item at 20% off is $80, and an extra 10% off that is $72. The two discounts together are 28%, a little less than the 30% you get by adding them. The calculator shows this combined rate so you can compare offers.\n\nTo see how big a discount really is, switch to "Percent off from two prices" and enter the original and the sale price. A lamp cut from $165.99 to $89.63 is (165.99 − 89.63) ÷ 165.99 = 46% off.\n\nIn the US and Canada, sales tax is usually added at the till, so you can enter your local rate to see what you will actually pay; tax is worked out on the discounted price. In the UK, Europe, Australia, Pakistan and India, shelf prices normally already include VAT or GST, so leave the tax at zero.',
};

export const INPUTS = [
  { id: 'mode', label: 'What do you want to find?', type: 'select', default: 'sale', options: [{ value: 'sale', label: 'Sale price from % off' }, { value: 'percent', label: 'Percent off from two prices' }] },
  { id: 'price', label: 'Original price', type: 'money', default: 120, min: 0, step: 0.01, main: true },
  { id: 'discount', label: 'Discount (% off)', type: 'percent', default: 25, min: 0, max: 100, step: 1, help: 'For "Sale price from % off".' },
  { id: 'salePrice', label: 'Sale price', type: 'money', default: 90, min: 0, step: 0.01, help: 'For "Percent off from two prices".' },
  { id: 'extra', label: 'Extra % off the reduced price', type: 'percent', default: 0, min: 0, max: 100, step: 1, help: 'Leave at 0 if there is no second discount.' },
  { id: 'tax', label: 'Sales tax', type: 'percent', default: 0, min: 0, max: 100, step: 0.01, help: 'Leave at 0 if prices include tax.' },
  { id: 'currency', label: 'Currency', type: 'select', default: 'USD', options: CURRENCIES, advanced: true },
];

export function calculate(v) {
  const cur = curOf(v.currency);
  const mode = v.mode === 'percent' ? 'percent' : 'sale';
  const P = readNum(v.price);
  if (!Number.isFinite(P) || P <= 0) return dash(mode === 'percent' ? 'Discount' : 'Sale price', 'Enter the original price.', cur);
  const tax = rate(v.tax);
  const notes = [];
  if (tax > 30) notes.push('That sales tax rate is unusually high: check it.');
  let sale, totalPct, lines, summary, headline;
  if (mode === 'percent') {
    const S = readNum(v.salePrice);
    if (!Number.isFinite(S) || S < 0) return dash('Discount', 'Enter the sale price as well as the original price.', cur);
    sale = S;
    totalPct = (P - S) / P * 100;
    if (S > P) notes.push(`The sale price is higher than the original price: that is a ${pc(-totalPct)} increase, not a discount.`);
    headline = { label: totalPct >= 0 ? 'Discount' : 'Price increase', amount: Math.abs(totalPct), display: { amount: Math.abs(totalPct), unit: '%', digits: 2 } };
    lines = [
      { id: 'original', label: 'Original price', amount: P, kind: 'other' },
      { id: 'sale', label: 'Sale price', amount: S, kind: 'info' },
      { id: 'savings', label: totalPct >= 0 ? 'You save' : 'Price rise', amount: Math.abs(P - S), kind: 'info' },
      { id: 'percentOff', label: 'Percent off', amount: totalPct, kind: 'info', unit: '%' },
    ];
    summary = totalPct >= 0
      ? `From ${fmt(P, cur)} to ${fmt(S, cur)} is ${pc(totalPct)} off: you save ${fmt(P - S, cur)}.`
      : `From ${fmt(P, cur)} to ${fmt(S, cur)} is a ${pc(-totalPct)} increase.`;
  } else {
    let d1 = rate(v.discount), d2 = rate(v.extra);
    if (d1 > 100) { d1 = 100; notes.push('Discount capped at 100%.'); }
    if (d2 > 100) { d2 = 100; notes.push('Extra discount capped at 100%.'); }
    const after1 = P * (1 - d1 / 100);
    sale = after1 * (1 - d2 / 100);
    totalPct = (1 - (1 - d1 / 100) * (1 - d2 / 100)) * 100;
    headline = { label: 'Sale price', amount: sale };
    lines = [
      { id: 'original', label: 'Original price', amount: P, kind: 'other' },
      { id: 'discount1', label: `Discount (${pc(d1)})`, amount: P - after1, kind: 'other' },
    ];
    if (d2 > 0) {
      lines.push({ id: 'afterFirst', label: 'Price after first discount', amount: after1, kind: 'info' });
      lines.push({ id: 'discount2', label: `Extra discount (${pc(d2)} of the reduced price)`, amount: after1 - sale, kind: 'other' });
    }
    lines.push({ id: 'sale', label: 'Sale price', amount: sale, kind: 'info' });
    lines.push({ id: 'savings', label: 'You save', amount: P - sale, kind: 'info' });
    lines.push({ id: 'percentOff', label: d2 > 0 ? 'Total discount (combined)' : 'Percent off', amount: totalPct, kind: 'info', unit: '%' });
    summary = d2 > 0
      ? `${fmt(P, cur)} at ${pc(d1)} off, then an extra ${pc(d2)} off, is ${fmt(sale, cur)}: ${pc(totalPct)} off in total, saving ${fmt(P - sale, cur)}.`
      : `${fmt(P, cur)} at ${pc(d1)} off is ${fmt(sale, cur)}, saving ${fmt(P - sale, cur)}.`;
    if (d1 === 0 && d2 === 0) notes.push('No discount entered, so the sale price is the original price.');
  }
  if (tax > 0) {
    const taxAmt = sale * tax / 100;
    lines.push({ id: 'tax', label: `Sales tax (${pc(tax)})`, amount: taxAmt, kind: 'tax' });
    lines.push({ id: 'withTax', label: 'Price with tax', amount: sale + taxAmt, kind: 'info' });
    summary += ` With ${pc(tax)} sales tax you pay ${fmt(sale + taxAmt, cur)}.`;
  }
  return { headline, currency: cur, gross: null, lines, summary, notes };
}
