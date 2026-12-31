// Carbohydrate calculator: grams of carbohydrate a day from 45-65% of calories (National Academies AMDR),
// at 4 kcal per gram, with the 130 g RDA floor. Pure ES module, no imports.

const num = (x) => (x === '' || x === null || x === undefined || !Number.isFinite(Number(x)) ? NaN : Number(x));
const f0 = (n) => new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(n);
const LO = 45, HI = 65, RDA = 130, KCAL_PER_G = 4;

export const META = {
  id: 'carbohydrate-calculator',
  category: 'health-and-fitness',
  title: 'Carbohydrate Calculator: Carbs per Day in Grams',
  short: 'Carbs per day',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Turn your daily calories into grams of carbohydrate using the 45-65% range set by the National Academies, with the 130 g daily minimum.',
  checked: '2026-12-31',
  sources: [
    { label: 'National Academies: AMDR for carbohydrate 45-65% of calories', url: 'https://www.nationalacademies.org/read/27957/chapter/5' },
    { label: 'National Academies DRI news release: carbohydrate RDA at least 130 g a day; AMDRs', url: 'https://www.nationalacademies.org/news/report-offers-new-eating-and-physical-activity-targets-to-reduce-chronic-disease-risk' },
    { label: '21 CFR 101.9: 4 calories per gram of carbohydrate', url: 'https://www.law.cornell.edu/cfr/text/21/101.9' },
    { label: 'Dietary Guidelines for Americans 2025-2030: no more than 10 g of added sugars per meal', url: 'https://sandovalextension.nmsu.edu/documents/Dietary-Guidelines-for-Americans-2025-2030.pdf' },
    { label: 'NHS: calorie guide of about 2,000 kcal a day for women and 2,500 for men', url: 'https://www.nhs.uk/better-health/lose-weight/calorie-counting/' },
  ],
  assumptions: [
    'Carbohydrate provides 4 kcal per gram, the general factor used on US nutrition labels.',
    'The 45-65% range is the National Academies Acceptable Macronutrient Distribution Range for adults; the Dietary Guidelines 2025-2030 give no percentage range of their own.',
    'The 130 g a day RDA is the amount the brain needs; if your range falls below it the calculator says so.',
    'Total carbohydrate includes starch, sugars and fibre, as on a US food label.',
  ],
  method: [
    'Carbohydrate calories = daily calories x share (45% to 65%).',
    'Grams = carbohydrate calories / 4.',
    'The range is daily calories x 0.45 / 4 to daily calories x 0.65 / 4; your chosen share gives the target.',
  ],
  faq: [
    { q: 'How many carbs should I eat a day?', a: 'For adults, the National Academies suggest 45 to 65% of calories from carbohydrate. On 2,000 kcal a day that is 225 to 325 g. The RDA, the least most people need, is 130 g a day.' },
    { q: 'Is a low-carb diet below 45% unsafe?', a: 'Not necessarily, but it is outside the range the National Academies consider acceptable for long-term health in the general population. Talk to a doctor or dietitian first, especially if you take diabetes medicine.' },
    { q: 'Do I count fibre?', a: 'This calculator uses total carbohydrate, which on US labels includes fibre. Some people count net carbs instead, but the official ranges are for total carbohydrate.' },
    { q: 'What about sugar?', a: 'The Dietary Guidelines 2025-2030 say no amount of added sugar is recommended and suggest no more than 10 g of added sugars in one meal. Most of your carbohydrate should come from whole grains, vegetables, fruit and beans.' },
  ],
  guide: 'Carbohydrate is the body\'s main fuel, and the National Academies of Sciences, Engineering, and Medicine set an Acceptable Macronutrient Distribution Range (AMDR) of 45 to 65% of daily calories for adults. Each gram of carbohydrate supplies 4 calories, so the range in grams is your calories x 0.45 / 4 at the low end and x 0.65 / 4 at the high end.\n\nFor a 2,000 calorie day, that works out to 225 to 325 g; at 2,500 calories, 281 to 406 g. Pick a share within the range to get a single daily target. People who are very active often sit toward the top of the range, while some prefer the lower end and more protein or fat.\n\nThere is also a floor. The Recommended Dietary Allowance for carbohydrate is 130 g a day for adults and children, based on the glucose the brain uses. Very low-calorie plans can fall below it, and the calculator warns you if your range does.\n\nThe quality of the carbohydrate matters as much as the amount. Whole grains, vegetables, fruit, beans and lentils bring fibre, vitamins and minerals; the Dietary Guidelines 2025-2030 say no amount of added sugars is recommended and suggest no more than 10 g in a meal. This is general information, not medical advice. If you have diabetes or another condition, ask your doctor or a registered dietitian about your carbohydrate target.',
};

