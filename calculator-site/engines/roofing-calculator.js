// Roofing calculator: roof area from the house footprint, the eave overhang and the pitch (x in 12, with the pitch
// multiplier), then roofing squares, shingle bundles (3 per square for standard shingles), underlayment rolls and an
// optional cost. Pure ES module, no imports.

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

const M_PER_FT = 0.3048; // NIST Handbook 44 Appendix C
const SQFT_PER_SQUARE = 100; // GAF: a roofing square is 100 sq ft
// Underlayment roll coverage: GAF FeltBuster synthetic 48 in x 250 ft, 10 squares a roll (sell sheet RESUL183);
// TAMKO No. 15 asphalt felt 36 in x 144 ft, 4 squares a roll (data sheet).
const ROLLS = { synthetic: { sqft: 1000, label: 'synthetic, 10 squares a roll' }, felt15: { sqft: 400, label: 'No. 15 felt, 4 squares a roll' } };
const MAX_SQFT = 1e8;

export const META = {
  id: 'roofing-calculator',
  category: 'home-and-building',
  title: 'Roofing Calculator: Roof Area, Squares, Bundles and Underlayment',
  short: 'Roofing',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Get roof area from the footprint, overhang and pitch, then roofing squares, shingle bundles, underlayment rolls and cost.',
  checked: '2026-12-31',
  sources: [
    { label: 'GAF: How many bundles of shingles are in a square (100 sq ft per square, 3 bundles per square, 10-15% waste)', url: 'https://www.gaf.com/en-us/blog/your-home/how-many-bundles-of-shingles-are-in-a-square---63a47862-f7e1-4e73-abcf-8d09917a8b8d' },
    { label: 'IKO: Estimating How Much Roofing Is Required (area/rake factor table, e.g. 6 in 12 = 1.118)', url: 'https://www.iko.com/na/wp-content/uploads/sites/8/document-library/Estimating-How-Much-Roofing-Is-Required.pdf' },
    { label: 'GAF FeltBuster synthetic roofing felt sell sheet (48 in x 250 ft roll, 10 squares)', url: 'https://www.gaf.com/en-us/document-library/documents/data-sheets/feltbuster-sell-sheet-resul183_data-sheet.pdf' },
    { label: 'TAMKO No. 15 asphalt saturated organic felt data sheet (144 ft x 36 in roll, 4 squares)', url: 'https://www.tamko.com/docs/default-source/data-sheets/TAMKO_No_15_ASTM_Asphalt_Saturated_Organic_Felt_Data_Sheet_Phillipsburg.pdf?sfvrsn=3' },
    { label: 'NIST Handbook 44 (2026), Appendix C (1 ft = 0.3048 m)', url: 'https://www.nist.gov/document/2026-nist-handbook-44-appendix-c' },
  ],
  assumptions: [
    'The footprint is a rectangle measured in feet or metres, and the overhang (in inches or centimetres) is added on all four sides.',
    'The whole roof has one pitch, given as inches of rise per 12 inches of run (x in 12). Hips, valleys, dormers and ridge caps are not counted separately; the waste allowance covers them.',
    'Standard 3-tab and architectural shingles come 3 bundles to a square (100 sq ft), per GAF; some heavier shingles need 4 or 5.',
    'Underlayment rolls use GAF FeltBuster synthetic (10 squares a roll) or TAMKO No. 15 felt (4 squares a roll), with the same waste allowance.',
    'Bundles and rolls are rounded up to whole numbers.',
  ],
  method: [
    'Footprint = (length + 2 x overhang) x (width + 2 x overhang).',
    'Pitch multiplier = square root of (1 + (pitch / 12) squared); for 6 in 12 it is 1.118, matching IKO\'s table.',
    'Roof area = footprint x pitch multiplier; with waste = roof area x (1 + waste % / 100).',
    'Squares = area with waste / 100; bundles = squares x bundles per square, rounded up.',
    'Underlayment rolls = area with waste / roll coverage, rounded up.',
  ],
  faq: [
    { q: 'What is a roofing square?', a: 'A square is 100 square feet of roof, the unit shingles are sold and priced by. A 2,400 sq ft roof is 24 squares. Most standard shingles come in 3 bundles per square, so that roof needs 72 bundles before waste.' },
    { q: 'What does a 6/12 pitch mean?', a: 'The roof rises 6 inches for every 12 inches it runs horizontally. The steeper the pitch, the larger the roof surface is compared with the footprint: 4/12 adds about 5%, 6/12 about 12% and 12/12 about 41%.' },
    { q: 'How much waste should I allow for shingles?', a: 'GAF says contractors usually add 10 to 15% for trimming and waste. Simple gable roofs are at the low end; roofs with many hips, valleys and dormers need more.' },
    { q: 'Can I measure the roof from the ground?', a: 'Yes, roughly. Measure the outside of the house walls, add the overhang, and use the pitch multiplier, which is what this calculator does. For a complicated roof, a roofer\'s measurement or aerial report is more accurate.' },
  ],
  guide: 'A roof is larger than the house beneath it for two reasons. The eaves stick out past the walls, and the roof slopes. This calculator handles both. Measure the length and width of the house footprint, enter how far the eaves overhang the walls, and enter the pitch as inches of rise per 12 inches of run. A 6/12 roof rises 6 inches for every foot across.\n\nThe pitch multiplier turns flat footprint area into real roof area. It is the square root of 1 plus the pitch divided by 12, squared. For a 6/12 roof that is 1.118, so a 2,000 sq ft footprint has about 2,236 sq ft of roof. The values match the slope factor table that IKO publishes for estimating.\n\nShingles are sold by the square, which is 100 sq ft of roof. GAF says most standard 3-tab and architectural shingles come 3 bundles to the square, and that contractors usually add 10 to 15% for waste from cutting at hips, valleys and edges. The calculator adds your waste allowance, then rounds up to whole bundles. It also counts underlayment rolls: GAF FeltBuster synthetic covers 10 squares a roll and TAMKO No. 15 felt covers 4.\n\nThis gives a material estimate for a single-pitch roof. Ridge caps, starter strips, drip edge, flashing and ice and water barrier are extra. Check the bundle coverage printed on the shingles you choose, and follow the maker\'s installation instructions and your local building code.',
};

