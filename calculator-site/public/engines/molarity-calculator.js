// Molarity calculator: find molarity, mass, volume or molecular weight from the other three
// (molarity = mass / (molar mass x volume)), plus dilution C1V1 = C2V2. Pure ES module, no imports.

const MASS = { g: 1, mg: 1e-3, kg: 1e3, ug: 1e-6 };
const VOL = { L: 1, mL: 1e-3, uL: 1e-6 };
const CONC = { M: 1, mM: 1e-3, uM: 1e-6, nM: 1e-9 };
const MASS_L = { g: 'g', mg: 'mg', kg: 'kg', ug: 'µg' }, VOL_L = { L: 'L', mL: 'mL', uL: 'µL' }, CONC_L = { M: 'M', mM: 'mM', uM: 'µM', nM: 'nM' };

const num = (x) => (x === '' || x === null || x === undefined || !Number.isFinite(Number(x)) ? NaN : Number(x));
const sig = (n) => {
  if (!Number.isFinite(n)) return '–';
  const a = Math.abs(n);
  if (a !== 0 && (a >= 1e9 || a < 1e-4)) return n.toExponential(4).replace(/\.?0+e/, 'e');
  return new Intl.NumberFormat('en-US', { maximumSignificantDigits: 5 }).format(n);
};
const digitsFor = (x) => { const a = Math.abs(x); if (!(a > 0) || a >= 100) return 2; if (a >= 1) return 4; return Math.min(12, 3 - Math.floor(Math.log10(a))); };

export const META = {
  id: 'molarity-calculator',
  category: 'science-and-tech',
  title: 'Molarity Calculator: Molarity, Mass, Volume, Molar Mass and Dilution',
  short: 'Molarity',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Find molarity, mass of solute, solution volume or molar mass from the other three, or work out a dilution with C1V1 = C2V2.',
  checked: '2026-12-31',
  sources: [
    { label: 'IUPAC Gold Book: amount concentration (molarity), mol dm⁻³ or mol L⁻¹, symbol M', url: 'https://goldbook.iupac.org/terms/view/A00295' },
    { label: 'OpenStax Chemistry 2e, 3.3 Molarity (definitions, C1V1 = C2V2 and worked examples)', url: 'https://openstax.org/books/chemistry-2e/pages/3-3-molarity' },
  ],
  assumptions: [
    'Molarity is moles of solute per litre of the final solution (not per litre of solvent).',
    'You supply the molar mass (molecular weight) in g/mol, for example 58.44 for NaCl; it is not looked up from a formula.',
    'For dilution, the amount of solute does not change: C1 x V1 = C2 x V2. Use the same units for both concentrations and for both volumes.',
  ],
  method: [
    'Moles = mass / molar mass; molarity = moles / volume in litres.',
    'So mass = molarity x volume x molar mass, volume = mass / (molar mass x molarity) and molar mass = mass / (molarity x volume).',
    'Dilution: C2 = C1 x V1 / V2, V2 = C1 x V1 / C2, C1 = C2 x V2 / V1 or V1 = C2 x V2 / C1.',
  ],
  faq: [
    { q: 'How many grams of NaCl do I need for 250 mL of a 5.30 M solution?', a: 'Mass = 5.30 mol/L x 0.250 L x 58.44 g/mol = 77.4 g, as in the OpenStax example.' },
    { q: 'How do I make a dilution from a stock solution?', a: 'Use C1V1 = C2V2. For 5.00 L of 0.100 M from a 1.59 M stock, V1 = 0.100 x 5.00 / 1.59 = 0.314 L of stock, topped up with solvent to 5.00 L.' },
    { q: 'Is molarity the same as molality?', a: 'No. Molarity is moles per litre of solution and changes slightly with temperature as the liquid expands. Molality is moles per kilogram of solvent.' },
  ],
  guide: 'Molarity, also called amount concentration, is the number of moles of a substance dissolved in each litre of solution. Its unit is mol/L, written M. A 1 M solution of sodium chloride has 1 mole, or 58.44 g, of NaCl in every litre of solution.\n\nThe calculator links four quantities: the mass of solute, its molar mass (molecular weight) in g/mol, the volume of solution and the molarity. Moles are mass divided by molar mass, and molarity is moles divided by volume in litres. Choose which one you want to find and enter the other three. Masses can be in micrograms, milligrams, grams or kilograms, volumes in microlitres, millilitres or litres, and concentrations in M, mM, µM or nM.\n\nDiluting a solution adds solvent but not solute, so the number of moles stays the same. That gives the dilution equation C1 x V1 = C2 x V2, where 1 is the stock solution and 2 the diluted one. Enter any three of the four values and the calculator finds the fourth. To dilute 0.850 L of 5.00 M copper nitrate to 1.80 L, for instance, the new concentration is 5.00 x 0.850 / 1.80 = 2.36 M.\n\nWhen you prepare a solution, dissolve the solute and then add solvent up to the final volume, rather than adding the solute to the full volume of solvent, because molarity is measured per litre of finished solution.',
};

