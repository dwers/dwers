// Resistor colour code calculator: 4, 5 and 6-band resistors to resistance, tolerance and temperature coefficient,
// using the IEC 60062:2016 colour code (as summarised by Wikipedia and TE Connectivity). Pure ES module, no imports.

const COLOURS = {
  black: { name: 'Black', digit: 0, mult: 0, tcr: 250 },
  brown: { name: 'Brown', digit: 1, mult: 1, tol: 1, tcr: 100 },
  red: { name: 'Red', digit: 2, mult: 2, tol: 2, tcr: 50 },
  orange: { name: 'Orange', digit: 3, mult: 3, tol: 0.05, tcr: 15 },
  yellow: { name: 'Yellow', digit: 4, mult: 4, tol: 0.02, tcr: 25 },
  green: { name: 'Green', digit: 5, mult: 5, tol: 0.5, tcr: 20 },
  blue: { name: 'Blue', digit: 6, mult: 6, tol: 0.25, tcr: 10 },
  violet: { name: 'Violet', digit: 7, mult: 7, tol: 0.1, tcr: 5 },
  grey: { name: 'Grey', digit: 8, mult: 8, tol: 0.01, tcr: 1 },
  white: { name: 'White', digit: 9, mult: 9 },
  gold: { name: 'Gold', mult: -1, tol: 5 },
  silver: { name: 'Silver', mult: -2, tol: 10 },
  pink: { name: 'Pink', mult: -3 },
  none: { name: 'No band', tol: 20 },
};
const opts = (pred, fmt) => Object.entries(COLOURS).filter(([, c]) => pred(c)).map(([value, c]) => ({ value, label: `${c.name} (${fmt(c)})` }));
const DIGITS = opts((c) => c.digit !== undefined, (c) => c.digit);
const MULTS = opts((c) => c.mult !== undefined, (c) => `x ${c.mult >= 0 ? (10 ** c.mult).toLocaleString('en-US') : (10 ** c.mult).toFixed(-c.mult)}`);
const TOLS = opts((c) => c.tol !== undefined, (c) => `±${c.tol}%`);
const TCRS = opts((c) => c.tcr !== undefined, (c) => `${c.tcr} ppm/K`);

const clean = (x) => Number(x.toPrecision(12));
export function ohmsText(r) {
  if (!Number.isFinite(r)) return '–';
  const steps = [[1e9, 'GΩ'], [1e6, 'MΩ'], [1e3, 'kΩ'], [1, 'Ω'], [1e-3, 'mΩ']];
  const [div, unit] = steps.find(([d]) => Math.abs(r) >= d) || steps[steps.length - 1];
  return `${new Intl.NumberFormat('en-US', { maximumFractionDigits: 6 }).format(clean(r / div))} ${unit}`;
}

