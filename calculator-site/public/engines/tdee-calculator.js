// TDEE calculator: total daily energy expenditure = BMR x activity multiplier (1.2 to 1.9), with every level in a table.
// BMR by Mifflin-St Jeor (default), revised Harris-Benedict or Katch-McArdle. Pure ES module, no imports.

const LB = 0.45359237; // kg per pound, exact (NIST Handbook 133 Appendix E)
const IN = 2.54;       // cm per inch, exact
const num = (x) => { if (x === '' || x === null || x === undefined || typeof x === 'boolean') return NaN; const n = Number(x); return Number.isFinite(n) ? n : NaN; };
const f = (n, d = 0) => new Intl.NumberFormat('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }).format(n);
const NAMES = { mifflin: 'Mifflin-St Jeor', harris: 'Revised Harris-Benedict', katch: 'Katch-McArdle' };
export const LEVELS = [
  { value: 'sedentary', label: 'Sedentary', desc: 'Desk job, little or no exercise', factor: 1.2 },
  { value: 'light', label: 'Lightly active', desc: 'Light exercise 1-3 days a week', factor: 1.375 },
  { value: 'moderate', label: 'Moderately active', desc: 'Moderate exercise 3-5 days a week', factor: 1.55 },
  { value: 'very', label: 'Very active', desc: 'Hard exercise 6-7 days a week', factor: 1.725 },
  { value: 'extra', label: 'Extra active', desc: 'Very hard training twice a day or a physical job', factor: 1.9 },
];
const note = (name) => `General information, not medical advice. Formula: ${name} BMR x activity multiplier (1.2 to 1.9).`;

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
const blank = (summary, name) => ({ headline: { label: 'TDEE', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary, notes: [note(name)] });

export const META = {
  id: 'tdee-calculator',
  category: 'health-and-fitness',
  title: 'TDEE Calculator: Total Daily Energy Expenditure at Every Activity Level',
  short: 'TDEE',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Estimate the calories you burn in a day (TDEE) from your BMR and activity level, with a table for every level from sedentary (1.2) to extra active (1.9).',
  checked: '2026-12-31',
  sources: [
    { label: 'Mifflin MD, St Jeor ST et al. (1990), Am J Clin Nutr 51(2):241-247, abstract on FAO AGRIS', url: 'https://agris.fao.org/search/ar/records/65de26fe7c7033e84be9ee76' },
    { label: 'Roza AM, Shizgal HM (1984) revised Harris-Benedict equations and activity factors, as given by GlobalRPh', url: 'https://globalrph.com/medcalcs/harris-benedict-equation-updated-basal-metabolic-rate/' },
    { label: 'J Clin Med 2021 table of RMR equations: 370 + 21.6 FFM (Katch-McArdle form)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8070373/table/jcm-10-01644-t001' },
    { label: 'Topend Sports: Harris-Benedict activity multipliers 1.2-1.9', url: 'https://www.topendsports.com/weight-loss/energy-expenditure-methods.htm' },
    { label: 'Calculator.net BMR Calculator (independent check of the activity table)', url: 'https://www.calculator.net/bmr-calculator.html' },
  ],
  assumptions: [
    'Activity multipliers are the widely used Harris-Benedict factors: 1.2, 1.375, 1.55, 1.725 and 1.9.',
    'Mifflin-St Jeor uses the paper\'s simplified coefficients; Katch-McArdle needs a body fat percentage and ignores age and sex.',
    'Imperial values are converted exactly (1 in = 2.54 cm, 1 lb = 0.45359237 kg).',
  ],
  method: [
    'BMR from the formula you choose, e.g. Mifflin-St Jeor: 10 x kg + 6.25 x cm - 5 x age + 5 (men) or - 161 (women).',
    'TDEE = BMR x activity multiplier: 1.2 sedentary, 1.375 lightly active, 1.55 moderately active, 1.725 very active, 1.9 extra active.',
    'The table shows TDEE for every level so you can compare.',
  ],
  faq: [
    { q: 'What is TDEE?', a: 'Total daily energy expenditure: the calories you burn in a day, including your resting metabolism, digestion and all movement and exercise.' },
    { q: 'How do I use TDEE to lose weight?', a: 'Eating about 500 kcal a day below your TDEE loses roughly 1 lb (0.45 kg) a week at first. The calorie calculator shows targets for several rates.' },
    { q: 'Which activity level am I?', a: 'Go by planned exercise. If you sit most of the day and train two or three times a week, Lightly active is usually closest. Most people overestimate, so if in doubt pick the lower level.' },
    { q: 'Why is my TDEE different on other sites?', a: 'Sites use different BMR equations and activity factors, and some add a 4-5 days a week level of about 1.465. Differences of 100-200 kcal are normal.' },
  ],
  guide: 'Total daily energy expenditure (TDEE) is an estimate of everything you burn in 24 hours. It starts from your basal metabolic rate (BMR), the energy needed at complete rest, and multiplies it by a factor for how active you are.\n\nThe factors used here are the long-standing Harris-Benedict multipliers: 1.2 if you are mostly sitting with little exercise, 1.375 for light exercise one to three days a week, 1.55 for moderate exercise three to five days, 1.725 for hard exercise six or seven days, and 1.9 for very hard training or a physical job. For example, a 25-year-old man who is 5 ft 10 in and 160 lb has a Mifflin-St Jeor BMR of about 1,717 kcal, so his TDEE ranges from about 2,060 kcal sedentary to 3,262 kcal extra active.\n\nYou can pick the BMR formula: Mifflin-St Jeor is the usual default, the revised Harris-Benedict equation gives slightly higher figures for many people, and Katch-McArdle uses lean body mass, so it needs your body fat percentage.\n\nTDEE is an estimate, not a measurement. Use it as a starting point, watch how your weight changes over a few weeks, and adjust. This is general information, not medical advice.',
};

export const INPUTS = [
  { id: 'units', label: 'Units', type: 'select', default: 'metric', options: [{ value: 'metric', label: 'Metric (cm, kg)' }, { value: 'imperial', label: 'Imperial (ft + in, lb)' }] },
  { id: 'sex', label: 'Sex', type: 'select', default: 'male', options: [{ value: 'male', label: 'Male' }, { value: 'female', label: 'Female' }] },
  { id: 'age', label: 'Age (years)', type: 'number', default: 30, min: 15, max: 100, step: 1, required: true },
  { id: 'height', label: 'Height (cm, or feet if imperial)', type: 'number', default: 170, min: 0, step: 1, required: true },
  { id: 'heightIn', label: 'Plus inches (imperial only)', type: 'number', default: 0, min: 0, max: 11.99, step: 1, blank: true },
  { id: 'weight', label: 'Weight (kg, or lb if imperial)', type: 'number', default: 70, min: 0, step: 0.1, main: true },
  { id: 'activity', label: 'Activity level', type: 'select', default: 'light', options: LEVELS.map((l) => ({ value: l.value, label: `${l.label} (${l.factor}): ${l.desc.toLowerCase()}` })) },
  { id: 'formula', label: 'BMR formula', type: 'select', default: 'mifflin', options: [{ value: 'mifflin', label: 'Mifflin-St Jeor' }, { value: 'harris', label: 'Revised Harris-Benedict' }, { value: 'katch', label: 'Katch-McArdle (needs body fat %)' }], advanced: true },
  { id: 'bodyFat', label: 'Body fat % (for Katch-McArdle)', type: 'percent', default: 20, min: 0, max: 70, step: 0.1, blank: true, advanced: true },
];

export function calculate(v) {
  const notes = [];
  const formula = NAMES[v.formula] ? v.formula : 'mifflin';
  const name = NAMES[formula];
  const sex = v.sex === 'female' ? 'female' : 'male';
  const imp = v.units === 'imperial';
  const cm = heightCm(v, notes);
  const w = num(v.weight), age = num(v.age), bf = num(v.bodyFat);
  const need = [];
  if (formula !== 'katch') { if (!(age > 0)) need.push('age'); if (!(cm > 0)) need.push('height'); }
  if (!(w > 0)) need.push('weight');
  if (formula === 'katch' && !(bf > 0 && bf < 100)) need.push('body fat percentage');
  if (need.length) return blank(`Enter your ${need.join(', ').replace(/, ([^,]*)$/, ' and $1')} to see your TDEE.`, name);
  const kg = imp ? w * LB : w;
  let bmr;
  if (formula === 'mifflin') bmr = 10 * kg + 6.25 * cm - 5 * age + (sex === 'female' ? -161 : 5);
  else if (formula === 'harris') bmr = sex === 'female' ? 447.593 + 9.247 * kg + 3.098 * cm - 4.330 * age : 88.362 + 13.397 * kg + 4.799 * cm - 5.677 * age;
  else bmr = 370 + 21.6 * kg * (1 - bf / 100);
  bmr = Math.max(0, bmr);
  const lvl = LEVELS.find((l) => l.value === v.activity) || LEVELS[1];
  const tdee = bmr * lvl.factor;
  const rows = LEVELS.map((l) => [l.label + (l.value === lvl.value ? ' (you)' : ''), l.desc, String(l.factor), f(bmr * l.factor)]);
  if (formula === 'katch') notes.push('Katch-McArdle does not use age or sex.');
  if (age > 0 && (age < 18 || age > 80)) notes.push('These equations were built from adults; results under 18 or over 80 are less reliable.');
  notes.push(note(name));
  return {
    headline: { label: `TDEE (${lvl.label.toLowerCase()})`, amount: tdee, display: { amount: Math.round(tdee), unit: 'kcal/day', digits: 0 } },
    gross: null,
    lines: [
      { id: 'bmr', label: `BMR (${name})`, amount: bmr, kind: 'info', unit: 'kcal/day' },
      { id: 'factor', label: 'Activity multiplier', amount: 0, kind: 'info', text: String(lvl.factor) },
      ...LEVELS.map((l) => ({ id: l.value, label: `${l.label} (x ${l.factor})`, amount: bmr * l.factor, kind: 'info', unit: 'kcal/day' })),
      { id: 'weekly', label: 'Per week at your level', amount: tdee * 7, kind: 'info', unit: 'kcal' },
    ],
    summary: `You burn about ${f(tdee)} kcal a day (${lvl.label.toLowerCase()}, BMR ${f(bmr)} kcal x ${lvl.factor}).`,
    notes,
    table: { title: 'TDEE at every activity level', columns: ['Level', 'What it means', 'Multiplier', 'Calories a day'], rows },
    tdee, bmr,
  };
}
