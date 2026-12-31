// Flooring calculator: floor area from length and width (plus any extra area), a waste allowance, boxes from the
// coverage printed on the box, and an optional cost per square foot, square metre or box. Amounts to buy are rounded
// up. Pure ES module, no imports.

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
// Round up to a whole number, ignoring floating-point noise (relative 1e-12) left by arithmetic such as 100 x 1.1.
const up = (x) => Math.max(0, Math.ceil(x - Math.max(1e-9, Math.abs(x) * 1e-12)));
const SQM_PER_SQFT = 0.09290304; // NIST Handbook 44 Appendix C
const MAX_AREA_SQFT = 1e9;

export const META = {
  id: 'flooring-calculator',
  category: 'home-and-building',
  title: 'Flooring Calculator: Area, Waste, Boxes and Cost',
  short: 'Flooring',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Work out how much flooring to buy for a room: the floor area plus a waste allowance, the number of boxes from their coverage, and the cost.',
  checked: '2026-12-31',
  sources: [
    { label: 'LL Flooring: How to measure and calculate square footage (12 x 10 ft room = 120 sq ft; +10% waste = 132 sq ft; waste of 5% to 15% by floor type)', url: 'https://llflooring.com/b/education/flooring-basics/how-measure-and-calculate-square-footage-room' },
    { label: 'Inch Calculator: Flooring Calculator (length x width; add 10% for standard installs, 20% for diagonal, herringbone or parquet; round up to whole boxes)', url: 'https://www.inchcalculator.com/flooring-calculator/' },
    { label: 'NIST Handbook 44 (2027), Appendix C (1 sq ft = 0.09290304 sq m exactly)', url: 'https://www.nist.gov/document/2027-hb-44-appendix-c' },
  ],
  assumptions: [
    'The room is a rectangle measured in feet or metres; add closets, bays or other parts in the extra area box.',
    'Waste of 10% is the usual starting point for a straight layout; diagonal, herringbone and parquet layouts often need 15 to 20%.',
    'Flooring to buy is rounded up to a whole square foot, or to the next 0.1 square metre. Boxes are rounded up to whole boxes.',
    'Box coverage is the figure printed on the box, in the same area unit as the room.',
    'When you buy by the box, the cost per square foot or metre is applied to the area in the boxes you buy.',
  ],
  method: [
    'Floor area = length x width + any extra area.',
    'Area to buy = floor area x (1 + waste %), rounded up.',
    'Boxes = area with waste / coverage per box, rounded up to a whole box.',
    'Cost = boxes x price per box, or area bought x price per square foot or metre (1 sq ft = 0.09290304 sq m).',
  ],
  faq: [
    { q: 'How much extra flooring should I buy?', a: 'About 10% for a simple straight layout in a rectangular room. Use 15 to 20% for diagonal or herringbone patterns, many corners, or flooring with a large repeat or many defects to cut out. Keeping a box spare also helps with future repairs.' },
    { q: 'How do I measure an L-shaped room?', a: 'Split it into rectangles. Enter the largest as the length and width, work out the others (length x width each) and add them in the extra area box.' },
    { q: 'Should I measure under kitchen cabinets or appliances?', a: 'Not under fixed cabinets or islands. Do include spaces under movable appliances and furniture, and doorways where the floor runs into the next room.' },
  ],
  guide: 'Start by measuring the room at its longest and widest points and multiplying the two. A bedroom 12 feet by 10 feet is 120 square feet; a room 5 metres by 4 metres is 20 square metres. If the room is not a simple rectangle, split it into rectangles and add the extra parts, such as a closet or bay, in the extra area box.\n\nNext add a waste allowance. Planks and tiles are cut at walls, doorways and around obstacles, some pieces have defects, and it is wise to keep a few spare for repairs. Flooring sellers usually suggest about 10% for a straight layout and 15 to 20% for diagonal, herringbone or parquet patterns. For the 120 square foot bedroom, 10% waste means buying 132 square feet.\n\nMost flooring is sold by the box or pack, and the coverage per box is printed on it, for example 22.5 square feet or 2.13 square metres. Enter it and the calculator divides the area with waste by the coverage and rounds up to whole boxes, since shops do not sell part boxes.\n\nAdd a price per square foot, per square metre or per box to estimate the cost of the flooring itself. Underlay, trim, thresholds, adhesive and fitting are extra. Buy all the boxes from the same batch so the colour matches.',
};

export const INPUTS = [
  { id: 'units', label: 'Measurements in', type: 'select', default: 'm', options: [{ value: 'm', label: 'Metres (sq m)' }, { value: 'ft', label: 'Feet (sq ft)' }] },
  { id: 'length', label: 'Room length (m or ft)', type: 'number', default: 5, min: 0, step: 0.1, main: true },
  { id: 'width', label: 'Room width (m or ft)', type: 'number', default: 4, min: 0, step: 0.1, required: true },
  { id: 'extra', label: 'Extra area to add (sq m or sq ft)', type: 'number', default: 0, min: 0, step: 0.5, blank: true, help: 'e.g. a closet or the short leg of an L-shaped room' },
  { id: 'waste', label: 'Waste allowance', type: 'percent', default: 10, min: 0, max: 100, step: 1, help: '10% for straight layouts, 15 to 20% for diagonal or herringbone' },
  { id: 'coverage', label: 'Coverage per box (sq m or sq ft, optional)', type: 'number', default: 2.13, min: 0, step: 0.01, blank: true },
  { id: 'price', label: 'Price (optional)', type: 'money', default: 25, min: 0, step: 0.01 },
  { id: 'priceUnit', label: 'Price is per', type: 'select', default: 'area', options: [{ value: 'area', label: 'Square metre or square foot' }, { value: 'box', label: 'Box' }] },
  { id: 'currency', label: 'Currency', type: 'select', default: 'USD', options: CURRENCIES, advanced: true },
];

