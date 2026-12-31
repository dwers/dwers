// eGFR calculator: 2021 CKD-EPI creatinine equation (race-free), as recommended by the National Kidney Foundation.
// eGFR = 142 x min(Scr/k, 1)^a x max(Scr/k, 1)^-1.200 x 0.9938^age x 1.012 [if female],
// k = 0.7 (female) or 0.9 (male), a = -0.241 (female) or -0.302 (male), Scr in mg/dL (umol/L / 88.4).
// GFR categories G1-G5 (KDIGO, as given by NKF). Pure ES module, no imports.

const UMOL = 88.4; // umol/L per mg/dL (NIDDK)
const num = (x) => { if (x === '' || x === null || x === undefined || typeof x === 'boolean') return NaN; const n = Number(x); return Number.isFinite(n) ? n : NaN; };
const f = (n, d = 0) => new Intl.NumberFormat('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }).format(n);
const NOTE = 'General information, not medical advice. Formula: 2021 CKD-EPI creatinine equation (race-free), eGFR in mL/min/1.73 m². A single result cannot diagnose kidney disease; talk to your doctor about your results.';

export const STAGES = [
  { min: 90, code: 'G1', label: 'Normal or high' },
  { min: 60, code: 'G2', label: 'Mildly decreased' },
  { min: 45, code: 'G3a', label: 'Mildly to moderately decreased' },
  { min: 30, code: 'G3b', label: 'Moderately to severely decreased' },
  { min: 15, code: 'G4', label: 'Severely decreased' },
  { min: -Infinity, code: 'G5', label: 'Kidney failure' },
];
export const stageOf = (egfr) => { const e = Math.round(egfr); return STAGES.find((s) => e >= s.min); };

export function egfr(scrMgDl, age, female) {
  const k = female ? 0.7 : 0.9, a = female ? -0.241 : -0.302;
  const x = scrMgDl / k;
  return 142 * Math.min(x, 1) ** a * Math.max(x, 1) ** -1.2 * 0.9938 ** age * (female ? 1.012 : 1);
}

export const META = {
  id: 'gfr-calculator',
  category: 'health-and-fitness',
  title: 'eGFR Calculator (CKD-EPI 2021, Race-Free) with CKD Stage',
  short: 'eGFR (kidney function)',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Estimate kidney function (eGFR) from serum creatinine in mg/dL or µmol/L, age and sex with the race-free 2021 CKD-EPI equation, plus the G1-G5 category.',
  checked: '2026-12-31',
  sources: [
    { label: 'National Kidney Foundation: CKD-EPI Creatinine Equation (2021)', url: 'https://www.kidney.org/professionals/ckd-epi-creatinine-equation-2021' },
    { label: 'NIDDK (NIH): eGFR equations for adults (2021 CKD-EPI, µmol/L ÷ 88.4, ages 18 and over)', url: 'https://www.niddk.nih.gov/research-funding/research-programs/kidney-clinical-research-epidemiology/laboratory/glomerular-filtration-rate-equations/adults' },
    { label: 'National Kidney Foundation: How to classify CKD (GFR categories G1-G5)', url: 'https://www.kidney.org/how-to-classify-ckd' },
  ],
  assumptions: [
    'For adults aged 18 and over, with a standardized (IDMS-traceable) serum creatinine result, as the equation was built for.',
    'Creatinine in µmol/L is divided by 88.4 to give mg/dL.',
    'The category is taken from the eGFR rounded to a whole number, as labs report it.',
    'G1 and G2 only count as chronic kidney disease when there are other signs of kidney damage, such as protein in the urine.',
    'The estimate is less reliable with very high or low muscle mass, amputations, pregnancy, fast-changing kidney function or some diets and supplements.',
  ],
  method: [
    'Convert creatinine to mg/dL if needed (µmol/L ÷ 88.4).',
    'Women: k = 0.7 and a = -0.241. Men: k = 0.9 and a = -0.302.',
    'eGFR = 142 x min(creatinine/k, 1)^a x max(creatinine/k, 1)^-1.200 x 0.9938^age, times 1.012 for women.',
    'GFR category: G1 90 or more, G2 60-89, G3a 45-59, G3b 30-44, G4 15-29, G5 under 15 mL/min/1.73 m².',
  ],
  faq: [
    { q: 'What is a normal eGFR?', a: 'An eGFR of 90 or more is category G1, normal or high. It falls slowly with age, so 60 to 89 (G2, mildly decreased) is common in older adults and is not kidney disease on its own.' },
    { q: 'Why is there no race option?', a: 'The 2021 CKD-EPI equation removed the race coefficient used in older equations. The National Kidney Foundation recommends that labs use this race-free equation.' },
    { q: 'My lab gives creatinine in µmol/L. Which unit should I pick?', a: 'Choose µmol/L. The calculator divides by 88.4 to convert to mg/dL, the unit the equation uses. For example, 88.4 µmol/L is 1.00 mg/dL.' },
    { q: 'Does a low eGFR mean I have kidney disease?', a: 'Not by itself. Chronic kidney disease is diagnosed by a doctor from repeated tests over time and other signs such as protein in the urine.' },
  ],
  guide: 'Your estimated glomerular filtration rate (eGFR) is a measure of how well your kidneys filter blood, given in millilitres per minute per 1.73 m² of body surface. It is worked out from a blood test for creatinine, a waste product from muscles, together with your age and sex. This calculator uses the 2021 CKD-EPI creatinine equation, which the National Kidney Foundation recommends and which does not use race.\n\nEnter your creatinine result in mg/dL (common in the US) or µmol/L (common in the UK, Europe, Canada and Australia), your age and your sex. For example, a 50-year-old woman with a creatinine of 0.8 mg/dL (about 71 µmol/L) has an eGFR of about 90, and a 60-year-old man with 1.5 mg/dL has about 53.\n\nThe result is placed in one of the GFR categories used worldwide: G1 (90 or more), G2 (60 to 89), G3a (45 to 59), G3b (30 to 44), G4 (15 to 29) and G5 (under 15, kidney failure). An eGFR in G1 or G2 does not mean kidney disease unless there are other signs of kidney damage, and one result on its own is not a diagnosis.\n\nThe equation is for adults with a standardized creatinine test. It is less accurate for people with very high or very low muscle mass, during pregnancy and when kidney function is changing fast. This is general information, not medical advice; your doctor will interpret your results with your other tests.',
};

export const INPUTS = [
  { id: 'scr', label: 'Serum creatinine', type: 'number', default: 1, min: 0, step: 0.01, main: true },
  { id: 'unit', label: 'Creatinine unit', type: 'select', default: 'mgdl', options: [{ value: 'mgdl', label: 'mg/dL' }, { value: 'umol', label: 'µmol/L' }] },
  { id: 'age', label: 'Age (years, 18 or over)', type: 'number', default: 50, min: 18, max: 120, step: 1, required: true },
  { id: 'sex', label: 'Sex', type: 'select', default: 'female', options: [{ value: 'female', label: 'Female' }, { value: 'male', label: 'Male' }] },
];

const blank = (summary) => ({ headline: { label: 'eGFR', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary, notes: [NOTE] });

export function calculate(v) {
  const umol = v.unit === 'umol';
  const raw = num(v.scr), age = num(v.age);
  const female = v.sex !== 'male';
  if (!(raw > 0)) return blank('Enter your serum creatinine result (a number above 0).');
  if (!Number.isFinite(age)) return blank('Enter your age in years.');
  if (age < 18) return blank('The CKD-EPI equation is for adults aged 18 and over. Children need a different equation; ask your doctor.');
  if (age > 120) return blank('Enter an age of 120 or under.');
  const scr = umol ? raw / UMOL : raw;
  const notes = [];
  if (!umol && raw > 20) notes.push(`A creatinine of ${f(raw, 1)} mg/dL is extremely high; if your result is in µmol/L, change the unit.`);
  if (umol && raw < 15) notes.push(`A creatinine of ${f(raw, 2)} µmol/L is extremely low; if your result is in mg/dL, change the unit.`);
  const e = egfr(scr, age, female);
  const st = stageOf(e);
  notes.push(NOTE);
  if (st.code === 'G1' || st.code === 'G2') notes.push('G1 and G2 count as chronic kidney disease only with other signs of kidney damage, such as protein in the urine.');
  return {
    headline: { label: 'eGFR', amount: e, display: { amount: Math.round(e), unit: 'mL/min/1.73 m²', digits: 0 } },
    gross: null,
    lines: [
      { id: 'egfr', label: 'eGFR (unrounded)', amount: e, kind: 'info', unit: 'mL/min/1.73 m²' },
      { id: 'stage', label: 'GFR category', amount: 0, kind: 'info', text: `${st.code}: ${st.label}` },
      { id: 'scrMg', label: 'Creatinine in mg/dL', amount: scr, kind: 'info', unit: 'mg/dL' },
      { id: 'scrUmol', label: 'Creatinine in µmol/L', amount: scr * UMOL, kind: 'info', unit: 'µmol/L' },
    ],
    summary: `eGFR ${f(Math.round(e))} mL/min/1.73 m² (${st.code}, ${st.label.toLowerCase()}) for a ${f(age)}-year-old ${female ? 'woman' : 'man'} with creatinine ${f(scr, 2)} mg/dL (${f(scr * UMOL, 0)} µmol/L), by the 2021 CKD-EPI equation.`,
    notes,
  };
}
