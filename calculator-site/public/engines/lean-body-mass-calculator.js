// Lean body mass calculator: Boer (1984), James (1976) and Hume (1966) formulas from weight (kg) and height (cm),
// with the implied body fat %. Metric or imperial input. Pure ES module, no imports.

const LB = 0.45359237; // kg per pound, exact (NIST Handbook 133 Appendix E)
const IN = 2.54;       // cm per inch, exact
const num = (x) => { if (x === '' || x === null || x === undefined || typeof x === 'boolean') return NaN; const n = Number(x); return Number.isFinite(n) ? n : NaN; };
const f = (n, d = 1) => new Intl.NumberFormat('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }).format(n);
const NOTE = 'General information, not medical advice. Formulas: Boer (1984), James (1976) and Hume (1966), estimated from height and weight only.';

export function boer(male, kg, cm) { return male ? 0.407 * kg + 0.267 * cm - 19.2 : 0.252 * kg + 0.473 * cm - 48.3; }
export function james(male, kg, cm) { return male ? 1.1 * kg - 128 * (kg / cm) ** 2 : 1.07 * kg - 148 * (kg / cm) ** 2; }
export function hume(male, kg, cm) { return male ? 0.32810 * kg + 0.33929 * cm - 29.5336 : 0.29569 * kg + 0.41813 * cm - 43.2933; }
const FORMULAS = [{ id: 'boer', label: 'Boer (1984)', fn: boer }, { id: 'james', label: 'James (1976)', fn: james }, { id: 'hume', label: 'Hume (1966)', fn: hume }];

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
const blank = (summary) => ({ headline: { label: 'Lean body mass (Boer)', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary, notes: [NOTE] });

export const META = {
  id: 'lean-body-mass-calculator',
  category: 'health-and-fitness',
  title: 'Lean Body Mass Calculator: Boer, James and Hume Formulas',
  short: 'Lean body mass',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Estimate your lean body mass and the body fat it implies from height, weight and sex with the Boer, James and Hume formulas, in kg or lb.',
  checked: '2026-12-31',
  sources: [
    { label: 'Clinical study table of LBM equations (PMC10993957, Table 2): Hume, James and Boer equations', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10993957/table/T2' },
    { label: 'Hume R (1966), Prediction of lean body mass from height and weight, J Clin Pathol 19(4):389-391 (PMC)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC473290' },
    { label: 'Calculator.net Lean Body Mass Calculator (formulas, references and independent check)', url: 'https://www.calculator.net/lean-body-mass-calculator.html' },
    { label: 'NIST Handbook 133 Appendix E (exact inch and pound conversions)', url: 'https://www.nist.gov/document/2027-hb-133-appendix-e' },
  ],
  assumptions: [
    'For adults; the formulas were not built for children.',
    'Lean body mass is everything except fat: muscle, bone, organs and water. Body fat % here = (weight - lean mass) / weight.',
    'The James formula has a squared term that makes it fall apart at high weights for a given height; the calculator flags when that happens.',
    'Imperial values are converted exactly (1 in = 2.54 cm, 1 lb = 0.45359237 kg).',
  ],
  method: [
    'Boer: men 0.407 x kg + 0.267 x cm - 19.2; women 0.252 x kg + 0.473 x cm - 48.3.',
    'James: men 1.1 x kg - 128 x (kg / cm)²; women 1.07 x kg - 148 x (kg / cm)².',
    'Hume: men 0.32810 x kg + 0.33929 x cm - 29.5336; women 0.29569 x kg + 0.41813 x cm - 43.2933.',
    'Implied body fat % = 100 x (1 - lean mass / weight).',
  ],
  faq: [
    { q: 'What is lean body mass?', a: 'Your total weight minus your fat: muscle, bone, organs, skin and body water. It is used in drug dosing, protein targets and some calorie equations such as Katch-McArdle.' },
    { q: 'Which formula should I use?', a: 'Boer is often reported as the most accurate of the three for adults of normal weight, and it is the headline here. If you know your body fat percentage from a scan or tape test, weight x (1 - body fat) is more direct.' },
    { q: 'Why do the three formulas differ?', a: 'They were fitted to different groups of people decades ago and use only height and weight, so they cannot see how muscular you are. Expect a few kilograms of spread.' },
  ],
  guide: 'Lean body mass (LBM) is the part of your weight that is not fat. Measuring it properly needs a DEXA scan or similar test, but several formulas estimate it from height, weight and sex alone. This calculator gives three of the best known.\n\nHume\'s formula (1966) came from body water measurements in British adults. James (1976) was published in a UK government report on obesity and uses weight and the square of weight over height. Boer (1984) was developed to normalise body fluid volumes and is often found to be the most accurate of the three for adults of ordinary build.\n\nAs an example, a man 5 ft 10 in tall weighing 160 lb (72.6 kg) gets about 57.8 kg from Boer, 58.5 kg from James and 54.6 kg from Hume, which imply roughly 20%, 19% and 25% body fat.\n\nBecause these formulas only know your size, they assume an average build. They overestimate lean mass for people carrying a lot of fat and underestimate it for very muscular people, and the James formula becomes unreliable at high weights. Use them as a rough guide. This is general information, not medical advice.',
};

export const INPUTS = [
  { id: 'units', label: 'Units', type: 'select', default: 'metric', options: [{ value: 'metric', label: 'Metric (cm, kg)' }, { value: 'imperial', label: 'Imperial (ft + in, lb)' }] },
  { id: 'sex', label: 'Sex', type: 'select', default: 'male', options: [{ value: 'male', label: 'Male' }, { value: 'female', label: 'Female' }] },
  { id: 'height', label: 'Height (cm, or feet if imperial)', type: 'number', default: 175, min: 0, step: 1, required: true },
  { id: 'heightIn', label: 'Plus inches (imperial only)', type: 'number', default: 0, min: 0, max: 11.99, step: 1, blank: true },
  { id: 'weight', label: 'Weight (kg, or lb if imperial)', type: 'number', default: 70, min: 0, step: 0.1, main: true },
];

export function calculate(v) {
  const notes = [];
  const imp = v.units === 'imperial';
  const male = v.sex !== 'female';
  const cm = heightCm(v, notes);
  const w = num(v.weight);
  const need = [];
  if (!(cm > 0)) need.push('height');
  if (!(w > 0)) need.push('weight');
  if (need.length) return blank(`Enter your ${need.join(' and ')} to see your lean body mass.`);
  const kg = imp ? w * LB : w;
  const toU = (k) => (imp ? k / LB : k);
  const uw = imp ? 'lb' : 'kg';
  const res = FORMULAS.map((x) => { const lbm = x.fn(male, kg, cm); return { ...x, lbm, ok: lbm > 0 && lbm <= kg }; });
  // James peaks where its derivative is zero: kg = 1.1 cm² / 256 (men) or 1.07 cm² / 296 (women).
  const jamesPeak = male ? 1.1 * cm * cm / 256 : 1.07 * cm * cm / 296;
  if (kg > jamesPeak) notes.push('At this weight for your height the James formula gives less lean mass for more weight, so ignore its result.');
  if (res.some((x) => !x.ok)) notes.push('One or more formulas give an impossible result for these numbers (below zero or above your weight); check the inputs.');
  if (cm < 120 || cm > 250) notes.push('That height is outside the usual adult range; check the units.');
  notes.push('For adults. ' + NOTE);
  const lines = [];
  const rows = [];
  for (const x of res) {
    const pctLean = x.lbm / kg * 100;
    if (x.ok) {
      lines.push({ id: x.id, label: `${x.label} lean mass`, amount: toU(x.lbm), kind: 'info', unit: uw });
      lines.push({ id: `${x.id}Fat`, label: `${x.label} implied body fat`, amount: 100 - pctLean, kind: 'info', unit: '%' });
      rows.push([x.label, `${f(toU(x.lbm))} ${uw}`, `${f(pctLean, 0)}%`, `${f(100 - pctLean, 0)}%`]);
    } else {
      lines.push({ id: x.id, label: `${x.label} lean mass`, amount: 0, kind: 'info', text: 'Not valid for these inputs' });
      rows.push([x.label, 'Not valid', '–', '–']);
    }
  }
  const b = res[0];
  if (!b.ok) return { ...blank('The Boer formula gives an impossible result for these numbers; check the height, weight and units.'), lines, notes };
  return {
    headline: { label: 'Lean body mass (Boer)', amount: toU(b.lbm), display: { amount: toU(b.lbm), unit: uw, digits: 1 } },
    gross: null,
    lines,
    summary: `Your estimated lean body mass is ${f(toU(b.lbm))} ${uw} (Boer), about ${f(b.lbm / kg * 100, 0)}% of your weight; James gives ${res[1].ok ? f(toU(res[1].lbm)) + ' ' + uw : 'no valid result'} and Hume ${res[2].ok ? f(toU(res[2].lbm)) + ' ' + uw : 'no valid result'}.`,
    notes,
    table: { title: 'Lean body mass by formula', columns: ['Formula', 'Lean mass', 'Share of weight', 'Body fat'], rows },
    lbm: Object.fromEntries(res.map((x) => [x.id, x.lbm])),
  };
}
