// Paint calculator: wall area (wall length x height) minus doors and windows, times the number of coats, divided by
// the coverage a paint maker prints, to give gallons or litres to buy, with an optional cost. Pure ES module.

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

// NIST Handbook 44 Appendix C: 1 ft = 0.3048 m, 1 sq ft = 0.09290304 m2, 1 US gallon = 3.785411784 L.
const M_PER_FT = 0.3048;
const SQM_PER_SQFT = 0.09290304;
const L_PER_GAL = 3.785411784;
// Behr: "An average window is 15 square feet and an average door is 20 square feet."
const DOOR_SQFT = 20;
const WINDOW_SQFT = 15;
// Coverage in sq ft per US gallon for one coat (low end of each maker's printed range, to be on the safe side).
const COVERAGE = {
  sw: { sqftPerGal: 350, label: 'Sherwin-Williams Emerald: 350 sq ft per gallon' },
  bm: { sqftPerGal: 400, label: 'Benjamin Moore Regal Select: 400 sq ft per gallon' },
  bmca: { sqftPerGal: (37 / 3.79) / SQM_PER_SQFT * L_PER_GAL, label: 'Benjamin Moore (Canada): 37 m² per 3.79 L' },
};
const MAX_SQFT = 1e8;

export const META = {
  id: 'paint-calculator',
  category: 'home-and-building',
  title: 'Paint Calculator: Gallons or Litres for Walls',
  short: 'Paint',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Work out how much paint to buy for a room: wall area minus doors and windows, times coats, divided by the coverage the paint maker prints.',
  checked: '2026-12-31',
  sources: [
    { label: 'Sherwin-Williams Emerald Interior Latex Matte product data sheet (coverage 350-400 sq ft per gallon)', url: 'https://sherwin-williams.com/document/PDS/en/035777358153' },
    { label: 'Benjamin Moore Regal Select Interior, Satin/Pearl, US (coverage 400-450 sq ft per gallon, 1 or 2 coats)', url: 'https://www.benjaminmoore.com/en-us/product/regal-select-waterborne-interior-paint-satin-pearl-1-gallon/N550' },
    { label: 'Benjamin Moore Regal Select Interior, Eggshell, Canada (coverage 37-42 m² per 3.79 L can)', url: 'https://www.benjaminmoore.com/en-ca/product/regal-select-waterborne-interior-paint-eggshell-3-79-l/F549' },
    { label: 'Behr: How much exterior paint to buy (average door 20 sq ft, average window 15 sq ft; 250-400 sq ft per gallon)', url: 'https://www.behr.com/how-to/exterior/how-much-exterior-paint-to-buy' },
    { label: 'NIST Handbook 44 (2026), Appendix C (1 US gallon = 3.785411784 L; 1 sq ft = 0.09290304 m²)', url: 'https://www.nist.gov/document/2026-nist-handbook-44-appendix-c' },
  ],
  assumptions: [
    'Wall area is the total length of the walls (the room\'s perimeter) times the wall height, in feet or metres. Ceilings and trim are not included.',
    'Unless you enter your own sizes, each door counts as 20 sq ft (1.86 m²) and each window as 15 sq ft (1.39 m²), the typical sizes Behr gives.',
    'Coverage uses the low end of each maker\'s printed range for one coat on a smooth, primed surface: 350 sq ft a gallon for Sherwin-Williams Emerald, 400 for Benjamin Moore Regal Select, and 37 m² per 3.79 L can for Benjamin Moore in Canada. Rough, porous or unprimed surfaces take more paint.',
    'Gallons are US gallons. Paint to buy is rounded up to whole gallons and to whole litres.',
  ],
  method: [
    'Wall area = wall length x wall height; paintable area = wall area - doors x door area - windows x window area (never below zero).',
    'Paint area = paintable area x coats x (1 + extra %).',
    'Gallons = paint area in sq ft / coverage per gallon; litres = gallons x 3.785411784 (or paint area in m² / coverage per litre).',
    'Cost = gallons or litres to buy x price per gallon or litre.',
  ],
  faq: [
    { q: 'How much does a gallon of paint cover?', a: 'Paint makers print the coverage on the can and data sheet. Sherwin-Williams lists 350 to 400 sq ft a gallon for Emerald interior paint and Benjamin Moore 400 to 450 for Regal Select, for one coat on a smooth surface. Behr says 250 to 400 sq ft depending on the surface.' },
    { q: 'How many coats of paint do I need?', a: 'Two coats is usual for a colour change or new drywall, and is the default here. One coat can be enough when repainting the same colour with a paint-and-primer product; Benjamin Moore recommends 1 or 2 for Regal Select.' },
    { q: 'Should I subtract doors and windows?', a: 'Yes, for a closer estimate. Behr suggests about 20 sq ft for an average door and 15 sq ft for an average window. If your openings are unusually large, such as patio doors, enter their real size.' },
    { q: 'How much paint do I need for a 12 x 12 room?', a: 'A 12 x 12 ft room with 8 ft walls has 48 ft of wall, so 384 sq ft. Take off one door and one window (35 sq ft) to get 349 sq ft. Two coats is 698 sq ft, which at 350 sq ft a gallon is just under 2 gallons.' },
  ],
  guide: 'To work out how much paint a room needs, start with the wall area. Add up the lengths of all the walls, which for a rectangular room is twice the length plus twice the width, and multiply by the wall height. Then take off the doors and windows you will not paint. Behr suggests about 20 sq ft for an average door and 15 sq ft for an average window, and the calculator uses those typical sizes unless you enter your own.\n\nNext, multiply by the number of coats. Two coats is normal for new drywall or a colour change. Finally, divide by the coverage the paint maker prints. Sherwin-Williams lists 350 to 400 sq ft a gallon for its Emerald interior paint and Benjamin Moore 400 to 450 for Regal Select. Benjamin Moore\'s Canadian cans give 37 to 42 m² per 3.79 L. The calculator uses the low end of each range, or a figure you enter from your own can, so you are less likely to run short.\n\nThe result is rounded up to whole gallons and whole litres, since paint is sold in cans. If the amount is just over a whole gallon, a quart (about a quarter gallon) may be enough for the rest. Keep a little left over for touch-ups.\n\nTextured, porous or very dark surfaces, and big colour changes, can need more paint or a primer coat. Ceilings and trim are not included; work them out separately. Enter a price per gallon or litre to estimate the cost.',
};

