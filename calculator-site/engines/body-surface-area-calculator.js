// Body surface area calculator: Mosteller, Du Bois, Haycock, Gehan-George and Boyd formulas (BSA in m², weight in kg,
// height in cm). Metric or imperial input. Pure ES module, no imports.

const LB = 0.45359237; // kg per pound, exact (NIST Handbook 133 Appendix E)
const IN = 2.54;       // cm per inch, exact
const num = (x) => { if (x === '' || x === null || x === undefined || typeof x === 'boolean') return NaN; const n = Number(x); return Number.isFinite(n) ? n : NaN; };
const f = (n, d = 2) => new Intl.NumberFormat('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }).format(n);

export const FORMULAS = [
  { id: 'mosteller', label: 'Mosteller (1987)', fn: (kg, cm) => Math.sqrt(cm * kg / 3600) },
  { id: 'dubois', label: 'Du Bois (1916)', fn: (kg, cm) => 0.007184 * kg ** 0.425 * cm ** 0.725 },
  { id: 'haycock', label: 'Haycock (1978)', fn: (kg, cm) => 0.024265 * kg ** 0.5378 * cm ** 0.3964 },
  { id: 'gehan', label: 'Gehan and George (1970)', fn: (kg, cm) => 0.0235 * kg ** 0.51456 * cm ** 0.42246 },
  { id: 'boyd', label: 'Boyd (1935)', fn: (kg, cm) => { const g = kg * 1000; return 0.0003207 * cm ** 0.3 * g ** (0.7285 - 0.0188 * Math.log10(g)); } },
];
const note = (name) => `General information, not medical advice; drug doses must be set by a clinician. Formula: ${name}, BSA in m² from weight (kg) and height (cm).`;

function heightCm(v, notes) {
  const h = num(v.height);
  if (!(h > 0)) return NaN;
  if (v.units === 'imperial') {
    let inch = num(v.heightIn); if (!(inch >= 0)) inch = 0;
    if (h > 8 && inch === 0) { notes.push(`Height of ${f(h, 1)} read as total inches.`); return h * IN; }
    return (h * 12 + inch) * IN;
  }
  if (h <= 3) { notes.push(`Height of ${f(h, 2)} read as metres.`); return h * 100; }
  return h;
}

export const META = {
  id: 'body-surface-area-calculator',
  category: 'health-and-fitness',
  title: 'Body Surface Area (BSA) Calculator: Mosteller, Du Bois and More',
  short: 'Body surface area',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Work out body surface area in m² with the Mosteller, Du Bois, Haycock, Gehan-George and Boyd formulas from height and weight, metric or imperial.',
  checked: '2026-12-31',
  sources: [
    { label: 'Calculator.net BSA Calculator: formulas with original references (Du Bois 1916, Mosteller 1987, Haycock 1978, Gehan and George 1970, Boyd 1935)', url: 'https://www.calculator.net/body-surface-area-calculator.html' },
    { label: 'Aorta journal 2016 (PMC5217729), Table 1: established BSA formulas (Du Bois, Gehan, Haycock, Mosteller)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5217729/table/t0001' },
    { label: 'e-echocardiography.com BSA formulas, including Boyd in its original form with weight in grams', url: 'https://www.e-echocardiography.com/calculators/miscellaneous/body-surface-area' },
    { label: 'Wikipedia: Body surface area (original citations: Du Bois 1916, Boyd 1935, Gehan and George 1970, Haycock 1978, Mosteller 1987 NEJM 317:1098)', url: 'https://en.wikipedia.org/wiki/Body_surface_area' },
    { label: 'Haycock GB et al. (1978), J Pediatr 93:62-66, PubMed abstract', url: 'https://pubmed.ncbi.nlm.nih.gov/650346/' },
    { label: 'NIST Handbook 133 Appendix E (exact inch and pound conversions)', url: 'https://www.nist.gov/document/2027-hb-133-appendix-e' },
  ],
  assumptions: [
    'All formulas take weight in kg and height in cm and give square metres; imperial input is converted exactly first.',
    'Boyd is used in its original form with weight in grams: 0.0003207 x H^0.3 x Wg^(0.7285 - 0.0188 log10 Wg). The rounded kilogram form, 0.0333 x W^(0.6157 - 0.0188 log10 W) x H^0.3, gives almost the same answer (within about 0.02%).',
    'Results are estimates; they differ most for very small children and people with obesity.',
  ],
  method: [
    'Mosteller: square root of (height cm x weight kg / 3600).',
    'Du Bois: 0.007184 x W^0.425 x H^0.725.',
    'Haycock: 0.024265 x W^0.5378 x H^0.3964.',
    'Gehan and George: 0.0235 x W^0.51456 x H^0.42246.',
    'Boyd: 0.0003207 x H^0.3 x (weight in grams)^(0.7285 - 0.0188 x log10 of weight in grams).',
  ],
  faq: [
    { q: 'What is body surface area used for?', a: 'Mainly in medicine: dosing chemotherapy and some other drugs, and indexing measurements such as cardiac output or kidney function to body size.' },
    { q: 'Which BSA formula is used most?', a: 'Mosteller, because it is simple and close to Du Bois for adults. Haycock and Gehan-George are often used for children.' },
    { q: 'What is a typical adult BSA?', a: 'Roughly 1.6 m² for adult women and 1.9 m² for adult men, though it varies widely with size.' },
  ],
  guide: 'Body surface area (BSA) is the total area of the skin, in square metres. It is hard to measure directly, so medicine uses formulas based on height and weight. BSA is used to scale some drug doses, especially in cancer treatment, and to compare heart and kidney measurements between people of different sizes.\n\nThe oldest formula still in use is Du Bois and Du Bois (1916), built from careful measurements on just nine people. Boyd (1935) used a much larger data set, Gehan and George (1970) refitted it for dosing, and Haycock (1978) was checked in infants and children as well as adults. Mosteller (1987) simplified everything to the square root of height in cm times weight in kg divided by 3,600, and is now the most widely used.\n\nFor a typical adult the formulas agree within a few hundredths of a square metre. For example, someone 180 cm tall weighing 80 kg has a Mosteller BSA of exactly 2.00 m², while Du Bois gives about 1.996 m². The gaps widen in small children and in people with a very high or very low weight.\n\nThis calculator shows all five so you can compare. It is general information, not medical advice: never set or change a drug dose from it; doses are worked out by your care team.',
};

export const INPUTS = [
  { id: 'units', label: 'Units', type: 'select', default: 'metric', options: [{ value: 'metric', label: 'Metric (cm, kg)' }, { value: 'imperial', label: 'Imperial (ft + in, lb)' }] },
  { id: 'height', label: 'Height (cm, or feet if imperial)', type: 'number', default: 170, min: 0, step: 1, required: true },
  { id: 'heightIn', label: 'Plus inches (imperial only)', type: 'number', default: 0, min: 0, max: 11.99, step: 1, blank: true },
  { id: 'weight', label: 'Weight (kg, or lb if imperial)', type: 'number', default: 70, min: 0, step: 0.1, main: true },
  { id: 'formula', label: 'Main formula', type: 'select', default: 'mosteller', options: FORMULAS.map((x) => ({ value: x.id, label: x.label })) },
];

export function calculate(v) {
  const notes = [];
  const imp = v.units === 'imperial';
  const main = FORMULAS.find((x) => x.id === v.formula) || FORMULAS[0];
  const cm = heightCm(v, notes);
  const w = num(v.weight);
  const need = [];
  if (!(cm > 0)) need.push('height');
  if (!(w > 0)) need.push('weight');
  if (need.length) return { headline: { label: 'Body surface area', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary: `Enter your ${need.join(' and ')} to see your body surface area.`, notes: [note(main.label)] };
  const kg = imp ? w * LB : w;
  const vals = FORMULAS.map((x) => ({ ...x, bsa: x.fn(kg, cm) }));
  const m = vals.find((x) => x.id === main.id);
  if (cm < 45 || cm > 250) notes.push('That height is outside the usual range; check the units.');
  if (kg > 300) notes.push('These formulas were not built for weights this high; treat the results with care.');
  notes.push(note(main.label));
  return {
    headline: { label: `Body surface area (${main.label})`, amount: m.bsa, display: { amount: m.bsa, unit: 'm²', digits: 2 } },
    gross: null,
    lines: vals.map((x) => ({ id: x.id, label: x.label, amount: x.bsa, kind: 'info', unit: 'm²' })),
    summary: `Your body surface area is ${f(m.bsa)} m² (${main.label}); the five formulas range from ${f(Math.min(...vals.map((x) => x.bsa)))} to ${f(Math.max(...vals.map((x) => x.bsa)))} m².`,
    notes,
    bsa: Object.fromEntries(vals.map((x) => [x.id, x.bsa])),
  };
}
