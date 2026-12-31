// Gravel calculator: volume of gravel, sand or stone for a rectangle or circle at a chosen depth, and its weight in
// short tons and metric tonnes from a typical loose density published by state agencies, with an optional extra
// allowance and cost. Pure ES module, no imports.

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
// Round up to the next tenth, ignoring floating-point noise (relative 1e-12) left by unit conversions.
const upTenth = (x) => { const y = x * 10; return Math.max(0, Math.ceil(y - Math.max(1e-9, Math.abs(y) * 1e-12))) / 10; };

// NIST Handbook 44 Appendix C: 1 ft = 0.3048 m; 1 cu ft = 0.028316846592 m3; 1 cu yd = 27 cu ft;
// 1 short ton = 2,000 lb = 907.18474 kg; 1 metric ton (tonne) = 1,000 kg.
const M_PER_FT = 0.3048;
const M3_PER_FT3 = 0.028316846592;
const KG_PER_TON = 907.18474;
const M3_PER_YD3 = 27 * M3_PER_FT3;
// Typical loose densities in short tons per cubic yard.
const MATERIALS = [
  { value: 'gravel', label: 'Gravel, 1/4 to 2 in (1.42 t/yd³)', tpy: 1.42, src: 'New Mexico EMNRD' },
  { value: 'stone', label: 'Gravel or crushed stone, loose (1.40 t/yd³)', tpy: 1.40, src: 'Missouri DOT' },
  { value: 'sand', label: 'Sand (1.45 t/yd³)', tpy: 1.45, src: 'New Mexico EMNRD' },
  { value: 'limestone', label: 'Limestone (1.30 t/yd³)', tpy: 1.30, src: 'New Mexico EMNRD' },
  { value: 'pitrun', label: 'Pit run (1.62 t/yd³)', tpy: 1.62, src: 'New Mexico EMNRD' },
  { value: 'base', label: 'Base course (1.25 t/yd³)', tpy: 1.25, src: 'New Mexico EMNRD' },
  { value: 'topsoil', label: 'Topsoil (0.8 t/yd³)', tpy: 0.8, src: 'New Mexico EMNRD' },
  { value: 'custom', label: 'My own density (below)', tpy: null },
];
const MAX_FT3 = 1e9;

