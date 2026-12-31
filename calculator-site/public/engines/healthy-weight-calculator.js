// Healthy weight calculator: the adult weight range for BMI 18.5 to 24.9 at a height, and how far a given weight is
// from that range. Metric (cm, kg) or imperial (ft + in, lb). Pure ES module, no imports.

const LB = 0.45359237; // kg per pound, exact (NIST Handbook 133 Appendix E)
const IN = 2.54;       // cm per inch, exact
const LOW = 18.5, HIGH = 24.9;
const num = (x) => { if (x === '' || x === null || x === undefined || typeof x === 'boolean') return NaN; const n = Number(x); return Number.isFinite(n) ? n : NaN; };
const f = (n, d = 1) => new Intl.NumberFormat('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }).format(n);
const NOTE = 'General information, not medical advice. Formula: weight = BMI x height (m)², using the adult healthy BMI range of 18.5 to 24.9 (NHLBI; CDC: 18.5 to under 25).';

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
const blank = (summary) => ({ headline: { label: 'Healthy weight range', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary, notes: [NOTE] });

export const META = {
  id: 'healthy-weight-calculator',
  category: 'health-and-fitness',
  title: 'Healthy Weight Calculator: Healthy Weight Range for Your Height',
  short: 'Healthy weight range',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Find the healthy adult weight range for your height (BMI 18.5 to 24.9) in kg or lb, and how far your current weight is from it.',
  checked: '2026-12-31',
  sources: [
    { label: 'NIH/NHLBI: Aim for a healthy weight (healthy BMI 18.5 to 24.9)', url: 'https://www.nhlbi.nih.gov/health/heart-healthy-living/healthy-weight' },
    { label: 'CDC: Adult BMI Categories (healthy weight 18.5 to below 25; 5 ft 9 in table)', url: 'https://www.cdc.gov/bmi/adult-calculator/bmi-categories.html' },
    { label: 'CDC: Calculating BMI (formulas)', url: 'https://www.cdc.gov/growth-chart-training/hcp/using-bmi/calculating-bmi.html' },
    { label: 'NIST Handbook 133 Appendix E (exact inch and pound conversions)', url: 'https://www.nist.gov/document/2027-hb-133-appendix-e' },
    { label: 'Calculator.net BMI Calculator (independent check of the lower limit)', url: 'https://www.calculator.net/bmi-calculator.html' },
  ],
  assumptions: [
    'For adults aged 20 and over; children and teens use BMI-for-age charts.',
    'The top of the range uses BMI 24.9 (NHLBI). CDC words it as "below 25", which is 0.1 BMI higher, about 0.3 kg (0.7 lb) for an average height.',
    'BMI does not tell muscle from fat; some groups, including people of South Asian, Chinese, Black African and African-Caribbean background, face higher risk at a lower BMI.',
    'Imperial values are converted exactly (1 in = 2.54 cm, 1 lb = 0.45359237 kg).',
  ],
  method: [
    'Height in metres squared x 18.5 = the lowest healthy weight in kg.',
    'Height in metres squared x 24.9 = the highest healthy weight in kg.',
    'If you enter your weight, the calculator shows your BMI and how much you are below or above the range.',
  ],
  faq: [
    { q: 'What is a healthy weight for my height?', a: 'For adults, any weight that gives a BMI from 18.5 to 24.9. At 1.70 m (5 ft 7 in) that is about 53.5 to 72.0 kg (118 to 159 lb).' },
    { q: 'Is the middle of the range the best place to be?', a: 'Not necessarily. The whole range is linked with lower health risk on average. Where you sit in it depends on your build, muscle and health; ask a doctor if you are unsure.' },
    { q: 'Why does the range differ slightly on other sites?', a: 'Some use 25 rather than 24.9 for the top, and some round the 703 imperial factor. Those choices change the limits by a fraction of a kilogram or pound.' },
  ],
  guide: 'A healthy weight range is the set of weights that give an adult a body mass index (BMI) between 18.5 and 24.9 at their height. Because BMI is weight divided by height squared, the range is easy to work out in reverse: multiply your height in metres by itself, then by 18.5 for the lower end and by 24.9 for the upper end.\n\nFor someone 1.75 m tall, height squared is 3.0625, so the range is 56.7 to 76.3 kg. In imperial units the same person is about 5 ft 9 in, with a range of roughly 125 to 168 lb, which matches the CDC\'s own table for that height.\n\nEnter your current weight as well and the calculator tells you your BMI and how far you are from the range, so you can see whether you are within it, how much you would need to gain to reach the bottom, or how much you would need to lose to reach the top.\n\nThe range is a screening guide for adults, not a target set for you personally. It does not account for muscle, frame, age, pregnancy or ethnicity, and some groups have higher health risks at a lower BMI. This is general information, not medical advice; talk to a doctor or nurse about what weight is right for you.',
};

export const INPUTS = [
  { id: 'units', label: 'Units', type: 'select', default: 'metric', options: [{ value: 'metric', label: 'Metric (cm, kg)' }, { value: 'imperial', label: 'Imperial (ft + in, lb)' }] },
  { id: 'height', label: 'Height (cm, or feet if imperial)', type: 'number', default: 170, min: 0, step: 1, main: true },
  { id: 'heightIn', label: 'Plus inches (imperial only)', type: 'number', default: 0, min: 0, max: 11.99, step: 1, blank: true },
  { id: 'weight', label: 'Your weight (optional; kg or lb)', type: 'number', default: 70, min: 0, step: 0.1, blank: true },
];

export function calculate(v) {
  const notes = [];
  const imp = v.units === 'imperial';
  const cm = heightCm(v, notes);
  if (!(cm > 0)) return blank('Enter your height to see your healthy weight range.');
  const m = cm / 100;
  const lowKg = LOW * m * m, highKg = HIGH * m * m;
  const toU = (k) => (imp ? k / LB : k);
  const uw = imp ? 'lb' : 'kg';
  const range = `${f(toU(lowKg))} – ${f(toU(highKg))} ${uw}`;
  const lines = [
    { id: 'low', label: 'Lowest healthy weight (BMI 18.5)', amount: toU(lowKg), kind: 'info', unit: uw },
    { id: 'high', label: 'Highest healthy weight (BMI 24.9)', amount: toU(highKg), kind: 'info', unit: uw },
    { id: 'middle', label: 'Middle of the range (BMI 21.7)', amount: toU((lowKg + highKg) / 2), kind: 'info', unit: uw },
  ];
  const w = num(v.weight);
  let tail = '';
  let diff = null;
  if (w > 0) {
    const kg = imp ? w * LB : w;
    const bmi = kg / (m * m);
    lines.push({ id: 'bmi', label: 'Your BMI', amount: bmi, kind: 'info', unit: 'kg/m²' });
    if (kg < lowKg) { diff = -(lowKg - kg); lines.push({ id: 'distance', label: 'Below the range by', amount: toU(lowKg - kg), kind: 'info', unit: uw }); tail = ` At ${f(w)} ${uw} you are ${f(toU(lowKg - kg))} ${uw} below it.`; }
    else if (kg > highKg) { diff = kg - highKg; lines.push({ id: 'distance', label: 'Above the range by', amount: toU(kg - highKg), kind: 'info', unit: uw }); tail = ` At ${f(w)} ${uw} you are ${f(toU(kg - highKg))} ${uw} above it.`; }
    else { diff = 0; lines.push({ id: 'distance', label: 'Compared with the range', amount: 0, kind: 'info', text: 'Within the healthy range' }); tail = ` At ${f(w)} ${uw} you are within it.`; }
  }
  if (cm < 120 || cm > 250) notes.push('That height is outside the usual adult range; check the units.');
  notes.push('For adults aged 20 and over. ' + NOTE);
  const hTxt = imp ? `${Math.floor(cm / IN / 12)} ft ${f((cm / IN) % 12, 1)} in` : `${f(cm, 1)} cm`;
  return {
    headline: { label: 'Healthy weight range (BMI 18.5–24.9)', amount: toU(lowKg), display: { text: range } },
    gross: null,
    lines,
    summary: `At ${hTxt}, a healthy adult weight is ${range}.${tail}`,
    notes,
    lowKg, highKg, distanceKg: diff,
  };
}
