// Speed converter: m/s, km/h, mph, knots, ft/s and Mach at sea level in the International Standard Atmosphere
// (15 °C, speed of sound 340.294 m/s). Exact factors for all units except Mach (NIST SP 811 Appendix B.8).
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

// Metres per second per unit. Exact: km/h = 1/3.6; mph = 0.44704 (1,609.344 m / 3,600 s); knot = 1,852/3,600;
// ft/s = 0.3048. Mach 1 = speed of sound at sea level in the ISA, 15 °C: a = sqrt(1.4 x 287.05287 x 288.15) = 340.294 m/s.
const MACH = 340.294;
const UNITS0 = [
  { value: 'ms', name: 'metres per second', sym: 'm/s', f: 1 },
  { value: 'kmh', name: 'kilometres per hour', sym: 'km/h', f: 1 / 3.6 },
  { value: 'mph', name: 'miles per hour', sym: 'mph', f: 0.44704, note: '1 mph is exactly 1.609344 km/h (0.44704 m/s).' },
  { value: 'kn', name: 'knots', sym: 'kn', f: 1852 / 3600, note: 'A knot is one nautical mile (1,852 m) per hour, exactly 1.852 km/h.' },
  { value: 'fts', name: 'feet per second', sym: 'ft/s', f: 0.3048 },
  { value: 'mach', name: 'Mach (sea level, 15 °C)', sym: 'Mach', f: MACH, note: 'Mach 1 here is the speed of sound at sea level in the International Standard Atmosphere (15 °C): 340.294 m/s, about 1,225 km/h or 761 mph. The speed of sound falls as air gets colder, so Mach 1 is slower at airliner cruising height.' },
];
const DEF_FROM = 'kmh', DEF_TO = 'mph', KIND = 'speed', ALLOW_NEG = false;
const extraNotes = () => [];

export const META = {
  id: 'speed-converter',
  category: 'conversions',
  title: 'Speed Converter (km/h, mph, m/s, Knots, ft/s, Mach)',
  short: 'Speed converter',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Convert speed between km/h, mph, metres per second, knots, feet per second and Mach (speed of sound at sea level, 15 °C).',
  checked: '2026-12-31',
  sources: [
    { label: 'NIST SP 811 Appendix B.8: Factors for units listed alphabetically (mph, knot, ft/s)', url: 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8' },
    { label: 'NIST Handbook 44 (2026) Appendix C: mile = 1.609 344 km, nautical mile = 1 852 m', url: 'https://www.nist.gov/document/2026-nist-handbook-44-appendix-c' },
    { label: 'NASA Glenn Research Center: Speed of sound, a² = R × T × gamma', url: 'https://www.grc.nasa.gov/WWW/BGH/sound.html' },
    { label: 'Univ. of Sydney / Cambridge: International Standard Atmosphere sea level, 15 °C, speed of sound 340.3 m/s', url: 'https://www-mdp.eng.cam.ac.uk/web/library/enginfo/aerothermal_dvd_only/aero/atmos/atmos.html' },
    { label: 'Aerospaceweb: sea-level speed of sound 761 mph at 15 °C', url: 'https://aerospaceweb.org/question/atmosphere/q0160.shtml' },
  ],
  assumptions: [
    'Miles and nautical miles are international units, so mph, knots and ft/s convert exactly.',
    'Mach is fixed at the sea-level speed of sound in the International Standard Atmosphere (15 °C, dry air): 340.294 m/s. Real Mach numbers depend on the air temperature where the aircraft is.',
    'Results are rounded to the significant figures you choose (8 by default).',
  ],
  method: [
    'Your value is turned into metres per second by multiplying by the m/s in one "from" unit (for example 0.44704 for mph).',
    'The m/s are then divided by the m/s in one "to" unit; for Mach the divisor is 340.294 m/s.',
    'Every other unit is worked out the same way and listed below the answer.',
  ],
  faq: [
    { q: 'How do I change km/h to mph?', a: 'Divide by 1.609344. For example 100 km/h is about 62.137 mph.' },
    { q: 'What is a knot?', a: 'One nautical mile per hour: exactly 1.852 km/h, or about 1.15 mph. Ships and aircraft use knots.' },
    { q: 'How fast is Mach 1?', a: 'At sea level in standard air at 15 °C, Mach 1 is 340.294 m/s, about 1,225 km/h or 761 mph. It is slower in colder air, such as at airliner cruising height.' },
    { q: 'How do I change m/s to km/h?', a: 'Multiply by 3.6, because an hour has 3,600 seconds and a kilometre has 1,000 metres. 10 m/s is 36 km/h.' },
  ],
  guide: 'Type a speed, choose the unit it is in and the unit you want. The answer is at the top and the same speed is shown in all the other units below.\n\nMost of these units are exact multiples of each other. A metre per second is exactly 3.6 km/h. A mile per hour is exactly 1.609344 km/h because the mile is exactly 1,609.344 m. A knot, used at sea and in the air, is one nautical mile of exactly 1,852 m per hour, so it is exactly 1.852 km/h. A foot per second is exactly 0.3048 m/s.\n\nMach is different. It is a speed compared with the speed of sound, and the speed of sound depends on the temperature of the air. This converter uses the standard sea-level value from the International Standard Atmosphere, air at 15 °C, where sound travels at 340.294 m/s (about 1,225 km/h or 761 mph). High in the sky the air is far colder, so a jet at Mach 0.85 at cruising height is flying slower in km/h than Mach 0.85 would be at sea level. Treat the Mach figure as a sea-level comparison.\n\nAnswers are rounded to 8 significant figures by default; change this under More options.',
};

export const INPUTS = [
  { id: 'value', label: 'Speed', type: 'number', default: 100, step: 'any', min: 0, main: true, allowZero: true },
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