export const INPUTS = [
  { id: 'units', label: 'Measurements in', type: 'select', default: 'metric', options: [{ value: 'metric', label: 'Metres and centimetres' }, { value: 'imperial', label: 'Feet and inches' }] },
  { id: 'length', label: 'House length (ft or m)', type: 'number', default: 12, min: 0, step: 0.1, main: true },
  { id: 'width', label: 'House width (ft or m)', type: 'number', default: 9, min: 0, step: 0.1, required: true },
  { id: 'overhang', label: 'Eave overhang on each side (in or cm)', type: 'number', default: 30, min: 0, step: 1, blank: true },
  { id: 'pitch', label: 'Roof pitch (inches of rise per 12 in)', type: 'number', default: 6, min: 0, max: 24, step: 0.5, help: 'e.g. 6 for a 6/12 roof' },
  { id: 'waste', label: 'Waste allowance', type: 'percent', default: 10, min: 0, max: 100, step: 1, help: 'GAF: 10 to 15%' },
  { id: 'bundles', label: 'Bundles per square', type: 'select', default: '3', options: [{ value: '3', label: '3 (standard shingles)' }, { value: '4', label: '4' }, { value: '5', label: '5 (heavy specialty)' }] },
  { id: 'roll', label: 'Underlayment', type: 'select', default: 'synthetic', options: [{ value: 'synthetic', label: 'Synthetic, 10 squares a roll' }, { value: 'felt15', label: 'No. 15 felt, 4 squares a roll' }] },
  { id: 'price', label: 'Shingle price (optional)', type: 'money', default: 40, min: 0, step: 0.01, advanced: true },
  { id: 'priceUnit', label: 'Price is per', type: 'select', default: 'bundle', options: [{ value: 'bundle', label: 'Bundle' }, { value: 'square', label: 'Square (100 sq ft)' }], advanced: true },
  { id: 'currency', label: 'Currency', type: 'select', default: 'USD', options: CURRENCIES, advanced: true },
];

const empty = (summary, cur) => ({ headline: { label: 'Bundles of shingles', amount: 0, display: { text: '–' } }, currency: cur, gross: null, lines: [], summary, notes: [] });

