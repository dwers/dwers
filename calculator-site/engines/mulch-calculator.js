// Mulch calculator: volume of mulch for a rectangular or round bed at a chosen depth, in cubic yards, cubic feet and
// cubic metres, plus 2 cu ft bags, with an optional extra allowance and cost. Pure ES module, no imports.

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
const val = (x) => (isBlank(x) ? null : Number.isFinite(Number(x)) ? Number(x) : NaN);
// Round up to a whole number, ignoring floating-point noise (relative 1e-12) left by unit conversions.
const up = (x) => Math.max(0, Math.ceil(x - Math.max(1e-9, Math.abs(x) * 1e-12)));

// NIST Handbook 44 Appendix C: 1 ft = 0.3048 m; 1 cu ft = 0.028316846592 m3; 1 cu yd = 27 cu ft.
const M_PER_FT = 0.3048;
const M3_PER_FT3 = 0.028316846592;
const BAG_FT3 = 2; // Scotts Nature Scapes 2 cu ft bag: 12 sq ft at 2 in, 8 at 3 in, 6 at 4 in
const MAX_FT3 = 1e9;

export const META = {
  id: 'mulch-calculator',
  category: 'home-and-building',
  title: 'Mulch Calculator: Cubic Yards, Cubic Metres and Bags',
  short: 'Mulch',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Work out how much mulch a garden bed needs at your chosen depth, in cubic yards, cubic feet and cubic metres, and how many 2 cu ft bags to buy.',
  checked: '2026-12-31',
  sources: [
    { label: 'Scotts Nature Scapes Colour Enhanced Mulch (Canada): a 2 cu ft bag covers 12 sq ft at 2 in, 8 sq ft at 3 in, 6 sq ft at 4 in; spread 2-3 in thick', url: 'https://scottsmiraclegro.com/en-ca/scotts-nature-scapes-colour-enhanced-mulch.html' },
    { label: 'NIST Handbook 44 (2026), Appendix C (1 cu yd = 27 cu ft; 1 cu ft = 0.028316846592 m³)', url: 'https://www.nist.gov/document/2026-nist-handbook-44-appendix-c' },
  ],
  assumptions: [
    'The bed is a rectangle (length x width) or a circle (diameter), in feet or metres. Depth is in inches or centimetres, as set by the units choice.',
    'A 2 cu ft bag holds 2 cubic feet of mulch, so it covers 12 sq ft at 2 inches deep, as printed by Scotts.',
    'Any extra allowance is added on top. Bags are rounded up to whole bags.',
    'Mulch settles after spreading; the result is the loose volume you need to buy.',
  ],
  method: [
    'Area = length x width, or pi x (diameter / 2) squared for a round bed.',
    'Volume = area x depth, times (1 + extra % / 100).',
    'Cubic yards = cubic feet / 27; cubic metres = cubic feet x 0.0283168.',
    'Bags = cubic feet / 2, rounded up. Cost = cubic yards, cubic metres or bags x price.',
  ],
  faq: [
    { q: 'How deep should mulch be?', a: 'Scotts recommends spreading mulch 2 to 3 inches thick around plants and shrubs, which is about 5 to 7.5 cm. Keep it a little away from stems and tree trunks.' },
    { q: 'How many bags of mulch are in a cubic yard?', a: 'A cubic yard is 27 cubic feet, so it takes 13.5 bags of 2 cu ft. In practice that means buying 14 bags.' },
    { q: 'How much area does a 2 cu ft bag cover?', a: 'Scotts prints 12 sq ft at 2 inches deep, 8 sq ft at 3 inches and 6 sq ft at 4 inches. Deeper beds use proportionally more.' },
    { q: 'Is bulk mulch cheaper than bags?', a: 'For large beds it usually is. Landscape suppliers sell bulk mulch by the cubic yard or cubic metre, often with a delivery charge, while bags are handier for small areas. Enter both prices to compare.' },
  ],
  guide: 'Mulch is sold by volume, so the amount you need depends on both the size of the bed and how deep you spread it. Measure the length and width of a rectangular bed, or the width across a round one, and choose a depth. Scotts recommends a layer 2 to 3 inches thick around plants and shrubs, which is about 5 to 7.5 cm.\n\nThe calculator multiplies the area by the depth to get the volume. A bed 10 ft by 12 ft covered 3 inches deep needs 30 cubic feet, which is 1.11 cubic yards or 0.85 cubic metres. Bulk mulch from a landscape yard is usually priced by the cubic yard in North America and by the cubic metre elsewhere.\n\nIf you buy bags, the common size is 2 cubic feet. Scotts prints that one of its 2 cu ft bags covers 12 sq ft at 2 inches, 8 sq ft at 3 inches and 6 sq ft at 4 inches, which matches the simple volume sum. The calculator rounds the number of bags up so you do not come up short.\n\nAdd a small extra allowance if your beds have uneven edges or you are filling low spots. Enter a price per cubic yard, cubic metre or bag to estimate the cost. For beds with odd shapes, split them into rectangles and circles, run each one, and add the results.',
};

