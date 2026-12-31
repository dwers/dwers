// Concrete calculator: volume of a slab, footing, round column or set of steps in cubic yards, cubic feet and cubic
// metres, with an optional waste allowance, the number of premixed bags (40, 60 and 80 lb Quikrete yields, and 25 kg)
// and an optional cost. Pure ES module, no imports.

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

// NIST Handbook 44 Appendix C: 1 ft = 0.3048 m; 1 cu ft = 0.028316846592 m3; 1 cu yd = 27 cu ft.
const M_PER_FT = 0.3048;
const M3_PER_FT3 = 0.028316846592;
const FT3_PER_YD3 = 27;
// Bag yields. Quikrete Concrete Mix No. 1101 data sheet: 40 lb about 0.30 cu ft, 60 lb about 0.45 cu ft, 80 lb about
// 0.60 cu ft. 25 kg: Sakrete (Canada) prints 30 kg -> about 0.014 m3, scaled to 25 kg = 0.014 x 25 / 30 m3.
const BAGS = [
  { id: 'bag40', label: '40 lb bags', yieldFt3: 0.30 },
  { id: 'bag60', label: '60 lb bags', yieldFt3: 0.45 },
  { id: 'bag80', label: '80 lb bags', yieldFt3: 0.60 },
  { id: 'bag25', label: '25 kg bags', yieldFt3: (0.014 * 25 / 30) / M3_PER_FT3 },
];
const MAX_M3 = 1e6; // a million cubic metres is far beyond any bagged or truck pour