export function calculate(v) {
  const cur = curOf(v.currency);
  const metric = v.units !== 'imperial';
  const L = val(v.length); const W = val(v.width);
  if (L === null) return empty('Enter the house length to work out the roof.', cur);
  if (W === null) return empty('Enter the house width to work out the roof.', cur);
  if (Number.isNaN(L) || Number.isNaN(W) || L < 0 || W < 0) return empty('The length and width must be positive numbers.', cur);
  const notes = [];
  let oh = val(v.overhang); if (oh === null || Number.isNaN(oh) || oh < 0) { if (Number.isNaN(oh) || (oh !== null && oh < 0)) notes.push('The overhang was not a positive number, so none was added.'); oh = 0; }
  let pitch = val(v.pitch); if (pitch === null || Number.isNaN(pitch) || pitch < 0) { if (Number.isNaN(pitch) || (pitch !== null && pitch < 0)) notes.push('The pitch was not a positive number, so a flat roof was assumed.'); pitch = 0; }
  if (pitch > 24) return empty('Enter a pitch of 24 in 12 or less (that is already about 63 degrees).', cur);
  // to feet
  const Lft = metric ? L / M_PER_FT : L;
  const Wft = metric ? W / M_PER_FT : W;
  const ohFt = metric ? oh / 100 / M_PER_FT : oh / 12;
  const foot = (Lft + 2 * ohFt) * (Wft + 2 * ohFt);
  const mult = Math.sqrt(1 + (pitch / 12) ** 2);
  const roof = foot * mult;
  if (roof > MAX_SQFT) return empty('That roof is over 100 million sq ft. Check the units and the sizes.', cur);
  let waste = val(v.waste); if (waste === null || Number.isNaN(waste) || waste < 0) waste = 0;
  if (waste > 100) { notes.push('The waste allowance was capped at 100%.'); waste = 100; }
  const withWaste = roof * (1 + waste / 100);
  const squares = withWaste / SQFT_PER_SQUARE;
  const bps = ['3', '4', '5'].includes(String(v.bundles)) ? Number(v.bundles) : 3;
  const bundles = up(squares * bps);
  const roll = ROLLS[v.roll] ? v.roll : 'synthetic';
  const rolls = up(withWaste / ROLLS[roll].sqft);
  const sq2m = M_PER_FT ** 2;
  const angle = Math.atan(pitch / 12) * 180 / Math.PI;
  const lines = [
    { id: 'footprint', label: ohFt > 0 ? 'Footprint with overhang' : 'Footprint', amount: metric ? foot * sq2m : foot, kind: 'info', unit: metric ? 'm²' : 'sq ft' },
    { id: 'mult', label: `Pitch multiplier (${nf(pitch, 2)}/12, ${nf(angle, 1)}°)`, amount: Math.round(mult * 1e4) / 1e4, kind: 'info', unit: 'x' },
    { id: 'roof', label: 'Roof area', amount: roof, kind: 'info', unit: 'sq ft' },
    { id: 'roofM2', label: 'Roof area in square metres', amount: roof * sq2m, kind: 'info', unit: 'm²' },
  ];
  if (waste > 0) lines.push({ id: 'withWaste', label: `Area with ${nf(waste)}% waste`, amount: withWaste, kind: 'info', unit: 'sq ft' });
  lines.push(
    { id: 'squares', label: 'Roofing squares (100 sq ft)', amount: squares, kind: 'info', unit: 'squares' },
    { id: 'bundles', label: `Shingle bundles (${bps} per square)`, amount: bundles, kind: 'info', unit: 'bundles' },
    { id: 'rolls', label: `Underlayment rolls (${ROLLS[roll].label})`, amount: rolls, kind: 'info', unit: 'rolls' },
  );
  let price = val(v.price); if (price === null || Number.isNaN(price) || price < 0) price = 0;
  const pu = v.priceUnit === 'square' ? 'square' : 'bundle';
  const cost = pu === 'bundle' ? bundles * price : (bundles / bps) * price;
  if (price > 0) lines.push({ id: 'cost', label: `Shingle cost at ${fmt(price, cur)} per ${pu}`, amount: cost, kind: 'info' });
  return {
    headline: { label: 'Bundles of shingles', amount: bundles, display: { amount: bundles, unit: bundles === 1 ? 'bundle' : 'bundles', digits: 0 } },
    currency: cur,
    gross: null,
    lines,
    summary: `A ${nf(pitch, 2)}/12 roof over this footprint is ${nf(roof, 0)} sq ft (${nf(roof * sq2m, 1)} m²). With ${nf(waste)}% waste that is ${nf(squares)} squares: ${nf(bundles, 0)} bundles and ${nf(rolls, 0)} ${rolls === 1 ? 'roll' : 'rolls'} of underlayment${price > 0 ? `, with shingles costing ${fmt(cost, cur)}` : ''}.`,
    notes,
  };
}