export const META = {
  id: 'resistor-color-code-calculator',
  category: 'science-and-tech',
  title: 'Resistor Color Code Calculator (4, 5 and 6 Bands, IEC 60062)',
  short: 'Resistor color code',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Pick the color bands of a 4, 5 or 6-band resistor to read its resistance, tolerance range and temperature coefficient, using the IEC 60062 code.',
  checked: '2026-12-31',
  sources: [
    { label: 'Wikipedia: Electronic color code (IEC 60062:2016 colour table with tolerance and TCR)', url: 'https://en.wikipedia.org/wiki/Electronic_color_code' },
    { label: 'TE Connectivity: Resistor color codes (band layouts and worked examples)', url: 'https://www.te.com/en/products/passive-active-electronic-components/resistors/intersection/resistor-color-codes.html' },
    { label: 'IEC 60062:2016+AMD1:2019 preview (first band nearest the end, 6th band for TCR)', url: 'https://assets.vde-verlag.de/iec-normen/preview-pdf/info_iec60062%7Bed6.1%7Db.pdf' },
  ],
  assumptions: [
    'Colours follow IEC 60062:2016: digits black 0 to white 9; multipliers pink x0.001, silver x0.01, gold x0.1, black x1 up to white x1,000,000,000.',
    'Tolerances: brown ±1%, red ±2%, orange ±0.05%, yellow ±0.02%, green ±0.5%, blue ±0.25%, violet ±0.1%, grey ±0.01%, gold ±5%, silver ±10%, no band ±20%. Yellow and grey tolerances were added in the 2016 edition; older parts may use grey for ±0.05%.',
    'Temperature coefficients (6th band): black 250, brown 100, red 50, orange 15, yellow 25, green 20, blue 10, violet 5, grey 1 ppm/K.',
    'Bands are read from the end the bands are closest to; the tolerance band is usually wider or set apart.',
  ],
  method: [
    '4-band: two digit bands, a multiplier, then tolerance. 5-band: three digit bands, a multiplier, then tolerance. 6-band: as 5-band plus a temperature coefficient band.',
    'Resistance = the digits read as a number x the multiplier, e.g. brown-green-red = 15 x 100 = 1,500 Ω.',
    'Lowest and highest value = resistance x (1 ∓ tolerance). Change per °C = resistance x TCR / 1,000,000.',
  ],
  faq: [
    { q: 'What is brown, black, red, gold?', a: '1, 0 and a multiplier of 100: 10 x 100 = 1,000 Ω (1 kΩ), ±5%, so between 950 Ω and 1,050 Ω.' },
    { q: 'Which end do I start reading from?', a: 'Start at the end the bands are bunched towards. The tolerance band (often gold or silver on 4-band resistors) is usually wider or set a little apart, and it is read last.' },
    { q: 'What does the sixth band mean?', a: 'On a 6-band resistor the last band is the temperature coefficient: how much the resistance changes per kelvin (°C), in parts per million. Brown is 100 ppm/K, so a 10 kΩ resistor changes about 1 Ω per °C.' },
    { q: 'Why does my 5-band resistor read as a strange value?', a: 'You may be reading it backwards. Try reversing the bands; the right direction usually gives a standard value such as 4.7 kΩ or 10 kΩ, and a common tolerance colour (brown, red or gold) at the end.' },
  ],
  guide: 'Most through-hole resistors are too small to print a value on, so they carry coloured bands instead. Each colour stands for a digit from 0 to 9: black, brown, red, orange, yellow, green, blue, violet, grey and white. The bands after the digits give a multiplier (a power of ten) and the tolerance, and on precision parts a final band gives the temperature coefficient.\n\nOn a 4-band resistor the first two bands are digits, the third is the multiplier and the fourth is the tolerance. Yellow, violet, red, gold is 47 x 100 = 4,700 Ω, or 4.7 kΩ, ±5%. On a 5-band resistor there are three digit bands, which allows values like 1.02 kΩ (brown, black, red, brown, brown, ±1%). A 6-band resistor adds a sixth band for the temperature coefficient in ppm per kelvin.\n\nGold and silver as multipliers divide by 10 and 100, for values under 10 Ω, and pink divides by 1,000. As tolerance bands, gold means ±5% and silver ±10%; no band means ±20%. This calculator uses the colour table in IEC 60062:2016, which also gave yellow (±0.02%) and grey (±0.01%) tolerances.\n\nThe result shows the resistance with a kΩ or MΩ prefix, the lowest and highest value allowed by the tolerance, and the change per degree for 6-band parts. If a reading gives an odd value, try reading the resistor from the other end, and check with a multimeter when it matters.',
};