export const META = {
  id: 'concrete-calculator',
  category: 'home-and-building',
  title: 'Concrete Calculator: Slabs, Footings, Columns, Steps and Bags',
  short: 'Concrete',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Work out concrete for a slab, footing, round column or steps in cubic yards, cubic feet and cubic metres, plus 40, 60, 80 lb and 25 kg bags.',
  checked: '2026-12-31',
  sources: [
    { label: 'QUIKRETE Concrete Mix No. 1101 data sheet (yields: 40 lb about 0.30 cu ft, 60 lb about 0.45 cu ft, 80 lb about 0.60 cu ft)', url: 'https://www.Quikrete.com/PDFs/DATA_SHEET-Concrete Mix 1101.pdf' },
    { label: 'SAKRETE Concrete Mix product data sheet, Canada (30 kg bag yields about 0.014 m³)', url: 'https://can.sika.com/dam/dms/ca01/i/Sakrete%20Concrete%20Mix_pds-en.pdf' },
    { label: 'Kilsaran Multi-Purpose Concrete 25 kg data sheet (cross-check: 10 bags about 0.1 m³, 40 bags about 0.5 m³)', url: 'https://brooksonline.ie/media/product-files/file/UN0427_1.pdf' },
    { label: 'NIST Handbook 44 (2026), Appendix C: General Tables of Units of Measurement', url: 'https://www.nist.gov/document/2026-nist-handbook-44-appendix-c' },
  ],
  assumptions: [
    'Long sizes (length, width, column height) are in feet or metres; thickness, depth, diameter, rise and run are in inches or centimetres, as set by the units choice.',
    'Bag counts use the approximate yields printed by Quikrete for its Concrete Mix: 0.30 cu ft per 40 lb bag, 0.45 per 60 lb and 0.60 per 80 lb.',
    'No common maker prints a yield for a 25 kg bag of standard concrete mix that we could confirm, so the 25 kg figure is Sakrete\'s 30 kg yield (0.014 m³) scaled by weight: about 0.0117 m³ (11.7 litres) a bag. Kilsaran\'s 25 kg table gives a similar 0.01 to 0.0125 m³. Check the yield printed on your bag.',
    'Steps are treated as solid blocks stacked from the ground: the bottom step is one rise high and the top step is all the rises high, each one run deep. A landing at the top is not included; add it as a slab.',
    'Waste is added on top of the measured volume. Bag counts are rounded up to whole bags.',
  ],
  method: [
    'Slab or footing volume = length x width x thickness. Round column volume = pi x (diameter / 2) squared x height.',
    'Steps volume = width x run x rise x n x (n + 1) / 2 for n steps.',
    'Volume is multiplied by the number of identical pours and by (1 + waste % / 100).',
    'Cubic yards = cubic feet / 27; cubic metres = cubic feet x 0.0283168 (NIST).',
    'Bags = volume in cubic feet / yield per bag, rounded up.',
  ],
  faq: [
    { q: 'How many 80 lb bags of concrete make a cubic yard?', a: 'A cubic yard is 27 cubic feet. Quikrete prints a yield of about 0.60 cu ft for an 80 lb bag of its Concrete Mix, so it takes 27 / 0.60 = 45 bags. With 60 lb bags (0.45 cu ft) it takes 60, and with 40 lb bags (0.30 cu ft) it takes 90.' },
    { q: 'How thick should a concrete slab be?', a: 'Patios and walkways are often 4 inches (10 cm) thick, and driveways for cars are often 4 to 6 inches. Footings depend on the load and on local frost depth and building code, so check your local rules or an engineer for structural work.' },
    { q: 'How much extra concrete should I order?', a: 'Many builders add about 5 to 10% for uneven ground, spills and forms that bow out. Running short in the middle of a pour is worse than having a little left over.' },
    { q: 'Should I use bags or ready-mix?', a: 'Bags suit small jobs such as fence posts, steps and small pads. For more than about one cubic yard (0.76 m³), a ready-mix truck is usually easier and gives a more even pour. Suppliers sell ready-mix by the cubic yard or cubic metre.' },
  ],
  guide: 'Concrete is sold by volume, so the first step is to work out how much space you need to fill. For a slab or a footing, that is length times width times thickness. A 10 ft by 10 ft patio that is 4 inches thick holds 33.3 cubic feet, or about 1.23 cubic yards. A round column or a fence post hole is a cylinder, and a set of steps is a stack of blocks, one for each step, getting taller as you go up.\n\nChoose the shape, then enter the long sizes in feet or metres and the thickness, diameter, rise and run in inches or centimetres. If you are pouring several identical pieces, such as eight fence post holes, enter how many. The result shows the volume in cubic yards, cubic feet and cubic metres, which is what ready-mix suppliers use.\n\nFor smaller jobs the calculator also counts premixed bags. It uses the yields Quikrete prints for its standard Concrete Mix: about 0.30 cu ft for a 40 lb bag, 0.45 for a 60 lb bag and 0.60 for an 80 lb bag. For 25 kg bags it uses about 11.7 litres a bag, based on Sakrete\'s printed 30 kg yield. Different products, such as fast-setting or high-strength mixes, can yield a little differently, so check your bag.\n\nAdd a waste allowance, often 5 to 10%, for uneven ground and spills. Bags are rounded up to whole bags. Enter a price per cubic yard, cubic metre or bag to estimate the cost. For structural work such as foundations, follow your local building code and an engineer\'s design.',
};

