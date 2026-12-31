// BMR calculator: basal metabolic rate by Mifflin-St Jeor (default), revised Harris-Benedict (Roza & Shizgal 1984)
// or Katch-McArdle (370 + 21.6 x lean mass, needs body fat %). Metric or imperial input. Pure ES module, no imports.

const LB = 0.45359237; // kg per pound, exact (NIST Handbook 133 Appendix E)
const IN = 2.54;       // cm per inch, exact
const num = (x) => { if (x === '' || x === null || x === undefined || typeof x === 'boolean') return NaN; const n = Number(x); return Number.isFinite(n) ? n : NaN; };
const f = (n, d = 0) => new Intl.NumberFormat('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }).format(n);
const NAMES = { mifflin: 'Mifflin-St Jeor', harris: 'Revised Harris-Benedict', katch: 'Katch-McArdle' };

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
const note = (name) => `General information, not medical advice. Formula: ${name}. Equations like this are typically within about 10% of a measured value for most people, and can be further off.`;
const blank = (summary, name) => ({ headline: { label: 'BMR', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary, notes: [note(name)] });

export function mifflin(sex, kg, cm, age) { return 10 * kg + 6.25 * cm - 5 * age + (sex === 'female' ? -161 : 5); }
export function harris(sex, kg, cm, age) { return sex === 'female' ? 447.593 + 9.247 * kg + 3.098 * cm - 4.330 * age : 88.362 + 13.397 * kg + 4.799 * cm - 5.677 * age; }
export function katch(kg, fatPct) { return 370 + 21.6 * kg * (1 - fatPct / 100); }

export const META = {
  id: 'bmr-calculator',
  category: 'health-and-fitness',
  title: 'BMR Calculator: Mifflin-St Jeor, Harris-Benedict and Katch-McArdle',
  short: 'BMR',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Estimate the calories your body burns at rest with the Mifflin-St Jeor, revised Harris-Benedict or Katch-McArdle equation, in metric or imperial units.',
  checked: '2026-12-31',
  sources: [
    { label: 'Mifflin MD, St Jeor ST et al. (1990), Am J Clin Nutr 51(2):241-247, abstract on FAO AGRIS', url: 'https://agris.fao.org/search/ar/records/65de26fe7c7033e84be9ee76' },
    { label: 'NIH/NCBI Endotext: Estimating Resting Metabolic Rate (Mifflin-St Jeor table)', url: 'https://www.ncbi.nlm.nih.gov/books/NBK278991/table/diet-treatment-obes.table12est/' },
    { label: 'Roza AM, Shizgal HM (1984), Am J Clin Nutr 40(1):168-182, revised Harris-Benedict equations (as quoted by GlobalRPh)', url: 'https://globalrph.com/medcalcs/harris-benedict-equation-updated-basal-metabolic-rate/' },
    { label: 'J Clin Med 2021 table of RMR equations: Cunningham 1991, RMR = 370 + 21.6 FFM (the Katch-McArdle form)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8070373/table/jcm-10-01644-t001' },
    { label: 'Calculator.net BMR Calculator (independent check)', url: 'https://www.calculator.net/bmr-calculator.html' },
  ],
  assumptions: [
    'Mifflin-St Jeor uses the simplified, rounded coefficients the 1990 paper itself gives (10, 6.25, 5, +5 or -161); the paper\'s unrounded form (9.99, 6.25, 4.92) differs by a few kcal.',
    'The Mifflin-St Jeor equation was built from adults aged 19 to 78, so results for teenagers or people over 80 are less reliable.',
    'Katch-McArdle needs a body fat percentage; lean mass = weight x (1 - body fat %).',
    'Imperial values are converted exactly (1 in = 2.54 cm, 1 lb = 0.45359237 kg).',
  ],
  method: [
    'Mifflin-St Jeor: 10 x weight (kg) + 6.25 x height (cm) - 5 x age + 5 for men, or - 161 for women.',
    'Revised Harris-Benedict: men 88.362 + 13.397 x kg + 4.799 x cm - 5.677 x age; women 447.593 + 9.247 x kg + 3.098 x cm - 4.330 x age.',
    'Katch-McArdle: 370 + 21.6 x lean body mass in kg.',
    'The answer is in kilocalories (Calories) a day; all three are shown when the inputs allow.',
  ],
  faq: [
    { q: 'Which BMR formula is most accurate?', a: 'For most adults, Mifflin-St Jeor is the one dietitians usually start with; studies found it closer to measured values than Harris-Benedict, which tends to run high. If you know your body fat percentage reliably, Katch-McArdle can suit lean or very muscular people better.' },
    { q: 'Is BMR the same as the calories I need?', a: 'No. BMR is what you burn at complete rest. Your daily need (TDEE) is BMR times an activity factor, usually 1.2 to 1.9.' },
    { q: 'Why does age lower BMR?', a: 'The equations take off about 5 kcal a day per year of age, reflecting the loss of lean tissue with age.' },
    { q: 'Should I eat less than my BMR to lose weight?', a: 'Not without medical advice. Very low intakes make it hard to get enough nutrients; base a diet on your daily need minus a modest deficit.' },
  ],
  guide: 'Basal metabolic rate (BMR) is the energy your body uses just to stay alive at rest: breathing, circulation, keeping warm and repairing cells. For most people it is well over half of what they burn in a day.\n\nThis calculator gives three well-known estimates. Mifflin-St Jeor (1990) was built from measurements on 498 healthy adults and is the usual first choice. The Harris-Benedict equation dates from 1919; the version here is Roza and Shizgal\'s 1984 revision. Katch-McArdle works from lean body mass instead of total weight, so it needs a body fat percentage, and it does not use age or sex.\n\nAs an example, a 25-year-old man who is 5 ft 10 in and 160 lb has a Mifflin-St Jeor BMR of about 1,717 kcal a day. Multiply BMR by an activity factor, from 1.2 for a desk job with no exercise to about 1.9 for very hard daily training, to estimate the calories you need each day; the TDEE and calorie calculators do this step.\n\nEvery equation is an average. Two people with the same numbers can differ by a few hundred calories, so treat the result as a starting point, and ask a doctor or registered dietitian before you follow a strict diet.',
};

export const INPUTS = [
  { id: 'units', label: 'Units', type: 'select', default: 'metric', options: [{ value: 'metric', label: 'Metric (cm, kg)' }, { value: 'imperial', label: 'Imperial (ft + in, lb)' }] },
  { id: 'sex', label: 'Sex', type: 'select', default: 'male', options: [{ value: 'male', label: 'Male' }, { value: 'female', label: 'Female' }] },
  { id: 'age', label: 'Age (years)', type: 'number', default: 30, min: 15, max: 100, step: 1, required: true },
  { id: 'height', label: 'Height (cm, or feet if imperial)', type: 'number', default: 170, min: 0, step: 1, required: true },
  { id: 'heightIn', label: 'Plus inches (imperial only)', type: 'number', default: 0, min: 0, max: 11.99, step: 1, blank: true },
  { id: 'weight', label: 'Weight (kg, or lb if imperial)', type: 'number', default: 70, min: 0, step: 0.1, main: true },
  { id: 'formula', label: 'Formula', type: 'select', default: 'mifflin', options: [{ value: 'mifflin', label: 'Mifflin-St Jeor' }, { value: 'harris', label: 'Revised Harris-Benedict' }, { value: 'katch', label: 'Katch-McArdle (needs body fat %)' }] },
  { id: 'bodyFat', label: 'Body fat % (for Katch-McArdle)', type: 'percent', default: 20, min: 0, max: 70, step: 0.1, blank: true },
];

export function calculate(v) {
  const notes = [];
  const formula = NAMES[v.formula] ? v.formula : 'mifflin';
  const name = NAMES[formula];
  const sex = v.sex === 'female' ? 'female' : 'male';
  const imp = v.units === 'imperial';
  const cm = heightCm(v, notes);
  const w = num(v.weight), age = num(v.age), bf = num(v.bodyFat);
  const kg = imp ? w * LB : w;
  const hasBf = bf > 0 && bf < 100;
  const need = [];
  if (!(w > 0)) need.push('weight');
  if (formula !== 'katch') { if (!(cm > 0)) need.push('height'); if (!(age > 0)) need.push('age'); }
  if (formula === 'katch' && !(bf > 0 && bf < 100)) need.push('body fat percentage');
  if (need.length) return blank(`Enter your ${need.join(' and ')} to see your BMR.`, name);
  let bmr;
  if (formula === 'mifflin') bmr = mifflin(sex, kg, cm, age);
  else if (formula === 'harris') bmr = harris(sex, kg, cm, age);
  else bmr = katch(kg, bf);
  const lines = [];
  const canHM = cm > 0 && age > 0;
  if (canHM) {
    lines.push({ id: 'mifflin', label: 'Mifflin-St Jeor', amount: mifflin(sex, kg, cm, age), kind: 'info', unit: 'kcal/day' });
    lines.push({ id: 'harris', label: 'Revised Harris-Benedict', amount: harris(sex, kg, cm, age), kind: 'info', unit: 'kcal/day' });
  }
  if (hasBf) {
    lines.push({ id: 'katch', label: 'Katch-McArdle', amount: katch(kg, bf), kind: 'info', unit: 'kcal/day' });
    lines.push({ id: 'lean', label: 'Lean body mass used', amount: imp ? kg * (1 - bf / 100) / LB : kg * (1 - bf / 100), kind: 'info', unit: imp ? 'lb' : 'kg' });
  }
  lines.push({ id: 'hourly', label: 'Per hour at rest', amount: bmr / 24, kind: 'info', unit: 'kcal' });
  if (age > 0 && (age < 18 || age > 80)) notes.push('These equations were built from adults; results under 18 or over 80 are less reliable.');
  if (bmr <= 0) notes.push('The inputs give a BMR of zero or less; check the numbers and units.');
  if (formula === 'katch') notes.push('Katch-McArdle does not use age or sex.');
  notes.push(note(name));
  const out = Math.max(0, bmr);
  return {
    headline: { label: `BMR (${name})`, amount: out, display: { amount: Math.round(out), unit: 'kcal/day', digits: 0 } },
    gross: null,
    lines,
    summary: `Your estimated basal metabolic rate is ${f(out)} kcal a day (${name}), the energy you would burn at complete rest.`,
    notes,
    bmr: out,
  };
}
