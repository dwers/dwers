// Volume converter: ml, L, cubic metres and centimetres, US teaspoon, tablespoon, fluid ounce, cup, pint, quart, gallon,
// UK fluid ounce, pint, gallon, cubic inch and cubic foot. Exact factors: US gallon = 231 cubic inches (NIST Handbook 44
// Appendix C), UK gallon = 4.546 09 L (UK Weights and Measures Act 1985, NIST SP 811). Pure ES module, no imports.

// ---- shared helpers (copied into each converter; engines may not import each other's private code) ----
const SIGS = ['4', '6', '8', '10', '12', '15'];
const SIG_OPTS = SIGS.map((s) => ({ value: s, label: `${s} significant figures` }));
const sigOf = (s) => (SIGS.includes(String(s)) ? Number(s) : 8);
// Read a number box: '' / null / non-numbers give NaN (so "missing" can be told apart from 0).
const readNum = (x) => {
  if (x === '' || x === null || x === undefined || typeof x === 'boolean') return NaN;
  if (typeof x === 'number') return x;
  const s = String(x).trim().replace(/[,\s]/g, '');
  return s ? Number(s) : NaN;
};
// Format to `sig` significant figures with no float noise; very large or tiny values in "× 10^n" form.
function fmt(x, sig = 8) {
  if (!Number.isFinite(x)) return '–';
  if (x === 0) return '0';
  const a = Math.abs(x);
  if (a >= 1e15 || a < 1e-6) {
    const [m, e] = x.toExponential(sig - 1).split('e');
    const mm = m.includes('.') ? m.replace(/0+$/, '').replace(/\.$/, '') : m;
    return `${mm} × 10^${Number(e)}`;
  }
  const r = Number(x.toPrecision(sig));
  const dec = Math.max(0, sig - 1 - Math.floor(Math.log10(Math.abs(r))));
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: Math.min(dec, 20) }).format(r);
}
const missing = (label, summary) => ({ headline: { label, amount: 0, display: { text: '–' } }, gross: null, lines: [], summary, notes: [] });
const cap0 = (s) => s.charAt(0).toUpperCase() + s.slice(1);

// Litres per unit, all exact. US: gallon = 231 in³ = 3.785411784 L; quart = 1/4 gal; pint = 1/8; cup = 1/16;
// fl oz = 1/128; tablespoon = 1/2 fl oz; teaspoon = 1/6 fl oz. UK: gallon = 4.54609 L; pint = 1/8 gal; fl oz = 1/160 gal.
const USGAL = 3.785411784, UKGAL = 4.54609;
const UNITS0 = [
  { value: 'ml', name: 'millilitres', sym: 'ml', f: 0.001 },
  { value: 'l', name: 'litres', sym: 'L', f: 1 },
  { value: 'm3', name: 'cubic metres', sym: 'm³', f: 1000 },
  { value: 'cm3', name: 'cubic centimetres', sym: 'cm³', f: 0.001, note: 'A cubic centimetre (cc) is exactly 1 ml.' },
  { value: 'tsp', name: 'US teaspoons', sym: 'US tsp', f: USGAL / 768, note: 'A US teaspoon is 1/6 US fl oz, about 4.9289216 ml (exact: 4.92892159375 ml).' },
  { value: 'tbsp', name: 'US tablespoons', sym: 'US tbsp', f: USGAL / 256, note: 'A US tablespoon is 3 teaspoons or 1/2 US fl oz, about 14.786765 ml.' },
  { value: 'floz_us', name: 'US fluid ounces', sym: 'US fl oz', f: USGAL / 128, note: 'A US fluid ounce is 1/128 US gallon, exactly 29.5735295625 ml.' },
  { value: 'cup_us', name: 'US cups', sym: 'US cups', f: USGAL / 16, note: 'A US customary cup is 8 US fl oz, exactly 236.5882365 ml.' },
  { value: 'pt_us', name: 'US pints', sym: 'US pt', f: USGAL / 8, note: 'A US liquid pint is 16 US fl oz, exactly 473.176473 ml.' },
  { value: 'qt_us', name: 'US quarts', sym: 'US qt', f: USGAL / 4, note: 'A US liquid quart is 2 US pints, exactly 946.352946 ml.' },
  { value: 'gal_us', name: 'US gallons', sym: 'US gal', f: USGAL, note: 'A US gallon is exactly 231 cubic inches = 3.785411784 L.' },
  { value: 'floz_uk', name: 'UK fluid ounces', sym: 'UK fl oz', f: UKGAL / 160, note: 'A UK (imperial) fluid ounce is 1/20 UK pint, exactly 28.4130625 ml.' },
  { value: 'pt_uk', name: 'UK pints', sym: 'UK pt', f: UKGAL / 8, note: 'A UK (imperial) pint is 20 UK fl oz, exactly 568.26125 ml.' },
  { value: 'gal_uk', name: 'UK gallons', sym: 'UK gal', f: UKGAL, note: 'A UK (imperial) gallon is exactly 4.54609 L.' },
  { value: 'in3', name: 'cubic inches', sym: 'cu in', f: 0.016387064, note: 'A cubic inch is exactly 16.387064 ml (2.54 cm cubed).' },
  { value: 'ft3', name: 'cubic feet', sym: 'cu ft', f: 28.316846592, note: 'A cubic foot is exactly 28.316846592 L (0.3048 m cubed).' },
];
const DEF_FROM = 'l', DEF_TO = 'gal_us', KIND = 'volume', ALLOW_NEG = false;
const extraNotes = (from, to) => ((/_us$|tsp|tbsp/.test(from.value) && /_uk$/.test(to.value)) || (/_uk$/.test(from.value) && /_us$|tsp|tbsp/.test(to.value))
  ? ['US and UK units share names but not sizes: a UK pint (568 ml) is about 20% bigger than a US pint (473 ml), while a UK fluid ounce (28.4 ml) is a little smaller than a US one (29.6 ml).'] : []);

