// Square footage calculator: up to five rectangles, circles or triangles added together, shown in square feet,
// square metres and square yards, with an optional waste allowance and an optional price per unit of area.
// Pure ES module, no imports.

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
// Round up to a whole number, ignoring floating-point noise (relative 1e-12) left by unit conversions.
const up = (x) => Math.max(0, Math.ceil(x - Math.max(1e-9, Math.abs(x) * 1e-12)));
const val = (x) => (isBlank(x) ? null : Number.isFinite(Number(x)) ? Number(x) : NaN);

// NIST Handbook 44, Appendix C: 1 ft = 0.3048 m exactly, so 1 sq ft = 0.09290304 sq m; 1 sq yd = 9 sq ft exactly.
const SQM_PER_SQFT = 0.09290304;
const SQFT_PER_SQYD = 9;
const MAX_DIM = 1e7; // larger than any real plot; keeps results finite and readable
const N = 5;

const SHAPES = [
  { value: 'none', label: 'Not used' }, { value: 'rect', label: 'Rectangle or square' },
  { value: 'circle', label: 'Circle' }, { value: 'triangle', label: 'Triangle' },
];

export const META = {
  id: 'square-footage-calculator',
  category: 'home-and-building',
  title: 'Square Footage Calculator (Square Feet, Metres and Yards)',
  short: 'Square footage',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Add up to five rectangles, circles or triangles to get the area in square feet, square metres and square yards, with waste and cost.',
  checked: '2026-12-31',
  sources: [
    { label: 'NIST Handbook 44 (2026), Appendix C: General Tables of Units of Measurement (1 ft = 0.3048 m; 1 sq ft = 0.09290304 sq m; 1 sq yd = 9 sq ft)', url: 'https://www.nist.gov/document/2026-nist-handbook-44-appendix-c' },
  ],
  assumptions: [
    'Each shape is measured in feet or in metres, as set by the units choice. For feet and inches, enter decimal feet: 10 ft 6 in is 10.5.',
    'A circle is measured by its diameter (the full width through the centre). A triangle is measured by its base and its height at right angles to the base.',
    'Shapes are added together. To take out an area such as a kitchen island, work it out separately and subtract it.',
    'Waste is added on top of the measured area. The area to buy and the cost use that total, rounded up to the next whole unit you price by.',
  ],
  method: [
    'Rectangle area = length x width. Circle area = pi x (diameter / 2) squared. Triangle area = base x height / 2.',
    'The shape areas are added. Feet are converted with 1 sq ft = 0.09290304 sq m (NIST) and 1 sq yd = 9 sq ft.',
    'Area with waste = area x (1 + waste % / 100), rounded up to the next whole square foot, metre or yard to buy.',
    'Cost = area to buy in the unit you price by x price per unit.',
  ],
  faq: [
    { q: 'How do I measure an L-shaped room?', a: 'Split it into two rectangles that do not overlap, measure each one, and enter them as shape 1 and shape 2. The calculator adds them together.' },
    { q: 'How do I convert square feet to square metres?', a: 'Multiply by 0.09290304, the exact factor from 1 ft = 0.3048 m. For example, 200 sq ft is 18.58 sq m. To go the other way, divide square metres by 0.09290304, or multiply by about 10.764.' },
    { q: 'How many square feet are in a square yard?', a: 'Nine, because a yard is 3 feet and 3 x 3 = 9. Carpet is often priced by the square yard, so divide square feet by 9 to compare prices.' },
    { q: 'How much extra should I add for waste?', a: 'It depends on the material and the room shape. Flooring and tile makers often suggest about 5 to 10% for simple rooms and more for diagonal layouts or rooms with many corners. Check the product\'s own instructions.' },
  ],
  guide: 'Square footage is the area of a floor, wall, lawn or plot measured in square feet. Most rooms are rectangles, so the area is just length times width: a 12 ft by 15 ft bedroom is 180 sq ft. Odd shapes are easier if you split them into simple pieces. An L-shaped room becomes two rectangles, a bay window can be a rectangle plus a triangle, and a round patio is a circle.\n\nThis calculator takes up to five pieces and adds them together. Pick the shape for each piece, then enter its sizes in feet or metres. A circle needs its diameter, and a triangle needs its base and its height measured at right angles to the base. The total is shown in square feet, square metres and square yards, using the exact conversion 1 ft = 0.3048 m from the US National Institute of Standards and Technology.\n\nWhen you are buying material, add a waste allowance for cuts, breakage and pattern matching. The calculator rounds the amount to buy up to the next whole unit and, if you enter a price per square foot, square metre or square yard, works out the cost.\n\nMeasure to the nearest inch or centimetre and round up rather than down. For walls, measure the height and the width of each wall and enter them as rectangles. For a sloped roof, use the roofing calculator instead, because the slope makes the real area larger than the footprint.',
};