export const INPUTS = [
  { id: 'units', label: 'Measurements in', type: 'select', default: 'metric', options: [{ value: 'metric', label: 'Metres and centimetres' }, { value: 'imperial', label: 'Feet and inches' }] },
  { id: 'shape', label: 'What are you pouring?', type: 'select', default: 'slab', options: [{ value: 'slab', label: 'Slab' }, { value: 'footing', label: 'Footing' }, { value: 'column', label: 'Round column or post hole' }, { value: 'steps', label: 'Steps' }] },
  { id: 'length', label: 'Length, column height or steps width (ft or m)', type: 'number', default: 3, min: 0, step: 0.1, main: true },
  { id: 'width', label: 'Width of slab or footing (ft or m)', type: 'number', default: 3, min: 0, step: 0.1, blank: true },
  { id: 'thick', label: 'Thickness or depth of slab or footing (in or cm)', type: 'number', default: 10, min: 0, step: 0.5, blank: true },
  { id: 'diameter', label: 'Column diameter (in or cm)', type: 'number', default: 30, min: 0, step: 0.5, blank: true },
  { id: 'steps', label: 'Number of steps', type: 'number', default: 3, min: 0, step: 1, blank: true },
  { id: 'rise', label: 'Rise per step (in or cm)', type: 'number', default: 18, min: 0, step: 0.5, blank: true },
  { id: 'run', label: 'Run (tread depth) per step (in or cm)', type: 'number', default: 28, min: 0, step: 0.5, blank: true },
  { id: 'count', label: 'How many identical pours', type: 'number', default: 1, min: 1, step: 1 },
  { id: 'waste', label: 'Waste allowance', type: 'percent', default: 0, min: 0, max: 100, step: 1, help: 'Often 5 to 10% extra' },
  { id: 'price', label: 'Price (optional)', type: 'money', default: 150, min: 0, step: 0.01, advanced: true },
  { id: 'priceUnit', label: 'Price is per', type: 'select', default: 'm3', options: [{ value: 'yd3', label: 'Cubic yard' }, { value: 'm3', label: 'Cubic metre' }, { value: 'bag40', label: '40 lb bag' }, { value: 'bag60', label: '60 lb bag' }, { value: 'bag80', label: '80 lb bag' }, { value: 'bag25', label: '25 kg bag' }], advanced: true },
  { id: 'currency', label: 'Currency', type: 'select', default: 'USD', options: CURRENCIES, advanced: true },
];

const empty = (summary, cur) => ({ headline: { label: 'Concrete needed', amount: 0, display: { text: '–' } }, currency: cur, gross: null, lines: [], summary, notes: [] });

