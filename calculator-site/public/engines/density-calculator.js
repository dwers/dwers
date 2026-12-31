// Density calculator: density = mass / volume, or mass or volume from the other two, with metric and US/imperial units.
// Unit factors from their exact definitions, matching NIST SP 811 Appendix B.8. Pure ES module, no imports.

const LB = 0.45359237; // kg, exact
const IN3 = 0.0254 ** 3; // m³, exact
const MASS = { kg: 1, g: 1e-3, mg: 1e-6, lb: LB, oz: LB / 16 };
const MASS_L = { kg: 'kg', g: 'g', mg: 'mg', lb: 'lb', oz: 'oz' };
const VOL = { m3: 1, L: 1e-3, mL: 1e-6, ft3: 0.3048 ** 3, in3: IN3, yd3: 0.9144 ** 3, galUS: 231 * IN3, galUK: 4.54609e-3, flozUS: 231 * IN3 / 128 };
const VOL_L = { m3: 'm³', L: 'L', mL: 'mL (cm³)', ft3: 'ft³', in3: 'in³', yd3: 'yd³', galUS: 'US gal', galUK: 'UK gal', flozUS: 'US fl oz' };
const DENS = { kgm3: 1, gcm3: 1000, kgL: 1000, gL: 1, lbft3: LB / (0.3048 ** 3), lbin3: LB / IN3, lbgal: LB / (231 * IN3) };
const DENS_L = { kgm3: 'kg/m³', gcm3: 'g/cm³ (g/mL)', kgL: 'kg/L', gL: 'g/L', lbft3: 'lb/ft³', lbin3: 'lb/in³', lbgal: 'lb/US gal' };

const num = (x) => (x === '' || x === null || x === undefined || !Number.isFinite(Number(x)) ? NaN : Number(x));
const sig = (n) => {
  if (!Number.isFinite(n)) return '–';
  const a = Math.abs(n);
  if (a !== 0 && (a >= 1e9 || a < 1e-4)) return n.toExponential(4).replace(/\.?0+e/, 'e');
  return new Intl.NumberFormat('en-US', { maximumSignificantDigits: 6 }).format(n);
};
const digitsFor = (x) => { const a = Math.abs(x); if (!(a > 0) || a >= 100) return 2; if (a >= 1) return 4; return Math.min(12, 3 - Math.floor(Math.log10(a))); };
const short = (s) => s.replace(/ \(.*\)$/, '');

