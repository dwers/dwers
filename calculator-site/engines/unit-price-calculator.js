// Unit price calculator: compare up to 4 items by price and size (g, kg, oz, lb, ml, L, fl oz or count) and find the
// best value per unit. Exact factors: oz = 28.349523125 g, lb = 453.59237 g, US fl oz = 1/128 US gallon =
// 29.5735295625 ml. Items are compared only with items measured the same way (weight, volume or count). Pure ES module.

const CURRENCIES = [
  { value: 'USD', label: 'US dollar ($)' }, { value: 'GBP', label: 'British pound (£)' }, { value: 'CAD', label: 'Canadian dollar (C$)' },
  { value: 'AUD', label: 'Australian dollar (A$)' }, { value: 'EUR', label: 'Euro (€)' }, { value: 'PKR', label: 'Pakistani rupee (Rs)' },
  { value: 'INR', label: 'Indian rupee (₹)' },
];
const LOC = { USD: 'en-US', GBP: 'en-GB', CAD: 'en-CA', AUD: 'en-AU', EUR: 'en-IE', PKR: 'en-PK', INR: 'en-IN' };
const curOf = (c) => (LOC[c] ? c : 'USD');
const fmt = (n, cur, d = 2) => new Intl.NumberFormat(LOC[cur], { style: 'currency', currency: cur, minimumFractionDigits: d, maximumFractionDigits: d }).format(Number.isFinite(n) ? n : 0);
// NIST SP 1181: unit prices of 1.00 or more to the cent; under 1.00 to a tenth of a cent.
const fmtUnit = (n, cur) => fmt(n, cur, Math.abs(n) < 1 ? 3 : 2);
const nf = (n, d = 3) => new Intl.NumberFormat('en-US', { maximumFractionDigits: d }).format(n);
const readNum = (x) => {
  if (x === '' || x === null || x === undefined || typeof x === 'boolean') return NaN;
  if (typeof x === 'number') return x;
  const s = String(x).trim().replace(/[,\s]/g, '');
  return s ? Number(s) : NaN;
};

export const OZ_G = 28.349523125, LB_G = 453.59237, FLOZ_ML = 3785.411784 / 128;
// base: g for weight, ml for volume, item for count
export const UNITS = {
  g: { dim: 'weight', base: 1, name: 'g' }, kg: { dim: 'weight', base: 1000, name: 'kg' }, oz: { dim: 'weight', base: OZ_G, name: 'oz' }, lb: { dim: 'weight', base: LB_G, name: 'lb' },
  ml: { dim: 'volume', base: 1, name: 'ml' }, l: { dim: 'volume', base: 1000, name: 'L' }, floz: { dim: 'volume', base: FLOZ_ML, name: 'fl oz' },
  count: { dim: 'count', base: 1, name: 'item' },
};
const UNIT_OPTS = [{ value: 'g', label: 'g' }, { value: 'kg', label: 'kg' }, { value: 'oz', label: 'oz (weight)' }, { value: 'lb', label: 'lb' }, { value: 'ml', label: 'ml' }, { value: 'l', label: 'L' }, { value: 'floz', label: 'fl oz (US)' }, { value: 'count', label: 'Count (items)' }];
// Price shown "per" this quantity of the base unit.
const PER = {
  '100g': { dim: 'weight', q: 100, label: '100 g' }, kg: { dim: 'weight', q: 1000, label: 'kg' }, oz: { dim: 'weight', q: OZ_G, label: 'oz' }, lb: { dim: 'weight', q: LB_G, label: 'lb' },
  '100ml': { dim: 'volume', q: 100, label: '100 ml' }, l: { dim: 'volume', q: 1000, label: 'L' }, floz: { dim: 'volume', q: FLOZ_ML, label: 'fl oz' },
  item: { dim: 'count', q: 1, label: 'item' },
};
const AUTO = { g: '100g', kg: 'kg', oz: 'oz', lb: 'lb', ml: '100ml', l: 'l', floz: 'floz', count: 'item' };
const PER_OPTS = [{ value: 'auto', label: 'Same unit as item 1' }, { value: '100g', label: 'Per 100 g' }, { value: 'kg', label: 'Per kg' }, { value: 'oz', label: 'Per oz' }, { value: 'lb', label: 'Per lb' }, { value: '100ml', label: 'Per 100 ml' }, { value: 'l', label: 'Per litre' }, { value: 'floz', label: 'Per fl oz' }, { value: 'item', label: 'Per item' }];
const N = 4;

const dash = (msg, cur, notes = []) => ({ headline: { label: 'Best value', amount: 0, display: { text: '–' } }, currency: cur, gross: null, lines: [], summary: msg, notes });

