// Energy converter: joule, kilojoule, calorie, kilocalorie (food Calorie), watt hour, kilowatt hour, British thermal unit
// (IT), therm (US), electronvolt and foot-pound. Factors from NIST SP 811 Appendix B and CODATA (eV exact since 2019).
// Pure ES module, no imports.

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

// Joules per unit. Exact: cal(th) = 4.184 J; kcal = 4,184 J; Wh = 3,600 J; Btu(IT) = 1,055.05585262 J (SP 811 note);
// therm (US) = 105,480,400 J; eV = 1.602176634e-19 J (CODATA, exact); ft-lbf = 0.3048 m x 4.4482216152605 N.
const UNITS0 = [
  { value: 'J', name: 'joules', sym: 'J', f: 1 },
  { value: 'kJ', name: 'kilojoules', sym: 'kJ', f: 1000 },
  { value: 'cal', name: 'calories', sym: 'cal', f: 4.184, note: 'A calorie (small calorie) here is the thermochemical calorie, exactly 4.184 J. The International Table calorie is 4.1868 J, 0.07% larger.' },
  { value: 'kcal', name: 'kilocalories (food Calories)', sym: 'kcal', f: 4184, note: 'A food Calorie (capital C) is a kilocalorie: 1,000 calories, here 4,184 J or 4.184 kJ.' },
  { value: 'Wh', name: 'watt hours', sym: 'Wh', f: 3600, note: 'A watt hour is exactly 3,600 J (1 watt for 1 hour).' },
  { value: 'kWh', name: 'kilowatt hours', sym: 'kWh', f: 3.6e6, note: 'A kilowatt hour, the unit on electricity bills, is exactly 3,600,000 J (3.6 MJ).' },
  { value: 'Btu', name: 'British thermal units (IT)', sym: 'Btu', f: 1055.05585262, note: 'The International Table Btu is exactly 1,055.05585262 J (NIST SP 811).' },
  { value: 'thm', name: 'therms (US)', sym: 'thm', f: 1.054804e8, note: 'The US therm, the legal unit of the US natural gas industry, is exactly 105,480,400 J (about 100,000 Btu). The EC therm is 105,506,000 J.' },
  { value: 'eV', name: 'electronvolts', sym: 'eV', f: 1.602176634e-19, note: 'An electronvolt is exactly 1.602176634 × 10^-19 J (2019 SI definition of the elementary charge).' },
  { value: 'ftlbf', name: 'foot-pounds (force)', sym: 'ft·lbf', f: 0.3048 * 4.4482216152605, note: 'A foot-pound is the work of 1 pound-force over 1 foot: exactly 0.3048 × 4.4482216152605 = 1.3558179483314 J.' },
];
const DEF_FROM = 'kcal', DEF_TO = 'kJ', KIND = 'energy', ALLOW_NEG = false;
const extraNotes = () => [];

export const META = {
  id: 'energy-converter',
  category: 'conversions',
  title: 'Energy Converter (Joules, Calories, kWh, Btu, Therms, eV)',
  short: 'Energy converter',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Convert energy between joules, kJ, calories, food Calories (kcal), Wh, kWh, Btu, therms, electronvolts and foot-pounds.',
  checked: '2026-12-31',
  sources: [
    { label: 'NIST SP 811 Appendix B.8: Factors for units listed alphabetically', url: 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8' },
    { label: 'NIST SP 811 Appendix B.9: Factors by kind of quantity (energy)', url: 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b9' },
    { label: 'NIST SP 811 footnotes (exact Btu IT = 1.055 055 852 62 kJ; pound-force 4.448 221 615 260 5 N; kilocalorie for foods; US therm)', url: 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-footnotes' },
    { label: 'NIST CODATA: electron volt-joule relationship 1.602 176 634 e-19 J (exact)', url: 'https://physics.nist.gov/cuu/Constants/Table/allascii.txt' },
  ],
  assumptions: [
    'The calorie is the thermochemical calorie of exactly 4.184 J, and a food Calorie is 1,000 of these (4.184 kJ). Some tables use the International Table kilocalorie of 4.1868 kJ instead, 0.07% larger.',
    'The Btu is the International Table Btu (1,055.05585262 J) and the therm is the US therm (105,480,400 J).',
    'The foot-pound is foot-pound-force, using standard gravity (9.80665 m/s²).',
    'Results are rounded to the significant figures you choose (8 by default).',
  ],
  method: [
    'Your value is turned into joules by multiplying by the joules in one "from" unit (for example 4,184 for a kcal or 3,600,000 for a kWh).',
    'The joules are then divided by the joules in one "to" unit.',
    'Every other unit is worked out the same way and listed below the answer.',
  ],
  faq: [
    { q: 'How many kJ are in a food Calorie?', a: '4.184 kJ. A 2,000 Calorie day is about 8,368 kJ.' },
    { q: 'Is a Calorie the same as a calorie?', a: 'No. A food Calorie (capital C, or kcal) is 1,000 small calories. Food labels mean kilocalories even when they just say calories.' },
    { q: 'How many Btu are in a kWh?', a: 'About 3,412.1416 Btu. A kWh is 3,600,000 J and a Btu is 1,055.05585262 J.' },
    { q: 'How many kWh are in a therm?', a: 'About 29.300111 kWh in a US therm (105,480,400 J / 3,600,000 J).' },
  ],
  guide: 'Type an amount of energy, choose the unit it is in and the unit you want. The answer is at the top and the same energy is listed in every other unit below, from electronvolts to therms.\n\nThe joule is the SI unit of energy: the work done by a force of one newton over one metre, or one watt for one second. Many other units are fixed multiples of it. A watt hour is 3,600 J and a kilowatt hour, the unit on your electricity bill, is 3.6 million joules. The thermochemical calorie is exactly 4.184 J, and the food Calorie, written with a capital C or as kcal, is a thousand of those, 4.184 kJ.\n\nHeating and gas use older units. The British thermal unit (Btu), roughly the energy to warm one pound of water by one degree Fahrenheit, is defined in the International Table as exactly 1,055.05585262 J. The US therm, used to bill natural gas, is about 100,000 Btu and exactly 105,480,400 J. Physics uses the electronvolt, the energy one electron gains across one volt, exactly 1.602176634 × 10^-19 J. US engineers sometimes measure work in foot-pounds, about 1.3558 J each.\n\nAnswers are rounded to 8 significant figures by default, and very large or tiny answers are shown in powers of ten.',
};

export const INPUTS = [
  { id: 'value', label: 'Energy', type: 'number', default: 1, step: 'any', min: 0, main: true, allowZero: true },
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
