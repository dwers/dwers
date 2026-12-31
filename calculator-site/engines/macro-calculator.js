// Macro calculator: daily calories from the Mifflin-St Jeor resting energy equation x an FAO/WHO/UNU physical activity
// level, adjusted for a goal, then split into protein, carbohydrate and fat grams with presets inside the NASEM AMDRs.
// Pure ES module, no imports.

const LB = 0.45359237; // kg per pound (NIST)
const IN = 2.54; // cm per inch (NIST)
const KCAL = { protein: 4, carbs: 4, fat: 9 }; // 21 CFR 101.9 general factors
const num = (x) => (x === '' || x === null || x === undefined || !Number.isFinite(Number(x)) ? NaN : Number(x));
const f0 = (n) => new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(n);

// Physical activity levels (PAL = total energy / basal energy), FAO/WHO/UNU 2001 Table 5.3.
export const ACTIVITY = {
  low: { pal: 1.4, label: 'Mostly sitting, little exercise (PAL 1.40)' },
  light: { pal: 1.53, label: 'Sedentary or light activity (PAL 1.53)' },
  active: { pal: 1.76, label: 'Active or moderately active (PAL 1.76)' },
  vigorous: { pal: 2.25, label: 'Vigorously active (PAL 2.25)' },
};
// Goal adjustment in kcal a day. -500 from MedlinePlus (NIH); +500 mirrors it (assumption).
export const GOALS = { lose: -500, maintain: 0, gain: 500 };
// Presets: share of calories (%), each inside the AMDR (protein 10-35, carbs 45-65, fat 20-35).
export const PRESETS = {
  balanced: { label: 'Balanced', protein: 20, carbs: 50, fat: 30 },
  lowfat: { label: 'Low-fat', protein: 20, carbs: 60, fat: 20 },
  lowcarb: { label: 'Low-carb', protein: 25, carbs: 45, fat: 30 },
  highprotein: { label: 'High-protein', protein: 35, carbs: 45, fat: 20 },
};

