// Area converter: sq mm, sq cm, sq m, hectare, sq km, sq inch, sq foot, sq yard, acre, sq mile, plus the South Asian marla
// and kanal (1 kanal = 20 marla; marla of 272.25 sq ft by default or 225 sq ft). Exact factors from NIST Handbook 44
// Appendix C (international foot). Pure ES module, no imports.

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

// Square metres per unit. Exact: inch 0.0254 m, foot 0.3048 m, yard 0.9144 m, mile 1609.344 m; acre = 43,560 sq ft;
// hectare = 10,000 m². Marla = 272.25 sq ft (30.25 sq yd) or 225 sq ft (25 sq yd); kanal = 20 marla.
const FT2 = 0.09290304;
const MARLA = { '272.25': 272.25, '225': 225 };
const marlaFt2 = (v) => MARLA[String(v.marla)] || 272.25;
const UNITS0 = [
  { value: 'mm2', name: 'square millimetres', sym: 'mm²', f: 1e-6 },
  { value: 'cm2', name: 'square centimetres', sym: 'cm²', f: 1e-4 },
  { value: 'm2', name: 'square metres', sym: 'm²', f: 1 },
  { value: 'ha', name: 'hectares', sym: 'ha', f: 1e4, note: 'A hectare is exactly 10,000 m² (100 m × 100 m).' },
  { value: 'km2', name: 'square kilometres', sym: 'km²', f: 1e6 },
  { value: 'in2', name: 'square inches', sym: 'sq in', f: 0.00064516 },
  { value: 'ft2', name: 'square feet', sym: 'sq ft', f: FT2, note: 'A square foot is exactly 0.09290304 m².' },
  { value: 'yd2', name: 'square yards', sym: 'sq yd', f: 0.83612736 },
  { value: 'acre', name: 'acres', sym: 'acres', f: 4046.8564224, note: 'An acre is exactly 43,560 sq ft (4,840 sq yd) = 4,046.8564224 m².' },
  { value: 'mi2', name: 'square miles', sym: 'sq mi', f: 2589988.110336, note: 'A square mile is exactly 640 acres = 2,589,988.110336 m².' },
  { value: 'marla', name: 'marla', sym: 'marla', f: 272.25 * FT2 },
  { value: 'kanal', name: 'kanal', sym: 'kanal', f: 20 * 272.25 * FT2 },
];
const unitsFor = (v) => {
  const mf = marlaFt2(v);
  const mnote = `Marla here is ${mf === 225 ? '225 sq ft (25 sq yd), used by many property listings' : '272.25 sq ft (30.25 sq yd), the traditional standard'}; 1 kanal = 20 marla = ${mf * 20} sq ft. Sizes differ between places, so check which marla your document uses.`;
  return UNITS0.map((u) => (u.value === 'marla' ? { ...u, f: mf * FT2, note: mnote } : u.value === 'kanal' ? { ...u, f: 20 * mf * FT2, note: mnote } : u));
};
const DEF_FROM = 'm2', DEF_TO = 'ft2', KIND = 'area', ALLOW_NEG = false;

