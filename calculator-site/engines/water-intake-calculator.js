// Water intake calculator: the National Academies (NASEM) Adequate Intake of total water for your life stage, shown
// next to a separate, clearly labelled estimate from body weight (25-30 mL per kg a day, NICE) plus exercise
// (at least 0.5 L per hour, the low end of adult sweat rates in the NATA position statement).
// Pure ES module, no imports.

const KG_PER_LB = 0.45359237;
const ML_PER_FLOZ = 29.5735295625; // US fluid ounce
const num = (x) => (x === '' || x == null ? NaN : Number(x));
const L1 = (x) => (Math.round(x * 10 + 1e-9) / 10).toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const oz = (litres) => Math.round(litres * 1000 / ML_PER_FLOZ);
const NOTE = 'This is general information, not medical advice. If you have a heart, kidney or other condition, or a doctor has told you to limit or increase fluids, follow their advice.';

// NASEM Adequate Intakes, litres a day: total water and the part from drinks.
const AI = {
  man: { label: 'Men 19 and over', total: 3.7, drinks: 3.0 },
  woman: { label: 'Women 19 and over', total: 2.7, drinks: 2.2 },
  pregnant: { label: 'Pregnancy', total: 3.0, drinks: 2.3, extra: 0.3 },
  breastfeeding: { label: 'Breastfeeding', total: 3.8, drinks: 3.1, extra: 1.1 },
  boy: { label: 'Boys 14 to 18', total: 3.3, drinks: 2.6 },
  girl: { label: 'Girls 14 to 18', total: 2.3, drinks: 1.8 },
};

export const META = {
  id: 'water-intake-calculator',
  category: 'health-and-fitness',
  title: 'Water Intake Calculator: How Much Water Do I Need?',
  short: 'Water intake',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'See the National Academies daily water intake for your life stage, including pregnancy and breastfeeding, next to an estimate from your weight and exercise.',
  checked: '2026-12-31',
  sources: [
    { label: 'NASEM (IOM) Dietary Reference Intakes: The Essential Guide to Nutrient Requirements, Water (Table 1)', url: 'https://nap.edu/read/11537/chapter/15' },
    { label: 'National Academies news release (2004): water, salt and potassium intake levels', url: 'https://www.nationalacademies.org/news/report-sets-dietary-intake-levels-for-water-salt-and-potassium-to-maintain-health-and-reduce-chronic-disease-risk' },
    { label: 'NICE CG174: Intravenous fluid therapy in adults in hospital (25 to 30 ml/kg/day of water)', url: 'https://nice.org.uk/guidance/CG174/chapter/recommendations' },
    { label: 'NATA position statement: Fluid replacement for the physically active (sweat rates 0.5 to 4.0 L/h)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5634236' },
    { label: 'NHS: Water, drinks and your health (6 to 8 cups or glasses a day)', url: 'https://www.nhs.uk/live-well/eat-well/food-guidelines-and-food-labels/water-drinks-nutrition/' },
  ],
  assumptions: [
    'The Adequate Intake is total water from all drinks and food, for healthy people in a temperate climate who are generally active; about a fifth usually comes from food.',
    'The weight-based estimate uses 25 to 30 mL per kg a day, the daily water range NICE gives for adults; it is a rule of thumb, not an official intake for healthy people.',
    'Exercise adds at least 0.5 L per hour, the lowest adult sweat rate in the NATA statement; heavy sweaters or hot conditions can need much more.',
    'For pregnancy and breastfeeding, the weight-based estimate adds the extra the NASEM figures allow (0.3 L and 1.1 L above the 2.7 L for women).',
  ],
  method: [
    'Official figure: look up the NASEM Adequate Intake for your group, e.g. 3.7 L a day for men and 2.7 L for women.',
    'Estimate: body weight in kg x 25 to 30 mL, plus 0.5 L for each hour of exercise, plus 0.3 L if pregnant or 1.1 L if breastfeeding.',
    'Imperial weights are converted at 1 lb = 0.45359237 kg; 1 US fl oz = 29.57 mL.',
  ],
  faq: [
    { q: 'How much water should I drink a day?', a: 'The National Academies set an Adequate Intake of about 3.7 litres of total water a day for men and 2.7 litres for women, from all drinks and food. About 3.0 and 2.2 litres of that usually comes from drinks. The NHS suggests 6 to 8 cups or glasses of fluid a day as a simple guide.' },
    { q: 'Do tea, coffee and food count?', a: 'Yes. Total water includes plain water, other drinks such as tea, coffee and milk, and the water in food. The NHS counts water, lower-fat milk and lower-sugar drinks, including tea and coffee.' },
    { q: 'How much more do I need when pregnant or breastfeeding?', a: 'The Adequate Intake is 3.0 litres a day in pregnancy and 3.8 litres when breastfeeding, compared with 2.7 litres for other women.' },
    { q: 'How much extra for exercise?', a: 'It depends on how much you sweat. Adults lose roughly 0.5 to 4 litres an hour during exercise, so a long, hard session in the heat needs far more than a gentle walk. Weighing yourself before and after exercise shows how much you lost.' },
  ],
  guide: 'There is no single right amount of water for everyone. In 2004 the US National Academies (NASEM, then the Institute of Medicine) set Adequate Intakes of total water: about 3.7 litres a day for men and 2.7 litres for women aged 19 and over, 3.0 litres in pregnancy and 3.8 litres while breastfeeding. These cover all drinks and the water in food, and they describe what healthy, generally active people in a temperate climate drink on average. They are not a minimum that everyone must reach.\n\nThis calculator shows that official figure first. Underneath it gives a separate estimate from your body weight, using 25 to 30 millilitres per kilogram a day, plus at least half a litre for each hour of exercise. The weight rule comes from NICE guidance for adults in hospital and the exercise figure from the lowest sweat rate in the National Athletic Trainers\' Association statement, so treat the estimate as a rough personal cross-check rather than a target.\n\nYou need more in hot weather, when you are physically active for a long time, when you are ill, and when pregnant or breastfeeding. The National Academies found that most healthy people meet their needs by letting thirst be their guide.\n\nDrinking far more than you need is not better and can be harmful in extreme cases. If you have heart or kidney disease or take medicines that affect fluid balance, your doctor may give you a different target; follow it.',
};