const shapeInputs = [];
for (let i = 1; i <= N; i++) {
  shapeInputs.push(
    { id: `shape${i}`, label: `Shape ${i}`, type: 'select', default: i === 1 ? 'rect' : 'none', options: SHAPES, advanced: i > 2 },
    { id: `a${i}`, label: `Shape ${i}: length, diameter or base`, type: 'number', default: i === 1 ? 12 : 0, min: 0, step: 0.1, ...(i === 1 ? { main: true } : { blank: true }), advanced: i > 2 },
    { id: `b${i}`, label: `Shape ${i}: width or height (not for a circle)`, type: 'number', default: i === 1 ? 10 : 0, min: 0, step: 0.1, blank: true, advanced: i > 2 },
  );
}

export const INPUTS = [
  { id: 'units', label: 'Measurements in', type: 'select', default: 'metric', options: [{ value: 'metric', label: 'Metres' }, { value: 'imperial', label: 'Feet (6 in = 0.5 ft)' }] },
  ...shapeInputs,
  { id: 'waste', label: 'Waste allowance', type: 'percent', default: 0, min: 0, max: 100, step: 1, help: 'Extra for cuts and breakage, often 5 to 10%' },
  { id: 'price', label: 'Price per unit (optional)', type: 'money', default: 2.5, min: 0, step: 0.01, advanced: true },
  { id: 'priceUnit', label: 'Price is per', type: 'select', default: 'sqft', options: [{ value: 'sqft', label: 'Square foot' }, { value: 'sqm', label: 'Square metre' }, { value: 'sqyd', label: 'Square yard' }], advanced: true },
  { id: 'currency', label: 'Currency', type: 'select', default: 'USD', options: CURRENCIES, advanced: true },
];

const empty = (summary, cur) => ({ headline: { label: 'Total area', amount: 0, display: { text: '–' } }, currency: cur, gross: null, lines: [], summary, notes: [] });

