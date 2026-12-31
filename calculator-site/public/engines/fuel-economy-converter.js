// Fuel economy converter: mpg (US gallon), mpg (UK gallon), litres per 100 km and km per litre. Distance-per-fuel units
// are inverse to L/100 km (L/100 km = 100 / (km per litre)). Exact: mile 1.609344 km, US gallon 3.785411784 L,
// UK gallon 4.54609 L. Zero is handled without dividing by zero. Pure ES module, no imports.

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

const MILE_KM = 1.609344, USGAL = 3.785411784, UKGAL = 4.54609;
// kmPerL(x): any unit -> km per litre; fromKmPerL(k): km per litre -> unit. Inverse units map 0 <-> Infinity.
const UNITS = [
  { value: 'mpg_us', name: 'miles per US gallon', sym: 'mpg (US)', toK: (x) => x * MILE_KM / USGAL, fromK: (k) => k * USGAL / MILE_KM },
  { value: 'mpg_uk', name: 'miles per UK gallon', sym: 'mpg (UK)', toK: (x) => x * MILE_KM / UKGAL, fromK: (k) => k * UKGAL / MILE_KM },
  { value: 'l100', name: 'litres per 100 km', sym: 'L/100 km', inverse: true, toK: (x) => 100 / x, fromK: (k) => 100 / k },
  { value: 'kml', name: 'kilometres per litre', sym: 'km/L', toK: (x) => x, fromK: (k) => k },
];
const BY = Object.fromEntries(UNITS.map((u) => [u.value, u]));
const DEF_FROM = 'mpg_us', DEF_TO = 'l100';
const L100_US = 100 * USGAL / MILE_KM; // 235.214583... : L/100 km = this / mpg (US)
const L100_UK = 100 * UKGAL / MILE_KM; // 282.480936... : L/100 km = this / mpg (UK)

