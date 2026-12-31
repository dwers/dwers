// Length converter: mm, cm, m, km, inch, foot, yard, mile, nautical mile, micrometre and light year, using exact defined
// factors (NIST Handbook 44 Appendix C, NIST SP 811 Appendix B.8, IAU light-year). Pure ES module, no imports.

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

// Metres per unit. All exact by definition: international yard and pound agreement (1959) for in/ft/yd/mi,
// international nautical mile 1852 m, IAU light-year = c x Julian year (365.25 d) = 9 460 730 472 580 800 m.
const UNITS0 = [
  { value: 'mm', name: 'millimetres', sym: 'mm', f: 0.001 },
  { value: 'cm', name: 'centimetres', sym: 'cm', f: 0.01 },
  { value: 'm', name: 'metres', sym: 'm', f: 1 },
  { value: 'km', name: 'kilometres', sym: 'km', f: 1000 },
  { value: 'um', name: 'micrometres', sym: 'µm', f: 1e-6 },
  { value: 'in', name: 'inches', sym: 'in', f: 0.0254, note: 'The inch is exactly 2.54 cm (international inch, NIST Handbook 44).' },
  { value: 'ft', name: 'feet', sym: 'ft', f: 0.3048, note: 'The foot is exactly 0.3048 m (12 inches).' },
  { value: 'yd', name: 'yards', sym: 'yd', f: 0.9144, note: 'The yard is exactly 0.9144 m (3 feet).' },
  { value: 'mi', name: 'miles', sym: 'mi', f: 1609.344, note: 'The mile is exactly 1,609.344 m (5,280 feet).' },
  { value: 'nmi', name: 'nautical miles', sym: 'nmi', f: 1852, note: 'The international nautical mile is exactly 1,852 m.' },
  { value: 'ly', name: 'light years', sym: 'ly', f: 9460730472580800, note: 'A light year is exactly 9,460,730,472,580,800 m: the distance light travels in a Julian year of 365.25 days (IAU).' },
];
const DEF_FROM = 'm', DEF_TO = 'ft', KIND = 'length', ALLOW_NEG = false;
const extraNotes = (from, to) => (from.value === 'ft' || to.value === 'ft' || from.value === 'mi' || to.value === 'mi'
  ? ['These are international feet and miles. The old US survey foot (1200/3937 m) is about 2 parts per million longer and has been obsolete in the US since 1 January 2023.'] : []);

export const META = {
  id: 'length-converter',
  category: 'conversions',
  title: 'Length Converter (mm, cm, m, km, Inches, Feet, Miles)',
  short: 'Length converter',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Convert length between mm, cm, metres, km, inches, feet, yards, miles, nautical miles, micrometres and light years with exact factors.',
  checked: '2026-12-31',
  sources: [
    { label: 'NIST Handbook 44 (2026) Appendix C: General Tables of Units of Measurement', url: 'https://www.nist.gov/document/2026-nist-handbook-44-appendix-c' },
    { label: 'NIST SP 811 Appendix B.8: Factors for units listed alphabetically', url: 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8' },
    { label: 'NIST CODATA: speed of light in vacuum 299 792 458 m/s (exact)', url: 'https://physics.nist.gov/cuu/Constants/Table/allascii.txt' },
    { label: 'NIST: U.S. survey foot (obsolete from 1 January 2023)', url: 'https://www.nist.gov/pml/us-surveyfoot' },
    { label: 'Wikipedia: Light-year (IAU definition, 9 460 730 472 580 800 m exactly)', url: 'https://en.wikipedia.org/wiki/Light-year' },
  ],
  assumptions: [
    'Inches, feet, yards and miles are the international units of 1959 (1 inch = 2.54 cm exactly).',
    'The nautical mile is the international nautical mile of 1,852 m.',
    'A light year is the IAU value: light speed times a Julian year of 365.25 days.',
    'Results are rounded to the significant figures you choose (8 by default); the factors themselves are exact.',
  ],
  method: [
    'Your value is turned into metres by multiplying by the metres in one "from" unit (for example 0.3048 for feet).',
    'The metres are then divided by the metres in one "to" unit (for example 1,609.344 for miles).',
    'Every other unit is worked out the same way and shown below the answer.',
  ],
  faq: [
    { q: 'How many centimetres are in an inch?', a: 'Exactly 2.54. The inch has been defined as 2.54 cm since 1959, so 12 inches (1 foot) is exactly 30.48 cm.' },
    { q: 'How many feet are in a metre?', a: 'About 3.2808399 feet. A metre is 1 / 0.3048 feet, which does not come out to a whole number.' },
    { q: 'Is a nautical mile the same as a mile?', a: 'No. A nautical mile is 1,852 m, about 1.15 ordinary (statute) miles. It is used at sea and in aviation.' },
    { q: 'How far is a light year in kilometres?', a: 'About 9.46 trillion km (9,460,730,472,580.8 km exactly).' },
  ],
  guide: 'This converter changes a length from one unit to another and shows the same length in every other unit at once. Pick the unit you have, the unit you want and type the number.\n\nThe imperial and US units are all defined from the metre. Since the 1959 international agreement, an inch is exactly 2.54 cm, a foot exactly 30.48 cm, a yard exactly 91.44 cm and a mile exactly 1,609.344 m. That means conversions such as feet to metres are exact; any long string of decimals you see, such as 3.2808399 feet in a metre, comes only from dividing by those exact numbers.\n\nThe nautical mile, used for sea and air navigation, is exactly 1,852 m. It is linked to knots: one knot is one nautical mile per hour. The light year is an astronomical distance, defined by the International Astronomical Union as the distance light travels in a vacuum in 365.25 days, about 9.46 trillion km.\n\nAnswers are rounded to 8 significant figures by default, which is more than enough for building, travel and school work. Very large or very small answers are shown in powers of ten, such as 1.0570008 × 10^-16 light years in a metre. Choose more significant figures under More options if you need them.',
};

export const INPUTS = [
  { id: 'value', label: 'Length', type: 'number', default: 1, step: 'any', min: 0, main: true, allowZero: true },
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
