// Tile calculator: how many tiles and boxes cover a floor or wall, from the area, the tile size and the grout gap,
// with a waste allowance and an optional price per tile, box or unit of area. Pure ES module, no imports.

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

const SQM_PER_SQFT = 0.09290304; // NIST Handbook 44 Appendix C
const MAX_TILES = 1e9;

export const META = {
  id: 'tile-calculator',
  category: 'home-and-building',
  title: 'Tile Calculator: Tiles and Boxes for a Floor or Wall',
  short: 'Tiles',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Work out how many tiles and boxes you need for a floor or wall from its size, the tile size and the grout gap, with waste and cost.',
  checked: '2026-12-31',
  sources: [
    { label: 'Inch Calculator: Tile Calculator (method and worked backsplash example; 10% overage standard for straight lay, 15 to 20% for patterns)', url: 'https://www.inchcalculator.com/tile-calculator/' },
    { label: 'Porcelanosa: Tile calculator guide (divide the area by the tile area and add 10% for breakage and spares)', url: 'https://store.porcelanosa.com/uk/ask-the-expert/tile-calculator' },
    { label: 'CLE Tile: How much extra tile to buy (10% baseline, 15% for intricate patterns or diagonal layouts)', url: 'https://www.cletile.com/blogs/cle-education/how-much-extra-tile-to-buy' },
    { label: 'Calculator.net: Tile Calculator (gap between tiles is part of the tile spacing)', url: 'https://www.calculator.net/tile-calculator.html' },
    { label: 'NIST Handbook 44 (2026), Appendix C (1 sq ft = 0.09290304 sq m; 1 in = 2.54 cm)', url: 'https://www.nist.gov/document/2026-nist-handbook-44-appendix-c' },
  ],
  assumptions: [
    'The area is a rectangle measured in feet or metres. The tile size is in inches or centimetres and the grout gap in inches or millimetres, as set by the units choice.',
    'Each tile plus its share of grout takes up (tile length + gap) x (tile width + gap). Leaving the gap blank counts no grout, which gives slightly more tiles.',
    'Waste of 10% is a common default from tile sellers for a straight layout; patterns and diagonal layouts often need 15% or more.',
    'Tiles and boxes are rounded up to whole numbers. Cut pieces are not reused.',
  ],
  method: [
    'Area = length x width (sq ft = sq m / 0.09290304).',
    'Space per tile = (tile length + gap) x (tile width + gap), converted to the same unit as the area.',
    'Tiles for the area = area / space per tile; tiles to buy = that x (1 + waste %), rounded up.',
    'Boxes = tiles to buy / tiles per box, rounded up. Cost = tiles or boxes bought x price; a price per unit of area is applied to the face area of the tiles bought (tile length x width).',
  ],
  faq: [
    { q: 'How much extra tile should I buy?', a: 'Tile sellers commonly suggest 10% extra for a straight layout, to cover cuts, breakage and a few spares for later repairs. For diagonal, herringbone or other patterns, 15% or more is usual because more tiles are cut.' },
    { q: 'Does the grout gap really change the number of tiles?', a: 'A little. Each joint adds to the space a tile covers, so wider joints need fewer tiles. With 12 in tiles and 1/8 in joints, the gap saves about 2%. With small mosaic tiles the effect is larger.' },
    { q: 'How do I measure a room that is not a rectangle?', a: 'Split it into rectangles, work out each area, and add them. Use the square footage calculator for several shapes, then multiply the length and width here to match the total, or run this calculator once for each part.' },
    { q: 'Why buy all the tiles at once?', a: 'Tiles from different production runs (lots) can differ slightly in shade and size. Buying everything, including spares, from the same lot avoids a visible patch if you run short.' },
  ],
  guide: 'To work out how many tiles you need, start with the area you are covering. Measure the length and width of the floor or wall and multiply them. Then work out how much space one tile takes. That is the tile itself plus half of the grout joint on each side, which is the same as the tile length plus one gap times the tile width plus one gap. Divide the area by that space and you have the number of tiles that would cover it with no waste.\n\nIn practice some tiles are cut at the edges, a few break, and it is wise to keep spares for repairs, so tile sellers usually suggest adding about 10% for a simple straight layout and 15% or more for diagonal or patterned layouts. The calculator adds the waste you choose and rounds up to whole tiles.\n\nIf you enter how many tiles come in a box, it rounds up to whole boxes as well, since most shops sell tile by the box. The number of tiles per box, or the square feet or square metres a box covers, is printed on the box and on the product page.\n\nEnter a price per tile, per box, or per square foot or square metre to estimate the cost. When you buy, check that all boxes come from the same production lot so the colour matches. Grout and adhesive are not included; their makers print coverage on the bag.',
};