export const META = {
  id: 'macro-calculator',
  category: 'health-and-fitness',
  title: 'Macro Calculator: Protein, Carbs and Fat Grams',
  short: 'Macros',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Estimate your daily calories (Mifflin-St Jeor) and split them into protein, carb and fat grams for balanced, low-fat, low-carb or high-protein eating.',
  checked: '2026-12-31',
  sources: [
    { label: 'Mifflin MD, St Jeor ST et al. A new predictive equation for resting energy expenditure in healthy individuals. Am J Clin Nutr 1990 (PubMed 2305711)', url: 'https://pubmed.ncbi.nlm.nih.gov/2305711/' },
    { label: 'FAO/WHO/UNU Human energy requirements (2001), Table 5.3: lifestyles by physical activity level', url: 'https://www.fao.org/3/y5686e/y5686e07.htm' },
    { label: 'National Academies: Acceptable Macronutrient Distribution Ranges (carbs 45-65%, fat 20-35%, protein 10-35%)', url: 'https://www.nationalacademies.org/read/27957/chapter/5' },
    { label: 'National Academies: DRI report news release (carbohydrate RDA 130 g, protein RDA 0.8 g/kg)', url: 'https://www.nationalacademies.org/news/report-offers-new-eating-and-physical-activity-targets-to-reduce-chronic-disease-risk' },
    { label: 'MedlinePlus (NIH): cutting about 500 calories a day to lose about a pound a week', url: 'https://medlineplus.gov/ency/patientinstructions/000892.htm' },
    { label: 'Dietary Guidelines for Americans 2025-2030 (protein 1.2-1.6 g/kg; saturated fat under 10% of calories)', url: 'https://sandovalextension.nmsu.edu/documents/Dietary-Guidelines-for-Americans-2025-2030.pdf' },
    { label: '21 CFR 101.9: general factors of 4, 4 and 9 calories per gram of protein, carbohydrate and fat', url: 'https://www.law.cornell.edu/cfr/text/21/101.9' },
    { label: 'NIST Handbook 44 Appendix B: 1 lb = 0.45359237 kg, 1 in = 25.4 mm', url: 'https://nist.gov/document/appendb-09-hb44-finalpdf' },
  ],
  assumptions: [
    'Resting energy comes from the Mifflin-St Jeor equation, which was developed on healthy adults aged 19 to 78; it is less reliable for very muscular people, during pregnancy or illness, and for children.',
    'The activity multipliers are the FAO/WHO/UNU example physical activity levels (1.53, 1.76, 2.25) plus their stated floor of 1.40; they were defined against basal metabolic rate, and Mifflin-St Jeor resting energy is used in its place.',
    'Losing weight subtracts 500 kcal a day, the NIH MedlinePlus starting point. Gaining adds 500 kcal a day; no official body sets a single figure for gaining, so this mirrors the loss figure.',
    'Grams use 4 kcal per gram for protein and carbohydrate and 9 kcal per gram for fat.',
    'The newer Dietary Guidelines for Americans 2025-2030 no longer list percentage ranges; the presets use the National Academies AMDRs, which those guidelines do not replace.',
  ],
  method: [
    'Resting energy (kcal a day) = 10 x weight in kg + 6.25 x height in cm - 5 x age, then + 5 for men or - 161 for women (Mifflin-St Jeor).',
    'Daily calories = resting energy x activity level (1.40, 1.53, 1.76 or 2.25), then - 500 to lose weight or + 500 to gain.',
    'Each preset gives a share of those calories to protein, carbs and fat, all within the AMDRs (protein 10-35%, carbs 45-65%, fat 20-35%).',
    'Grams = calories for that nutrient / 4 for protein and carbs, or / 9 for fat.',
  ],
  faq: [
    { q: 'Which preset should I pick?', a: 'All four stay inside the ranges the National Academies consider acceptable for adults, so any of them can be a healthy pattern. Pick the one that suits how you like to eat and that you can keep up; total calories matter most for weight change.' },
    { q: 'Why are the calories different from other calculators?', a: 'Many sites use activity multipliers from 1.2 to 1.9 that have no official source. This one uses the physical activity levels published by FAO, WHO and UNU, which start at 1.40, so its figures can be a little higher.' },
    { q: 'How fast will I lose weight with the lose setting?', a: 'MedlinePlus says eating about 500 fewer calories a day leads to roughly a pound (454 g) of loss a week for most people. Real results vary, and loss usually slows over time.' },
    { q: 'How much protein is that per kilogram?', a: 'The result shows your protein in grams per kilogram. The adult RDA is 0.8 g/kg, the 2025-2030 Dietary Guidelines suggest 1.2 to 1.6 g/kg, and people who exercise often aim for 1.4 to 2.0 g/kg.' },
  ],
  guide: 'This calculator starts with your resting energy, the calories your body uses at rest, worked out with the Mifflin-St Jeor equation from your weight, height, age and sex. It then multiplies by a physical activity level from the FAO/WHO/UNU energy report: 1.40 if you mostly sit, 1.53 for a sedentary or lightly active life, 1.76 for an active job or daily exercise, and 2.25 for hard physical work or heavy training.\n\nIf your goal is to lose weight, 500 calories a day come off, which NIH MedlinePlus describes as a good place to start and about a pound a week of loss. To gain, 500 are added. Maintain leaves the total as it is.\n\nThose calories are then shared out between protein, carbohydrate and fat. The National Academies say adults do well with 10 to 35% of calories from protein, 45 to 65% from carbohydrate and 20 to 35% from fat. Each preset stays inside those ranges: balanced is 20/50/30, low-fat 20/60/20, low-carb 25/45/30 and high-protein 35/45/20 (protein/carbs/fat). Protein and carbohydrate give 4 calories per gram and fat 9, which turns the shares into grams.\n\nTreat the numbers as a starting point. Weigh yourself over a few weeks and adjust calories up or down if your weight moves faster or slower than you want. This is general information, not medical advice; speak to a doctor or registered dietitian if you are pregnant, have diabetes, kidney disease or another condition, or are under 18.',
};

export const INPUTS = [
  { id: 'weight', label: 'Weight (kg, or lb if imperial)', type: 'number', default: 70, min: 0, step: 0.1, main: true },
  { id: 'units', label: 'Units', type: 'select', default: 'metric', options: [{ value: 'metric', label: 'Metric (kg, cm)' }, { value: 'imperial', label: 'Imperial (lb, inches)' }] },
  { id: 'height', label: 'Height (cm, or total inches if imperial)', type: 'number', default: 170, min: 0, step: 0.5, required: true, help: 'Imperial: 5 ft 10 in = 70 inches.' },
  { id: 'age', label: 'Age (years)', type: 'number', default: 35, min: 18, max: 100, step: 1, required: true },
  { id: 'sex', label: 'Sex', type: 'select', default: 'female', options: [{ value: 'female', label: 'Female' }, { value: 'male', label: 'Male' }] },
  { id: 'activity', label: 'Activity level', type: 'select', default: 'light', options: Object.entries(ACTIVITY).map(([value, a]) => ({ value, label: a.label })) },
  { id: 'goal', label: 'Goal', type: 'select', default: 'maintain', options: [{ value: 'lose', label: 'Lose weight (-500 kcal a day)' }, { value: 'maintain', label: 'Maintain weight' }, { value: 'gain', label: 'Gain weight (+500 kcal a day)' }] },
  { id: 'preset', label: 'Macro split', type: 'select', default: 'balanced', options: Object.entries(PRESETS).map(([value, p]) => ({ value, label: `${p.label} (${p.protein}/${p.carbs}/${p.fat})` })) },
];

