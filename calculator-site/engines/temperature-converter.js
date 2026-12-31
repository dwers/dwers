// Temperature converter: Celsius, Fahrenheit, Kelvin and Rankine, with the exact NIST SP 811 relations
// (T/K = t/°C + 273.15; t/°C = (t/°F - 32)/1.8; T/K = (t/°F + 459.67)/1.8; T/K = (T/°R)/1.8). Warns below absolute zero.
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

const UNITS = [
  { value: 'C', name: 'Celsius', sym: '°C', toK: (x) => x + 273.15, fromK: (k) => k - 273.15 },
  { value: 'F', name: 'Fahrenheit', sym: '°F', toK: (x) => (x + 459.67) / 1.8, fromK: (k) => k * 1.8 - 459.67 },
  { value: 'K', name: 'Kelvin', sym: 'K', toK: (x) => x, fromK: (k) => k },
  { value: 'R', name: 'Rankine', sym: '°R', toK: (x) => x / 1.8, fromK: (k) => k * 1.8 },
];
const BY = Object.fromEntries(UNITS.map((u) => [u.value, u]));
// Direct formulas between pairs (fewer steps, less rounding); others go through kelvin.
const DIRECT = {
  'C>F': (x) => x * 1.8 + 32, 'F>C': (x) => (x - 32) / 1.8, 'C>R': (x) => (x + 273.15) * 1.8, 'R>C': (x) => x / 1.8 - 273.15,
  'F>R': (x) => x + 459.67, 'R>F': (x) => x - 459.67,
};
const conv = (x, a, b) => (a === b ? x : DIRECT[`${a.value}>${b.value}`] ? DIRECT[`${a.value}>${b.value}`](x) : b.fromK(a.toK(x)));
const DECS = ['0', '1', '2', '3', '4', '6'];
const DEC_OPTS = DECS.map((d) => ({ value: d, label: d === '0' ? 'Whole degrees' : `${d} decimal place${d === '1' ? '' : 's'}` }));
const tfmt = (x, d) => {
  const r = Number(Number(x.toPrecision(12)).toFixed(d));
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: d }).format(Object.is(r, -0) ? 0 : r).replace('-', '−');
};
const DEF_FROM = 'C', DEF_TO = 'F';

