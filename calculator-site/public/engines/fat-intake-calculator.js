// Fat intake calculator: total fat 20-35% of calories (National Academies AMDR) and saturated fat under 10% of
// calories (Dietary Guidelines for Americans), at 9 kcal per gram. Pure ES module, no imports.

const num = (x) => (x === '' || x === null || x === undefined || !Number.isFinite(Number(x)) ? NaN : Number(x));
const f0 = (n) => new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(n);
const LO = 20, HI = 35, SAT = 10, KCAL_PER_G = 9;

export const META = {
  id: 'fat-intake-calculator',
  category: 'health-and-fitness',
  title: 'Fat Intake Calculator: Total and Saturated Fat Grams',
  short: 'Fat intake',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'How many grams of fat to eat a day: total fat at 20-35% of your calories and the limit for saturated fat at under 10%.',
  checked: '2026-12-31',
  sources: [
    { label: 'National Academies: AMDR for fat 20-35% of calories', url: 'https://www.nationalacademies.org/read/27957/chapter/5' },
    { label: 'Dietary Guidelines for Americans 2025-2030: saturated fat should not exceed 10% of total daily calories', url: 'https://sandovalextension.nmsu.edu/documents/Dietary-Guidelines-for-Americans-2025-2030.pdf' },
    { label: '21 CFR 101.9: 9 calories per gram of fat', url: 'https://www.law.cornell.edu/cfr/text/21/101.9' },
    { label: 'Mayo Clinic News Network: fat grams on a 2,000-calorie diet (independent check)', url: 'https://newsnetwork.mayoclinic.org/discussion/fat-grams-how-to-track-fat-in-your-diet/' },
    { label: 'NHS: calorie guide of about 2,000 kcal a day for women and 2,500 for men', url: 'https://www.nhs.uk/better-health/lose-weight/calorie-counting/' },
  ],
  assumptions: [
    'Fat provides 9 kcal per gram, the general factor used on US nutrition labels.',
    'Total fat range is the National Academies AMDR for adults (20-35%); the saturated fat limit is the Dietary Guidelines figure of no more than 10% of calories.',
    'The limit for saturated fat is shown as a maximum, not a target; lower is fine.',
  ],
  method: [
    'Fat calories = daily calories x share (20% to 35%); grams = fat calories / 9.',
    'Range = calories x 0.20 / 9 to calories x 0.35 / 9.',
    'Saturated fat limit = calories x 0.10 / 9.',
  ],
  faq: [
    { q: 'How much fat should I eat on 2,000 calories?', a: 'Between 44 and 78 g of total fat a day (20-35% of calories), with no more than about 22 g of saturated fat.' },
    { q: 'Is it better to eat less fat?', a: 'Not below 20% of calories for most adults: fat carries vitamins A, D, E and K and supplies essential fatty acids. The type of fat matters most, so favour oils, nuts, seeds and oily fish over foods high in saturated fat.' },
    { q: 'Which foods are high in saturated fat?', a: 'Butter, ghee, lard, fatty and processed meats, cheese, cream, coconut and palm oil, and many cakes, biscuits and pastries.' },
    { q: 'Why does the label use 20 g for saturated fat?', a: 'The US Daily Value on labels is a fixed 20 g. This calculator uses the Dietary Guidelines limit of 10% of your own calories, which is about 22 g on 2,000 calories.' },
  ],
  guide: 'Fat is the most energy-dense nutrient, with 9 calories in every gram, against 4 for protein and carbohydrate. The National Academies of Sciences, Engineering, and Medicine set an acceptable range of 20 to 35% of daily calories from fat for adults. To turn that into grams, multiply your calories by the share and divide by 9.\n\nOn 2,000 calories a day that is 44 to 78 g of fat; on 2,500 calories, 56 to 97 g. Pick a share within the range to get a single daily target. Lower-fat eating patterns sit near 20%, and many Mediterranean-style patterns sit near 35%.\n\nSaturated fat has its own ceiling. The Dietary Guidelines for Americans say it should not exceed 10% of daily calories, about 22 g on a 2,000 calorie day. Saturated fat is found mainly in butter, fatty meat, cheese, cream, coconut and palm oil, and many baked goods. Swapping some of it for unsaturated fats from olive and rapeseed (canola) oil, nuts, seeds and oily fish is the change most health bodies recommend.\n\nThis calculator does not tell you how many calories to eat; enter your own figure, or estimate it with the macro calculator. It is general information, not medical advice. If you have high cholesterol, heart disease or another condition, your doctor or dietitian may give you a different target.',
};

export const INPUTS = [
  { id: 'calories', label: 'Daily calories (kcal)', type: 'number', default: 2000, min: 0, step: 50, main: true, help: 'Not sure? Use the macro calculator, or the NHS guide of about 2,000 for women and 2,500 for men.' },
  { id: 'share', label: 'Share of calories from fat', type: 'percent', default: 30, min: LO, max: HI, step: 1, help: '20% to 35% is the healthy range.' },
];

const NOTE = 'General information, not medical advice. Based on the National Academies AMDR (fat 20-35% of calories) and the Dietary Guidelines saturated fat limit (under 10%).';
const empty = (summary) => ({ headline: { label: 'Fat a day', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary, notes: [NOTE] });

export function calculate(v) {
  const cal = num(v.calories);
  if (!(cal > 0)) return empty('Enter your daily calories to see your fat range.');
  if (cal > 20000) return empty('That is more than 20,000 kcal a day. Check the number.');
  let share = num(v.share);
  const notes = [NOTE];
  if (!Number.isFinite(share)) share = 30;
  if (share < LO || share > HI) { notes.push(`Your share of ${share}% is outside the 20-35% range, so ${share < LO ? 20 : 35}% is used.`); share = Math.min(HI, Math.max(LO, share)); }
  const lo = cal * LO / 100 / KCAL_PER_G, hi = cal * HI / 100 / KCAL_PER_G, target = cal * share / 100 / KCAL_PER_G, sat = cal * SAT / 100 / KCAL_PER_G;
  const rows = [20, 25, 30, 35].map((p) => [`${p}%`, `${f0(cal * p / 100)} kcal`, `${f0(cal * p / 100 / 9)} g`]);
  return {
    headline: { label: `Fat a day at ${share}%`, amount: target, display: { amount: target, unit: 'g a day', digits: 0 } },
    gross: null,
    lines: [
      { id: 'range', label: 'Healthy range (20-35%)', amount: 0, kind: 'info', text: `${f0(lo)}–${f0(hi)} g a day` },
      { id: 'low', label: 'At 20% of calories', amount: lo, kind: 'info', unit: 'g' },
      { id: 'high', label: 'At 35% of calories', amount: hi, kind: 'info', unit: 'g' },
      { id: 'sat', label: 'Saturated fat: no more than', amount: sat, kind: 'info', unit: 'g a day' },
      { id: 'target_kcal', label: `Calories from fat at ${share}%`, amount: cal * share / 100, kind: 'info', unit: 'kcal' },
    ],
    summary: `On ${f0(cal)} kcal a day, eat about ${f0(target)} g of fat (${share}% of calories; range ${f0(lo)}–${f0(hi)} g), with no more than ${f0(sat)} g of saturated fat.`,
    notes,
    table: { title: `Fat for ${f0(cal)} kcal a day`, columns: ['Share', 'Calories', 'Grams'], rows },
  };
}