export const INPUTS = [
  { id: 'units', label: 'Measurements in', type: 'select', default: 'metric', options: [{ value: 'metric', label: 'Metres, cm and mm' }, { value: 'imperial', label: 'Feet and inches' }] },
  { id: 'length', label: 'Area length (ft or m)', type: 'number', default: 3, min: 0, step: 0.1, main: true },
  { id: 'width', label: 'Area width (ft or m)', type: 'number', default: 2.5, min: 0, step: 0.1, required: true },
  { id: 'tileL', label: 'Tile length (in or cm)', type: 'number', default: 30, min: 0, step: 0.1, required: true },
  { id: 'tileW', label: 'Tile width (in or cm)', type: 'number', default: 30, min: 0, step: 0.1, required: true },
  { id: 'gap', label: 'Grout gap (in or mm)', type: 'number', default: 3, min: 0, step: 0.5, blank: true, help: 'e.g. 1/8 in = 0.125, or 3 mm' },
  { id: 'perBox', label: 'Tiles per box (optional)', type: 'number', default: 10, min: 0, step: 1, blank: true },
  { id: 'waste', label: 'Waste allowance', type: 'percent', default: 10, min: 0, max: 100, step: 1, help: '10% for straight lay, 15% or more for patterns' },
  { id: 'price', label: 'Price (optional)', type: 'money', default: 2, min: 0, step: 0.01, advanced: true },
  { id: 'priceUnit', label: 'Price is per', type: 'select', default: 'tile', options: [{ value: 'tile', label: 'Tile' }, { value: 'box', label: 'Box' }, { value: 'sqft', label: 'Square foot' }, { value: 'sqm', label: 'Square metre' }], advanced: true },
  { id: 'currency', label: 'Currency', type: 'select', default: 'USD', options: CURRENCIES, advanced: true },
];

const empty = (summary, cur) => ({ headline: { label: 'Tiles to buy', amount: 0, display: { text: '–' } }, currency: cur, gross: null, lines: [], summary, notes: [] });