export const META = {
  id: 'area-converter',
  category: 'conversions',
  title: 'Area Converter (sq m, sq ft, Acres, Hectares, Marla, Kanal)',
  short: 'Area converter',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Convert area between square metres, feet, yards, miles, hectares, acres, and marla and kanal (272.25 or 225 sq ft marla).',
  checked: '2026-12-31',
  sources: [
    { label: 'NIST Handbook 44 (2026) Appendix C: General Tables of Units of Measurement', url: 'https://www.nist.gov/document/2026-nist-handbook-44-appendix-c' },
    { label: 'NIST SP 811 Appendix B.8: Factors for units listed alphabetically', url: 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8' },
    { label: 'UK Weights and Measures Act 1985, Schedule 1 (acre = 4840 sq yd, square mile = 640 acres)', url: 'https://www.legislation.gov.uk/ukpga/1985/72/schedule/1' },
    { label: 'Wikipedia: Marla (unit) — 272.25 sq ft (30.25 sq yd) standard, 20 marla = 1 kanal (not an official source)', url: 'https://en.wikipedia.org/wiki/Marla_(unit)' },
    { label: 'Zameen.com: Plot size conversions in Pakistan — 225 sq ft marla, 4,500 sq ft kanal (not an official source)', url: 'https://www.zameen.com/blog/plot-size-conversions-pakistan.html' },
  ],
  assumptions: [
    'Feet, yards, inches and miles are the international units (1 foot = 0.3048 m exactly); the acre is 43,560 international square feet.',
    'No official Pakistani government source giving the marla in square feet could be found. The default marla is the traditional 272.25 sq ft (30.25 sq yd); a 225 sq ft (25 sq yd) marla can be chosen instead. 1 kanal is always 20 marla.',
    'Results are rounded to the significant figures you choose (8 by default).',
  ],
  method: [
    'Your value is turned into square metres by multiplying by the square metres in one "from" unit (for example 0.09290304 for square feet).',
    'The square metres are then divided by the square metres in one "to" unit.',
    'A marla is 272.25 sq ft × 0.09290304 = 25.29285264 m² (or 225 sq ft = 20.903184 m²); a kanal is 20 marla.',
  ],
  faq: [
    { q: 'How many square feet are in a square metre?', a: 'About 10.763910 sq ft. A square foot is exactly 0.09290304 m², so a square metre is 1 / 0.09290304 sq ft.' },
    { q: 'How many acres are in a hectare?', a: 'About 2.4710538 acres. An acre is 4,046.8564224 m² and a hectare is 10,000 m².' },
    { q: 'How many square feet is a marla?', a: 'It depends on where the land is. The traditional standard is 272.25 sq ft (30.25 sq yd), while many property listings and some housing schemes use 225 sq ft (25 sq yd). Choose the one your title papers or society uses.' },
    { q: 'How many marla are in a kanal?', a: '20 marla make 1 kanal: 5,445 sq ft with a 272.25 sq ft marla, or 4,500 sq ft with a 225 sq ft marla.' },
  ],
  guide: 'Type an area, choose the unit it is in and the unit you want. The answer appears at the top and the same area is shown in every other unit below, from square millimetres up to square miles.\n\nThe metric units step by powers of ten: 1 m² is 10,000 cm², a hectare is 10,000 m² and a square kilometre is 100 hectares. The imperial and US units all come from the foot of exactly 0.3048 m, so a square foot is exactly 0.09290304 m², an acre (43,560 sq ft) is exactly 4,046.8564224 m² and a square mile (640 acres) is exactly 2,589,988.110336 m².\n\nMarla and kanal are land units used in Pakistan, India and Bangladesh. A kanal is always 20 marla, but the marla itself is not the same everywhere. The traditional size, standardised in the British era and still widely used in Pakistan, is 272.25 sq ft (30.25 square yards), making a kanal 5,445 sq ft. Many property listings and some housing schemes use a rounder 225 sq ft marla (25 square yards), making a kanal 4,500 sq ft. We could not find an official government table that fixes one value, so pick the marla size under More options that matches your documents.\n\nAnswers are rounded to 8 significant figures by default.',
};

export const INPUTS = [
  { id: 'value', label: 'Area', type: 'number', default: 1, step: 'any', min: 0, main: true, allowZero: true },
  { id: 'from', label: 'From', type: 'select', default: DEF_FROM, options: UNITS0.map((u) => ({ value: u.value, label: `${cap0(u.name)} (${u.sym})` })) },
  { id: 'to', label: 'To', type: 'select', default: DEF_TO, options: UNITS0.map((u) => ({ value: u.value, label: `${cap0(u.name)} (${u.sym})` })) },
  { id: 'marla', label: 'Marla size', type: 'select', default: '272.25', options: [{ value: '272.25', label: '272.25 sq ft (30.25 sq yd, standard)' }, { value: '225', label: '225 sq ft (25 sq yd)' }], advanced: true },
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
