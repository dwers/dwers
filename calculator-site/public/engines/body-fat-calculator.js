// Body fat calculator: US Navy circumference method (Hodgdon & Beckett; DoD inch equations) for men (waist, neck, height)
// and women (waist, hip, neck, height), the BMI-based Deurenberg (1991) estimate, ACE categories, fat and lean mass.

const LB = 0.45359237; // kg per pound, exact (NIST Handbook 133 Appendix E)
const IN = 2.54;       // cm per inch, exact
const num = (x) => { if (x === '' || x === null || x === undefined || typeof x === 'boolean') return NaN; const n = Number(x); return Number.isFinite(n) ? n : NaN; };
const f = (n, d = 1) => new Intl.NumberFormat('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }).format(n);
const NOTE = 'General information, not medical advice. Formulas: US Navy circumference equations (Hodgdon & Beckett) and the Deurenberg BMI equation; categories from the American Council on Exercise (ACE).';

// US Navy / DoD equations, all lengths in inches.
export function navyMale(waistIn, neckIn, heightIn) { return 86.010 * Math.log10(waistIn - neckIn) - 70.041 * Math.log10(heightIn) + 36.76; }
export function navyFemale(waistIn, hipIn, neckIn, heightIn) { return 163.205 * Math.log10(waistIn + hipIn - neckIn) - 97.684 * Math.log10(heightIn) - 78.387; }
// Deurenberg, Weststrate & Seidell (1991), adults: sex = 1 for men, 0 for women.
export function deurenberg(bmi, age, male) { return 1.20 * bmi + 0.23 * age - 10.8 * (male ? 1 : 0) - 5.4; }
// ACE body fat categories; gaps between the published bands are closed upward (e.g. men 5.5% counts as essential fat).
export function aceCategory(pct, male) {
  const b = male ? [2, 6, 14, 18, 25] : [10, 14, 21, 25, 32];
  if (pct < b[0]) return 'Below essential fat';
  if (pct < b[1]) return 'Essential fat';
  if (pct < b[2]) return 'Athletes';
  if (pct < b[3]) return 'Fitness';
  if (pct < b[4]) return 'Average';
  return 'Obese';
}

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
const blank = (summary) => ({ headline: { label: 'Body fat (US Navy)', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary, notes: [NOTE] });
const list = (a) => a.join(', ').replace(/, ([^,]*)$/, ' and $1');

export const META = {
  id: 'body-fat-calculator',
  category: 'health-and-fitness',
  title: 'Body Fat Calculator (US Navy Tape Method and BMI Estimate)',
  short: 'Body fat %',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Estimate body fat % from waist, neck, hip and height with the US Navy tape method, plus a BMI-based estimate, ACE category, fat mass and lean mass.',
  checked: '2026-12-31',
  sources: [
    { label: 'Foulis et al. 2023, Frontiers in Physiology (PMC): Navy/DoD circumference equations, citing Hodgdon & Beckett 1984, Naval Health Research Center', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10282178' },
    { label: 'LibreTexts Physiology Labs: The U.S. Navy body fat estimation formula (worked example)', url: 'https://med.libretexts.org/Courses/Irvine_Valley_College/Physiology_Labs_at_Home/03%3A_Anthropometrics/3.02%3A_Part_B-_Circumference_Measures/3.2.04%3A_Part_B4-_The_U.S._Navy_body_fat_estimation_formula' },
    { label: 'Deurenberg P, Weststrate JA, Seidell JC (1991), Br J Nutr 65(2):105-114, abstract on FAO AGRIS', url: 'https://agris.fao.org/search/ru/records/65de513b63b8185d9ca8338b' },
    { label: 'ACE body composition chart (as reproduced by TomTom)', url: 'https://download.tomtom.com/open/manuals/band/html/en-us/ACEBodyCompositionPercentageChart-Ibiza.htm' },
    { label: 'Calculator.net Body Fat Calculator (independent check; ACE table)', url: 'https://www.calculator.net/body-fat-calculator.html' },
    { label: 'CDC: Calculating BMI (formula)', url: 'https://www.cdc.gov/growth-chart-training/hcp/using-bmi/calculating-bmi.html' },
  ],
  assumptions: [
    'The Navy equations are the inch-based DoD form; metric measurements are converted to inches exactly (1 in = 2.54 cm) first. Some sites use a separate metric density form, which gives slightly different answers.',
    'Measurements are used as entered; the military rounds each one to the nearest half inch and the result to a whole percent, which this calculator does not.',
    'The Deurenberg equation is for adults; it needs age and uses BMI from your height and weight.',
    'ACE bands leave small gaps (for example men 5-6%); a value in a gap is placed in the higher band.',
    'Fat mass = weight x body fat %; lean mass = weight - fat mass (both from the Navy result).',
  ],
  method: [
    'Men: body fat % = 86.010 x log10(waist - neck) - 70.041 x log10(height) + 36.76, all in inches.',
    'Women: body fat % = 163.205 x log10(waist + hip - neck) - 97.684 x log10(height) - 78.387, all in inches.',
    'BMI estimate (Deurenberg): 1.20 x BMI + 0.23 x age - 10.8 for men (0 for women) - 5.4.',
    'ACE categories, men: essential 2-5%, athletes 6-13%, fitness 14-17%, average 18-24%, obese 25%+; women: 10-13%, 14-20%, 21-24%, 25-31%, 32%+.',
  ],
  faq: [
    { q: 'Where do I measure?', a: 'Neck just below the larynx (Adam\'s apple), sloping slightly down at the front. For men, waist at the navel; for women, waist at the narrowest point and hips at the widest part of the buttocks. Keep the tape level and snug, not tight, and breathe out normally.' },
    { q: 'How accurate is the Navy method?', a: 'In studies it is usually within about 3-4 percentage points of lab methods like DEXA, but it can be further off for individuals, especially very lean or very muscular people.' },
    { q: 'Why does the BMI estimate differ?', a: 'It only knows your height, weight, age and sex, not where you carry weight, so it can be several points off for muscular or very lean people. The tape method is usually the better of the two.' },
    { q: 'What is a healthy body fat percentage?', a: 'ACE puts average at 18-24% for men and 25-31% for women, with fitness levels at 14-17% and 21-24%. Going below essential fat (about 2-5% men, 10-13% women) is unhealthy.' },
  ],
  guide: 'Body fat percentage is the share of your weight that is fat. It says more about health and fitness than weight or BMI alone, because two people with the same BMI can carry very different amounts of fat and muscle.\n\nThis calculator uses the US Navy tape method, developed by Hodgdon and Beckett at the Naval Health Research Center in 1984 and used by the US military for decades. It needs only a tape measure: neck, waist and height for men, and neck, waist, hips and height for women. For example, a man 70 in tall with a 31 in waist and a 17 in neck comes out at about 6.1% body fat.\n\nAlongside it you get a second estimate from Deurenberg\'s 1991 equation, which works from BMI, age and sex. It needs no tape, but because it cannot see muscle it is less reliable for athletic people. Your Navy result is placed in the American Council on Exercise bands (essential fat, athletes, fitness, average, obese) and split into fat mass and lean mass.\n\nMeasure on bare skin, in the morning, with the tape level and snug. Take each measurement two or three times and use the average. All of these are estimates: lab methods such as DEXA are more accurate. This is general information, not medical advice.',
};

export const INPUTS = [
  { id: 'units', label: 'Units', type: 'select', default: 'metric', options: [{ value: 'metric', label: 'Metric (cm, kg)' }, { value: 'imperial', label: 'Imperial (in, ft + in, lb)' }] },
  { id: 'sex', label: 'Sex', type: 'select', default: 'male', options: [{ value: 'male', label: 'Male' }, { value: 'female', label: 'Female' }] },
  { id: 'height', label: 'Height (cm, or feet if imperial)', type: 'number', default: 178, min: 0, step: 0.5, required: true },
  { id: 'heightIn', label: 'Plus inches (imperial only)', type: 'number', default: 0, min: 0, max: 11.99, step: 0.5, blank: true },
  { id: 'neck', label: 'Neck (cm or in)', type: 'number', default: 38, min: 0, step: 0.5, required: true },
  { id: 'waist', label: 'Waist (cm or in; men at the navel)', type: 'number', default: 85, min: 0, step: 0.5, main: true },
  { id: 'hip', label: 'Hip (cm or in; women only)', type: 'number', default: 100, min: 0, step: 0.5, blank: true },
  { id: 'weight', label: 'Weight (kg or lb)', type: 'number', default: 75, min: 0, step: 0.1, required: true },
  { id: 'age', label: 'Age (years, for the BMI estimate)', type: 'number', default: 30, min: 18, max: 100, step: 1, blank: true },
];

export function calculate(v) {
  const notes = [];
  const imp = v.units === 'imperial';
  const male = v.sex !== 'female';
  const cm = heightCm(v, notes);
  const toIn = (x) => (imp ? x : x / IN);
  const waist = num(v.waist), neck = num(v.neck), hip = num(v.hip), w = num(v.weight), age = num(v.age);
  const need = [];
  if (!(cm > 0)) need.push('height');
  if (!(neck > 0)) need.push('neck');
  if (!(waist > 0)) need.push('waist');
  if (!male && !(hip > 0)) need.push('hip');
  if (!(w > 0)) need.push('weight');
  if (need.length) return blank(`Enter your ${list(need)} measurement${need.length > 1 ? 's' : ''} to see your body fat.`);
  const hIn = cm / IN;
  const span = male ? toIn(waist) - toIn(neck) : toIn(waist) + toIn(hip) - toIn(neck);
  if (!(span > 0)) return blank(male ? 'Your waist must be larger than your neck; check the measurements.' : 'Waist plus hip must be larger than your neck; check the measurements.');
  let pct = male ? navyMale(toIn(waist), toIn(neck), hIn) : navyFemale(toIn(waist), toIn(hip), toIn(neck), hIn);
  if (!Number.isFinite(pct)) return blank('Check the measurements; they did not give a usable result.');
  if (pct < 2 || pct > 60) notes.push('That result is outside the range the Navy equations were built for; check the measurements and units.');
  pct = Math.min(Math.max(pct, 0), 100);
  const kg = imp ? w * LB : w;
  const uw = imp ? 'lb' : 'kg';
  const fat = kg * pct / 100, lean = kg - fat;
  const toW = (k) => (imp ? k / LB : k);
  const bmi = kg / Math.pow(cm / 100, 2);
  const cat = aceCategory(pct, male);
  const lines = [
    { id: 'category', label: 'ACE category', amount: 0, kind: 'info', text: cat },
    { id: 'fatMass', label: 'Fat mass', amount: toW(fat), kind: 'info', unit: uw },
    { id: 'leanMass', label: 'Lean mass', amount: toW(lean), kind: 'info', unit: uw },
    { id: 'bmi', label: 'BMI', amount: bmi, kind: 'info', unit: 'kg/m²' },
  ];
  let bmiPct = NaN;
  if (age > 0) {
    bmiPct = Math.max(0, deurenberg(bmi, age, male));
    lines.push({ id: 'bmiMethod', label: 'Body fat, BMI estimate (Deurenberg)', amount: bmiPct, kind: 'info', unit: '%' });
    if (age < 18) notes.push('The Deurenberg adult equation is meant for people aged 18 and over.');
  } else notes.push('Add your age to see the BMI-based estimate as well.');
  if (male && hip > 0) notes.push('Hip is not used in the men\'s equation.');
  notes.push(NOTE);
  return {
    headline: { label: 'Body fat (US Navy method)', amount: pct, display: { amount: pct, unit: '%', digits: 1 } },
    gross: null,
    lines,
    summary: `Your estimated body fat is ${f(pct)}% (${cat.toLowerCase()}): ${f(toW(fat))} ${uw} of fat and ${f(toW(lean))} ${uw} of lean mass${age > 0 ? `; the BMI estimate is ${f(bmiPct)}%` : ''}.`,
    notes,
    bodyFat: pct, bmiBodyFat: Number.isFinite(bmiPct) ? bmiPct : null,
  };
}