const PICK = { value: '', label: 'Choose a colour' };
export const INPUTS = [
  { id: 'bands', label: 'Number of bands', type: 'select', default: '4', main: true, options: [{ value: '4', label: '4 bands (or 3, no tolerance band)' }, { value: '5', label: '5 bands' }, { value: '6', label: '6 bands' }] },
  { id: 'b1', label: 'Band 1 (1st digit)', type: 'select', default: '', options: [PICK, ...DIGITS] },
  { id: 'b2', label: 'Band 2 (2nd digit)', type: 'select', default: '', options: [PICK, ...DIGITS] },
  { id: 'b3', label: 'Band 3 (3rd digit, 5 and 6-band only)', type: 'select', default: '', options: [PICK, ...DIGITS] },
  { id: 'mult', label: 'Multiplier band', type: 'select', default: '', options: [PICK, ...MULTS] },
  { id: 'tol', label: 'Tolerance band', type: 'select', default: 'gold', options: TOLS },
  { id: 'tcr', label: 'Temperature coefficient band (6-band only)', type: 'select', default: 'brown', options: TCRS },
];

const empty = (summary) => ({ headline: { label: 'Resistance', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary, notes: [] });

export function calculate(v) {
  const n = ['4', '5', '6'].includes(String(v.bands)) ? Number(v.bands) : 4;
  const pick = (id) => COLOURS[v[id]];
  const d = [pick('b1'), pick('b2')];
  if (n >= 5) d.push(pick('b3'));
  const m = pick('mult'), tl = pick('tol'), tc = n === 6 ? pick('tcr') : null;
  if (d.some((c) => !c || c.digit === undefined)) return empty('Choose a digit colour (black to white) for each digit band.');
  if (!m || m.mult === undefined) return empty('Choose a multiplier colour.');
  if (!tl || tl.tol === undefined) return empty('Choose a tolerance colour, or "No band" for ±20%.');
  if (n === 6 && (!tc || tc.tcr === undefined)) return empty('Choose the temperature coefficient colour (6th band).');
  const digits = d.reduce((a, c) => a * 10 + c.digit, 0);
  const r = m.mult >= 0 ? digits * 10 ** m.mult : digits / 10 ** -m.mult;
  const lo = clean(r * (1 - tl.tol / 100)), hi = clean(r * (1 + tl.tol / 100));
  const notes = [];
  if (d[0].digit === 0) notes.push('A first band of black (0) is unusual; check that you are reading the resistor from the right end.');
  if (r === 0) notes.push('All-black digits mean a zero-ohm link (a jumper), not a resistor.');
  const names = [...d, m, ...(tl.name === 'No band' ? [] : [tl]), ...(tc ? [tc] : [])].map((c) => c.name.toLowerCase()).join(', ');
  const lines = [
    { id: 'ohms', label: 'Resistance', amount: r, kind: 'info', unit: 'Ω' },
    { id: 'value', label: 'Value', amount: 0, kind: 'info', text: ohmsText(r) },
    { id: 'tolerance', label: 'Tolerance', amount: tl.tol, kind: 'info', unit: '%' },
    { id: 'min', label: 'Lowest value', amount: lo, kind: 'info', unit: 'Ω' },
    { id: 'max', label: 'Highest value', amount: hi, kind: 'info', unit: 'Ω' },
    { id: 'range', label: 'Range', amount: 0, kind: 'info', text: `${ohmsText(lo)} to ${ohmsText(hi)}` },
  ];
  if (tc) {
    lines.push({ id: 'tcr', label: 'Temperature coefficient', amount: tc.tcr, kind: 'info', unit: 'ppm/K' });
    lines.push({ id: 'per_k', label: 'Change per °C (K)', amount: r * tc.tcr / 1e6, kind: 'info', unit: 'Ω' });
  }
  const tolTxt = `±${tl.tol}%`;
  return {
    headline: { label: 'Resistance', amount: r, display: { text: `${ohmsText(r)} ${tolTxt}` } },
    gross: null,
    lines,
    summary: `${names} = ${ohmsText(r)} ${tolTxt} (${ohmsText(lo)} to ${ohmsText(hi)})${tc ? `, ${tc.tcr} ppm/K` : ''}.`,
    notes,
  };
}