export function calculate(v) {
  const cur = curOf(v.currency);
  const metric = v.units !== 'imperial';
  const u = metric ? 'm' : 'ft';
  const sqU = metric ? 'sq m' : 'sq ft';
  const rows = [];
  const lines = [];
  const notes = [];
  let total = 0; // in input units squared
  let used = 0;
  for (let i = 1; i <= N; i++) {
    const shape = SHAPES.some((s) => s.value === v[`shape${i}`]) ? v[`shape${i}`] : (i === 1 ? 'rect' : 'none');
    if (shape === 'none') continue;
    const a = val(v[`a${i}`]);
    const b = val(v[`b${i}`]);
    if (a === null && (b === null || shape === 'circle')) { if (i > 1) continue; return empty('Enter the size of shape 1 to work out the area.', cur); }
    if (Number.isNaN(a) || Number.isNaN(b) || (a !== null && a < 0) || (b !== null && b < 0)) return empty(`Shape ${i} has a size that is not a positive number. Enter sizes as plain numbers, such as 10.5.`, cur);
    if (a === null) return empty(`Enter the ${shape === 'triangle' ? 'base' : 'length'} of shape ${i}.`, cur);
    if (shape !== 'circle' && b === null) return empty(`Enter the ${shape === 'triangle' ? 'height' : 'width'} of shape ${i}.`, cur);
    if (a > MAX_DIM || (b || 0) > MAX_DIM) return empty(`Shape ${i} is larger than ${nf(MAX_DIM, 0)} ${u}. Check the units and the number.`, cur);
    let area; let desc;
    if (shape === 'rect') { area = a * b; desc = `Rectangle ${nf(a, 3)} x ${nf(b, 3)} ${u}`; }
    else if (shape === 'circle') { area = Math.PI * (a / 2) ** 2; desc = `Circle, ${nf(a, 3)} ${u} across`; }
    else { area = a * b / 2; desc = `Triangle, base ${nf(a, 3)} ${u}, height ${nf(b, 3)} ${u}`; }
    total += area; used++;
    lines.push({ id: `area${i}`, label: `Shape ${i}: ${desc}`, amount: area, kind: 'info', unit: sqU });
    rows.push([String(i), desc, `${nf(area)} ${sqU}`]);
  }
  if (!used) return empty('Pick a shape and enter its size to work out the area.', cur);
  const sqft = metric ? total / SQM_PER_SQFT : total;
  const sqm = metric ? total : total * SQM_PER_SQFT;
  const sqyd = sqft / SQFT_PER_SQYD;
  let waste = val(v.waste); if (waste === null || Number.isNaN(waste) || waste < 0) { if (Number.isNaN(waste) || (waste !== null && waste < 0)) notes.push('The waste allowance was not a positive number, so none was added.'); waste = 0; }
  if (waste > 100) { notes.push('The waste allowance was capped at 100%.'); waste = 100; }
  const k = 1 + waste / 100;
  let price = val(v.price); if (price === null || Number.isNaN(price) || price < 0) price = 0;
  // Round the amount to buy in the unit the price is per; with no price, in the unit the sizes were entered in.
  const pu = price > 0 && ['sqft', 'sqm', 'sqyd'].includes(v.priceUnit) ? v.priceUnit : (metric ? 'sqm' : 'sqft');
  const inPu = { sqft: sqft * k, sqm: sqm * k, sqyd: sqyd * k }[pu];
  const puLabel = { sqft: 'sq ft', sqm: 'sq m', sqyd: 'sq yd' }[pu];
  const buy = up(inPu);
  lines.push(
    { id: 'sqft', label: 'Total area in square feet', amount: sqft, kind: 'info', unit: 'sq ft' },
    { id: 'sqm', label: 'Total area in square metres', amount: sqm, kind: 'info', unit: 'sq m' },
    { id: 'sqyd', label: 'Total area in square yards', amount: sqyd, kind: 'info', unit: 'sq yd' },
  );
  if (waste > 0) lines.push({ id: 'withWaste', label: `Area with ${nf(waste)}% waste`, amount: inPu, kind: 'info', unit: puLabel });
  lines.push({ id: 'buy', label: 'Area to buy (rounded up)', amount: buy, kind: 'info', unit: puLabel });
  const cost = buy * price;
  if (price > 0) lines.push({ id: 'cost', label: `Cost at ${fmt(price, cur)} per ${puLabel}`, amount: cost, kind: 'info' });
  const head = metric ? sqm : sqft;
  return {
    headline: { label: 'Total area', amount: head, display: { amount: head, unit: sqU, digits: 2 } },
    currency: cur,
    gross: null,
    lines,
    summary: `${used} ${used === 1 ? 'shape adds' : 'shapes add'} up to ${nf(sqft)} sq ft (${nf(sqm)} sq m, ${nf(sqyd)} sq yd)${waste > 0 ? `; with ${nf(waste)}% waste buy ${nf(buy, 0)} ${puLabel}` : ''}${price > 0 ? `, costing ${fmt(cost, cur)}` : ''}.`,
    notes,
    table: rows.length > 1 ? { title: 'Area by shape', columns: ['Shape', 'Size', 'Area'], rows } : undefined,
  };
}