const empty = (summary, cur) => ({ headline: { label: 'Flooring to buy', amount: 0, display: { text: '–' } }, currency: cur, gross: null, lines: [], summary, notes: [] });

export function calculate(v) {
  const cur = curOf(v.currency);
  const metric = v.units !== 'ft';
  const u = metric ? 'sq m' : 'sq ft';
  const L = val(v.length); const W = val(v.width);
  if (L === null) return empty('Enter the room length to work out the flooring.', cur);
  if (W === null) return empty('Enter the room width to work out the flooring.', cur);
  if (Number.isNaN(L) || Number.isNaN(W) || L < 0 || W < 0) return empty('The length and width must be positive numbers.', cur);
  const notes = [];
  let extra = val(v.extra);
  if (extra === null) extra = 0;
  if (Number.isNaN(extra) || extra < 0) { notes.push('The extra area was not a positive number, so it was left out.'); extra = 0; }
  const area = L * W + extra;
  if (area <= 0) return empty('The floor area is zero. Enter a length and width above zero.', cur);
  if ((metric ? area / SQM_PER_SQFT : area) > MAX_AREA_SQFT) return empty(`That is over ${nf(MAX_AREA_SQFT, 0)} sq ft. Check the units: measurements are in ${metric ? 'metres' : 'feet'}.`, cur);
  let waste = val(v.waste);
  if (waste === null || Number.isNaN(waste) || waste < 0) waste = 0;
  if (waste > 100) { notes.push('The waste allowance was capped at 100%.'); waste = 100; }
  const withWaste = area * (1 + waste / 100);
  const step = metric ? 10 : 1; // buy in 0.1 sq m or 1 sq ft
  const buyArea = up(withWaste * step) / step;
  let cov = val(v.coverage);
  if (cov === null || Number.isNaN(cov) || cov <= 0) { if (cov !== null && (Number.isNaN(cov) || cov < 0)) notes.push('The coverage per box was not a positive number, so boxes were not worked out.'); cov = 0; }
  const boxes = cov ? up(withWaste / cov) : 0;
  const lines = [
    { id: 'area', label: 'Floor area', amount: area, kind: 'info', unit: u },
    { id: 'wasteArea', label: `Waste allowance (${nf(waste)}%)`, amount: withWaste - area, kind: 'info', unit: u },
    { id: 'withWaste', label: 'Area with waste', amount: withWaste, kind: 'info', unit: u },
    { id: 'buyArea', label: 'Flooring to buy (rounded up)', amount: buyArea, kind: 'info', unit: u },
  ];
  if (!metric) lines.push({ id: 'metricArea', label: 'Area with waste in square metres', amount: withWaste * SQM_PER_SQFT, kind: 'info', unit: 'sq m' });
  else lines.push({ id: 'imperialArea', label: 'Area with waste in square feet', amount: withWaste / SQM_PER_SQFT, kind: 'info', unit: 'sq ft' });
  if (cov) lines.push({ id: 'boxes', label: `Boxes of ${nf(cov, 3)} ${u}`, amount: boxes, kind: 'info', unit: boxes === 1 ? 'box' : 'boxes' }, { id: 'boxArea', label: 'Area in those boxes', amount: boxes * cov, kind: 'info', unit: u }, { id: 'spare', label: 'Spare beyond the waste allowance', amount: boxes * cov - withWaste, kind: 'info', unit: u });
  let price = val(v.price);
  if (price === null || Number.isNaN(price) || price < 0) price = 0;
  const pu = v.priceUnit === 'box' ? 'box' : 'area';
  let cost = 0;
  if (price > 0) {
    if (pu === 'box' && !cov) notes.push('Enter the coverage per box to price by the box.');
    else {
      cost = pu === 'box' ? boxes * price : (cov ? boxes * cov : buyArea) * price;
      lines.push({ id: 'cost', label: `Cost at ${fmt(price, cur)} per ${pu === 'box' ? 'box' : metric ? 'sq m' : 'sq ft'}`, amount: cost, kind: 'info' });
    }
  }
  const head = cov
    ? { label: 'Boxes to buy', amount: boxes, display: { amount: boxes, unit: boxes === 1 ? 'box' : 'boxes', digits: 0 } }
    : { label: 'Flooring to buy', amount: buyArea, display: { amount: buyArea, unit: u, digits: metric ? 1 : 0 } };
  return {
    headline: head,
    currency: cur,
    gross: null,
    lines,
    summary: `A floor of ${nf(area)} ${u} with ${nf(waste)}% waste needs ${nf(buyArea, 1)} ${u} of flooring${cov ? `, which is ${nf(boxes, 0)} ${boxes === 1 ? 'box' : 'boxes'} of ${nf(cov, 3)} ${u}` : ''}${cost > 0 ? `, costing about ${fmt(cost, cur)}` : ''}.`,
    notes,
  };
}