export const INPUTS = [
  { id: 'units', label: 'Measurements in', type: 'select', default: 'metric', options: [{ value: 'metric', label: 'Metres and centimetres' }, { value: 'imperial', label: 'Feet and inches' }] },
  { id: 'shape', label: 'Bed shape', type: 'select', default: 'rect', options: [{ value: 'rect', label: 'Rectangle' }, { value: 'circle', label: 'Circle' }] },
  { id: 'length', label: 'Length, or diameter of a circle (ft or m)', type: 'number', default: 3, min: 0, step: 0.1, main: true },
  { id: 'width', label: 'Width (ft or m, not for a circle)', type: 'number', default: 2, min: 0, step: 0.1, blank: true },
  { id: 'depth', label: 'Depth (in or cm)', type: 'number', default: 7.5, min: 0, step: 0.5, required: true, help: 'Scotts suggests 2-3 in (5-7.5 cm)' },
  { id: 'waste', label: 'Extra allowance', type: 'percent', default: 0, min: 0, max: 100, step: 1 },
  { id: 'price', label: 'Price (optional)', type: 'money', default: 5, min: 0, step: 0.01, advanced: true },
  { id: 'priceUnit', label: 'Price is per', type: 'select', default: 'bag', options: [{ value: 'bag', label: '2 cu ft bag' }, { value: 'yd3', label: 'Cubic yard' }, { value: 'm3', label: 'Cubic metre' }], advanced: true },
  { id: 'currency', label: 'Currency', type: 'select', default: 'USD', options: CURRENCIES, advanced: true },
];

const empty = (summary, cur) => ({ headline: { label: 'Mulch needed', amount: 0, display: { text: '–' } }, currency: cur, gross: null, lines: [], summary, notes: [] });

export function calculate(v) {
  const cur = curOf(v.currency);
  const metric = v.units !== 'imperial';
  const circle = v.shape === 'circle';
  const L = val(v.length); const W = val(v.width); const D = val(v.depth);
  if (L === null) return empty(`Enter the ${circle ? 'diameter' : 'length'} of the bed to work out the mulch.`, cur);
  if (!circle && W === null) return empty('Enter the width of the bed to work out the mulch.', cur);
  if (D === null) return empty('Enter the depth of mulch you want.', cur);
  if ([L, circle ? 0 : W, D].some((n) => Number.isNaN(n) || n < 0)) return empty('Sizes and depth must be positive numbers.', cur);
  const notes = [];
  const Lft = metric ? L / M_PER_FT : L;
  const Wft = metric ? (W || 0) / M_PER_FT : (W || 0);
  const Dft = metric ? D / 100 / M_PER_FT : D / 12;
  const areaFt2 = circle ? Math.PI * (Lft / 2) ** 2 : Lft * Wft;
  let waste = val(v.waste); if (waste === null || Number.isNaN(waste) || waste < 0) waste = 0;
  if (waste > 100) { notes.push('The extra allowance was capped at 100%.'); waste = 100; }
  const ft3 = areaFt2 * Dft * (1 + waste / 100);
  if (ft3 > MAX_FT3) return empty('That is over a billion cubic feet. Check the units and the sizes.', cur);
  const yd3 = ft3 / 27;
  const m3 = ft3 * M3_PER_FT3;
  const bags = up(ft3 / BAG_FT3);
  if ((metric && D > 15) || (!metric && D > 6)) notes.push('That is a deep layer. Scotts suggests 2 to 3 inches (5 to 7.5 cm) for beds.');
  const lines = [
    { id: 'area', label: 'Bed area', amount: metric ? areaFt2 * M_PER_FT ** 2 : areaFt2, kind: 'info', unit: metric ? 'm²' : 'sq ft' },
    { id: 'yd3', label: waste > 0 ? `Cubic yards (with ${nf(waste)}% extra)` : 'Cubic yards', amount: yd3, kind: 'info', unit: 'cu yd' },
    { id: 'ft3', label: 'Cubic feet', amount: ft3, kind: 'info', unit: 'cu ft' },
    { id: 'm3', label: 'Cubic metres', amount: m3, kind: 'info', unit: 'm³' },
    { id: 'bags', label: '2 cu ft bags (rounded up)', amount: bags, kind: 'info', unit: 'bags' },
  ];
  let price = val(v.price); if (price === null || Number.isNaN(price) || price < 0) price = 0;
  const pu = ['bag', 'yd3', 'm3'].includes(v.priceUnit) ? v.priceUnit : 'bag';
  const cost = (pu === 'bag' ? bags : pu === 'yd3' ? yd3 : m3) * price;
  if (price > 0) lines.push({ id: 'cost', label: `Cost at ${fmt(price, cur)} per ${{ bag: '2 cu ft bag', yd3: 'cubic yard', m3: 'cubic metre' }[pu]}`, amount: cost, kind: 'info' });
  const head = metric ? m3 : yd3;
  return {
    headline: { label: 'Mulch needed', amount: head, display: { amount: head, unit: metric ? 'm³' : 'cu yd', digits: 2 } },
    currency: cur,
    gross: null,
    lines,
    summary: `This bed needs ${nf(yd3)} cu yd (${nf(ft3)} cu ft, ${nf(m3, 3)} m³) of mulch, or ${nf(bags, 0)} bags of 2 cu ft${price > 0 ? `, costing ${fmt(cost, cur)}` : ''}.`,
    notes,
  };
}