export const INPUTS = [
  { id: 'calories', label: 'Daily calories (kcal)', type: 'number', default: 2000, min: 0, step: 50, main: true, help: 'Not sure? Use the macro calculator, or the NHS guide of about 2,000 for women and 2,500 for men.' },
  { id: 'share', label: 'Share of calories from carbs', type: 'percent', default: 50, min: LO, max: HI, step: 1, help: '45% to 65% is the healthy range.' },
];

const NOTE = 'General information, not medical advice. Based on the National Academies AMDR of 45-65% of calories from carbohydrate.';
const empty = (summary) => ({ headline: { label: 'Carbs a day', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary, notes: [NOTE] });

export function calculate(v) {
  const cal = num(v.calories);
  if (!(cal > 0)) return empty('Enter your daily calories to see your carbohydrate range.');
  if (cal > 20000) return empty('That is more than 20,000 kcal a day. Check the number.');
  let share = num(v.share);
  const notes = [NOTE];
  if (!Number.isFinite(share)) share = 50;
  if (share < LO || share > HI) { notes.push(`Your share of ${share}% is outside the 45-65% range, so ${share < LO ? 45 : 65}% is used.`); share = Math.min(HI, Math.max(LO, share)); }
  const lo = cal * LO / 100 / KCAL_PER_G, hi = cal * HI / 100 / KCAL_PER_G, target = cal * share / 100 / KCAL_PER_G;
  if (hi < RDA) notes.push(`Even 65% of ${f0(cal)} kcal is below the 130 g a day RDA. This many calories is very low; get advice before eating this little.`);
  else if (target < RDA) notes.push(`Your target is below the 130 g a day RDA; a share of at least ${f0(Math.ceil(RDA * 4 / cal * 100))}% reaches it.`);
  const rows = [45, 50, 55, 60, 65].map((p) => [`${p}%`, `${f0(cal * p / 100)} kcal`, `${f0(cal * p / 100 / 4)} g`]);
  return {
    headline: { label: `Carbs a day at ${share}%`, amount: target, display: { amount: target, unit: 'g a day', digits: 0 } },
    gross: null,
    lines: [
      { id: 'range', label: 'Healthy range (45-65%)', amount: 0, kind: 'info', text: `${f0(lo)}–${f0(hi)} g a day` },
      { id: 'low', label: 'At 45% of calories', amount: lo, kind: 'info', unit: 'g' },
      { id: 'high', label: 'At 65% of calories', amount: hi, kind: 'info', unit: 'g' },
      { id: 'target_kcal', label: `Calories from carbs at ${share}%`, amount: cal * share / 100, kind: 'info', unit: 'kcal' },
      { id: 'rda', label: 'RDA minimum', amount: RDA, kind: 'info', unit: 'g' },
    ],
    summary: `On ${f0(cal)} kcal a day, eat about ${f0(target)} g of carbohydrate (${share}% of calories); the healthy range is ${f0(lo)}–${f0(hi)} g.`,
    notes,
    table: { title: `Carbs for ${f0(cal)} kcal a day`, columns: ['Share', 'Calories', 'Grams'], rows },
  };
}