export const META = {
  id: 'gravel-calculator',
  category: 'home-and-building',
  title: 'Gravel Calculator: Cubic Yards, Tons and Tonnes',
  short: 'Gravel',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Work out the volume of gravel, sand or stone for a rectangle or circle, and its weight in tons and tonnes from typical densities, with cost.',
  checked: '2026-12-31',
  sources: [
    { label: 'New Mexico EMNRD: Conversion factors for construction materials (from BLM Handbook for Mineral Examiners H-3890-1): tons per cubic yard', url: 'https://www.emnrd.nm.gov/mmd/wp-content/uploads/sites/5/ConvFctrs.pdf' },
    { label: 'Missouri DOT: 450 Estimate Factors (gravel, crushed stone and chat based on 1.40 tons per cubic yard of loose aggregate)', url: 'https://epg.modot.org/files/archive/b/bf/20090421171137%21450_Estimate_Factors.pdf' },
    { label: 'NIST Handbook 44 (2026), Appendix C (cubic yard, short ton, metric ton)', url: 'https://www.nist.gov/document/2026-nist-handbook-44-appendix-c' },
  ],
  assumptions: [
    'The area is a rectangle (length x width) or a circle (diameter) in feet or metres, and the depth is in inches or centimetres, as set by the units choice.',
    'Densities are typical loose values published by state agencies for estimating: 1.42 short tons per cubic yard for gravel 1/4 to 2 in, 1.45 for sand, 1.30 for limestone, 1.62 for pit run, 1.25 for base course and 0.8 for topsoil (New Mexico EMNRD, from the US Bureau of Land Management), and 1.40 for loose gravel or crushed stone (Missouri DOT). Real material varies with size, moisture and compaction, so ask your supplier for their figure.',
    'A ton here is a US short ton (2,000 lb); a tonne is a metric ton (1,000 kg). 1 short ton per cubic yard is about 1.1866 tonnes per cubic metre.',
    'Amounts to buy are rounded up to the next tenth of a cubic yard, cubic metre, ton or tonne.',
  ],
  method: [
    'Area = length x width, or pi x (diameter / 2) squared.',
    'Volume = area x depth x (1 + extra % / 100); cubic yards = cubic feet / 27; cubic metres = cubic feet x 0.0283168.',
    'Weight in short tons = cubic yards x density in tons per cubic yard; tonnes = short tons x 0.90718474.',
    'Cost = amount to buy in the unit you price by x price.',
  ],
  faq: [
    { q: 'How much does a cubic yard of gravel weigh?', a: 'Roughly 1.4 short tons (about 2,800 lb) when loose. Missouri DOT uses 1.40 tons per cubic yard for gravel and crushed stone, and New Mexico\'s mining agency lists 1.42 for gravel 1/4 to 2 in. Wet or compacted gravel weighs more.' },
    { q: 'How deep should a gravel driveway or path be?', a: 'Paths and patios are often about 2 to 4 inches (5 to 10 cm) of gravel over a prepared base. Driveways usually need a thicker base layer of larger stone under the top layer. Follow your supplier\'s or contractor\'s advice for your soil.' },
    { q: 'What is the difference between a ton and a tonne?', a: 'A US ton (short ton) is 2,000 lb, or 907.18 kg. A tonne (metric ton) is 1,000 kg, or about 2,204.6 lb. Quarries in the US quote short tons; most other countries quote tonnes.' },
    { q: 'Why does my supplier\'s figure differ?', a: 'Density depends on the stone type, its size, how wet it is and how tightly it is packed. The figures here are typical estimating values. If your supplier gives a weight per cubic yard or cubic metre for their product, choose My own density and enter it.' },
  ],
  guide: 'Gravel, sand and crushed stone are sold either by volume (cubic yards or cubic metres) or by weight (tons or tonnes), so this calculator gives both. Start with the area you are covering: the length and width of a rectangle, or the width across a circle. Then enter the depth. A bed 10 ft by 20 ft covered 3 inches deep holds 50 cubic feet, or 1.85 cubic yards.\n\nTo turn volume into weight, the calculator multiplies by a density. Loose gravel and crushed stone weigh about 1.4 short tons per cubic yard; that is the figure Missouri\'s Department of Transportation uses for preliminary estimates. New Mexico\'s mining agency, using factors from the US Bureau of Land Management, lists 1.42 for gravel 1/4 to 2 inches, 1.45 for sand, 1.30 for limestone, 1.62 for pit run, 1.25 for base course and 0.8 for topsoil. These are typical values, not exact ones: wet, compacted or very fine material weighs more.\n\nThe result is shown in US short tons of 2,000 lb and in metric tonnes of 1,000 kg. Amounts to buy are rounded up to the next tenth. Add an extra allowance, often 5 to 10%, if the ground is uneven or the gravel will be compacted, since compacting packs more material into the same space.\n\nIf your supplier gives a density for their product, choose My own density and enter it, in tons per cubic yard or tonnes per cubic metre. Enter a price per ton, tonne, cubic yard or cubic metre to estimate the cost.',
};

export const INPUTS = [
  { id: 'units', label: 'Measurements in', type: 'select', default: 'metric', options: [{ value: 'metric', label: 'Metres and centimetres' }, { value: 'imperial', label: 'Feet and inches' }] },
  { id: 'shape', label: 'Shape', type: 'select', default: 'rect', options: [{ value: 'rect', label: 'Rectangle' }, { value: 'circle', label: 'Circle' }] },
  { id: 'length', label: 'Length, or diameter of a circle (ft or m)', type: 'number', default: 6, min: 0, step: 0.1, main: true },
  { id: 'width', label: 'Width (ft or m, not for a circle)', type: 'number', default: 3, min: 0, step: 0.1, blank: true },
  { id: 'depth', label: 'Depth (in or cm)', type: 'number', default: 7.5, min: 0, step: 0.5, required: true },
  { id: 'material', label: 'Material (typical loose density)', type: 'select', default: 'gravel', options: MATERIALS.map(({ value, label }) => ({ value, label })) },
  { id: 'customDensity', label: 'My density (tons per cu yd, or tonnes per m³)', type: 'number', default: 1.6, min: 0, step: 0.01, blank: true, advanced: true },
  { id: 'waste', label: 'Extra allowance', type: 'percent', default: 0, min: 0, max: 100, step: 1, help: 'Often 5 to 10% for compaction' },
  { id: 'price', label: 'Price (optional)', type: 'money', default: 40, min: 0, step: 0.01, advanced: true },
  { id: 'priceUnit', label: 'Price is per', type: 'select', default: 'tonne', options: [{ value: 'ton', label: 'Short ton (2,000 lb)' }, { value: 'tonne', label: 'Tonne (1,000 kg)' }, { value: 'yd3', label: 'Cubic yard' }, { value: 'm3', label: 'Cubic metre' }], advanced: true },
  { id: 'currency', label: 'Currency', type: 'select', default: 'USD', options: CURRENCIES, advanced: true },
];