export const INPUTS = [
  { id: 'group', label: 'Life stage', type: 'select', default: 'woman', options: [
    { value: 'woman', label: 'Woman, 19 or over' },
    { value: 'man', label: 'Man, 19 or over' },
    { value: 'pregnant', label: 'Pregnant' },
    { value: 'breastfeeding', label: 'Breastfeeding' },
    { value: 'girl', label: 'Girl, 14 to 18' },
    { value: 'boy', label: 'Boy, 14 to 18' },
  ] },
  { id: 'units', label: 'Units', type: 'select', default: 'metric', options: [{ value: 'metric', label: 'Metric (kg, litres)' }, { value: 'imperial', label: 'Imperial (lb, fl oz)' }] },
  { id: 'weight', label: 'Body weight (kg or lb)', type: 'number', default: 70, min: 0, step: 0.5, main: true },
  { id: 'exercise', label: 'Exercise a day (minutes)', type: 'number', default: 0, min: 0, max: 600, step: 5, help: 'Time spent sweating, e.g. running, cycling or a gym class.' },
];

export function calculate(v) {
  const g = AI[v.group] ? v.group : 'woman';
  const ai = AI[g];
  const imperial = v.units === 'imperial';
  const lines = [
    { id: 'ai', label: `Official: NASEM Adequate Intake, ${ai.label.toLowerCase()} (total water)`, amount: ai.total, kind: 'info', unit: 'L/day' },
    { id: 'drinks', label: 'Official: part usually from drinks', amount: ai.drinks, kind: 'info', unit: 'L/day' },
  ];
  if (imperial) lines.push({ id: 'aioz', label: 'Official total in US fl oz', amount: oz(ai.total), kind: 'info', unit: 'fl oz/day' });
  const notes = [];
  const w = num(v.weight);
  let summaryEst = '';
  if (w > 0) {
    const kg = imperial ? w * KG_PER_LB : w;
    if (kg < 20 || kg > 350) {
      notes.push(`A weight of ${w} ${imperial ? 'lb' : 'kg'} looks unlikely, so no weight-based estimate is shown. Please check the number and the units.`);
    } else {
      let mins = num(v.exercise);
      if (!Number.isFinite(mins) || mins < 0) mins = 0;
      if (mins > 600) { notes.push('Exercise was capped at 600 minutes (10 hours) a day.'); mins = 600; }
      const ex = 0.5 * mins / 60;
      const extra = ai.extra || 0;
      const lo = kg * 0.025 + ex + extra, hi = kg * 0.030 + ex + extra;
      lines.push(
        { id: 'base', label: 'Estimate: from body weight (25-30 mL/kg)', amount: 0, kind: 'info', text: `${L1(kg * 0.025)}–${L1(kg * 0.03)} L/day` },
        { id: 'exercise', label: 'Estimate: extra for exercise (at least 0.5 L/hour)', amount: Math.round(ex * 100) / 100, kind: 'info', unit: 'L/day' },
      );
      if (extra) lines.push({ id: 'extra', label: `Estimate: extra for ${g === 'pregnant' ? 'pregnancy' : 'breastfeeding'} (NASEM difference)`, amount: extra, kind: 'info', unit: 'L/day' });
      lines.push({ id: 'estimate', label: 'Estimate: total from weight and activity', amount: 0, kind: 'info', text: `${L1(lo)}–${L1(hi)} L/day${imperial ? ` (${oz(lo)}–${oz(hi)} fl oz)` : ''}` });
      summaryEst = ` A separate estimate from your weight${mins ? ' and exercise' : ''} is ${L1(lo)} to ${L1(hi)} litres a day.`;
      if (g === 'girl' || g === 'boy') notes.push('The weight rule is meant for adults; for teenagers the NASEM figure is the better guide.');
      if (kg > 100) notes.push('Per-kilogram rules can overstate needs at higher body weights (NICE suggests basing them on ideal weight in that case), so lean on the NASEM figure.');
      if (mins >= 60) notes.push('Sweat losses vary from about 0.5 to 4 litres an hour; weigh yourself before and after a session to learn your own rate (NATA).');
    }
  } else {
    notes.push('Add your weight for a personal estimate alongside the official figure.');
  }
  return {
    headline: { label: 'Official daily water intake (NASEM)', amount: ai.total, display: { amount: ai.total, unit: 'L/day', digits: 1 } },
    gross: null,
    lines,
    summary: `The National Academies Adequate Intake for ${ai.label.toLowerCase()} is ${L1(ai.total)} litres of total water a day${imperial ? ` (about ${oz(ai.total)} fl oz)` : ''}, from drinks and food, with about ${L1(ai.drinks)} litres usually from drinks.${summaryEst}`,
    notes: [...notes, 'The official figure and the estimate are different things: the first is the NASEM Adequate Intake, the second a rule-of-thumb from weight and activity.', 'Drink more in hot weather, during long activity and when ill (NHS).', NOTE],
  };
}
