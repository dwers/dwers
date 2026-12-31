// Calorie calculator: maintenance calories = Mifflin-St Jeor BMR x activity factor, and daily targets to lose or gain
// 0.25/0.5/1 kg a week (metric) or 0.5/1/2 lb a week (imperial), using about 3,500 kcal per pound. Pure ES module.

const LB = 0.45359237; // kg per pound, exact (NIST Handbook 133 Appendix E)
const IN = 2.54;       // cm per inch, exact
const KCAL_PER_LB = 3500; // Harvard Health: 500-1,000 kcal a day below maintenance loses 1-2 lb a week
const KCAL_PER_KG = KCAL_PER_LB / LB; // about 7,716
const num = (x) => { if (x === '' || x === null || x === undefined || typeof x === 'boolean') return NaN; const n = Number(x); return Number.isFinite(n) ? n : NaN; };
const f = (n, d = 0) => new Intl.NumberFormat('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }).format(n);
export const ACTIVITY = [
  { value: 'sedentary', label: 'Sedentary: little or no exercise', factor: 1.2 },
  { value: 'light', label: 'Light: exercise 1-3 days a week', factor: 1.375 },
  { value: 'moderate', label: 'Moderate: exercise 3-5 days a week', factor: 1.55 },
  { value: 'very', label: 'Very active: hard exercise 6-7 days a week', factor: 1.725 },
  { value: 'extra', label: 'Extra active: twice-daily training or a physical job', factor: 1.9 },
];
const NOTE = 'General information, not medical advice. Formula: Mifflin-St Jeor BMR x activity factor; about 3,500 kcal per pound (about 7,716 per kg) of body weight change.';
const FLOOR = 'Intakes below about 1,200 kcal a day for women or 1,500 for men should only be followed under medical supervision.';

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
const blank = (summary) => ({ headline: { label: 'Maintenance calories', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary, notes: [NOTE] });

export const META = {
  id: 'calorie-calculator',
  category: 'health-and-fitness',
  title: 'Calorie Calculator: Daily Calories to Maintain, Lose or Gain Weight',
  short: 'Calories per day',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Estimate the calories you need each day to keep your weight, or to lose or gain 0.25-1 kg (0.5-2 lb) a week, from the Mifflin-St Jeor equation.',
  checked: '2026-12-31',
  sources: [
    { label: 'Mifflin MD, St Jeor ST et al. (1990), Am J Clin Nutr 51(2):241-247, abstract on FAO AGRIS', url: 'https://agris.fao.org/search/ar/records/65de26fe7c7033e84be9ee76' },
    { label: 'Harvard Health Publishing: Calorie counting made easy (1,200/1,500 kcal minimums; 500-1,000 kcal a day for 1-2 lb a week)', url: 'https://www.health.harvard.edu/staying-healthy/calorie-counting-made-easy' },
    { label: 'Topend Sports: Harris-Benedict activity multipliers 1.2-1.9', url: 'https://www.topendsports.com/weight-loss/energy-expenditure-methods.htm' },
    { label: 'GlobalRPh: activity factors 1.2 to 1.9', url: 'https://globalrph.com/medcalcs/harris-benedict-equation-updated-basal-metabolic-rate/' },
    { label: 'Calculator.net Calorie and BMR calculators (independent check; 3,500 kcal per pound)', url: 'https://www.calculator.net/calorie-calculator.html' },
  ],
  assumptions: [
    'BMR is from the simplified Mifflin-St Jeor equation; maintenance = BMR x the activity factor you pick (1.2, 1.375, 1.55, 1.725 or 1.9).',
    'A pound of body weight is taken as about 3,500 kcal (about 7,716 kcal per kg). This rule of thumb overstates long-term loss, because the body adapts as weight falls.',
    'Targets are daily averages; the deficit or surplus is the weekly rate x energy per unit / 7.',
    'Imperial values are converted exactly (1 in = 2.54 cm, 1 lb = 0.45359237 kg).',
  ],
  method: [
    'BMR = 10 x kg + 6.25 x cm - 5 x age + 5 (men) or - 161 (women).',
    'Maintenance calories = BMR x activity factor.',
    'Daily change = weekly goal x 3,500 kcal per lb (or 7,716 per kg) / 7, so 0.5 kg a week is about 551 kcal a day and 1 lb a week is 500.',
    'Targets below about 1,200 kcal (women) or 1,500 kcal (men) are flagged as needing medical supervision.',
  ],
  faq: [
    { q: 'How many calories should I cut to lose weight?', a: 'A cut of about 500 kcal a day below maintenance gives roughly 1 lb (0.45 kg) a week at first; 1,000 kcal a day gives about 2 lb. Losses usually slow over time as your body adapts.' },
    { q: 'What is the lowest safe calorie intake?', a: 'Harvard Health advises not going below 1,200 kcal a day for women or 1,500 for men except under the care of a health professional.' },
    { q: 'Which activity level should I choose?', a: 'Count only planned exercise and physical work. Most people with desk jobs who exercise a few times a week fit Light or Moderate; picking too high a level is the most common reason the estimate runs high.' },
    { q: 'How accurate is this?', a: 'It is an estimate; real needs can differ by a few hundred kcal. Track your weight for two to four weeks and adjust by 100-200 kcal if it moves faster or slower than planned.' },
  ],
  guide: 'Your maintenance calories are what you burn in a typical day, so eating that amount keeps your weight steady. This calculator estimates it in two steps: your basal metabolic rate from the Mifflin-St Jeor equation, then that figure multiplied by an activity factor from 1.2 (little or no exercise) to 1.9 (very hard training or a physical job).\n\nTo change weight you eat below or above maintenance. A common rule is that a pound of body fat stores about 3,500 kcal, so a 500 kcal daily deficit loses about a pound a week and a 1,000 kcal deficit about two. In metric terms 0.5 kg a week needs about 550 kcal a day. The table shows targets for losing or gaining 0.25, 0.5 or 1 kg a week, or 0.5, 1 or 2 lb a week if you choose imperial units.\n\nSlower is usually easier to sustain, and the 3,500 rule becomes less accurate over months because the body burns less as it gets lighter. Harvard Health advises that intakes should not fall below about 1,200 kcal a day for women or 1,500 for men except under medical supervision, and the calculator marks any target below those levels.\n\nThis is general information, not medical advice. If you are pregnant, breastfeeding, under 18, or managing a health condition, ask a doctor or registered dietitian before changing what you eat.',
};

export const INPUTS = [
  { id: 'units', label: 'Units', type: 'select', default: 'metric', options: [{ value: 'metric', label: 'Metric (cm, kg)' }, { value: 'imperial', label: 'Imperial (ft + in, lb)' }] },
  { id: 'sex', label: 'Sex', type: 'select', default: 'male', options: [{ value: 'male', label: 'Male' }, { value: 'female', label: 'Female' }] },
  { id: 'age', label: 'Age (years)', type: 'number', default: 30, min: 15, max: 100, step: 1, required: true },
  { id: 'height', label: 'Height (cm, or feet if imperial)', type: 'number', default: 170, min: 0, step: 1, required: true },
  { id: 'heightIn', label: 'Plus inches (imperial only)', type: 'number', default: 0, min: 0, max: 11.99, step: 1, blank: true },
  { id: 'weight', label: 'Weight (kg, or lb if imperial)', type: 'number', default: 70, min: 0, step: 0.1, main: true },
  { id: 'activity', label: 'Activity level', type: 'select', default: 'light', options: ACTIVITY.map(({ value, label }) => ({ value, label })) },
];

export function calculate(v) {
  const notes = [];
  const imp = v.units === 'imperial';
  const sex = v.sex === 'female' ? 'female' : 'male';
  const cm = heightCm(v, notes);
  const w = num(v.weight), age = num(v.age);
  const need = [];
  if (!(age > 0)) need.push('age');
  if (!(cm > 0)) need.push('height');
  if (!(w > 0)) need.push('weight');
  if (need.length) return blank(`Enter your ${need.join(', ').replace(/, ([^,]*)$/, ' and $1')} to see your daily calories.`);
  const act = ACTIVITY.find((a) => a.value === v.activity) || ACTIVITY[1];
  const kg = imp ? w * LB : w;
  const bmr = 10 * kg + 6.25 * cm - 5 * age + (sex === 'female' ? -161 : 5);
  const maint = Math.max(0, bmr * act.factor);
  const floor = sex === 'female' ? 1200 : 1500;
  const rates = imp ? [0.5, 1, 2] : [0.25, 0.5, 1];
  const unit = imp ? 'lb' : 'kg';
  const perUnit = imp ? KCAL_PER_LB : KCAL_PER_KG;
  const goals = [];
  for (const r of rates) goals.push({ id: `lose_${String(r).replace('.', '_')}`, label: `Lose ${r} ${unit} a week`, kcal: maint - r * perUnit / 7, diff: -r * perUnit / 7 });
  for (const r of rates) goals.push({ id: `gain_${String(r).replace('.', '_')}`, label: `Gain ${r} ${unit} a week`, kcal: maint + r * perUnit / 7, diff: r * perUnit / 7 });
  let low = false;
  const rows = [['Maintain weight', f(maint), '0']];
  for (const g of goals) {
    const flag = g.kcal < floor; if (flag && g.diff < 0) low = true;
    rows.push([g.label + (flag && g.diff < 0 ? ' *' : ''), g.kcal > 0 ? f(g.kcal) : '0', (g.diff > 0 ? '+' : '−') + f(Math.abs(g.diff))]);
  }
  if (low) notes.push(`* ${FLOOR}`);
  else notes.push(FLOOR);
  if (age < 18 || age > 80) notes.push('The Mifflin-St Jeor equation was built from adults aged 19 to 78; results outside that range are less reliable.');
  notes.push(NOTE);
  const lines = [
    { id: 'bmr', label: 'BMR (Mifflin-St Jeor)', amount: Math.max(0, bmr), kind: 'info', unit: 'kcal/day' },
    { id: 'factor', label: 'Activity factor', amount: 0, kind: 'info', text: `${act.factor} (${act.label.split(':')[0]})` },
    { id: 'maintain', label: 'Maintain weight', amount: maint, kind: 'info', unit: 'kcal/day' },
    ...goals.map((g) => ({ id: g.id, label: g.label, amount: Math.max(0, g.kcal), kind: 'info', unit: 'kcal/day' })),
  ];
  const half = goals.find((g) => g.id === (imp ? 'lose_1' : 'lose_0_5'));
  return {
    headline: { label: 'Calories a day to maintain weight', amount: maint, display: { amount: Math.round(maint), unit: 'kcal/day', digits: 0 } },
    gross: null,
    lines,
    summary: `You need about ${f(maint)} kcal a day to keep your weight; about ${f(Math.max(0, half.kcal))} kcal a day would lose ${imp ? '1 lb' : '0.5 kg'} a week.`,
    notes,
    table: { title: 'Daily calorie targets', columns: ['Goal', 'Calories a day', 'Change from maintenance'], rows },
    maintenance: maint, bmr,
  };
}
