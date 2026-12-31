// Protein calculator: grams a day from body weight, from the 0.8 g/kg RDA (National Academies) to the 2025-2030
// Dietary Guidelines range and the ISSN position stand ranges for exercising people. Pure ES module, no imports.

const LB = 0.45359237; // kg per pound (NIST)
const num = (x) => (x === '' || x === null || x === undefined || !Number.isFinite(Number(x)) ? NaN : Number(x));
const f0 = (n) => new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(n);
const f1 = (n) => new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 }).format(n);

export const LEVELS = {
  rda: { lo: 0.8, hi: 0.8, label: 'Minimum for most adults (RDA)', who: 'National Academies RDA' },
  general: { lo: 1.2, hi: 1.6, label: 'Healthy adult (Dietary Guidelines 2025-2030)', who: 'Dietary Guidelines for Americans 2025-2030' },
  exercise: { lo: 1.4, hi: 2.0, label: 'Exercising regularly or athlete (ISSN)', who: 'ISSN position stand' },
  cutting: { lo: 2.3, hi: 3.1, label: 'Strength training while cutting calories (ISSN)', who: 'ISSN position stand' },
};

export const META = {
  id: 'protein-calculator',
  category: 'health-and-fitness',
  title: 'Protein Calculator: Grams of Protein a Day',
  short: 'Protein',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'How much protein you need a day by body weight: from the 0.8 g/kg RDA to the ranges for active people and athletes in the ISSN position stand.',
  checked: '2026-12-31',
  sources: [
    { label: 'National Academies: protein RDA 0.8 g per kg of body weight for adults; AMDR 10-35% of calories', url: 'https://www.nationalacademies.org/news/report-offers-new-eating-and-physical-activity-targets-to-reduce-chronic-disease-risk' },
    { label: 'Jäger R et al. International Society of Sports Nutrition Position Stand: protein and exercise (2017), PMC5477153', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5477153/' },
    { label: 'ISSN position stand abstract (UNC repository): 1.4-2.0, 2.3-3.1 and over 3.0 g/kg/day; 0.25 g/kg or 20-40 g a dose', url: 'https://cdr.lib.unc.edu/concern/articles/gh93h184p' },
    { label: 'Dietary Guidelines for Americans 2025-2030: 1.2-1.6 g protein per kg a day', url: 'https://sandovalextension.nmsu.edu/documents/Dietary-Guidelines-for-Americans-2025-2030.pdf' },
    { label: 'NIST Handbook 44 Appendix B: 1 lb = 0.45359237 kg', url: 'https://nist.gov/document/appendb-09-hb44-finalpdf' },
  ],
  assumptions: [
    'Ranges are per kilogram of current body weight. For people with a lot of body fat, dietitians often use a lower reference weight; this calculator does not adjust for that.',
    'The ISSN figure of 2.3-3.1 g/kg is for resistance-trained people eating fewer calories than they burn, to keep lean mass; it is not an everyday target.',
    'The headline is the middle of the chosen range. The RDA is a single figure.',
    'Protein needs are higher in pregnancy and breastfeeding and can be lower or higher with kidney or liver disease; this calculator does not cover those.',
  ],
  method: [
    'Weight in kg = weight in lb x 0.45359237 when imperial is chosen.',
    'Protein a day = weight in kg x the grams per kg for your level: 0.8 (RDA), 1.2-1.6 (Dietary Guidelines 2025-2030), 1.4-2.0 (ISSN, exercising) or 2.3-3.1 (ISSN, strength training while cutting).',
    'Per meal = about 0.25 g per kg, or 20-40 g, as the ISSN suggests for each dose.',
    'If you enter your daily calories, protein calories = grams x 4, shown as a share of the total to compare with the 10-35% AMDR.',
  ],
  faq: [
    { q: 'Is 0.8 g per kg enough?', a: 'The RDA of 0.8 g/kg covers the needs of nearly all healthy adults who are not very active. It is a minimum to avoid deficiency, not the amount that is best for building muscle, which is why sports bodies suggest more for people who train.' },
    { q: 'Can I eat more than the top of the range?', a: 'The ISSN notes that intakes above 3.0 g/kg a day may help body composition in resistance-trained people, but most people do not need that much. If you have kidney disease, ask your doctor before raising your protein, as you may need to limit it.' },
    { q: 'How should I spread protein over the day?', a: 'The ISSN suggests about 0.25 g per kg, or 20-40 g, of high-quality protein per meal, every 3 to 4 hours, rather than most of it in one meal.' },
    { q: 'Should I use my weight in pounds?', a: 'Pick imperial and enter pounds; the calculator converts to kilograms (1 lb = 0.4536 kg) because all the official figures are per kilogram.' },
  ],
  guide: 'Protein needs are set per kilogram of body weight. For adults, the National Academies Recommended Dietary Allowance (RDA) is 0.8 grams per kilogram a day, which is enough for nearly all healthy people who are not especially active. A 70 kg adult needs at least 56 g a day.\n\nThe Dietary Guidelines for Americans 2025-2030 set a higher goal of 1.2 to 1.6 g per kg a day for adults, adjusted for calorie needs. For people who exercise, the International Society of Sports Nutrition (ISSN) position stand says 1.4 to 2.0 g per kg a day is enough for most to build and keep muscle. It adds that resistance-trained people who are cutting calories may need 2.3 to 3.1 g per kg to hold on to lean mass.\n\nHow you spread protein matters too. The ISSN suggests doses of about 0.25 g per kg of body weight, which is 20 to 40 g for most people, every 3 to 4 hours. Meat, fish, eggs, dairy, soy, beans and lentils all count. If you add your daily calories, the calculator shows what share of them comes from protein, so you can check it stays within the 10 to 35% range the National Academies consider acceptable.\n\nThis is general information, not medical advice. If you have kidney disease, are pregnant or breastfeeding, or are recovering from illness or surgery, ask a doctor or registered dietitian what is right for you.',
};

export const INPUTS = [
  { id: 'weight', label: 'Body weight (kg, or lb if imperial)', type: 'number', default: 70, min: 0, step: 0.1, main: true },
  { id: 'units', label: 'Units', type: 'select', default: 'metric', options: [{ value: 'metric', label: 'Metric (kg)' }, { value: 'imperial', label: 'Imperial (lb)' }] },
  { id: 'level', label: 'Activity level', type: 'select', default: 'general', options: Object.entries(LEVELS).map(([value, l]) => ({ value, label: `${l.label}: ${l.lo === l.hi ? l.lo : `${l.lo}-${l.hi}`} g/kg` })) },
  { id: 'calories', label: 'Daily calories (optional)', type: 'number', default: 2000, min: 0, step: 50, blank: true, advanced: true, help: 'Shows protein as a share of your calories.' },
];

const NOTE = 'General information, not medical advice. Grams per kg from the National Academies RDA, the Dietary Guidelines 2025-2030 and the ISSN position stand.';
const empty = (summary) => ({ headline: { label: 'Protein a day', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary, notes: [NOTE] });

export function calculate(v) {
  const w = num(v.weight);
  if (!(w > 0)) return empty('Enter your body weight to see how much protein you need.');
  const kg = v.units === 'imperial' ? w * LB : w;
  if (kg > 650) return empty('That weight looks too large. Check the number and the units.');
  const lv = LEVELS[v.level] || LEVELS.general;
  const lo = kg * lv.lo, hi = kg * lv.hi, mid = (lo + hi) / 2;
  const single = lv.lo === lv.hi;
  const text = single ? `${f0(lo)} g a day` : `${f0(lo)}–${f0(hi)} g a day`;
  const lines = [
    { id: 'low', label: `Low end (${lv.lo} g/kg)`, amount: lo, kind: 'info', unit: 'g a day' },
    { id: 'high', label: `High end (${lv.hi} g/kg)`, amount: hi, kind: 'info', unit: 'g a day' },
    { id: 'rda', label: 'RDA minimum (0.8 g/kg)', amount: kg * 0.8, kind: 'info', unit: 'g a day' },
    { id: 'per_meal', label: 'Per meal (about 0.25 g/kg)', amount: kg * 0.25, kind: 'info', unit: 'g' },
    { id: 'kg', label: 'Weight used', amount: kg, kind: 'info', unit: 'kg' },
  ];
  const notes = [NOTE];
  const cal = num(v.calories);
  if (cal > 0) {
    const sLo = lo * 4 / cal * 100, sHi = hi * 4 / cal * 100;
    lines.push({ id: 'share', label: 'Share of your calories', amount: 0, kind: 'info', text: single ? `${f1(sLo)}%` : `${f1(sLo)}–${f1(sHi)}%` });
    if (sHi > 35) notes.push(`At ${f0(cal)} kcal a day, ${f0(hi)} g of protein is ${f1(sHi)}% of your calories, above the 10-35% AMDR.`);
  }
  if (v.level === 'cutting') notes.push('The ISSN gives 2.3-3.1 g/kg for resistance-trained people during a calorie deficit, to keep lean mass; it is not an everyday target.');
  const rows = Object.values(LEVELS).map((l) => [l.label, l.lo === l.hi ? `${l.lo}` : `${l.lo}–${l.hi}`, l.lo === l.hi ? `${f0(kg * l.lo)} g` : `${f0(kg * l.lo)}–${f0(kg * l.hi)} g`]);
  return {
    headline: { label: 'Protein a day', amount: mid, display: { text } },
    gross: null,
    lines,
    summary: `At ${f1(kg)} kg, ${single ? `the RDA minimum is ${f0(lo)} g of protein a day` : `aim for ${f0(lo)}–${f0(hi)} g of protein a day (${lv.lo}-${lv.hi} g/kg, ${lv.who})`}, about ${f0(kg * 0.25)} g per meal.`,
    notes,
    table: { title: `Protein for ${f1(kg)} kg by activity`, columns: ['Level', 'g per kg', 'Grams a day'], rows },
  };
}