export const INPUTS = [
  { id: 'units', label: 'Measurements in', type: 'select', default: 'metric', options: [{ value: 'metric', label: 'Metres (paint in litres)' }, { value: 'imperial', label: 'Feet (paint in US gallons)' }] },
  { id: 'perimeter', label: 'Total length of walls (ft or m)', type: 'number', default: 14, min: 0, step: 0.1, main: true, help: 'For a rectangular room: 2 x length + 2 x width' },
  { id: 'height', label: 'Wall height (ft or m)', type: 'number', default: 2.4, min: 0, step: 0.1, required: true },
  { id: 'doors', label: 'Number of doors', type: 'number', default: 1, min: 0, step: 1, blank: true },
  { id: 'windows', label: 'Number of windows', type: 'number', default: 1, min: 0, step: 1, blank: true },
  { id: 'doorArea', label: 'Area of each door (sq ft or m²), optional', type: 'number', default: 1.86, min: 0, step: 0.1, blank: true, advanced: true, help: 'Blank = typical 20 sq ft (1.86 m²)' },
  { id: 'windowArea', label: 'Area of each window (sq ft or m²), optional', type: 'number', default: 1.39, min: 0, step: 0.1, blank: true, advanced: true, help: 'Blank = typical 15 sq ft (1.39 m²)' },
  { id: 'coats', label: 'Number of coats', type: 'number', default: 2, min: 1, max: 10, step: 1 },
  { id: 'coverage', label: 'Paint coverage', type: 'select', default: 'sw', options: [{ value: 'sw', label: '350 sq ft/gal (Sherwin-Williams Emerald)' }, { value: 'bm', label: '400 sq ft/gal (Benjamin Moore Regal Select)' }, { value: 'bmca', label: '37 m² per 3.79 L (Benjamin Moore Canada)' }, { value: 'custom', label: 'My own figure (below)' }] },
  { id: 'customCoverage', label: 'My coverage (sq ft per gallon or m² per litre)', type: 'number', default: 10, min: 0, step: 0.5, blank: true, advanced: true },
  { id: 'waste', label: 'Extra paint', type: 'percent', default: 0, min: 0, max: 100, step: 1, advanced: true, help: 'For touch-ups or rough surfaces' },
  { id: 'price', label: 'Price per gallon or litre (optional)', type: 'money', default: 50, min: 0, step: 0.01, advanced: true },
  { id: 'currency', label: 'Currency', type: 'select', default: 'USD', options: CURRENCIES, advanced: true },
];

const empty = (summary, cur) => ({ headline: { label: 'Paint to buy', amount: 0, display: { text: '–' } }, currency: cur, gross: null, lines: [], summary, notes: [] });
const count = (x) => { const n = val(x); return n === null || Number.isNaN(n) || n < 0 ? 0 : Math.round(n); };

