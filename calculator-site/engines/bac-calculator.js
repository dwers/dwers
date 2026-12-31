// Blood alcohol content (BAC) calculator: Widmark estimate.
// BAC % = alcohol (g) / (body weight (g) x r) x 100 - beta x hours since the first drink, never below 0.
// r = 0.68 for men and 0.55 for women; beta = 0.015 % per hour. A standard drink is 14 g of alcohol in the US
// (NIAAA), with UK, Australian and Canadian sizes as options. Pure ES module, no imports.

const LB = 0.45359237; // kg per pound, exact (NIST Handbook 133 Appendix E)
const R = { male: 0.68, female: 0.55 };
const SIZES = { us: 14, uk: 8, au: 10, ca: 13.45 };
const MAX_DRINKS = 100, MAX_HOURS = 72;
const num = (x) => { if (x === '' || x === null || x === undefined || typeof x === 'boolean') return NaN; const n = Number(x); return Number.isFinite(n) ? n : NaN; };
const f = (n, d = 3) => new Intl.NumberFormat('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }).format(n);
const g = (n, d = 1) => new Intl.NumberFormat('en-US', { maximumFractionDigits: d }).format(n);
const hm = (h) => { const m = Math.round(h * 60); return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min`; };
const WARN = 'This is only a rough estimate. Never use it to decide whether it is safe to drive: real BAC can be much higher than this. If you drink, do not drive.';
const NOTE = 'Widmark formula: BAC = alcohol ÷ (body weight × r) × 100 − 0.015 per hour, with r = 0.68 for men and 0.55 for women. General information, not medical or legal advice.';

export const META = {
  id: 'bac-calculator',
  category: 'health-and-fitness',
  title: 'Blood Alcohol (BAC) Calculator: Widmark Estimate',
  short: 'Blood alcohol (BAC)',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Rough Widmark estimate of blood alcohol from standard drinks, weight, sex and hours since your first drink. Never use it to decide if you can drive.',
  checked: '2026-12-31',
  sources: [
    { label: 'Washington State Patrol: Widmark\'s Equation (with worked examples, r = 0.68 men, 0.55 women)', url: 'https://wsp.wa.gov/breathtest/docs/webdms/Studies_Articles/Widmarks%20Equation%2003-07-2002.pdf' },
    { label: 'Indiana University: Blood alcohol content calculator (Widmark equation, r male .68, female .55)', url: 'https://alcohol.indianapolis.iu.edu/calculators/bac.html' },
    { label: 'NIAAA: What is a standard drink? (US: about 14 g of pure alcohol)', url: 'https://niaaa.nih.gov/alcohols-effects-health/what-standard-drink' },
    { label: 'NHS: Calculating alcohol units (1 unit = 10 ml or 8 g of pure alcohol)', url: 'https://www.nhs.uk/live-well/alcohol-advice/calculating-alcohol-units/' },
    { label: 'Australian Government Department of Health: Standard drinks guide (10 g)', url: 'https://www.health.gov.au/topics/alcohol/about-alcohol/standard-drinks-guide' },
    { label: 'Health Canada: Canada\'s guidance on alcohol (standard drink 13.45 g)', url: 'https://www.canada.ca/en/health-canada/services/substance-use/alcohol/low-risk-alcohol-drinking-guidelines.htm' },
    { label: 'NHTSA: Drunk driving (.08 limit, .05 in Utah, effects from .02, "If you drink, do not drive")', url: 'https://www.nhtsa.gov/risky-driving/drunk-driving' },
    { label: 'NIAAA: Understanding the dangers of alcohol overdose', url: 'https://www.niaaa.nih.gov/publications/brochures-and-fact-sheets/understanding-dangers-of-alcohol-overdose' },
  ],
  assumptions: [
    'This is a population-average estimate. Food, how fast you drink, medicines, health, body fat and genetics can all make real BAC much higher or lower.',
    'The Widmark factor r is 0.68 for men and 0.55 for women; alcohol is assumed to be fully absorbed and to leave the body at a steady 0.015 percentage points per hour from the first drink.',
    'A standard drink is 14 g of alcohol (US, NIAAA) unless you choose the UK unit (8 g), the Australian standard drink (10 g), the Canadian standard drink (13.45 g) or your own amount.',
    'BAC is shown as a percentage (grams of alcohol per 100 ml of blood); per mille (grams per litre, used in much of Europe) is ten times that number.',
    'Up to 100 drinks and 72 hours are used; larger values are capped with a note.',
    'A warning to get help is shown from an estimated 0.30%. That level is this calculator\'s own choice: NIAAA gives no single danger level and warns that high BAC can cause blackouts, loss of consciousness and death.',
  ],
  method: [
    'Alcohol (g) = number of drinks x grams per drink (14 g for a US standard drink).',
    'Peak BAC % = alcohol (g) ÷ (body weight in grams x r) x 100, with r = 0.68 for men and 0.55 for women.',
    'Estimated BAC now = peak BAC - 0.015 x hours since the first drink, but never below zero.',
    'Hours until about zero = peak BAC ÷ 0.015, counted from the first drink.',
  ],
  faq: [
    { q: 'Can I use this to tell if I am OK to drive?', a: 'No. It is only an estimate and real BAC can be much higher. Driving is affected long before the legal limit: NHTSA lists effects from a BAC of .02. If you drink, do not drive; use a taxi, a ride service or a sober driver.' },
    { q: 'What is a standard drink?', a: 'In the US it is about 14 g of pure alcohol: 12 fl oz of 5% beer, 5 fl oz of 12% wine or 1.5 fl oz of 40% spirits (NIAAA). Many real drinks hold more than one.' },
    { q: 'Why do women usually reach a higher BAC?', a: 'On average women have less body water for their weight, so the same alcohol is spread through less water. The Widmark factor is 0.55 for women and 0.68 for men.' },
    { q: 'How fast does alcohol leave the body?', a: 'On average about 0.015 percentage points of BAC per hour, though it varies from person to person. Coffee, cold showers and sleep do not speed it up.' },
  ],
  guide: 'This calculator gives a rough estimate of blood alcohol content (BAC) with the Widmark formula, which forensic scientists have used since the 1930s. Enter the number of standard drinks, your weight, your sex and how many hours have passed since your first drink. It works out how high your BAC could have climbed and how much your body has cleared since then.\n\nThe formula spreads the alcohol through your body water. The Widmark factor r, 0.68 for men and 0.55 for women, stands for the share of body weight that alcohol can reach. The body then clears about 0.015 percentage points of BAC an hour. For example, a man of 80 kg who has four US standard drinks (56 g of alcohol) has a peak of about 0.103%, and two hours after his first drink an estimate of about 0.073%.\n\nUse it only to understand how drinking adds up, never to decide whether you can drive, ride, swim or work safely. Real BAC depends on food, how quickly you drink, your health, medicines and more, and can be much higher than this estimate. Driving skills are affected at levels well below the legal limit of .08 that applies in most of the US (.05 in Utah). If you drink, do not drive.\n\nIf someone is hard to wake, breathing slowly, vomiting while confused, or has a seizure, call emergency services at once; BAC can keep rising after drinking stops.',
};

export const INPUTS = [
  { id: 'drinks', label: 'Standard drinks', type: 'number', default: 3, min: 0, step: 0.5, main: true, allowZero: true },
  { id: 'units', label: 'Weight unit', type: 'select', default: 'metric', options: [{ value: 'metric', label: 'Kilograms (kg)' }, { value: 'imperial', label: 'Pounds (lb)' }] },
  { id: 'weight', label: 'Body weight (kg, or lb)', type: 'number', default: 70, min: 0, step: 0.5, required: true },
  { id: 'sex', label: 'Sex', type: 'select', default: 'male', options: [{ value: 'male', label: 'Male (r = 0.68)' }, { value: 'female', label: 'Female (r = 0.55)' }] },
  { id: 'hours', label: 'Hours since your first drink', type: 'number', default: 1, min: 0, max: MAX_HOURS, step: 0.25, blank: true, help: 'Leave empty or 0 for the peak' },
  { id: 'size', label: 'Size of one drink', type: 'select', default: 'us', advanced: true, options: [
    { value: 'us', label: 'US standard drink (14 g)' }, { value: 'uk', label: 'UK unit (8 g)' }, { value: 'au', label: 'Australian standard drink (10 g)' },
    { value: 'ca', label: 'Canadian standard drink (13.45 g)' }, { value: 'custom', label: 'My own grams per drink' },
  ] },
  { id: 'grams', label: 'Grams of alcohol per drink (own size)', type: 'number', default: 14, min: 0, step: 0.1, advanced: true },
  { id: 'beta', label: 'Alcohol cleared per hour (BAC %)', type: 'number', default: 0.015, min: 0, max: 0.05, step: 0.001, advanced: true },
];

const blank = (summary) => ({ headline: { label: 'Estimated BAC', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary, notes: [WARN, NOTE] });

export function calculate(v) {
  const notes = [WARN];
  let drinks = num(v.drinks);
  const w = num(v.weight);
  if (!(drinks >= 0)) return blank('Enter the number of standard drinks (0 or more).');
  if (!(w > 0)) return blank('Enter your body weight to estimate your BAC.');
  if (drinks > MAX_DRINKS) { drinks = MAX_DRINKS; notes.push(`Drinks are capped at ${MAX_DRINKS}.`); }
  let hours = num(v.hours);
  if (!(hours >= 0)) hours = 0;
  if (hours > MAX_HOURS) { hours = MAX_HOURS; notes.push(`Hours are capped at ${MAX_HOURS}.`); }
  const sex = v.sex === 'female' ? 'female' : 'male';
  const r = R[sex];
  let per = SIZES[v.size] ?? (v.size === 'custom' ? num(v.grams) : SIZES.us);
  if (!(per >= 0)) { per = SIZES.us; notes.push('No valid grams per drink were entered, so a US standard drink (14 g) is used.'); }
  let beta = num(v.beta);
  if (!(beta >= 0 && beta <= 0.05)) beta = 0.015;
  const kg = v.units === 'imperial' ? w * LB : w;
  const alcohol = drinks * per;
  const peak = alcohol / (kg * 1000 * r) * 100;
  const now = Math.max(0, peak - beta * hours);
  const toZero = beta > 0 ? peak / beta : 0;
  const left = Math.max(0, toZero - hours);
  if (kg < 30 || kg > 300) notes.push('That weight is outside the usual adult range; check the unit.');
  if (now >= 0.3 || peak >= 0.3) notes.push('A BAC this high can be life-threatening. If someone is hard to wake, breathing slowly or vomiting while confused, call emergency services now; BAC can keep rising after drinking stops.');
  notes.push(NOTE);
  const sizeTxt = `${g(per, 2)} g`;
  return {
    headline: { label: hours > 0 ? `Estimated BAC after ${g(hours, 2)} h` : 'Estimated peak BAC', amount: now, display: { amount: now, unit: '%', digits: 3 } },
    gross: null,
    lines: [
      { id: 'bac', label: 'Estimated BAC now', amount: now, kind: 'info', unit: '%' },
      { id: 'peak', label: 'Peak BAC (no alcohol cleared yet)', amount: peak, kind: 'info', unit: '%' },
      { id: 'permille', label: 'Estimated BAC in per mille (g/L)', amount: now * 10, kind: 'info', unit: '‰' },
      { id: 'alcohol', label: `Alcohol drunk (${g(drinks, 2)} x ${sizeTxt})`, amount: alcohol, kind: 'info', unit: 'g' },
      { id: 'cleared', label: 'Cleared so far', amount: Math.min(peak, beta * hours), kind: 'info', unit: '%' },
      { id: 'toZero', label: 'Time from now until about zero', amount: 0, kind: 'info', text: left > 0 ? hm(left) : 'About zero now' },
    ],
    summary: `Estimated BAC ${f(now)}% (${sex === 'male' ? 'male' : 'female'}, ${g(kg, 1)} kg, ${g(drinks, 2)} drinks, ${g(hours, 2)} h since the first). Only an estimate: never use it to decide whether you can drive.`,
    notes,
  };
}