export const META = {
  id: 'volume-converter',
  category: 'conversions',
  title: 'Volume Converter (ml, Litres, US and UK Gallons, Cups, Pints)',
  short: 'Volume converter',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Convert volume between ml, litres, cubic metres, US cups, pints, quarts, gallons, UK pints and gallons, fluid ounces and cubic feet.',
  checked: '2026-12-31',
  sources: [
    { label: 'NIST Handbook 44 (2026) Appendix C: General Tables of Units of Measurement', url: 'https://www.nist.gov/document/2026-nist-handbook-44-appendix-c' },
    { label: 'NIST SP 811 Appendix B.8: Factors for units listed alphabetically', url: 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8' },
    { label: 'UK Weights and Measures Act 1985, Schedule 1 (gallon = 4.546 09 dm³; pint; fluid ounce = 1/20 pint)', url: 'https://www.legislation.gov.uk/ukpga/1985/72/schedule/1' },
  ],
  assumptions: [
    'US units are US customary liquid measures based on the 231 cubic inch gallon; US dry pints and quarts are not included.',
    'UK units are imperial measures based on the gallon of exactly 4.54609 litres.',
    'The US cup is the customary cup of 8 US fluid ounces (236.5882365 ml), not the 250 ml metric cup.',
    'Results are rounded to the significant figures you choose (8 by default); the factors themselves are exact.',
  ],
  method: [
    'Your value is turned into litres by multiplying by the litres in one "from" unit (for example 3.785411784 for a US gallon).',
    'The litres are then divided by the litres in one "to" unit.',
    'Every other unit is worked out the same way and listed below the answer.',
  ],
  faq: [
    { q: 'How many litres are in a US gallon?', a: 'Exactly 3.785411784 litres. A UK (imperial) gallon is bigger: exactly 4.54609 litres.' },
    { q: 'How many ml are in a cup?', a: 'A US customary cup is about 236.59 ml (8 US fluid ounces). Recipes from Australia, Canada and New Zealand often use a 250 ml metric cup instead.' },
    { q: 'Is a UK pint bigger than a US pint?', a: 'Yes. A UK pint is 568.26125 ml and a US liquid pint is 473.176473 ml, so the UK pint is about 20% bigger.' },
    { q: 'How many cubic feet are in a cubic metre?', a: 'About 35.314667 cubic feet. A cubic foot is exactly 0.028316846592 m³.' },
  ],
  guide: 'Type a volume, choose the unit it is in and the unit you want. The answer shows at the top and the same volume is listed in every other unit below, so you can compare US and UK measures at a glance.\n\nMetric volumes are simple: 1,000 ml make a litre, a millilitre is the same as a cubic centimetre, and 1,000 litres make a cubic metre. US measures are built from the gallon, which is defined as exactly 231 cubic inches, or 3.785411784 litres. A US gallon holds 4 quarts, 8 pints, 16 cups or 128 fluid ounces, and a fluid ounce holds 2 tablespoons or 6 teaspoons.\n\nUK (imperial) measures are larger and are based on a gallon of exactly 4.54609 litres, split into 8 pints of 20 fluid ounces each. Because a UK pint has 20 fluid ounces and a US pint only 16, a UK pint is about 20% larger, even though a UK fluid ounce is slightly smaller than a US one. Fuel and drinks from the two countries are easy to mix up for this reason.\n\nCubic inches and cubic feet come from the international inch of exactly 2.54 cm, so they convert exactly too. Answers are rounded to 8 significant figures by default; for cooking by weight, use the cooking measurement converter.',
};

export const INPUTS = [
  { id: 'value', label: 'Volume', type: 'number', default: 1, step: 'any', min: 0, main: true, allowZero: true },
  { id: 'from', label: 'From', type: 'select', default: DEF_FROM, options: UNITS0.map((u) => ({ value: u.value, label: `${cap0(u.name)} (${u.sym})` })) },
  { id: 'to', label: 'To', type: 'select', default: DEF_TO, options: UNITS0.map((u) => ({ value: u.value, label: `${cap0(u.name)} (${u.sym})` })) },
  { id: 'sig', label: 'Precision', type: 'select', default: '8', options: SIG_OPTS, advanced: true },
];

// ---- linear conversion: value in base unit = value x f ----
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
export function calculate(v) {
  const UNITS = typeof unitsFor === 'function' ? unitsFor(v) : UNITS0;
  const BY = Object.fromEntries(UNITS.map((u) => [u.value, u]));
  const sig = sigOf(v.sig);
  const from = BY[v.from] || BY[DEF_FROM];
  const to = BY[v.to] || BY[DEF_TO];
  const head = `${cap(from.name)} to ${to.name}`;
  const x = readNum(v.value);
  if (!Number.isFinite(x)) return missing(head, `Enter the ${KIND} to convert from ${from.name} to ${to.name}.`);
  if (x < 0 && !ALLOW_NEG) return missing(head, `Enter a ${KIND} of 0 or more; a negative ${KIND} has no meaning here.`);
  const base = x * from.f;
  const conv = (u) => (u === from ? x : base / u.f);
  const tidy = (n) => (Number.isFinite(n) ? Number(n.toPrecision(15)) : 0);
  const y = conv(to);
  if (!Number.isFinite(base) || !Number.isFinite(y)) return missing(head, 'That number is too large to convert. Try a smaller value or a bigger unit.');
  const show = (n, u) => (Number.isFinite(n) ? `${fmt(n, sig)} ${u.sym}` : 'too large to show');
  const lines = UNITS.filter((u) => u !== from).map((u) => { const n = conv(u); return { id: u.value, label: cap(u.name), amount: tidy(n), kind: 'info', text: show(n, u) }; });
  const notes = [];
  if (from !== to) notes.push(`1 ${from.sym} = ${fmt(from.f / to.f, 12)} ${to.sym}, and 1 ${to.sym} = ${fmt(to.f / from.f, 12)} ${from.sym}.`);
  for (const u of from === to ? [from] : [from, to]) if (u.note) notes.push(u.note);
  if (typeof extraNotes === 'function') notes.push(...extraNotes(from, to, x, y, sig));
  return {
    headline: { label: head, amount: tidy(y), display: { text: show(y, to) } },
    gross: null,
    lines,
    summary: `${fmt(x, sig)} ${from.sym} = ${show(y, to)}.`,
    notes,
  };
}
