// BTU calculator: room air conditioner size from the ENERGY STAR room-size chart (area to be cooled -> BTU per hour),
// with ENERGY STAR's adjustments for a heavily shaded or very sunny room, more than two people and use in a kitchen.
// Pure ES module, no imports.

const nf = (n, dg = 2) => new Intl.NumberFormat('en-US', { maximumFractionDigits: dg }).format(Number.isFinite(n) ? n : 0);
const isBlank = (x) => x === '' || x === null || x === undefined || (typeof x === 'string' && x.trim() === '');
const val = (x) => (isBlank(x) ? null : Number.isFinite(Number(x)) ? Number(x) : NaN);
const SQM_PER_SQFT = 0.09290304; // NIST Handbook 44 Appendix C
const W_PER_BTUH = 0.2930711; // NIST SP 811 Appendix B: Btu(IT)/h to W

// ENERGY STAR "Area To Be Cooled (square feet)" -> "Capacity Needed (BTUs per hour)": [lower bound, upper bound, BTU/h]
const CHART = [
  [100, 150, 5000], [150, 250, 6000], [250, 300, 7000], [300, 350, 8000], [350, 400, 9000], [400, 450, 10000],
  [450, 550, 12000], [550, 700, 14000], [700, 1000, 18000], [1000, 1200, 21000], [1200, 1400, 23000],
  [1400, 1500, 24000], [1500, 2000, 30000], [2000, 2500, 34000],
];

export const META = {
  id: 'btu-calculator',
  category: 'home-and-building',
  title: 'BTU Calculator: Room Air Conditioner Size',
  short: 'AC size (BTU)',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Find the cooling capacity in BTU per hour a room air conditioner needs, from the ENERGY STAR room-size chart with its sun, people and kitchen adjustments.',
  checked: '2026-12-31',
  sources: [
    { label: 'ENERGY STAR: Room Air Conditioners (sizing chart from 100 to 2,500 sq ft and adjustments for shade, sun, people and kitchens)', url: 'https://www.energystar.gov/products/room_air_conditioners' },
    { label: 'NIST Handbook 44 (2027), Appendix C (1 sq ft = 0.09290304 sq m)', url: 'https://www.nist.gov/document/2027-hb-44-appendix-c' },
    { label: 'NIST Guide to the SI (SP 811), Appendix B (1 Btu(IT) per hour = 0.2930711 W)', url: 'https://www.nist.gov/node/777661' },
  ],
  assumptions: [
    'The room area is length x width. Metric sizes are converted to square feet (1 sq ft = 0.09290304 sq m) before the chart is read.',
    'Each chart band runs from its lower figure up to, but not including, its upper figure (so exactly 150 sq ft is in the 150 to 250 band); 2,500 sq ft itself is counted in the last band.',
    'ENERGY STAR does not say in which order to apply the adjustments. Here the 10% shade or sun change is applied to the chart figure first, then 600 BTU/h for each person over two and 4,000 BTU/h for a kitchen are added.',
    'Rooms under 100 sq ft are given the smallest chart size, 5,000 BTU/h. Rooms over 2,500 sq ft are beyond the chart.',
    'This is a rule-of-thumb sizing for one room, not a full heat-load calculation.',
  ],
  method: [
    'Look up the room area in the ENERGY STAR chart, for example 250 up to 300 sq ft needs 7,000 BTU/h.',
    'Heavily shaded room: reduce by 10%. Very sunny room: increase by 10%.',
    'More than two people regularly in the room: add 600 BTU/h for each extra person.',
    'Used in a kitchen: add 4,000 BTU/h.',
    'Kilowatts = BTU/h x 0.2930711 / 1,000.',
  ],
  faq: [
    { q: 'Is a bigger air conditioner better?', a: 'No. ENERGY STAR warns that an oversized unit cools the room too fast to remove much moisture, so it feels damp and clammy, and it switches on and off more, which wastes energy. An undersized unit runs all the time and may never reach a comfortable temperature.' },
    { q: 'What if my size falls between two models?', a: 'Pick the model closest to the figure shown. If you are unsure, check the shading, sun and number of people again, as those adjustments often decide it.' },
    { q: 'How do I convert BTU per hour to kilowatts?', a: 'Multiply by 0.2930711 and divide by 1,000. A 12,000 BTU/h unit is about 3.52 kW of cooling. Note that this is cooling output, not the electricity the unit uses.' },
    { q: 'My space is over 2,500 square feet. What should I do?', a: 'The ENERGY STAR chart for room units stops at 2,500 sq ft. Larger open spaces usually need several units or a central or ducted system, sized with a proper heat-load calculation by a heating and cooling professional.' },
  ],
  guide: 'Room air conditioners are rated by how much heat they can remove in an hour, measured in British thermal units per hour (BTU/h). ENERGY STAR publishes a simple chart that matches the size of the room to the capacity needed. A room of 250 up to 300 square feet needs about 7,000 BTU/h, a room of 450 up to 550 square feet about 12,000 BTU/h, and the chart goes up to 34,000 BTU/h for 2,000 to 2,500 square feet.\n\nEnter the length and width of the room in feet or metres. The calculator works out the floor area, converts metres to square feet, and reads the chart.\n\nENERGY STAR then adjusts for conditions that add or remove heat. If the room is heavily shaded, reduce the capacity by 10%; if it is very sunny, increase it by 10%. If more than two people regularly use the room, add 600 BTU/h for each extra person. If the unit is for a kitchen, add 4,000 BTU/h because cooking gives off a lot of heat.\n\nThe result is a guide for choosing a unit, not a full engineering heat-load calculation. Getting the size right matters: a unit that is too large cools in short bursts and leaves the air damp, while one that is too small runs constantly. Ceiling height, insulation, windows and climate also affect the load, so for an unusual room or a whole home ask a heating and cooling professional.',
};