const empty = (summary, cur) => ({ headline: { label: 'Gravel needed', amount: 0, display: { text: '–' } }, currency: cur, gross: null, lines: [], summary, notes: [] });

export function calculate(v) {
  const cur = curOf(v.currency);
  const metric = v.units !== 'imperial';
  const circle = v.shape === 'circle';
  const L = val(v.length); const W = val(v.width); const D = val(v.depth);
  if (L === null) return empty(`Enter the ${circle ? 'diameter' : 'length'} to work out the gravel.`, cur);
  if (!circle && W === null) return empty('Enter the width to work out the gravel.', cur);
  if (D === null) return empty('Enter the depth of gravel you want.', cur);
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
  let mat = MATERIALS.find((m) => m.value === v.material) || MATERIALS[0];
  let tpy; let densTxt;
  if (mat.value === 'custom') {
    const c = val(v.customDensity);
    if (c === null || Number.isNaN(c) || c <= 0) { notes.push('Enter your own density to use it; gravel at 1.42 tons per cubic yard was used instead.'); mat = MATERIALS[0]; }
    else if ((metric && c > 5) || (!metric && c > 4)) return empty(`A density of ${nf(c)} is higher than any natural stone. Enter ${metric ? 'tonnes per cubic metre' : 'short tons per cubic yard'}.`, cur);
    else { tpy = metric ? c * M3_PER_YD3 * 1000 / KG_PER_TON : c; densTxt = metric ? `your figure: ${nf(c)} t/m³` : `your figure: ${nf(c)} tons/yd³`; }
  }
  if (mat.value !== 'custom') { tpy = mat.tpy; densTxt = `${nf(mat.tpy)} tons/yd³ (${nf(mat.tpy * KG_PER_TON / 1000 / M3_PER_YD3, 3)} t/m³), typical, ${mat.src}`; }
  const tons = yd3 * tpy;
  const tonnes = tons * KG_PER_TON / 1000;
  const lines = [
    { id: 'area', label: 'Area', amount: metric ? areaFt2 * M_PER_FT ** 2 : areaFt2, kind: 'info', unit: metric ? 'm²' : 'sq ft' },
    { id: 'yd3', label: waste > 0 ? `Cubic yards (with ${nf(waste)}% extra)` : 'Cubic yards', amount: yd3, kind: 'info', unit: 'cu yd' },
    { id: 'ft3', label: 'Cubic feet', amount: ft3, kind: 'info', unit: 'cu ft' },
    { id: 'm3', label: 'Cubic metres', amount: m3, kind: 'info', unit: 'm³' },
    { id: 'density', label: 'Density used', amount: 0, kind: 'info', text: densTxt },
    { id: 'tons', label: 'Weight in short tons (2,000 lb)', amount: tons, kind: 'info', unit: 'tons' },
    { id: 'tonnes', label: 'Weight in tonnes (1,000 kg)', amount: tonnes, kind: 'info', unit: 't' },
    { id: 'tonsBuy', label: 'Tons to buy (rounded up)', amount: upTenth(tons), kind: 'info', unit: 'tons' },
    { id: 'tonnesBuy', label: 'Tonnes to buy (rounded up)', amount: upTenth(tonnes), kind: 'info', unit: 't' },
  ];
  let price = val(v.price); if (price === null || Number.isNaN(price) || price < 0) price = 0;
  const pu = ['ton', 'tonne', 'yd3', 'm3'].includes(v.priceUnit) ? v.priceUnit : 'tonne';
  const qty = { ton: upTenth(tons), tonne: upTenth(tonnes), yd3: upTenth(yd3), m3: upTenth(m3) }[pu];
  const cost = qty * price;
  if (price > 0) lines.push({ id: 'cost', label: `Cost for ${nf(qty, 1)} ${{ ton: 'tons', tonne: 'tonnes', yd3: 'cu yd', m3: 'm³' }[pu]} at ${fmt(price, cur)} each`, amount: cost, kind: 'info' });
  const head = metric ? tonnes : tons;
  return {
    headline: { label: 'Gravel needed', amount: head, display: { amount: head, unit: metric ? 'tonnes' : 'tons', digits: 2 } },
    currency: cur,
    gross: null,
    lines,
    summary: `You need ${nf(yd3)} cu yd (${nf(m3, 3)} m³), which weighs about ${nf(tons)} short tons or ${nf(tonnes)} tonnes at a typical density${price > 0 ? `, costing about ${fmt(cost, cur)}` : ''}.`,
    notes,
  };
}
