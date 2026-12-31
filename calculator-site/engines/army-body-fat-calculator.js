// Army body composition calculator. Since Army Directive 2026-13 (effective 7 July 2026) the Army standard is the
// waist-to-height ratio (WHtR, waist at the navel / height, under 0.550 to pass), which replaced body fat tape tests.
// The engine also gives the one-site abdominal tape body fat estimate (Army Directive 2023-11, DA Form 5500 Jun 2023)
// against the AR 600-9 maximums, labelled as the former standard. Pure ES module, no imports.

const LB = 0.45359237; // kg per pound, exact (NIST Handbook 133 Appendix E)
const IN = 2.54;       // cm per inch, exact
const num = (x) => { if (x === '' || x === null || x === undefined || typeof x === 'boolean') return NaN; const n = Number(x); return Number.isFinite(n) ? n : NaN; };
const f = (n, d = 1) => new Intl.NumberFormat('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }).format(n);
const NOTE = 'General information, not medical advice and not an official Army assessment. Formulas: Army waist-to-height ratio (Army Directive 2026-13) and the 2023 one-site abdominal tape equations (DA Form 5500/5501, June 2023).';

// AR 600-9 Table B-2 maximum allowable body fat (retention), by age group.
export const MAX_BF = [
  { from: 17, to: 20, male: 20, female: 30 },
  { from: 21, to: 27, male: 22, female: 32 },
  { from: 28, to: 39, male: 24, female: 34 },
  { from: 40, to: Infinity, male: 26, female: 36 },
];
export function maxBodyFat(age, male) { const a = Math.max(17, Math.floor(age)); const g = MAX_BF.find((r) => a >= r.from && a <= r.to); return { pct: male ? g.male : g.female, group: g.to === Infinity ? '40 and older' : `${g.from}-${g.to}` }; }
// One-site equations: weight in pounds, abdomen (at the navel) in inches.
export function oneSite(male, weightLb, abdomenIn) { return male ? -26.97 - 0.12 * weightLb + 1.99 * abdomenIn : -9.15 - 0.015 * weightLb + 1.27 * abdomenIn; }
// WHtR is recorded to three decimals with later digits dropped (ABCP FAQ: .549 passes, .550 fails).
export function whtr(waist, height) { return Math.floor(waist / height * 1000 + 1e-9) / 1000; }

function heightCm(v, notes) {
  const h = num(v.height);
  if (!(h > 0)) return NaN;
  if (v.units !== 'metric') {
    let inch = num(v.heightIn); if (!(inch >= 0)) inch = 0;
    if (h > 8 && inch === 0) { notes.push(`Height of ${f(h, 1)} read as total inches.`); return h * IN; }
    return (h * 12 + inch) * IN;
  }
  if (h <= 3) { notes.push(`Height of ${f(h, 2)} read as metres.`); return h * 100; }
  return h;
}
const blank = (summary) => ({ headline: { label: 'Waist-to-height ratio', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary, notes: [NOTE] });
const list = (a) => a.join(', ').replace(/, ([^,]*)$/, ' and $1');

export const META = {
  id: 'army-body-fat-calculator',
  category: 'health-and-fitness',
  title: 'Army Body Fat and Waist-to-Height Ratio Calculator (2026 ABCP Standard)',
  short: 'Army body fat',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Check the 2026 Army waist-to-height ratio standard (under 0.55) and see the one-site tape body fat estimate against the former AR 600-9 limits.',
  checked: '2026-12-31',
  sources: [
    { label: 'Army Directive 2026-13, Army Body Composition Program and Standards (WHtR under 0.55; tape test rescinded)', url: 'https://home.army.mil/carson/8117/8345/8209/ARMY_DIR_2026-13_ABCP.pdf' },
    { label: 'Army.mil: Army modifies body composition program, adopts waist-to-height ratio (7 July 2026)', url: 'https://www.army.mil/article/293753/army_modifies_body_composition_program_adopts_waist_to_height_ratio' },
    { label: 'Army ABCP FAQ (WHtR to three decimals, digits dropped; .549 passes, .550 fails)', url: 'https://www.army.mil/e2/downloads/rv7/tyf/ABCP_FAQ.pdf' },
    { label: 'DA Form 5500 (June 2023), Body Fat Content Worksheet (Male): one-site equation and measuring rules', url: 'https://csu.edu/rotc/documents/DA%20Form%205500%20-%20Bodyfat%20Content%20Worksheet%20Male-%20.pdf' },
    { label: 'AR 600-9, The Army Body Composition Program (2019, rev. 2025), Table B-2 maximum body fat', url: 'https://desmond-doss.tricare.mil/Portals/109/ARN43120-AR_600-9-001-WEB-3.pdf' },
    { label: 'Army.mil: Army publishes new body fat assessment guidance (Army Directive 2023-11, June 2023)', url: 'https://www.army.mil/article/267486/army_publishes_new_body_fat_assessment_guidance' },
    { label: 'Legion Athletics Army Body Fat Calculator (female equation and worked examples, independent check)', url: 'https://legionathletics.com/army-body-fat-calculator' },
    { label: 'Army Body Fat Calculator by guyru (female equation, citing ALARACT 032/2025)', url: 'https://guyru.github.io/calculators/army-body-fat-calculator.html' },
  ],
  assumptions: [
    'Army Directive 2026-13 (effective 7 July 2026) made the waist-to-height ratio the only Army body composition standard and rescinded the tape test and Army Directive 2023-11; the body fat figures here are shown for reference only.',
    'WHtR is waist at the navel divided by height, recorded to three decimals with later digits dropped; under 0.550 meets the standard. The calculator does not round your waist or height for the ratio.',
    'For the one-site estimate, the abdomen is rounded down to the nearest half inch and weight to the nearest pound, as DA Form 5500 says, and the result is rounded to the nearest whole percent, as AR 600-9 says.',
    'The women\'s one-site equation (-9.15 - 0.015 x weight + 1.27 x abdomen) was taken from independent calculators citing ALARACT 032/2025; the official Army text for it could not be opened.',
    'Metric entries are converted exactly to inches and pounds first.',
  ],
  method: [
    'Waist-to-height ratio = waist at the navel / height (same units), cut to three decimals; under 0.550 meets the Army standard.',
    'Men (one-site): body fat % = -26.97 - 0.12 x weight (lb) + 1.99 x abdomen at the navel (in).',
    'Women (one-site): body fat % = -9.15 - 0.015 x weight (lb) + 1.27 x abdomen at the navel (in).',
    'Former AR 600-9 maximums: men 20% (17-20), 22% (21-27), 24% (28-39), 26% (40+); women 30%, 32%, 34%, 36%.',
  ],
  faq: [
    { q: 'Does the Army still use the tape test?', a: 'No. Army Directive 2026-13, announced on 7 July 2026, replaced the height and weight tables, the tape test and supplemental body fat scans with a single waist-to-height ratio check. Soldiers are measured at least twice a year.' },
    { q: 'What WHtR do I need to pass?', a: 'Under 0.55. The ratio is kept to three decimals and not rounded up, so 0.549 passes and 0.550 fails. A failing first reading must be confirmed by a different team the same day.' },
    { q: 'How is waist measured for the WHtR?', a: 'Around the abdomen at the level of the navel, in inches, with the tape level. Height is in inches too.' },
    { q: 'Does a high Army Fitness Test score exempt me?', a: 'Not any more. The 2026 directive says no fitness test score exempts a Soldier from the WHtR standard.' },
  ],
  guide: 'The Army changed how it checks body composition in July 2026. Under Army Directive 2026-13, every Soldier is held to one measure: the waist-to-height ratio (WHtR). Measure your waist at the navel and divide by your height. A ratio under 0.55 meets the standard. For example, a Soldier 70 inches tall meets it with any waist under 38.5 inches: 38.4 / 70 = 0.548, but 38.5 / 70 = 0.550.\n\nThe ratio is written to three decimal places and the rest is dropped, so 0.549 passes and 0.550 does not. The old height and weight screening table, the tape test, the exemption for high fitness test scores and supplemental scans such as DXA no longer apply.\n\nMany Soldiers still want to know their estimated body fat, so the calculator also shows the one-site tape estimate that the Army used from 2023 to 2026. It works from weight and the abdomen at the navel: for men -26.97 - 0.12 x weight in pounds + 1.99 x abdomen in inches, for women -9.15 - 0.015 x weight + 1.27 x abdomen. That figure is compared with the former AR 600-9 limits, from 20% to 26% for men and 30% to 36% for women depending on age. Those limits are shown for reference only.\n\nThis calculator is for planning. Your official result is the one your unit records. It is general information, not medical advice.',
};

export const INPUTS = [
  { id: 'units', label: 'Units', type: 'select', default: 'imperial', options: [{ value: 'imperial', label: 'Imperial (ft + in, in, lb)' }, { value: 'metric', label: 'Metric (cm, kg)' }] },
  { id: 'sex', label: 'Sex', type: 'select', default: 'male', options: [{ value: 'male', label: 'Male' }, { value: 'female', label: 'Female' }] },
  { id: 'age', label: 'Age (years)', type: 'number', default: 25, min: 17, max: 70, step: 1, required: true },
  { id: 'height', label: 'Height (feet, or cm if metric)', type: 'number', default: 5, min: 0, step: 1, required: true },
  { id: 'heightIn', label: 'Plus inches (imperial only)', type: 'number', default: 9, min: 0, max: 11.99, step: 0.5, blank: true },
  { id: 'waist', label: 'Waist at the navel (in, or cm)', type: 'number', default: 34, min: 0, step: 0.5, main: true },
  { id: 'weight', label: 'Weight (lb, or kg)', type: 'number', default: 180, min: 0, step: 1, required: true },
];

export function calculate(v) {
  const notes = [];
  const metric = v.units === 'metric';
  const male = v.sex !== 'female';
  const cm = heightCm(v, notes);
  const waist = num(v.waist), w = num(v.weight), age = num(v.age);
  const need = [];
  if (!(age > 0)) need.push('age');
  if (!(cm > 0)) need.push('height');
  if (!(waist > 0)) need.push('waist');
  if (!(w > 0)) need.push('weight');
  if (need.length) return blank(`Enter your ${list(need)} to check the Army standard.`);
  const hIn = cm / IN;
  const waistIn = metric ? waist / IN : waist;
  const lb = metric ? w / LB : w;
  const ratio = whtr(waistIn, hIn);
  const meets = ratio < 0.55;
  const maxWaist = Math.ceil(0.55 * hIn * 100 - 1e-9) / 100 - 0.01; // largest waist (to 0.01 in) that still gives 0.549
  const abd = Math.floor(waistIn * 2 + 1e-9) / 2;
  const wtLb = Math.round(lb);
  const raw = oneSite(male, wtLb, abd);
  const bf = Math.max(0, Math.round(raw));
  const mx = maxBodyFat(age, male);
  if (age < 17) notes.push('Army standards start at age 17; the 17-20 limit is shown.');
  if (raw < 2 || raw > 60) notes.push('That body fat estimate is outside a realistic range; check the units and measurements.');
  if (hIn < 48 || hIn > 96) notes.push('That height is outside the usual adult range; check the units.');
  notes.push('Army Directive 2026-13 (7 July 2026) replaced body fat tape tests with the waist-to-height ratio; the body fat lines are for reference only.');
  if (!male) notes.push('The women\'s one-site equation comes from independent calculators citing ALARACT 032/2025; the official text could not be checked.');
  notes.push(NOTE);
  const waistU = metric ? `${f(maxWaist * IN, 1)} cm` : `${f(maxWaist, 2)} in`;
  return {
    headline: { label: 'Waist-to-height ratio (Army standard: under 0.55)', amount: ratio, display: { text: f(ratio, 3) } },
    gross: null,
    lines: [
      { id: 'standard', label: 'Current Army standard (WHtR)', amount: 0, kind: 'info', text: meets ? 'Meets (under 0.550)' : 'Does not meet (0.550 or higher)' },
      { id: 'maxWaist', label: 'Largest waist that meets it at your height', amount: 0, kind: 'info', text: waistU },
      { id: 'bodyFat', label: 'One-site body fat estimate (2023 method)', amount: bf, kind: 'info', unit: '%' },
      { id: 'bodyFatRaw', label: 'Body fat before rounding', amount: Math.max(0, raw), kind: 'info', unit: '%' },
      { id: 'maxBodyFat', label: `Former AR 600-9 limit, age ${mx.group}`, amount: mx.pct, kind: 'info', unit: '%' },
      { id: 'formerResult', label: 'Against the former limit (reference only)', amount: 0, kind: 'info', text: bf <= mx.pct ? 'Within the limit' : `${bf - mx.pct} points over` },
      { id: 'measured', label: 'Measurements used for body fat', amount: 0, kind: 'info', text: `Abdomen ${f(abd, 1)} in, weight ${wtLb} lb` },
    ],
    summary: `Your waist-to-height ratio is ${f(ratio, 3)}, which ${meets ? 'meets' : 'does not meet'} the Army standard of under 0.55; your one-site body fat estimate is ${bf}% (former limit ${mx.pct}%).`,
    notes,
    whtr: ratio, meets, bodyFat: bf, bodyFatRaw: raw, maxBodyFat: mx.pct,
  };
}