const NOTE = 'General information, not medical advice. Calories use the Mifflin-St Jeor equation; splits use the National Academies AMDRs.';

const empty = (summary) => ({ headline: { label: 'Daily calories', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary, notes: [NOTE] });

export function grams(kcal, p) {
  return { protein: kcal * p.protein / 100 / KCAL.protein, carbs: kcal * p.carbs / 100 / KCAL.carbs, fat: kcal * p.fat / 100 / KCAL.fat };
}

export function calculate(v) {
  const imperial = v.units === 'imperial';
  const w = num(v.weight), h = num(v.height), age = num(v.age);
  if (!(w > 0)) return empty('Enter your weight to see your daily calories and macros.');
  if (!(h > 0)) return empty('Enter your height to see your daily calories and macros.');
  if (!(age > 0)) return empty('Enter your age to see your daily calories and macros.');
  const kg = imperial ? w * LB : w;
  const cm = imperial ? h * IN : h;
  if (kg > 650 || cm > 280 || age > 130) return empty('Check your weight, height and age: one of them looks too large.');
  const male = v.sex === 'male';
  const act = ACTIVITY[v.activity] || ACTIVITY.light;
  const goalKey = Object.prototype.hasOwnProperty.call(GOALS, v.goal) ? v.goal : 'maintain';
  const preset = PRESETS[v.preset] || PRESETS.balanced;
  const ree = 10 * kg + 6.25 * cm - 5 * age + (male ? 5 : -161);
  if (!(ree > 0)) return empty('These figures give no sensible resting energy. Check your weight, height and age.');
  const tdee = ree * act.pal;
  const target = tdee + GOALS[goalKey];
  if (!(target > 0)) return empty('The goal adjustment leaves no calories. Check your figures.');
  const g = grams(target, preset);
  const notes = [NOTE];
  if (age < 18) notes.push('This calculator is for adults; children and teenagers have different energy and protein needs.');
  else if (age < 19 || age > 78) notes.push('Mifflin-St Jeor was developed on adults aged 19 to 78, so the estimate is less certain at your age.');
  if (goalKey === 'lose' && target < ree) notes.push(`Your target of ${f0(target)} kcal is below your resting energy (${f0(ree)} kcal). Large cuts are hard to sustain; get advice from a doctor or dietitian before eating this little.`);
  const rows = Object.values(PRESETS).map((p) => { const x = grams(target, p); return [`${p.label} (${p.protein}/${p.carbs}/${p.fat})`, `${f0(x.protein)} g`, `${f0(x.carbs)} g`, `${f0(x.fat)} g`]; });
  return {
    headline: { label: 'Daily calories', amount: target, display: { amount: target, unit: 'kcal a day', digits: 0 } },
    gross: null,
    lines: [
      { id: 'protein', label: `Protein (${preset.protein}% of calories)`, amount: g.protein, kind: 'info', unit: 'g a day' },
      { id: 'carbs', label: `Carbohydrate (${preset.carbs}%)`, amount: g.carbs, kind: 'info', unit: 'g a day' },
      { id: 'fat', label: `Fat (${preset.fat}%)`, amount: g.fat, kind: 'info', unit: 'g a day' },
      { id: 'protein_per_kg', label: 'Protein per kg of body weight', amount: g.protein / kg, kind: 'info', unit: 'g/kg' },
      { id: 'ree', label: 'Resting energy (Mifflin-St Jeor)', amount: ree, kind: 'info', unit: 'kcal' },
      { id: 'tdee', label: `Maintenance calories (x ${act.pal.toFixed(2)})`, amount: tdee, kind: 'info', unit: 'kcal' },
      { id: 'satfat', label: 'Saturated fat limit (under 10% of calories)', amount: target * 0.1 / 9, kind: 'info', unit: 'g a day' },
    ],
    summary: `Aim for about ${f0(target)} kcal a day: ${f0(g.protein)} g protein, ${f0(g.carbs)} g carbs and ${f0(g.fat)} g fat (${preset.label.toLowerCase()} split, ${goalKey === 'maintain' ? 'to maintain your weight' : goalKey === 'lose' ? 'to lose weight' : 'to gain weight'}).`,
    notes,
    table: { title: `Macros for ${f0(target)} kcal a day by preset`, columns: ['Preset (P/C/F %)', 'Protein', 'Carbs', 'Fat'], rows },
  };
}