export const META = {
  id: 'temperature-converter',
  category: 'conversions',
  title: 'Temperature Converter (Celsius, Fahrenheit, Kelvin, Rankine)',
  short: 'Temperature converter',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Convert temperatures between Celsius, Fahrenheit, Kelvin and Rankine, including negatives, with a warning below absolute zero.',
  checked: '2026-12-31',
  sources: [
    { label: 'NIST SP 811 Appendix B.9: Temperature conversion formulas', url: 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b9' },
    { label: 'NIST Handbook 44 (2026) Appendix C: General Tables of Units of Measurement', url: 'https://www.nist.gov/document/2026-nist-handbook-44-appendix-c' },
  ],
  assumptions: [
    'The Celsius and Kelvin scales are linked by T/K = t/°C + 273.15, and Fahrenheit and Rankine by °R = °F + 459.67 (NIST SP 811).',
    'A Fahrenheit or Rankine degree is exactly 1/1.8 of a Celsius or Kelvin degree.',
    'Absolute zero is 0 K = −273.15 °C = −459.67 °F = 0 °R; values below it are shown with a warning because no real temperature can be colder.',
    'Answers are rounded to the decimal places you choose (2 by default).',
  ],
  method: [
    'Celsius to Fahrenheit: °F = °C × 1.8 + 32. Fahrenheit to Celsius: °C = (°F − 32) / 1.8.',
    'Celsius to Kelvin: K = °C + 273.15. Fahrenheit to Kelvin: K = (°F + 459.67) / 1.8.',
    'Rankine is Kelvin times 1.8, or Fahrenheit plus 459.67.',
  ],
  faq: [
    { q: 'What is 37 °C in Fahrenheit?', a: '98.6 °F: 37 × 1.8 + 32 = 98.6.' },
    { q: 'At what temperature are Celsius and Fahrenheit the same?', a: 'At −40. −40 °C is exactly −40 °F.' },
    { q: 'Why is there no degree sign on kelvin?', a: 'Kelvin is an absolute scale that starts at absolute zero, and its unit is simply the kelvin (K), not a degree.' },
    { q: 'What is the Rankine scale?', a: 'An absolute scale with Fahrenheit-sized degrees, used in some US engineering work. 0 °R is absolute zero and water freezes at 491.67 °R.' },
  ],
  guide: 'Type a temperature, choose the scale it is in and the scale you want. Negative numbers are fine: −10 °C is 14 °F. The same temperature is also shown on the other two scales.\n\nCelsius and Fahrenheit both start from everyday reference points. Water freezes at 0 °C or 32 °F and boils at 100 °C or 212 °F at normal sea-level pressure, so 100 Celsius degrees span the same gap as 180 Fahrenheit degrees. That is where the factor 1.8 comes from: multiply Celsius by 1.8 and add 32 to get Fahrenheit, or subtract 32 and divide by 1.8 to go back.\n\nKelvin and Rankine are absolute scales used in science and engineering. They start at absolute zero, the coldest possible temperature, where 0 K equals −273.15 °C and 0 °R equals −459.67 °F. A kelvin is the same size as a Celsius degree, and a Rankine degree is the same size as a Fahrenheit degree. If you enter something colder than absolute zero, the converter still shows the arithmetic but warns you that the temperature cannot exist.\n\nNote that converting a temperature change is different from converting a temperature. A rise of 10 °C is a rise of 18 °F, not 50 °F, because the 32-degree offset only applies to readings, not to differences.',
};

export const INPUTS = [
  { id: 'value', label: 'Temperature', type: 'number', default: 20, step: 'any', main: true, allowZero: true },
  { id: 'from', label: 'From', type: 'select', default: DEF_FROM, options: UNITS.map((u) => ({ value: u.value, label: `${u.name} (${u.sym})` })) },
  { id: 'to', label: 'To', type: 'select', default: DEF_TO, options: UNITS.map((u) => ({ value: u.value, label: `${u.name} (${u.sym})` })) },
  { id: 'dec', label: 'Round to', type: 'select', default: '2', options: DEC_OPTS, advanced: true },
];

export function calculate(v) {
  const d = DECS.includes(String(v.dec)) ? Number(v.dec) : 2;
  const from = BY[v.from] || BY[DEF_FROM];
  const to = BY[v.to] || BY[DEF_TO];
  const head = `${from.name} to ${to.name}`;
  const x = readNum(v.value);
  if (!Number.isFinite(x)) return missing(head, `Enter the temperature in ${from.name} to convert.`);
  if (Math.abs(x) > 1e12) return missing(head, 'Enter a temperature between −1,000,000,000,000 and 1,000,000,000,000.');
  const y = conv(x, from, to);
  const k = from.toK(x);
  const show = (n, u) => `${tfmt(n, d)} ${u.sym}`;
  const lines = UNITS.filter((u) => u !== from).map((u) => { const n = conv(x, from, u); return { id: u.value, label: u.name, amount: Number(n.toPrecision(12)), kind: 'info', text: show(n, u) }; });
  const below = k < -1e-9;
  const notes = [];
  if (below) notes.push(`Warning: this is below absolute zero (0 K = −273.15 °C = −459.67 °F = 0 °R), so no real temperature can be this cold. Check the number and the scale.`);
  if (from !== to) {
    const step = conv(1, from, to) - conv(0, from, to);
    notes.push(`A change of 1 ${from.sym} is a change of ${tfmt(step, 4)} ${to.sym}; the offset only applies to readings, not to differences.`);
  }
  return {
    headline: { label: below ? `${head} (below absolute zero)` : head, amount: Number(y.toPrecision(12)), display: { text: show(y, to) } },
    gross: null,
    lines,
    summary: `${tfmt(x, Math.max(d, 4))} ${from.sym} = ${show(y, to)}${below ? ', but that is below absolute zero, so it cannot be a real temperature' : ''}.`,
    notes,
  };
}
