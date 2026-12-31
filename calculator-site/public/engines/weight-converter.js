// Weight (mass) converter: mg, g, kg, tonne, ounce, pound, stone, US (short) ton, UK (long) ton, troy ounce and metric
// carat, using exact defined factors (NIST Handbook 44 Appendix C, UK Weights and Measures Act 1985 Sch. 1). Pure ES module.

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

// Kilograms per unit, all exact: pound = 0.453 592 37 kg (1959 agreement); ounce = 1/16 lb; stone = 14 lb;
// short ton = 2,000 lb; long ton = 2,240 lb; troy ounce = 0.031 103 476 8 kg; metric carat = 200 mg.
const UNITS0 = [
  { value: 'mg', name: 'milligrams', sym: 'mg', f: 1e-6 },
  { value: 'g', name: 'grams', sym: 'g', f: 0.001 },
  { value: 'kg', name: 'kilograms', sym: 'kg', f: 1 },
  { value: 't', name: 'tonnes (metric tons)', sym: 't', f: 1000, note: 'A tonne (metric ton) is exactly 1,000 kg.' },
  { value: 'oz', name: 'ounces', sym: 'oz', f: 0.028349523125, note: 'The (avoirdupois) ounce is 1/16 pound, exactly 28.349523125 g.' },
  { value: 'lb', name: 'pounds', sym: 'lb', f: 0.45359237, note: 'The pound is exactly 0.45359237 kg (international avoirdupois pound).' },
  { value: 'st', name: 'stone', sym: 'st', f: 6.35029318, note: 'A stone is 14 pounds, exactly 6.35029318 kg.' },
  { value: 'ton_us', name: 'US tons (short tons)', sym: 'US ton', f: 907.18474, note: 'A US (short) ton is 2,000 pounds, exactly 907.18474 kg.' },
  { value: 'ton_uk', name: 'UK tons (long tons)', sym: 'UK ton', f: 1016.0469088, note: 'A UK (long) ton is 2,240 pounds, exactly 1,016.0469088 kg.' },
  { value: 'ozt', name: 'troy ounces', sym: 'oz t', f: 0.0311034768, note: 'A troy ounce, used for gold and silver, is exactly 31.1034768 g, about 10% heavier than an ordinary ounce.' },
  { value: 'ct', name: 'carats (metric)', sym: 'ct', f: 0.0002, note: 'A metric carat, used for gems, is exactly 200 mg. It is not the karat that measures gold purity.' },
];
const DEF_FROM = 'kg', DEF_TO = 'lb', KIND = 'weight', ALLOW_NEG = false;
const extraNotes = () => [];

export const META = {
  id: 'weight-converter',
  category: 'conversions',
  title: 'Weight Converter (kg, Pounds, Ounces, Stone, Tons)',
  short: 'Weight converter',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Convert weight between mg, g, kg, tonnes, ounces, pounds, stone, US and UK tons, troy ounces and carats, using exact legal factors.',
  checked: '2026-12-31',
  sources: [
    { label: 'NIST Handbook 44 (2026) Appendix C: General Tables of Units of Measurement', url: 'https://www.nist.gov/document/2026-nist-handbook-44-appendix-c' },
    { label: 'NIST SP 811 Appendix B.8: Factors for units listed alphabetically', url: 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8' },
    { label: 'UK Weights and Measures Act 1985, Schedule 1 (pound, stone, ton, troy ounce, metric carat)', url: 'https://www.legislation.gov.uk/ukpga/1985/72/schedule/1' },
  ],
  assumptions: [
    'Weight here means mass, as on scales and labels; it is not the force of gravity in newtons.',
    'Ounces and pounds are avoirdupois units; the troy ounce is listed separately.',
    'A US ton is the short ton of 2,000 lb and a UK ton is the long ton of 2,240 lb.',
    'Results are rounded to the significant figures you choose (8 by default); the factors themselves are exact.',
  ],
  method: [
    'Your value is turned into kilograms by multiplying by the kilograms in one "from" unit (for example 0.45359237 for pounds).',
    'The kilograms are then divided by the kilograms in one "to" unit.',
    'Every other unit is worked out the same way and listed below the answer.',
  ],
  faq: [
    { q: 'How many pounds are in a kilogram?', a: 'About 2.2046226 pounds. The pound is defined as exactly 0.45359237 kg, so a kilogram is 1 / 0.45359237 pounds.' },
    { q: 'How much is a stone in kg?', a: 'Exactly 6.35029318 kg. A stone is 14 pounds and is still used in the UK and Ireland for body weight.' },
    { q: 'What is the difference between a US ton and a UK ton?', a: 'A US (short) ton is 2,000 pounds, about 907 kg. A UK (long) ton is 2,240 pounds, about 1,016 kg. A metric tonne is 1,000 kg, between the two.' },
    { q: 'Is a troy ounce the same as an ounce?', a: 'No. A troy ounce is 31.1034768 g and an ordinary (avoirdupois) ounce is 28.349523125 g. Gold, silver and platinum prices use troy ounces.' },
  ],
  guide: 'Pick the unit you have, the unit you want and type the amount. The answer shows at the top and the same weight appears in every other unit below.\n\nAll of these units are tied exactly to the kilogram. Since 1959 the pound has been exactly 0.45359237 kg in the US, the UK and the rest of the Commonwealth. An ounce is one sixteenth of a pound and a stone is 14 pounds, so they are exact too. That is why 1 stone comes out as exactly 6.35029318 kg.\n\nThe word ton causes the most confusion. In the US a ton is 2,000 pounds (a short ton). In the UK the traditional ton is 2,240 pounds (a long ton). The metric tonne, used almost everywhere else and in science, is 1,000 kg. Shipping papers and contracts should say which one they mean.\n\nPrecious metals and gems have their own units. Gold and silver are priced per troy ounce of 31.1034768 g, which is about 10% heavier than an ordinary ounce. Gemstones are weighed in metric carats of exactly 200 mg; this carat is not the karat that tells you the purity of gold. Answers are rounded to 8 significant figures by default; choose more or fewer under More options.',
};

export const INPUTS = [
  { id: 'value', label: 'Weight', type: 'number', default: 1, step: 'any', min: 0, main: true, allowZero: true },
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
