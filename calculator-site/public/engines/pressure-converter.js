// Pressure converter: Pa, kPa, MPa, bar, mbar, atm, psi, mmHg, inHg and torr. Exact factors: atm = 101,325 Pa;
// bar = 100,000 Pa; psi = lbf / in²; conventional mmHg = 13,595.1 kg/m³ x 9.80665 m/s² x 1 mm; torr = atm / 760
// (NIST SP 811 Appendix B). Pure ES module, no imports.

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

// Pascals per unit.
const MMHG = 13595.1 * 9.80665 / 1000; // 133.322387415 Pa, conventional
const UNITS0 = [
  { value: 'Pa', name: 'pascals', sym: 'Pa', f: 1 },
  { value: 'kPa', name: 'kilopascals', sym: 'kPa', f: 1e3 },
  { value: 'MPa', name: 'megapascals', sym: 'MPa', f: 1e6 },
  { value: 'bar', name: 'bar', sym: 'bar', f: 1e5, note: 'A bar is exactly 100,000 Pa (100 kPa).' },
  { value: 'mbar', name: 'millibar', sym: 'mbar', f: 100, note: 'A millibar is exactly 100 Pa, the same as a hectopascal (hPa) used in weather reports.' },
  { value: 'atm', name: 'standard atmospheres', sym: 'atm', f: 101325, note: 'A standard atmosphere is exactly 101,325 Pa.' },
  { value: 'psi', name: 'pounds per square inch', sym: 'psi', f: 0.45359237 * 9.80665 / (0.0254 * 0.0254), note: 'A psi is 1 pound-force on 1 square inch: exactly 6,894.757293168 Pa (about 6.894757 kPa).' },
  { value: 'mmHg', name: 'millimetres of mercury', sym: 'mmHg', f: MMHG, note: 'The conventional millimetre of mercury is exactly 133.322387415 Pa (mercury density 13,595.1 kg/m³ at standard gravity). Blood pressure is measured in mmHg.' },
  { value: 'inHg', name: 'inches of mercury', sym: 'inHg', f: MMHG * 25.4, note: 'The conventional inch of mercury is 25.4 mmHg, about 3,386.3886 Pa.' },
  { value: 'torr', name: 'torr', sym: 'Torr', f: 101325 / 760, note: 'A torr is exactly 1/760 of a standard atmosphere, about 133.322368 Pa: about one part in seven million smaller than a mmHg.' },
];
const DEF_FROM = 'psi', DEF_TO = 'bar', KIND = 'pressure', ALLOW_NEG = false;
const extraNotes = (from, to) => (['psi', 'bar', 'kPa'].includes(from.value) || ['psi', 'bar', 'kPa'].includes(to.value)
  ? ['Tyre and tank gauges usually show gauge pressure (above the air around you). Add about 1 atm (101.325 kPa, 14.696 psi) to get absolute pressure.'] : []);

export const META = {
  id: 'pressure-converter',
  category: 'conversions',
  title: 'Pressure Converter (psi, bar, kPa, atm, mmHg, inHg, torr)',
  short: 'Pressure converter',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Convert pressure between Pa, kPa, MPa, bar, mbar, atm, psi, mmHg, inHg and torr using the exact NIST definitions.',
  checked: '2026-12-31',
  sources: [
    { label: 'NIST SP 811 Appendix B.8: Factors for units listed alphabetically', url: 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8' },
    { label: 'NIST SP 811 Appendix B.9: Pressure (mmHg, torr, inHg, psi)', url: 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b9' },
    { label: 'NIST CODATA: standard atmosphere 101 325 Pa, standard gravity 9.806 65 m/s² (exact)', url: 'https://physics.nist.gov/cuu/Constants/Table/allascii.txt' },
    { label: 'Wikipedia: Millimetre of mercury (13,595.1 kg/m³ at standard gravity = 133.322387415 Pa; torr comparison)', url: 'https://en.wikipedia.org/wiki/MmHg' },
  ],
  assumptions: [
    'mmHg and inHg are the conventional units (mercury density 13,595.1 kg/m³, standard gravity 9.80665 m/s²), not readings at a particular room temperature.',
    'psi uses the pound-force of 0.45359237 kg at standard gravity on one square inch (0.0254 m)².',
    'Values are converted as entered; no gauge-to-absolute adjustment is made.',
    'Results are rounded to the significant figures you choose (8 by default).',
  ],
  method: [
    'Your value is turned into pascals by multiplying by the pascals in one "from" unit (for example 6,894.757 for psi or 101,325 for atm).',
    'The pascals are then divided by the pascals in one "to" unit.',
    'Every other unit is worked out the same way and listed below the answer.',
  ],
  faq: [
    { q: 'How many psi is 1 bar?', a: 'About 14.503774 psi. 1 bar is 100,000 Pa and 1 psi is about 6,894.757 Pa.' },
    { q: 'What is normal air pressure at sea level?', a: 'The standard atmosphere is 101,325 Pa: 1.01325 bar, 1,013.25 mbar (hPa), 14.695949 psi, 760 torr or 29.921 inHg.' },
    { q: 'Is a torr the same as a mmHg?', a: 'Almost. A torr is 1/760 atm (133.322368 Pa) and a conventional mmHg is 133.322387 Pa, a difference of about one part in seven million.' },
    { q: 'What is 32 psi in bar?', a: 'About 2.2063 bar, a common car tyre pressure.' },
  ],
  guide: 'Type a pressure, choose the unit it is in and the unit you want. The answer is at the top and the same pressure is listed in every other unit below.\n\nThe pascal (Pa) is the SI unit: one newton of force on one square metre. It is tiny, so you will usually see kilopascals (kPa) or megapascals (MPa). The bar is exactly 100 kPa, close to air pressure at sea level, and the millibar (the same as a hectopascal) is used on weather maps. The standard atmosphere (atm) is exactly 101,325 Pa.\n\nPounds per square inch (psi) is common for tyres, bike pumps and gas cylinders in the US and UK. It is one pound-force pressing on one square inch, about 6,894.76 Pa, so 1 bar is about 14.5 psi. Most gauges show gauge pressure, the amount above the surrounding air, so a tyre at 32 psi on the gauge is about 46.7 psi in absolute terms.\n\nMercury units come from old barometers and are still used in medicine and aviation. Blood pressure is given in millimetres of mercury (mmHg), and US weather and altimeter settings in inches of mercury (inHg). The conventional mmHg assumes mercury of density 13,595.1 kg/m³ under standard gravity, giving exactly 133.322387415 Pa. The torr, 1/760 of an atmosphere, is almost identical and is used in vacuum work. Answers are rounded to 8 significant figures by default.',
};

export const INPUTS = [
  { id: 'value', label: 'Pressure', type: 'number', default: 1, step: 'any', min: 0, main: true, allowZero: true },
  { id: 'from', label: 'From', type: 'select', default: DEF_FROM, options: UNITS0.map((u) => ({ value: u.value, label: u.name === u.sym ? cap0(u.name) : `${cap0(u.name)} (${u.sym})` })) },
  { id: 'to', label: 'To', type: 'select', default: DEF_TO, options: UNITS0.map((u) => ({ value: u.value, label: u.name === u.sym ? cap0(u.name) : `${cap0(u.name)} (${u.sym})` })) },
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