export const INPUTS = [
  { id: 'units', label: 'Measurements in', type: 'select', default: 'm', options: [{ value: 'm', label: 'Metres' }, { value: 'ft', label: 'Feet' }] },
  { id: 'length', label: 'Room length (m or ft)', type: 'number', default: 5, min: 0, step: 0.1, main: true },
  { id: 'width', label: 'Room width (m or ft)', type: 'number', default: 4, min: 0, step: 0.1, required: true },
  { id: 'sun', label: 'Sun on the room', type: 'select', default: 'normal', options: [{ value: 'normal', label: 'Normal' }, { value: 'shaded', label: 'Heavily shaded (-10%)' }, { value: 'sunny', label: 'Very sunny (+10%)' }] },
  { id: 'people', label: 'People who regularly use the room', type: 'number', default: 2, min: 0, step: 1 },
  { id: 'kitchen', label: 'The unit is for a kitchen (+4,000 BTU/h)', type: 'checkbox', default: false },
];

const empty = (summary) => ({ headline: { label: 'Cooling capacity needed', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary, notes: [] });

export function calculate(v) {
  const metric = v.units !== 'ft';
  const L = val(v.length); const W = val(v.width);
  if (L === null) return empty('Enter the room length to size the air conditioner.');
  if (W === null) return empty('Enter the room width to size the air conditioner.');
  if (Number.isNaN(L) || Number.isNaN(W) || L <= 0 || W <= 0) return empty('The length and width must be more than zero.');
  const notes = [];
  const area = L * W;
  // rounded to a millionth of a sq ft so that metric sizes landing exactly on a band edge (3.048 m x 4.572 m = 150 sq ft) are not lost to float noise
  const sqft = Math.round((metric ? area / SQM_PER_SQFT : area) * 1e6) / 1e6;
  if (sqft > 2500 * (1 + 1e-12)) return { ...empty(`${nf(sqft, 0)} sq ft is beyond the ENERGY STAR room air conditioner chart, which stops at 2,500 sq ft. A space this size usually needs several units or a central system sized by a professional.`), lines: [{ id: 'area', label: 'Room area', amount: sqft, kind: 'info', unit: 'sq ft' }] };
  let row = CHART.find(([lo, hi]) => sqft >= lo && sqft < hi);
  if (!row && sqft >= 2500 * (1 - 1e-12)) row = CHART[CHART.length - 1];
  if (!row) { row = CHART[0]; notes.push('The room is under 100 sq ft, the smallest size on the ENERGY STAR chart, so the smallest capacity, 5,000 BTU/h, is shown.'); }
  const base = row[2];
  const sun = ['shaded', 'sunny'].includes(v.sun) ? v.sun : 'normal';
  const sunAdj = sun === 'shaded' ? -0.1 * base : sun === 'sunny' ? 0.1 * base : 0;
  let people = val(v.people);
  if (people === null || Number.isNaN(people) || people < 0) people = 0;
  if (!Number.isInteger(people)) { people = Math.ceil(people); notes.push(`The number of people was rounded up to ${people}.`); }
  if (people > 1000) { people = 1000; notes.push('The number of people was capped at 1,000.'); }
  const extraPeople = Math.max(0, people - 2);
  const peopleAdj = extraPeople * 600;
  const kitchen = v.kitchen === true || v.kitchen === 'true';
  const kitchenAdj = kitchen ? 4000 : 0;
  const total = base + sunAdj + peopleAdj + kitchenAdj;
  const kw = total * W_PER_BTUH / 1000;
  const lines = [
    { id: 'area', label: 'Room area', amount: sqft, kind: 'info', unit: 'sq ft' },
  ];
  if (metric) lines.push({ id: 'areaM', label: 'Room area (metric)', amount: area, kind: 'info', unit: 'sq m' });
  lines.push({ id: 'base', label: `Chart size (${nf(row[0], 0)} up to ${nf(row[1], 0)} sq ft)`, amount: base, kind: 'info', unit: 'BTU/h' });
  if (sunAdj) lines.push({ id: 'sun', label: sun === 'shaded' ? 'Heavily shaded (-10%)' : 'Very sunny (+10%)', amount: sunAdj, kind: 'info', unit: 'BTU/h' });
  if (peopleAdj) lines.push({ id: 'people', label: `${extraPeople} extra ${extraPeople === 1 ? 'person' : 'people'} (600 each)`, amount: peopleAdj, kind: 'info', unit: 'BTU/h' });
  if (kitchenAdj) lines.push({ id: 'kitchen', label: 'Kitchen', amount: kitchenAdj, kind: 'info', unit: 'BTU/h' });
  lines.push({ id: 'total', label: 'Capacity needed', amount: total, kind: 'info', unit: 'BTU/h' }, { id: 'kw', label: 'Capacity needed in kilowatts', amount: kw, kind: 'info', unit: 'kW' });
  const rows = CHART.map(([lo, hi, b]) => [`${nf(lo, 0)} up to ${nf(hi, 0)}`, `${nf(lo * SQM_PER_SQFT, 1)} up to ${nf(hi * SQM_PER_SQFT, 1)}`, nf(b, 0)]);
  return {
    headline: { label: 'Cooling capacity needed', amount: total, display: { amount: total, unit: 'BTU/h', digits: 0 } },
    gross: null,
    lines,
    summary: `A ${nf(sqft, 0)} sq ft room${metric ? ` (${nf(area, 1)} sq m)` : ''} needs a room air conditioner of about ${nf(total, 0)} BTU per hour (${nf(kw, 2)} kW) by the ENERGY STAR chart${sunAdj || peopleAdj || kitchenAdj ? ' and its adjustments' : ''}.`,
    notes,
    table: { title: 'ENERGY STAR room size chart', columns: ['Area (sq ft)', 'Area (sq m)', 'BTU per hour'], rows },
  };
}