export const META = {
  id: 'density-calculator',
  category: 'science-and-tech',
  title: 'Density Calculator: Density, Mass or Volume (Metric and US Units)',
  short: 'Density',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Find density from mass and volume, or mass or volume from density, in kg/m³, g/cm³, lb/ft³, lb/gal and more.',
  checked: '2026-12-31',
  sources: [
    { label: 'NIST Guide to the SI (SP 811), Appendix B.8: factors for pound, ounce, cubic foot, cubic inch, gallon (US and UK), lb/ft³, lb/in³, lb/gal, g/cm³', url: 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8' },
    { label: 'NIST SP 330 Section 2: SI derived units (kilogram per cubic metre)', url: 'https://www.nist.gov/pml/special-publication-330/sp-330-section-2' },
  ],
  assumptions: [
    'Exact unit definitions are used: 1 lb = 0.45359237 kg, 1 in = 2.54 cm, 1 ft = 0.3048 m, 1 US gallon = 231 in³ (3.785411784 L), 1 UK gallon = 4.54609 L, 1 US fl oz = 1/128 US gallon.',
    'The density is the average density of the whole object or sample, including any air pockets.',
  ],
  method: [
    'Density = mass / volume (ρ = m / V).',
    'Mass = density x volume; volume = mass / density.',
    'Everything is converted to kilograms and cubic metres first, then shown in the units you chose and in common other units.',
  ],
  faq: [
    { q: 'What is 1 g/cm³ in kg/m³?', a: 'Exactly 1,000 kg/m³. It is also 1 kg/L, about 62.43 lb/ft³ and 8.345 lb per US gallon.' },
    { q: 'How do I find the density of an irregular object?', a: 'Weigh it, then find its volume by how much water it pushes up in a measuring jug (1 mL is 1 cm³). Divide the mass by the volume. A 250 g stone that raises the water by 92 mL has a density of about 2.72 g/cm³.' },
    { q: 'What does a gallon weigh?', a: 'Multiply the density by the volume. A liquid of 1 g/mL weighs about 8.35 lb per US gallon (3.785 kg) or 10.02 lb per UK gallon (4.546 kg).' },
  ],
  guide: 'Density tells you how much mass is packed into each unit of volume. It is found by dividing mass by volume: ρ = m / V. A block of 2,700 g that measures 1,000 cm³ has a density of 2.7 g/cm³. The SI unit is the kilogram per cubic metre; in labs grams per cubic centimetre (the same as grams per millilitre) is common, and in the US pounds per cubic foot or per gallon.\n\nThe same relationship can be turned round. If you know the density and the volume, multiply them to get the mass, for example to work out how heavy a tank of liquid is. If you know the density and the mass, divide to get the volume, for example to find how much space a delivery of sand or gravel will take.\n\nChoose what you want to find, enter the other two values and pick their units. Masses can be in kilograms, grams, milligrams, pounds or ounces; volumes in cubic metres, litres, millilitres, cubic feet, inches or yards, US or UK gallons and US fluid ounces. The result is shown in your chosen unit and converted into the other common units.\n\nUnit conversions use exact definitions, such as 1 lb = 0.45359237 kg and 1 US gallon = 231 cubic inches, which match the factors NIST publishes. Remember that density changes with temperature, especially for liquids and gases, so use values measured at the temperature you need.',
};

const opt = (o) => Object.entries(o).map(([value, label]) => ({ value, label }));
export const INPUTS = [
  { id: 'mode', label: 'Find', type: 'select', default: 'density', main: true, options: [{ value: 'density', label: 'Density (from mass and volume)' }, { value: 'mass', label: 'Mass (from density and volume)' }, { value: 'volume', label: 'Volume (from mass and density)' }] },
  { id: 'mass', label: 'Mass', type: 'number', default: 2.7, min: 0, step: 0.01, blank: true },
  { id: 'massUnit', label: 'Mass unit', type: 'select', default: 'kg', options: opt(MASS_L) },
  { id: 'volume', label: 'Volume', type: 'number', default: 1, min: 0, step: 0.01, blank: true },
  { id: 'volUnit', label: 'Volume unit', type: 'select', default: 'L', options: opt(VOL_L) },
  { id: 'density', label: 'Density', type: 'number', default: 1000, min: 0, step: 0.01, blank: true },
  { id: 'densUnit', label: 'Density unit', type: 'select', default: 'kgm3', options: opt(DENS_L) },
];

const empty = (summary, label) => ({ headline: { label, amount: 0, display: { text: '–' } }, gross: null, lines: [], summary, notes: [] });

export function calculate(v) {
  const mode = ['density', 'mass', 'volume'].includes(v.mode) ? v.mode : 'density';
  const mu = MASS[v.massUnit] ? v.massUnit : 'kg', vu = VOL[v.volUnit] ? v.volUnit : 'L', du = DENS[v.densUnit] ? v.densUnit : 'kgm3';
  const label = mode[0].toUpperCase() + mode.slice(1);
  const val = { mass: num(v.mass) * MASS[mu], volume: num(v.volume) * VOL[vu], density: num(v.density) * DENS[du] }; // kg, m³, kg/m³
  for (const k of ['mass', 'volume', 'density'].filter((k) => k !== mode)) {
    const raw = num(v[k]);
    if (!Number.isFinite(raw)) return empty(`Enter the ${k}.`, label);
    if (raw < 0) return empty(`The ${k} cannot be negative.`, label);
    if (raw > 1e15) return empty(`The ${k} is too large. Check the number.`, label);
    if (raw === 0 && (k === 'volume' || (k === 'density' && mode === 'volume'))) return empty(`The ${k} must be more than 0.`, label);
  }
  if (mode === 'density') val.density = val.mass / val.volume;
  else if (mode === 'mass') val.mass = val.density * val.volume;
  else val.volume = val.mass / val.density;
  const { mass, volume, density } = val;
  if (![mass, volume, density].every(Number.isFinite)) return empty('Those values are too extreme to work with. Check the numbers and units.', label);
  const notes = [];
  if (mode === 'density' && density > 23000) notes.push('That is over 23,000 kg/m³, denser than any solid metal. Check the numbers and units.');
  let amt, unit;
  if (mode === 'density') { amt = density / DENS[du]; unit = short(DENS_L[du]); }
  else if (mode === 'mass') { amt = mass / MASS[mu]; unit = MASS_L[mu]; }
  else { amt = volume / VOL[vu]; unit = short(VOL_L[vu]); }
  const lines = mode === 'density'
    ? [
      { id: 'kgm3', label: 'Density', amount: density, kind: 'info', unit: 'kg/m³' },
      { id: 'gcm3', label: 'Density', amount: density / 1000, kind: 'info', unit: 'g/cm³' },
      { id: 'lbft3', label: 'Density', amount: density / DENS.lbft3, kind: 'info', unit: 'lb/ft³' },
      { id: 'lbgal', label: 'Density', amount: density / DENS.lbgal, kind: 'info', unit: 'lb/US gal' },
      { id: 'sg', label: 'Relative to 1 g/cm³', amount: density / 1000, kind: 'info', unit: 'x' },
    ]
    : mode === 'mass'
      ? [
        { id: 'kg', label: 'Mass', amount: mass, kind: 'info', unit: 'kg' },
        { id: 'g', label: 'Mass', amount: mass * 1000, kind: 'info', unit: 'g' },
        { id: 'lb', label: 'Mass', amount: mass / LB, kind: 'info', unit: 'lb' },
        { id: 'oz', label: 'Mass', amount: mass / MASS.oz, kind: 'info', unit: 'oz' },
      ]
      : [
        { id: 'm3', label: 'Volume', amount: volume, kind: 'info', unit: 'm³' },
        { id: 'L', label: 'Volume', amount: volume * 1000, kind: 'info', unit: 'L' },
        { id: 'ft3', label: 'Volume', amount: volume / VOL.ft3, kind: 'info', unit: 'ft³' },
        { id: 'galUS', label: 'Volume', amount: volume / VOL.galUS, kind: 'info', unit: 'US gal' },
        { id: 'galUK', label: 'Volume', amount: volume / VOL.galUK, kind: 'info', unit: 'UK gal' },
      ];
  const mTxt = `${sig(mode === 'mass' ? amt : num(v.mass))} ${MASS_L[mu]}`;
  const vTxt = `${sig(mode === 'volume' ? amt : num(v.volume))} ${short(VOL_L[vu])}`;
  const dTxt = `${sig(mode === 'density' ? amt : num(v.density))} ${short(DENS_L[du])}`;
  return {
    headline: { label, amount: amt, display: { amount: amt, unit, digits: digitsFor(amt) } },
    gross: null,
    lines,
    summary: mode === 'density' ? `${mTxt} in ${vTxt} has a density of ${dTxt} (${sig(density)} kg/m³).`
      : mode === 'mass' ? `${vTxt} at ${dTxt} has a mass of ${mTxt} (${sig(mass)} kg).`
        : `${mTxt} at ${dTxt} takes up ${vTxt} (${sig(volume * 1000)} L).`,
    notes,
  };
}