export function calculate(v) {
  const cur = curOf(v.currency);
  const metric = v.units !== 'imperial';
  const P = val(v.perimeter); const H = val(v.height);
  if (P === null) return empty('Enter the total length of the walls to work out the paint.', cur);
  if (H === null) return empty('Enter the wall height to work out the paint.', cur);
  if (Number.isNaN(P) || Number.isNaN(H) || P < 0 || H < 0) return empty('The wall length and height must be positive numbers.', cur);
  const notes = [];
  const toSqft = (a) => (metric ? a / SQM_PER_SQFT : a);
  const wall = toSqft(P * H);
  if (wall > MAX_SQFT) return empty('That is over 100 million sq ft of wall. Check the units and the sizes.', cur);
  const nd = count(v.doors); const nw = count(v.windows);
  const da = val(v.doorArea); const wa = val(v.windowArea);
  const doorSqft = da !== null && !Number.isNaN(da) && da >= 0 ? toSqft(da) : DOOR_SQFT;
  const winSqft = wa !== null && !Number.isNaN(wa) && wa >= 0 ? toSqft(wa) : WINDOW_SQFT;
  const openings = nd * doorSqft + nw * winSqft;
  if (openings > wall) notes.push('The doors and windows are larger than the wall area, so the paintable area was set to zero.');
  const paintable = Math.max(0, wall - openings);
  let coats = val(v.coats); if (coats === null || Number.isNaN(coats) || coats < 1) coats = 1;
  if (coats > 10) { notes.push('Coats were capped at 10.'); coats = 10; }
  if (!Number.isInteger(coats)) coats = Math.round(coats);
  let waste = val(v.waste); if (waste === null || Number.isNaN(waste) || waste < 0) waste = 0;
  if (waste > 100) { notes.push('Extra paint was capped at 100%.'); waste = 100; }
  const total = paintable * coats * (1 + waste / 100); // sq ft to cover
  let covKey = ['sw', 'bm', 'bmca', 'custom'].includes(v.coverage) ? v.coverage : 'sw';
  let covGal; let covLabel;
  if (covKey === 'custom') {
    const c = val(v.customCoverage);
    if (c === null || Number.isNaN(c) || c <= 0) { notes.push('Enter your own coverage figure to use it; Sherwin-Williams\' 350 sq ft a gallon was used instead.'); covKey = 'sw'; }
    else { covGal = metric ? (c / SQM_PER_SQFT) * L_PER_GAL : c; covLabel = metric ? `your figure: ${nf(c)} m² per litre` : `your figure: ${nf(c)} sq ft per gallon`; }
  }
  if (covKey !== 'custom') { covGal = COVERAGE[covKey].sqftPerGal; covLabel = COVERAGE[covKey].label; }
  const gallons = total / covGal;
  const litres = gallons * L_PER_GAL;
  const galBuy = up(gallons); const litBuy = up(litres);
  const sq = metric ? 'm²' : 'sq ft';
  const show = (a) => (metric ? a * SQM_PER_SQFT : a);
  const lines = [
    { id: 'wall', label: 'Wall area', amount: show(wall), kind: 'info', unit: sq },
    { id: 'openings', label: `Doors and windows (${nd} + ${nw})`, amount: show(Math.min(openings, wall)), kind: 'info', unit: sq },
    { id: 'paintable', label: 'Area to paint', amount: show(paintable), kind: 'info', unit: sq },
    { id: 'total', label: `Area to cover (${coats} ${coats === 1 ? 'coat' : 'coats'}${waste > 0 ? ` + ${nf(waste)}%` : ''})`, amount: show(total), kind: 'info', unit: sq },
    { id: 'coverage', label: 'Coverage per coat', amount: 0, kind: 'info', text: covLabel },
    { id: 'gallons', label: 'Paint needed in US gallons', amount: gallons, kind: 'info', unit: 'gal' },
    { id: 'litres', label: 'Paint needed in litres', amount: litres, kind: 'info', unit: 'L' },
    { id: 'galBuy', label: 'Gallons to buy (rounded up)', amount: galBuy, kind: 'info', unit: 'gal' },
    { id: 'litBuy', label: 'Litres to buy (rounded up)', amount: litBuy, kind: 'info', unit: 'L' },
  ];
  let price = val(v.price); if (price === null || Number.isNaN(price) || price < 0) price = 0;
  const cost = (metric ? litBuy : galBuy) * price;
  if (price > 0) lines.push({ id: 'cost', label: `Cost at ${fmt(price, cur)} per ${metric ? 'litre' : 'gallon'}`, amount: cost, kind: 'info' });
  const buy = metric ? litBuy : galBuy;
  return {
    headline: { label: 'Paint to buy', amount: buy, display: { amount: buy, unit: metric ? 'litres' : (buy === 1 ? 'gallon' : 'gallons'), digits: 0 } },
    currency: cur,
    gross: null,
    lines,
    summary: `${nf(show(paintable))} ${sq} to paint with ${coats} ${coats === 1 ? 'coat' : 'coats'} needs ${nf(gallons)} US gallons (${nf(litres)} L): buy ${metric ? `${nf(litBuy, 0)} litres` : `${nf(galBuy, 0)} ${galBuy === 1 ? 'gallon' : 'gallons'}`}${price > 0 ? `, costing ${fmt(cost, cur)}` : ''}.`,
    notes,
  };
}