const opt = (o) => Object.entries(o).map(([value, label]) => ({ value, label }));
export const INPUTS = [
  { id: 'mode', label: 'Find', type: 'select', default: 'mass', main: true, options: [{ value: 'molarity', label: 'Molarity' }, { value: 'mass', label: 'Mass of solute' }, { value: 'volume', label: 'Volume of solution' }, { value: 'mw', label: 'Molar mass (molecular weight)' }, { value: 'dilution', label: 'Dilution (C1V1 = C2V2)' }] },
  { id: 'molarity', label: 'Molarity', type: 'number', default: 1, min: 0, step: 0.01, blank: true },
  { id: 'concUnit', label: 'Concentration unit', type: 'select', default: 'M', options: opt(CONC_L) },
  { id: 'mass', label: 'Mass of solute', type: 'number', default: 10, min: 0, step: 0.01, blank: true },
  { id: 'massUnit', label: 'Mass unit', type: 'select', default: 'g', options: opt(MASS_L) },
  { id: 'volume', label: 'Volume of solution', type: 'number', default: 1, min: 0, step: 0.01, blank: true },
  { id: 'volUnit', label: 'Volume unit', type: 'select', default: 'L', options: opt(VOL_L) },
  { id: 'mw', label: 'Molar mass (g/mol)', type: 'number', default: 58.44, min: 0, step: 0.01, blank: true },
  { id: 'dilFind', label: 'Dilution: find', type: 'select', default: 'c2', options: [{ value: 'c2', label: 'Final concentration C2' }, { value: 'v2', label: 'Final volume V2' }, { value: 'c1', label: 'Stock concentration C1' }, { value: 'v1', label: 'Stock volume V1' }] },
  { id: 'c1', label: 'C1 stock concentration', type: 'number', default: 1, min: 0, step: 0.01, blank: true },
  { id: 'v1', label: 'V1 stock volume', type: 'number', default: 10, min: 0, step: 0.1, blank: true },
  { id: 'c2', label: 'C2 final concentration', type: 'number', default: 0.1, min: 0, step: 0.01, blank: true },
  { id: 'v2', label: 'V2 final volume', type: 'number', default: 100, min: 0, step: 0.1, blank: true },
];

const empty = (summary, label = 'Result') => ({ headline: { label, amount: 0, display: { text: '–' } }, gross: null, lines: [], summary, notes: [] });
const NAMES = { molarity: 'molarity', mass: 'mass of solute', volume: 'volume of solution', mw: 'molar mass', c1: 'stock concentration C1', v1: 'stock volume V1', c2: 'final concentration C2', v2: 'final volume V2' };