export function calculate(v) {
  const cur = curOf(v.currency);
  const metric = v.units !== 'imperial';
  const names = { length: 'area length', width: 'area width', tileL: 'tile length', tileW: 'tile width' };
  const x = {};
  for (const k of Object.keys(names)) {
    const n = val(v[k]);
    if (n === null) return empty(`Enter the ${names[k]} to work out the tiles.`, cur);
    if (Number.isNaN(n) || n < 0) return empty(`The ${names[k]} must be a positive number.`, cur);
    x[k] = n;
  }
  if (x.tileL === 0 || x.tileW === 0) return empty('The tile length and width must be more than zero.', cur);
  const notes = [];
  let gap = val(v.gap); if (gap === null || Number.isNaN(gap) || gap < 0) { if (Number.isNaN(gap) || (gap !== null && gap < 0)) notes.push('The grout gap was not a positive number, so no gap was used.'); gap = 0; }
  // everything to square metres
  const areaM2 = metric ? x.length * x.width : x.length * x.width * SQM_PER_SQFT;
  const tileLm = metric ? x.tileL / 100 : x.tileL * 0.0254;
  const tileWm = metric ? x.tileW / 100 : x.tileW * 0.0254;
  const gapM = metric ? gap / 1000 : gap * 0.0254;
  const spaceM2 = (tileLm + gapM) * (tileWm + gapM);
  const exact = areaM2 / spaceM2;
  let waste = val(v.waste); if (waste === null || Number.isNaN(waste) || waste < 0) waste = 0;
  if (waste > 100) { notes.push('The waste allowance was capped at 100%.'); waste = 100; }
  const withWaste = exact * (1 + waste / 100);
  if (withWaste > MAX_TILES) return empty(`That is over ${nf(MAX_TILES, 0)} tiles. Check the units: tile sizes are in ${metric ? 'centimetres' : 'inches'}.`, cur);
  const cover = up(exact);
  const buy = up(withWaste);
  const sqU = metric ? 'sq m' : 'sq ft';
  const area = metric ? areaM2 : areaM2 / SQM_PER_SQFT;
  const tileArea = metric ? tileLm * tileWm : (x.tileL * x.tileW) / 144;
  let perBox = val(v.perBox); if (perBox === null || Number.isNaN(perBox) || perBox <= 0) perBox = 0;
  if (perBox && !Number.isInteger(perBox)) { perBox = Math.floor(perBox); if (!perBox) perBox = 1; notes.push(`Tiles per box was rounded down to ${perBox}.`); }
  const boxes = perBox ? up(buy / perBox) : 0;
  const lines = [
    { id: 'area', label: 'Area to tile', amount: area, kind: 'info', unit: sqU },
    { id: 'tileArea', label: 'Area of one tile', amount: tileArea, kind: 'info', unit: sqU },
    { id: 'exact', label: 'Tiles to cover the area (no waste)', amount: cover, kind: 'info', unit: 'tiles' },
    { id: 'buy', label: `Tiles to buy (with ${nf(waste)}% waste)`, amount: buy, kind: 'info', unit: 'tiles' },
  ];
  if (perBox) lines.push({ id: 'boxes', label: `Boxes of ${nf(perBox, 0)}`, amount: boxes, kind: 'info', unit: 'boxes' }, { id: 'boxTiles', label: 'Tiles in those boxes', amount: boxes * perBox, kind: 'info', unit: 'tiles' });
  let price = val(v.price); if (price === null || Number.isNaN(price) || price < 0) price = 0;
  const pu = ['tile', 'box', 'sqft', 'sqm'].includes(v.priceUnit) ? v.priceUnit : 'tile';
  let cost = 0;
  if (price > 0) {
    if (pu === 'box' && !perBox) { notes.push('Enter the tiles per box to price by the box.'); }
    else {
      // tiles actually bought: whole boxes if a box size is known
      const tilesBought = perBox ? boxes * perBox : buy;
      const qty = pu === 'tile' ? tilesBought : pu === 'box' ? boxes : pu === 'sqm' ? tilesBought * tileLm * tileWm : tilesBought * tileLm * tileWm / SQM_PER_SQFT;
      cost = qty * price;
      const puTxt = { tile: 'tile', box: 'box', sqft: 'sq ft', sqm: 'sq m' }[pu];
      lines.push({ id: 'cost', label: `Cost at ${fmt(price, cur)} per ${puTxt}`, amount: cost, kind: 'info' });
    }
  }
  const gapTxt = gap > 0 ? ` with a ${nf(gap, 3)} ${metric ? 'mm' : 'in'} gap` : '';
  return {
    headline: { label: 'Tiles to buy', amount: buy, display: { amount: buy, unit: buy === 1 ? 'tile' : 'tiles', digits: 0 } },
    currency: cur,
    gross: null,
    lines,
    summary: `${nf(area)} ${sqU} of ${nf(x.tileL, 2)} x ${nf(x.tileW, 2)} ${metric ? 'cm' : 'in'} tiles${gapTxt} needs ${nf(cover, 0)} tiles, or ${nf(buy, 0)} with ${nf(waste)}% waste${perBox ? ` (${nf(boxes, 0)} ${boxes === 1 ? 'box' : 'boxes'} of ${nf(perBox, 0)})` : ''}${cost > 0 ? `, costing ${fmt(cost, cur)}` : ''}.`,
    notes,
  };
}
