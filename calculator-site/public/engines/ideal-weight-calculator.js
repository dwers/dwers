// Ideal weight calculator: Robinson (1983), Miller (1983), Devine (1974) and Hamwi (1964) formulas, plus the weight range
// for a healthy BMI (18.5-24.9) at the height. Metric or feet + inches. Pure ES module, no imports.

const LB = 0.45359237; // kg per pound, exact (NIST Handbook 133 Appendix E)
const IN = 2.54;       // cm per inch, exact
const num = (x) => { if (x === '' || x === null || x === undefined || typeof x === 'boolean') return NaN; const n = Number(x); return Number.isFinite(n) ? n : NaN; };
const f = (n, d = 1) => new Intl.NumberFormat('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }).format(n);
const NOTE = 'General information, not medical advice. Formulas: Robinson (1983), Miller (1983), Devine (1974) and Hamwi (1964), and BMI 18.5-24.9 (NHLBI) for the healthy range.';

// Each formula: base weight at 5 ft plus a step per inch over 5 ft (kg; Hamwi is defined in pounds).
export const FORMULAS = [
  { id: 'robinson', label: 'Robinson (1983)', male: [52, 1.9], female: [49, 1.7] },
  { id: 'miller', label: 'Miller (1983)', male: [56.2, 1.41], female: [53.1, 1.36] },
  { id: 'devine', label: 'Devine (1974)', male: [50, 2.3], female: [45.5, 2.3] },
  { id: 'hamwi', label: 'Hamwi (1964)', male: [106 * LB, 6 * LB], female: [100 * LB, 5 * LB] },
];
export function idealKg(id, male, heightIn) { const fm = FORMULAS.find((x) => x.id === id); const [b, s] = male ? fm.male : fm.female; return b + s * (heightIn - 60); }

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
const blank = (summary) => ({ headline: { label: 'Ideal weight', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary, notes: [NOTE] });

export const META = {
  id: 'ideal-weight-calculator',
  category: 'health-and-fitness',
  title: 'Ideal Weight Calculator: Robinson, Miller, Devine and Hamwi',
  short: 'Ideal weight',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'See your ideal body weight from the Robinson, Miller, Devine and Hamwi formulas and the healthy BMI weight range for your height, in kg or lb.',
  checked: '2026-12-31',
  sources: [
    { label: 'Pai MP, Paloucek FP (2000), The origin of the "ideal" body weight equations, Ann Pharmacother 34:1066-9 (Devine, Robinson, Miller)', url: 'https://www.researchgate.net/profile/Manjunath-Pai/publication/258125580_The_Origin_of_the_Ideal_Body_Weight_Equations/links/0a85e53bfe73e41443000000/The-Origin-of-the-Ideal-Body-Weight-Equations.pdf' },
    { label: 'Indian Heart Journal 2014 (PMC), Table 5: Hamwi rule 106 lb + 6 lb/in (men), 100 lb + 5 lb/in (women)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4297876/table/tbl5' },
    { label: 'ClinCalc Ideal Body Weight (Devine, with references)', url: 'https://clincalc.com/Kinetics/IdealBW.aspx' },
    { label: 'NIH/NHLBI: healthy BMI 18.5 to 24.9', url: 'https://www.nhlbi.nih.gov/health/heart-healthy-living/healthy-weight' },
    { label: 'Calculator.net Ideal Weight Calculator (independent check)', url: 'https://www.calculator.net/ideal-weight-calculator.html' },
  ],
  assumptions: [
    'All four formulas were written for adults 5 ft (152.4 cm) or taller. Below 5 ft the per-inch step is subtracted, as Robinson describes; treat those results with care.',
    'Hamwi is used in its original pound form (men 106 lb + 6 lb per inch, women 100 lb + 5 lb per inch). Some sites use rounded kg forms (48 + 2.7, 45.5 + 2.2), which differ by up to about 1 kg.',
    'The healthy range is BMI 18.5 to 24.9 at your height.',
    'Imperial values are converted exactly (1 in = 2.54 cm, 1 lb = 0.45359237 kg).',
  ],
  method: [
    'Inches over 5 ft = height in inches - 60.',
    'Robinson: men 52 kg + 1.9 kg per inch, women 49 kg + 1.7 kg per inch.',
    'Miller: men 56.2 kg + 1.41 kg per inch, women 53.1 kg + 1.36 kg per inch.',
    'Devine: men 50 kg + 2.3 kg per inch, women 45.5 kg + 2.3 kg per inch.',
    'Hamwi: men 106 lb + 6 lb per inch, women 100 lb + 5 lb per inch.',
    'Healthy BMI range = 18.5 x height in m² to 24.9 x height in m².',
  ],
  faq: [
    { q: 'Which ideal weight formula is best?', a: 'None is best for everyone. Devine (1974) is the one most used in hospitals for drug dosing; Robinson and Miller were later refits of it. For a personal goal, the healthy BMI range is a broader and more useful guide.' },
    { q: 'Why do the formulas disagree?', a: 'They were made for different purposes and data, and they ignore muscle, frame size and age. Differences of 3-5 kg at the same height are normal.' },
    { q: 'Do these work if I am under 5 feet?', a: 'They were not designed for it. The calculator extends them downward, but the results are less reliable; the healthy BMI range still applies.' },
  ],
  guide: '"Ideal body weight" formulas were first made for medicine, not for appearance. Hamwi published a simple rule in 1964, and Devine\'s 1974 version became the standard way to estimate weight for drug doses. Robinson and Miller refitted the idea to newer data in 1983. Each one starts from a weight at 5 feet and adds a fixed amount for every inch above that.\n\nFor a man 5 ft 10 in tall, for example, Robinson gives 71.0 kg, Miller 70.3 kg, Devine 73.0 kg and Hamwi 166 lb (75.3 kg). The calculator shows all four so you can see the spread rather than one exact number.\n\nIt also shows the weight range for a healthy BMI of 18.5 to 24.9 at your height, which is what the NHLBI, CDC and NHS use to describe a healthy weight for adults. For the same 5 ft 10 in adult that is about 58.5 to 78.7 kg.\n\nThese formulas know only your height and sex. They do not account for muscle, frame size, age or health conditions, so treat the results as a rough guide. This is general information, not medical advice; a doctor or dietitian can help you set a realistic goal.',
};

export const INPUTS = [
  { id: 'units', label: 'Units', type: 'select', default: 'metric', options: [{ value: 'metric', label: 'Metric (cm, kg)' }, { value: 'imperial', label: 'Imperial (ft + in, lb)' }] },
  { id: 'sex', label: 'Sex', type: 'select', default: 'male', options: [{ value: 'male', label: 'Male' }, { value: 'female', label: 'Female' }] },
  { id: 'height', label: 'Height (cm, or feet if imperial)', type: 'number', default: 170, min: 0, step: 1, main: true },
  { id: 'heightIn', label: 'Plus inches (imperial only)', type: 'number', default: 0, min: 0, max: 11.99, step: 1, blank: true },
];

export function calculate(v) {
  const notes = [];
  const imp = v.units === 'imperial';
  const male = v.sex !== 'female';
  const cm = heightCm(v, notes);
  if (!(cm > 0)) return blank('Enter your height to see your ideal weight.');
  const hIn = cm / IN;
  const m = cm / 100;
  const toU = (k) => (imp ? k / LB : k);
  const uw = imp ? 'lb' : 'kg';
  const vals = FORMULAS.map((fm) => ({ ...fm, kg: idealKg(fm.id, male, hIn) }));
  if (hIn < 60) notes.push('These formulas were made for heights of 5 ft (152.4 cm) or more; below that the results are extended and less reliable.');
  if (cm < 120 || cm > 250) notes.push('That height is outside the usual adult range; check the units.');
  const pos = vals.filter((x) => x.kg > 0);
  if (!pos.length) return blank('That height is too short for these formulas; check the units.');
  const lo = Math.min(...pos.map((x) => x.kg)), hi = Math.max(...pos.map((x) => x.kg));
  const avg = pos.reduce((s, x) => s + x.kg, 0) / pos.length;
  const bLo = 18.5 * m * m, bHi = 24.9 * m * m;
  notes.push('For adults (18 and over). ' + NOTE);
  const hTxt = imp ? `${Math.floor(hIn / 12)} ft ${f(hIn % 12, 1)} in` : `${f(cm, 1)} cm`;
  return {
    headline: { label: 'Ideal weight (range of the four formulas)', amount: toU(avg), display: { text: `${f(toU(lo))} – ${f(toU(hi))} ${uw}` } },
    gross: null,
    lines: [
      ...vals.map((x) => (x.kg > 0 ? { id: x.id, label: x.label, amount: toU(x.kg), kind: 'info', unit: uw } : { id: x.id, label: x.label, amount: 0, kind: 'info', text: 'Not valid at this height' })),
      { id: 'average', label: 'Average of the formulas', amount: toU(avg), kind: 'info', unit: uw },
      { id: 'bmiRange', label: 'Healthy BMI range (18.5–24.9)', amount: 0, kind: 'info', text: `${f(toU(bLo))} – ${f(toU(bHi))} ${uw}` },
    ],
    summary: `For a ${male ? 'man' : 'woman'} ${hTxt} tall, the four formulas give ${f(toU(lo))} to ${f(toU(hi))} ${uw}; a healthy BMI range is ${f(toU(bLo))} to ${f(toU(bHi))} ${uw}.`,
    notes,
    idealKg: Object.fromEntries(vals.map((x) => [x.id, x.kg])), healthyLowKg: bLo, healthyHighKg: bHi,
  };
}