export const META = {
  id: 'fuel-economy-converter',
  category: 'conversions',
  title: 'Fuel Economy Converter (mpg US, mpg UK, L/100 km, km/L)',
  short: 'Fuel economy converter',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Convert fuel economy between US mpg, UK mpg, litres per 100 km and km per litre, with the inverse L/100 km worked out exactly.',
  checked: '2026-12-31',
  sources: [
    { label: 'NIST Handbook 44 (2026) Appendix C: mile = 1.609 344 km, US gallon = 231 cubic inches', url: 'https://www.nist.gov/document/2026-nist-handbook-44-appendix-c' },
    { label: 'UK Weights and Measures Act 1985, Schedule 1 (gallon = 4.546 09 dm³)', url: 'https://www.legislation.gov.uk/ukpga/1985/72/schedule/1' },
    { label: 'NIST SP 811 Appendix B.8: gallon (U.S.) and gallon (Imperial)', url: 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8' },
    { label: 'Inch Calculator: mpg (US) to L/100 km converter and table (independent check)', url: 'https://www.inchcalculator.com/convert/mile-per-gallon-to-liter-per-hundred-kilometers/' },
  ],
  assumptions: [
    'mpg (US) uses the US gallon of 3.785411784 L; mpg (UK) uses the imperial gallon of 4.54609 L; a mile is 1.609344 km.',
    'L/100 km measures fuel used for a distance, so it moves the opposite way to mpg and km/L: L/100 km = 235.214583 / mpg (US) = 282.480936 / mpg (UK) = 100 / (km/L).',
    'An entry of 0 has no finite match on the inverse scale (0 mpg would need infinite fuel per 100 km); this is reported instead of dividing by zero.',
    'Results are rounded to the significant figures you choose (4 by default).',
  ],
  method: [
    'Every unit is first changed to kilometres per litre: mpg (US) × 1.609344 / 3.785411784, mpg (UK) × 1.609344 / 4.54609, or 100 / (L/100 km).',
    'Kilometres per litre are then changed to the unit you want the same way in reverse.',
    'So L/100 km = 235.214583 / mpg (US), and mpg (UK) = mpg (US) × 1.20095.',
  ],
  faq: [
    { q: 'How do I convert mpg to L/100 km?', a: 'Divide 235.215 by US mpg, or 282.481 by UK mpg. 30 US mpg is about 7.84 L/100 km.' },
    { q: 'Why is UK mpg higher than US mpg for the same car?', a: 'A UK gallon (4.546 L) is about 20% bigger than a US gallon (3.785 L), so a car goes further on one. 30 US mpg is about 36 UK mpg.' },
    { q: 'Why does a lower L/100 km mean better economy?', a: 'L/100 km is the fuel used to cover 100 km, so less is better. mpg and km/L are distance per fuel, so more is better.' },
    { q: 'How do I convert km/L to L/100 km?', a: 'Divide 100 by km/L. 15 km/L is about 6.67 L/100 km.' },
  ],
  guide: 'Type a fuel economy figure, choose its unit and the unit you want. The answer appears at the top, with the same figure in the other units below and a quick table of common values.\n\nThere are two kinds of unit. Miles per gallon and kilometres per litre measure distance per amount of fuel, so a bigger number is better. Litres per 100 km, used across Europe, Canada, Australia and most of the world, measures fuel per distance, so a smaller number is better. Because one is the inverse of the other, you cannot convert by multiplying by a fixed factor: you divide instead. L/100 km equals 235.214583 divided by US mpg, or 282.480936 divided by UK mpg, and 100 divided by km/L.\n\nUS and UK miles per gallon are not the same. The mile is identical, exactly 1.609344 km, but the US gallon is 3.785411784 litres and the UK (imperial) gallon is 4.54609 litres. A UK mpg figure is therefore about 20% higher than the US mpg figure for the same car, so compare like with like when reading reviews from different countries.\n\nThe inverse scale also explains why small changes matter more for thirsty vehicles. Going from 10 to 15 US mpg saves about 7.8 litres every 100 km, while going from 40 to 45 mpg saves only about 0.65 litres. An entry of 0 has no matching value on the inverse scale, and the converter says so instead of showing infinity.',
};

export const INPUTS = [
  { id: 'value', label: 'Fuel economy', type: 'number', default: 30, step: 'any', min: 0, main: true, allowZero: true },
  { id: 'from', label: 'From', type: 'select', default: DEF_FROM, options: UNITS.map((u) => ({ value: u.value, label: `${u.sym}: ${u.name}` })) },
  { id: 'to', label: 'To', type: 'select', default: DEF_TO, options: UNITS.map((u) => ({ value: u.value, label: `${u.sym}: ${u.name}` })) },
  { id: 'sig', label: 'Precision', type: 'select', default: '4', options: SIG_OPTS, advanced: true },
];

export function calculate(v) {
  const sig = SIGS.includes(String(v.sig)) ? Number(v.sig) : 4;
  const from = BY[v.from] || BY[DEF_FROM];
  const to = BY[v.to] || BY[DEF_TO];
  const head = `${from.sym} to ${to.sym}`;
  const x = readNum(v.value);
  if (!Number.isFinite(x)) return missing(head, `Enter the fuel economy in ${from.sym} to convert.`);
  if (x < 0) return missing(head, 'Enter a fuel economy of 0 or more.');
  if (x > 1e9) return missing(head, 'Enter a value up to 1,000,000,000.');
  const k = from.toK(x); // km per litre; Infinity when L/100 km is 0, 0 when a distance unit is 0
  const conv = (u) => (u === from ? x : u.fromK(k));
  const inf = (u) => (u.inverse ? 'not defined (0 distance per fuel means unlimited fuel use)' : 'not defined (0 L/100 km means no fuel used)');
  const show = (n, u) => (Number.isFinite(n) ? `${fmt(n, sig)} ${u.sym}` : inf(u));
  const y = conv(to);
  const lines = UNITS.filter((u) => u !== from).map((u) => { const n = conv(u); return { id: u.value, label: u.sym, amount: Number.isFinite(n) ? Number(n.toPrecision(15)) : 0, kind: 'info', text: show(n, u) }; });
  const notes = [];
  if (x === 0) notes.push(from.inverse ? '0 L/100 km would mean a vehicle that uses no fuel, so distance-per-fuel units have no finite value. Electric cars are rated in other units, such as kWh/100 km or MPGe.' : `0 ${from.sym} would mean the vehicle cannot move on any amount of fuel, so L/100 km has no finite value.`);
  if (from.inverse !== to.inverse) notes.push('L/100 km is the inverse of distance-per-fuel units: lower L/100 km is better, higher mpg or km/L is better.');
  if ((from.value === 'mpg_us' && to.value === 'mpg_uk') || (from.value === 'mpg_uk' && to.value === 'mpg_us')) notes.push('A UK gallon is about 20% bigger than a US gallon, so UK mpg is about 1.2 times US mpg.');
  const rows = [10, 15, 20, 25, 30, 35, 40, 50, 60].map((m) => { const kk = m * MILE_KM / USGAL; return [String(m), fmt(L100_US / m, 4), fmt(kk * UKGAL / MILE_KM, 4), fmt(kk, 4)]; });
  return {
    headline: { label: head, amount: Number.isFinite(y) ? Number(y.toPrecision(15)) : 0, display: { text: Number.isFinite(y) ? show(y, to) : 'Not defined' } },
    gross: null,
    lines,
    summary: Number.isFinite(y) ? `${fmt(x, sig)} ${from.sym} = ${show(y, to)}.` : `${fmt(x, sig)} ${from.sym} has no finite value in ${to.sym}: ${inf(to)}.`,
    notes,
    table: { title: 'Common values', columns: ['mpg (US)', 'L/100 km', 'mpg (UK)', 'km/L'], rows },
  };
}