export function calculate(v) {
  const mode = ['molarity', 'mass', 'volume', 'mw', 'dilution'].includes(v.mode) ? v.mode : 'mass';
  const cu = CONC[v.concUnit] ? v.concUnit : 'M', mu = MASS[v.massUnit] ? v.massUnit : 'g', vu = VOL[v.volUnit] ? v.volUnit : 'L';
  if (mode === 'dilution') {
    const find = ['c1', 'v1', 'c2', 'v2'].includes(v.dilFind) ? v.dilFind : 'c2';
    const x = { c1: num(v.c1), v1: num(v.v1), c2: num(v.c2), v2: num(v.v2) };
    for (const k of ['c1', 'v1', 'c2', 'v2'].filter((k) => k !== find)) {
      if (!Number.isFinite(x[k])) return empty(`Enter the ${NAMES[k]}.`, NAMES[find].replace(/^\w/, (c) => c.toUpperCase()));
      if (x[k] <= 0) return empty(`The ${NAMES[k]} must be more than 0.`, 'Dilution');
      if (x[k] > 1e12) return empty(`The ${NAMES[k]} is too large. Check the number.`, 'Dilution');
    }
    if (find === 'c2') x.c2 = x.c1 * x.v1 / x.v2;
    else if (find === 'v2') x.v2 = x.c1 * x.v1 / x.c2;
    else if (find === 'c1') x.c1 = x.c2 * x.v2 / x.v1;
    else x.v1 = x.c2 * x.v2 / x.c1;
    const notes = [];
    if (x.c2 > x.c1 * (1 + 1e-12) || x.v2 < x.v1 * (1 - 1e-12)) notes.push('The final concentration is higher than the stock (or the final volume smaller): that is concentrating, not diluting. Check the numbers.');
    const isC = find[0] === 'c';
    const unit = isC ? CONC_L[cu] : VOL_L[vu];
    const factor = x.v2 / x.v1;
    return {
      headline: { label: NAMES[find].replace(/^\w/, (c) => c.toUpperCase()), amount: x[find], display: { amount: x[find], unit, digits: digitsFor(x[find]) } },
      gross: null,
      lines: [
        { id: 'c1', label: 'C1 stock concentration', amount: x.c1, kind: 'info', unit: CONC_L[cu] },
        { id: 'v1', label: 'V1 stock volume', amount: x.v1, kind: 'info', unit: VOL_L[vu] },
        { id: 'c2', label: 'C2 final concentration', amount: x.c2, kind: 'info', unit: CONC_L[cu] },
        { id: 'v2', label: 'V2 final volume', amount: x.v2, kind: 'info', unit: VOL_L[vu] },
        { id: 'solvent', label: 'Solvent to add (V2 - V1)', amount: x.v2 - x.v1, kind: 'info', unit: VOL_L[vu] },
        { id: 'factor', label: 'Dilution factor (V2 / V1)', amount: factor, kind: 'info', unit: 'x' },
      ],
      summary: `${sig(x.v1)} ${VOL_L[vu]} of ${sig(x.c1)} ${CONC_L[cu]} made up to ${sig(x.v2)} ${VOL_L[vu]} gives ${sig(x.c2)} ${CONC_L[cu]} (a ${sig(factor)}x dilution).`,
      notes,
    };
  }
  const val = {
    molarity: num(v.molarity) * CONC[cu], // mol/L
    mass: num(v.mass) * MASS[mu], // g
    volume: num(v.volume) * VOL[vu], // L
    mw: num(v.mw), // g/mol
  };
  for (const k of ['molarity', 'mass', 'volume', 'mw'].filter((k) => k !== mode)) {
    if (!Number.isFinite(val[k])) return empty(`Enter the ${NAMES[k]}.`, NAMES[mode].replace(/^\w/, (c) => c.toUpperCase()));
    if (val[k] <= 0) return empty(`The ${NAMES[k]} must be more than 0.`, NAMES[mode].replace(/^\w/, (c) => c.toUpperCase()));
    if (val[k] > 1e12) return empty(`The ${NAMES[k]} is too large. Check the number.`, NAMES[mode].replace(/^\w/, (c) => c.toUpperCase()));
  }
  if (mode === 'molarity') val.molarity = val.mass / (val.mw * val.volume);
  else if (mode === 'mass') val.mass = val.molarity * val.volume * val.mw;
  else if (mode === 'volume') val.volume = val.mass / (val.mw * val.molarity);
  else val.mw = val.mass / (val.molarity * val.volume);
  const moles = val.mass / val.mw;
  const shown = { molarity: [val.molarity / CONC[cu], CONC_L[cu]], mass: [val.mass / MASS[mu], MASS_L[mu]], volume: [val.volume / VOL[vu], VOL_L[vu]], mw: [val.mw, 'g/mol'] };
  const [amt, unit] = shown[mode];
  const notes = [];
  if (val.molarity > 30) notes.push('Over 30 M is more concentrated than almost any real solution (pure water is about 55 M). Check the numbers.');
  return {
    headline: { label: NAMES[mode].replace(/^\w/, (c) => c.toUpperCase()), amount: amt, display: { amount: amt, unit, digits: digitsFor(amt) } },
    gross: null,
    lines: [
      { id: 'molarity', label: 'Molarity', amount: val.molarity, kind: 'info', unit: 'mol/L' },
      { id: 'mass', label: 'Mass of solute', amount: val.mass, kind: 'info', unit: 'g' },
      { id: 'volume', label: 'Volume of solution', amount: val.volume, kind: 'info', unit: 'L' },
      { id: 'mw', label: 'Molar mass', amount: val.mw, kind: 'info', unit: 'g/mol' },
      { id: 'moles', label: 'Amount of solute', amount: moles, kind: 'info', unit: 'mol' },
    ],
    summary: `${sig(val.mass)} g of a substance with molar mass ${sig(val.mw)} g/mol (${sig(moles)} mol) in ${sig(val.volume)} L of solution is ${sig(val.molarity)} M.`,
    notes,
  };
}
