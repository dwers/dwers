// Adult BMI calculator: BMI = kg / m², with metric (cm, kg) or imperial (ft + in, lb) input, CDC/WHO adult categories,
// the weight range for BMI 18.5-24.9 at the height, and BMI Prime (BMI / 25). Pure ES module, no imports.

const LB = 0.45359237; // kg per pound, exact (NIST Handbook 133 Appendix E)
const IN = 2.54;       // cm per inch, exact
const num = (x) => { if (x === '' || x === null || x === undefined || typeof x === 'boolean') return NaN; const n = Number(x); return Number.isFinite(n) ? n : NaN; };
const f = (n, d = 1) => new Intl.NumberFormat('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }).format(n);
const NOTE = 'General information, not medical advice. Formula: BMI = weight (kg) ÷ height (m)², categories from the CDC and WHO for adults aged 20 and over (WHO: 18 and over).';

// Height in cm from the units select: metric = cm (a value of 3 or less is read as metres); imperial = feet + inches
// (a feet value over 8 with no inches is read as total inches).
function heightCm(v, notes) {
  const h = num(v.height);
  if (!(h > 0)) return NaN;
  if (v.units === 'imperial') {
    let inch = num(v.heightIn); if (!(inch >= 0)) inch = 0;
    if (h > 8 && inch === 0) { notes.push(`Height of ${f(h, 1)} read as total inches (${Math.floor(h / 12)} ft ${f(h % 12, 1)} in).`); return h * IN; }
    return (h * 12 + inch) * IN;
  }
  if (h <= 3) { notes.push(`Height of ${f(h, 2)} read as metres (${f(h * 100, 1)} cm).`); return h * 100; }
  return h;
}
const blank = (label, summary) => ({ headline: { label, amount: 0, display: { text: '–' } }, gross: null, lines: [], summary, notes: [NOTE] });

export function category(bmi) {
  const b = Math.round(bmi * 10) / 10; // CDC reports BMI to one decimal; the category goes with the shown value
  if (b < 18.5) return 'Underweight';
  if (b < 25) return 'Healthy weight';
  if (b < 30) return 'Overweight';
  if (b < 35) return 'Obesity class 1';
  if (b < 40) return 'Obesity class 2';
  return 'Obesity class 3 (severe)';
}

export const META = {
  id: 'bmi-calculator',
  category: 'health-and-fitness',
  title: 'BMI Calculator for Adults (Metric or Feet, Inches and Pounds)',
  short: 'BMI',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Work out your adult body mass index in kg and cm or pounds, feet and inches, with the CDC/WHO category, healthy weight range and BMI Prime.',
  checked: '2026-12-31',
  sources: [
    { label: 'CDC: Adult BMI Categories', url: 'https://www.cdc.gov/bmi/adult-calculator/bmi-categories.html' },
    { label: 'CDC: Calculating BMI (formulas)', url: 'https://www.cdc.gov/growth-chart-training/hcp/using-bmi/calculating-bmi.html' },
    { label: 'NIH/NHLBI: Aim for a healthy weight (BMI 18.5 to 24.9)', url: 'https://www.nhlbi.nih.gov/health/heart-healthy-living/healthy-weight' },
    { label: 'WHO: Obesity and overweight fact sheet', url: 'https://www.who.int/News-Room/Fact-Sheets/Detail/Obesity-and-Overweight' },
    { label: 'NIST Handbook 133 Appendix E (exact inch and pound conversions)', url: 'https://www.nist.gov/document/2027-hb-133-appendix-e' },
    { label: 'Calculator.net BMI Calculator (BMI Prime definition, independent check)', url: 'https://www.calculator.net/bmi-calculator.html' },
  ],
  assumptions: [
    'For adults only; children and teens need BMI-for-age percentiles instead.',
    'Imperial values are converted exactly (1 in = 2.54 cm, 1 lb = 0.45359237 kg) rather than with the rounded 703 factor; the difference is under 0.01%.',
    'The category is taken from the BMI rounded to one decimal, as it is shown, which reproduces the CDC weight table for a 5 ft 9 in adult.',
    'The healthy weight range uses BMI 18.5 to 24.9 (NHLBI); CDC words the top as "below 25".',
    'BMI Prime is BMI divided by 25, the upper limit of the healthy range.',
  ],
  method: [
    'Height is turned into metres and weight into kilograms.',
    'BMI = weight in kg divided by height in metres squared.',
    'Category (adults): under 18.5 underweight, 18.5 to under 25 healthy weight, 25 to under 30 overweight, 30 to under 35 obesity class 1, 35 to under 40 class 2, 40 or more class 3.',
    'Healthy weight range = 18.5 x height² to 24.9 x height².',
    'BMI Prime = BMI / 25; under 1.0 means below the top of the healthy range.',
  ],
  faq: [
    { q: 'Is BMI accurate for everyone?', a: 'No. BMI is a quick screening number. It does not tell fat from muscle, so very muscular people can score high, and it can understate risk in older adults and in some ethnic groups, including people of South Asian, Chinese, Black African and African-Caribbean background, who face higher risk at a lower BMI.' },
    { q: 'What is a healthy BMI?', a: 'For adults, 18.5 to 24.9. Under 18.5 is underweight, 25 to 29.9 overweight and 30 or more obesity.' },
    { q: 'What is BMI Prime?', a: 'Your BMI divided by 25, the top of the healthy range. A BMI Prime of 1.10 means your BMI is 10% above that limit; 0.90 means 10% below.' },
    { q: 'Can I use this for my child?', a: 'No. Under 20 (CDC) or 18 (WHO), BMI is compared with growth charts for age and sex, so an adult category would be misleading.' },
  ],
  guide: 'Body mass index compares your weight with your height. It is weight in kilograms divided by height in metres squared, so someone 1.75 m tall weighing 70 kg has a BMI of 70 / (1.75 x 1.75) = 22.9. In pounds and inches the same sum is weight / height² x 703.\n\nThe CDC and WHO use the same adult cut-offs: under 18.5 is underweight, 18.5 to under 25 is a healthy weight, 25 to under 30 is overweight and 30 or more is obesity, split into class 1 (30 to under 35), class 2 (35 to under 40) and class 3 (40 or more). The calculator also turns the healthy band back into a weight range for your height, which is often more useful than the number itself.\n\nBMI is a screening tool, not a diagnosis. It cannot tell muscle from fat or show where fat sits; waist size adds to the picture, and the NHLBI flags a waist over 35 inches for women or 40 inches for men. Some groups, including people of Asian, Black African and African-Caribbean background, have higher health risks at a lower BMI. Talk to a doctor or nurse about what your result means for you.\n\nChoose Metric to enter centimetres and kilograms, or Imperial to enter feet and inches in the two height boxes and pounds for weight.',
};

export const INPUTS = [
  { id: 'units', label: 'Units', type: 'select', default: 'metric', options: [{ value: 'metric', label: 'Metric (cm, kg)' }, { value: 'imperial', label: 'Imperial (ft + in, lb)' }] },
  { id: 'height', label: 'Height (cm, or feet if imperial)', type: 'number', default: 170, min: 0, step: 1, required: true },
  { id: 'heightIn', label: 'Plus inches (imperial only)', type: 'number', default: 0, min: 0, max: 11.99, step: 1, blank: true },
  { id: 'weight', label: 'Weight (kg, or lb if imperial)', type: 'number', default: 70, min: 0, step: 0.1, main: true },
];

export function calculate(v) {
  const notes = [];
  const imp = v.units === 'imperial';
  const cm = heightCm(v, notes);
  const w = num(v.weight);
  if (!(cm > 0) && !(w > 0)) return blank('BMI', 'Enter your height and weight to see your BMI.');
  if (!(cm > 0)) return blank('BMI', 'Enter your height to see your BMI.');
  if (!(w > 0)) return blank('BMI', 'Enter your weight to see your BMI.');
  const kg = imp ? w * LB : w;
  const m = cm / 100;
  const bmi = kg / (m * m);
  const cat = category(bmi);
  const lowKg = 18.5 * m * m, highKg = 24.9 * m * m;
  const toU = (k) => (imp ? k / LB : k);
  const uw = imp ? 'lb' : 'kg';
  const range = `${f(toU(lowKg))} – ${f(toU(highKg))} ${uw}`;
  const prime = bmi / 25;
  let gap;
  if (kg < lowKg) gap = `Gain ${f(toU(lowKg - kg))} ${uw} to reach BMI 18.5`;
  else if (kg > highKg) gap = `Lose ${f(toU(kg - highKg))} ${uw} to reach BMI 24.9`;
  else gap = 'Within the healthy range';
  if (cm < 100 || cm > 250) notes.push('That height is outside the usual adult range; check the units.');
  if (bmi > 90 || bmi < 10) notes.push('That BMI is outside the range seen in adults; check the numbers and units.');
  notes.push(NOTE);
  const hTxt = imp ? `${Math.floor(cm / IN / 12)} ft ${f((cm / IN) % 12, 1)} in` : `${f(cm, 1)} cm`;
  return {
    headline: { label: 'Your BMI', amount: bmi, display: { amount: bmi, unit: 'kg/m²', digits: 1 } },
    gross: null,
    lines: [
      { id: 'category', label: 'Category (adult)', amount: 0, kind: 'info', text: cat },
      { id: 'range', label: 'Healthy weight for your height (BMI 18.5–24.9)', amount: 0, kind: 'info', text: range },
      { id: 'gap', label: 'Compared with the healthy range', amount: 0, kind: 'info', text: gap },
      { id: 'prime', label: 'BMI Prime (BMI ÷ 25)', amount: 0, kind: 'info', text: f(prime, 2) },
      { id: 'healthyLow', label: 'Lowest healthy weight', amount: toU(lowKg), kind: 'info', unit: uw },
      { id: 'healthyHigh', label: 'Highest healthy weight', amount: toU(highKg), kind: 'info', unit: uw },
    ],
    summary: `At ${hTxt} and ${f(w, 1)} ${uw}, your BMI is ${f(bmi, 1)} (${cat.toLowerCase()}); a healthy weight for your height is ${range}.`,
    notes,
    bmi, bmiPrime: prime, category: cat, healthyLowKg: lowKg, healthyHighKg: highKg,
  };
}