export const META = {
  id: 'unit-price-calculator',
  category: 'everyday',
  title: 'Unit Price Calculator: Compare Price per Ounce, Gram or Litre',
  short: 'Unit price calculator',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'Compare up to 4 products by price per gram, kg, ounce, pound, ml, litre, fl oz or item to see which pack size is the best value.',
  checked: '2026-12-31',
  sources: [
    { label: 'NIST SP 1181 (2025 edition): Unit Pricing Guide (units of measure and rounding of unit prices)', url: 'https://nvlpubs.nist.gov/nistpubs/SpecialPublications/1181e2025/NIST.SP.1181e2025.html' },
    { label: 'NIST Handbook 44 (2026) Appendix C: ounce = 28.349 523 125 g, pound = 453.592 37 g, US gallon = 3.785 411 784 L', url: 'https://www.nist.gov/document/2026-nist-handbook-44-appendix-c' },
    { label: 'NIST SP 811 Appendix B.8: ounce (US fluid) = 29.573 53 ml', url: 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8' },
  ],
  assumptions: [
    'Unit price = price ÷ size, converted to a common unit. An ounce is the weight ounce (28.349523125 g); fl oz is the US fluid ounce (1/128 US gallon = 29.5735295625 ml).',
    'Weight, volume and count cannot be compared with each other. Items measured a different way from item 1 are shown but left out of the comparison.',
    'Unit prices are shown to the cent at 1.00 or more and to a tenth of a cent below 1.00, as NIST recommends for shelf labels; the comparison uses full precision.',
    'Value per unit only: it does not account for waste, storage or whether you will use a larger pack before it spoils.',
  ],
  method: [
    'Convert each size to grams, millilitres or items.',
    'Unit price = price ÷ size in that base unit, then multiplied by the comparison quantity (for example 100 g, 1 lb or 1 fl oz).',
    'The best value is the lowest unit price; the saving is shown against each other item.',
  ],
  faq: [
    { q: 'Is the bigger pack always cheaper per unit?', a: 'No. Shops often price large packs at the same or a higher unit price, and sale prices on small packs can beat them. Comparing the unit price is the only reliable way to tell.' },
    { q: 'Can I compare ounces with grams?', a: 'Yes. Both are weights, so the calculator converts them: 1 oz is 28.35 g and 1 lb is 453.6 g. You cannot compare a weight with a volume, such as grams with millilitres.' },
    { q: 'What is the difference between oz and fl oz?', a: 'An ounce (oz) is a weight; a fluid ounce (fl oz) is a volume. A US fluid ounce of water weighs a little over one ounce, but for other liquids the two differ, so choose the unit printed on the pack.' },
  ],
  guide: 'A unit price tells you what you pay for each gram, ounce, litre or item, so you can compare packs of different sizes fairly. Divide the price by the size: a 24 oz box at $4.99 costs about 20.8 cents an ounce, while a 16 oz box at $3.49 costs about 21.8 cents an ounce, so the larger box is the better buy.\n\nEnter up to four items with their prices and sizes. Each item can use its own unit, for example one in grams and another in pounds; the calculator converts them before comparing. It shows each unit price per the unit you choose, marks the cheapest, and says how much more each of the others costs per unit.\n\nItems must be measured the same way to be compared. Weight (g, kg, oz, lb), volume (ml, L, fl oz) and count (items, sheets, loads) are separate groups, and an item in a different group from the first is left out of the comparison. US shelf labels often give unit prices per ounce, per pound or per 100 count; in the UK, Europe and Australia they are usually per kg, per 100 g, per litre or per 100 ml.\n\nThe best unit price is not always the best choice. A big pack is only good value if you use it before it goes off, and a cheaper product may be of lower quality, so use the result alongside your own judgement.',
};

const itemInputs = [];
for (let k = 1; k <= N; k++) {
  itemInputs.push({ id: `price${k}`, label: `Item ${k} price`, type: 'money', default: k === 1 ? 2.49 : 4.49, min: 0, step: 0.01, ...(k === 1 ? { main: true } : {}) });
  itemInputs.push({ id: `size${k}`, label: `Item ${k} size`, type: 'number', default: k === 1 ? 500 : 1000, min: 0, step: 0.01, blank: true });
  itemInputs.push({ id: `unit${k}`, label: `Item ${k} unit`, type: 'select', default: 'g', options: UNIT_OPTS });
}
export const INPUTS = [
  ...itemInputs,
  { id: 'per', label: 'Show price per', type: 'select', default: 'auto', options: PER_OPTS, advanced: true },
  { id: 'currency', label: 'Currency', type: 'select', default: 'USD', options: CURRENCIES, advanced: true },
];

export function calculate(v) {
  const cur = curOf(v.currency);
  const notes = [];
  const items = [];
  for (let k = 1; k <= N; k++) {
    const p = readNum(v[`price${k}`]), s = readNum(v[`size${k}`]);
    const u = UNITS[v[`unit${k}`]] ? v[`unit${k}`] : 'g';
    const hasP = Number.isFinite(p) && p > 0, hasS = Number.isFinite(s) && s > 0;
    if (hasP && hasS) items.push({ k, p, s, u, baseQty: s * UNITS[u].base, perBase: p / (s * UNITS[u].base) });
    else if (hasP || hasS) notes.push(`Item ${k} needs both a price and a size above 0, so it is left out.`);
  }
  if (!items.length) return dash('Enter a price and a size for at least one item.', cur, notes);
  const dim = UNITS[items[0].u].dim;
  let perKey = v.per && PER[v.per] ? v.per : AUTO[items[0].u];
  if (PER[perKey].dim !== dim) { notes.push(`"Per ${PER[perKey].label}" does not fit item 1's unit, so per ${PER[AUTO[items[0].u]].label} is shown.`); perKey = AUTO[items[0].u]; }
  const per = PER[perKey];
  const same = items.filter((i) => UNITS[i.u].dim === dim);
  const other = items.filter((i) => UNITS[i.u].dim !== dim);
  if (other.length) notes.push(`Item${other.length > 1 ? 's' : ''} ${other.map((i) => i.k).join(', ')} ${other.length > 1 ? 'are' : 'is'} measured by ${UNITS[other[0].u].dim}, not ${dim} like item 1, so cannot be compared.`);
  const up = (i) => i.perBase * per.q;
  const best = same.reduce((a, b) => (up(b) < up(a) - 1e-12 ? b : a));
  const ties = same.filter((i) => Math.abs(up(i) - up(best)) <= 1e-12 * Math.max(1, up(best)));
  const worst = same.reduce((a, b) => (up(b) > up(a) ? b : a));
  const lines = items.map((i) => ({ id: `unitPrice${i.k}`, label: `Item ${i.k}: ${fmt(i.p, cur)} for ${nf(i.s)} ${UNITS[i.u].name}${UNITS[i.u].dim !== dim ? ' (not compared)' : ''}`, amount: up(i), kind: 'info', text: `${fmtUnit(i.perBase * (UNITS[i.u].dim === dim ? per.q : PER[AUTO[i.u]].q), cur)} per ${UNITS[i.u].dim === dim ? per.label : PER[AUTO[i.u]].label}` }));
  const rows = same.slice().sort((a, b) => up(a) - up(b)).map((i) => {
    const extra = (up(i) / up(best) - 1) * 100;
    return [`Item ${i.k}`, `${fmt(i.p, cur)} / ${nf(i.s)} ${UNITS[i.u].name}`, `${fmtUnit(up(i), cur)}`, ties.includes(i) ? 'Best value' : `${nf(extra, 1)}% more`];
  });
  let summary;
  if (same.length === 1) summary = `Item ${best.k} costs ${fmtUnit(up(best), cur)} per ${per.label}. Add another item to compare.`;
  else if (ties.length === same.length) summary = `All ${same.length} items cost the same per ${per.label}: ${fmtUnit(up(best), cur)}.`;
  else if (ties.length > 1) summary = `Items ${ties.map((i) => i.k).join(' and ')} tie for the best value at ${fmtUnit(up(best), cur)} per ${per.label}.`;
  else {
    const save = (1 - up(best) / up(worst)) * 100;
    summary = `Item ${best.k} is the best value at ${fmtUnit(up(best), cur)} per ${per.label}, ${nf(save, 1)}% cheaper per unit than item ${worst.k} (${fmtUnit(up(worst), cur)}).`;
  }
  if (same.length > 1 && ties.length < same.length) {
    const cheap = same.length === 2 ? same.find((i) => i !== best) : worst;
    lines.push({ id: 'saving', label: `Saved on item ${cheap.k}'s amount by choosing item ${best.k}`, amount: cheap.p - best.perBase * cheap.baseQty, kind: 'info' });
  }
  return {
    headline: { label: ties.length > 1 ? 'Best value (tie)' : `Best value: item ${best.k}`, amount: up(best), display: { text: `${fmtUnit(up(best), cur)} per ${per.label}` } },
    currency: cur,
    gross: null,
    lines,
    summary,
    notes,
    table: { title: `Price per ${per.label}, cheapest first`, columns: ['Item', 'Price and size', `Per ${per.label}`, 'Compared with best'], rows },
  };
}