export function calculate(v) {
  const cur = curOf(v.currency);
  const metric = v.units !== 'imperial';
  const shape = ['slab', 'footing', 'column', 'steps'].includes(v.shape) ? v.shape : 'slab';
  const big = metric ? 'm' : 'ft';
  const small = metric ? 'cm' : 'in';
  // convert to feet
  const bigFt = (x) => (metric ? x / M_PER_FT : x);
  const smallFt = (x) => (metric ? x / 100 / M_PER_FT : x / 12);
  const need = { slab: ['length', 'width', 'thick'], footing: ['length', 'width', 'thick'], column: ['length', 'diameter'], steps: ['length', 'steps', 'rise', 'run'] }[shape];
  const names = { length: shape === 'column' ? 'column height' : shape === 'steps' ? 'width of the steps' : 'length', width: 'width', thick: shape === 'footing' ? 'depth' : 'thickness', diameter: 'diameter', steps: 'number of steps', rise: 'rise per step', run: 'run per step' };
  const x = {};
  for (const k of need) {
    const n = val(v[k]);
    if (n === null) return empty(`Enter the ${names[k]} to work out the concrete.`, cur);
    if (Number.isNaN(n) || n < 0) return empty(`The ${names[k]} must be a positive number.`, cur);
    x[k] = n;
  }
  const notes = [];
  let count = val(v.count); if (count === null || Number.isNaN(count) || count < 1) count = 1;
  if (!Number.isInteger(count)) { count = Math.ceil(count); notes.push(`The number of pours was rounded up to ${count}.`); }
  let ft3; let desc;
  if (shape === 'slab' || shape === 'footing') {
    ft3 = bigFt(x.length) * bigFt(x.width) * smallFt(x.thick);
    desc = `${shape === 'slab' ? 'Slab' : 'Footing'} ${nf(x.length, 3)} x ${nf(x.width, 3)} ${big}, ${nf(x.thick, 2)} ${small} ${shape === 'slab' ? 'thick' : 'deep'}`;
  } else if (shape === 'column') {
    ft3 = Math.PI * (smallFt(x.diameter) / 2) ** 2 * bigFt(x.length);
    desc = `Column ${nf(x.diameter, 2)} ${small} across, ${nf(x.length, 3)} ${big} high`;
  } else {
    let n = x.steps;
    if (!Number.isInteger(n)) { n = Math.round(n); notes.push(`The number of steps was rounded to ${n}.`); }
    if (n > 1000) return empty('Enter 1,000 steps or fewer.', cur);
    ft3 = bigFt(x.length) * smallFt(x.run) * smallFt(x.rise) * n * (n + 1) / 2;
    desc = `${n} ${n === 1 ? 'step' : 'steps'}, ${nf(x.length, 3)} ${big} wide, ${nf(x.rise, 2)} ${small} rise, ${nf(x.run, 2)} ${small} run`;
  }
  ft3 *= count;
  if (ft3 * M3_PER_FT3 > MAX_M3) return empty(`That is over ${nf(MAX_M3, 0)} cubic metres. Check the units and the sizes.`, cur);
  let waste = val(v.waste); if (waste === null || Number.isNaN(waste) || waste < 0) waste = 0;
  if (waste > 100) { notes.push('The waste allowance was capped at 100%.'); waste = 100; }
  const net = ft3;
  ft3 = net * (1 + waste / 100);
  const yd3 = ft3 / FT3_PER_YD3;
  const m3 = ft3 * M3_PER_FT3;
  const bags = BAGS.map((b) => ({ ...b, n: up(ft3 / b.yieldFt3) }));
  const lines = [
    { id: 'desc', label: 'Pour', amount: 0, kind: 'info', text: count > 1 ? `${desc} (x${count})` : desc },
  ];
  if (waste > 0) lines.push({ id: 'net', label: 'Volume before waste', amount: net, kind: 'info', unit: 'cu ft' });
  lines.push(
    { id: 'yd3', label: waste > 0 ? `Cubic yards (with ${nf(waste)}% waste)` : 'Cubic yards', amount: yd3, kind: 'info', unit: 'cu yd' },
    { id: 'ft3', label: 'Cubic feet', amount: ft3, kind: 'info', unit: 'cu ft' },
    { id: 'm3', label: 'Cubic metres', amount: m3, kind: 'info', unit: 'm³' },
  );
  for (const b of bags) lines.push({ id: b.id, label: `Or ${b.label} (${b.id === 'bag25' ? 'about 11.7 L each' : `${nf(b.yieldFt3)} cu ft each`})`, amount: b.n, kind: 'info', unit: 'bags' });
  let price = val(v.price); if (price === null || Number.isNaN(price) || price < 0) price = 0;
  const pu = ['yd3', 'm3', 'bag40', 'bag60', 'bag80', 'bag25'].includes(v.priceUnit) ? v.priceUnit : 'm3';
  let cost = 0;
  if (price > 0) {
    const qty = pu === 'yd3' ? yd3 : pu === 'm3' ? m3 : bags.find((b) => b.id === pu).n;
    cost = qty * price;
    const puTxt = { yd3: 'cubic yard', m3: 'cubic metre', bag40: '40 lb bag', bag60: '60 lb bag', bag80: '80 lb bag', bag25: '25 kg bag' }[pu];
    lines.push({ id: 'cost', label: `Cost at ${fmt(price, cur)} per ${puTxt}`, amount: cost, kind: 'info' });
  }
  if (yd3 > 1) notes.push('Over about one cubic yard (0.76 m³), ready-mix delivered by truck is usually easier than mixing bags.');
  const head = metric ? m3 : yd3;
  return {
    headline: { label: 'Concrete needed', amount: head, display: { amount: head, unit: metric ? 'm³' : 'cu yd', digits: 2 } },
    currency: cur,
    gross: null,
    lines,
    summary: `You need ${nf(yd3)} cu yd (${nf(ft3)} cu ft, ${nf(m3, 3)} m³) of concrete${waste > 0 ? ` including ${nf(waste)}% waste` : ''}: ${nf(bags[2].n, 0)} bags of 80 lb, ${nf(bags[1].n, 0)} of 60 lb or ${nf(bags[3].n, 0)} of 25 kg${price > 0 ? `, costing about ${fmt(cost, cur)}` : ''}.`,
    notes,
  };
}
