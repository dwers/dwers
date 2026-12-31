// One-rep max calculator: estimates 1RM from a weight lifted for a number of reps with seven published equations
// (Epley, Brzycki, Lombardi, Mayhew et al., O'Connor et al., Wathen, Lander) and gives a percentage-of-1RM table.
// Pure ES module, no imports.

const num = (x) => (x === '' || x === null || x === undefined || !Number.isFinite(Number(x)) ? NaN : Number(x));
const f1 = (n) => new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 }).format(n);
const MAX_REPS = 30;

export const FORMULAS = [
  { id: 'epley', label: 'Epley', f: (w, r) => w * (1 + r / 30) },
  { id: 'brzycki', label: 'Brzycki', f: (w, r) => w * 36 / (37 - r) },
  { id: 'lombardi', label: 'Lombardi', f: (w, r) => w * Math.pow(r, 0.1) },
  { id: 'mayhew', label: 'Mayhew et al.', f: (w, r) => 100 * w / (52.2 + 41.9 * Math.exp(-0.055 * r)) },
  { id: 'oconner', label: "O'Connor et al.", f: (w, r) => w * (1 + 0.025 * r) },
  { id: 'wathen', label: 'Wathen', f: (w, r) => 100 * w / (48.8 + 53.8 * Math.exp(-0.075 * r)) },
  { id: 'lander', label: 'Lander', f: (w, r) => 100 * w / (101.3 - 2.67123 * r) },
];

export const META = {
  id: 'one-rep-max-calculator',
  category: 'health-and-fitness',
  title: 'One-Rep Max Calculator (1RM) with 7 Formulas',
  short: 'One-rep max',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Estimate your one-rep max from a set of reps with the Epley, Brzycki, Lombardi, Mayhew, O\'Connor, Wathen and Lander formulas, plus a % of 1RM table.',
  checked: '2026-12-31',
  sources: [
    { label: 'Mayhew JL et al. Accuracy of prediction equations for determining 1RM bench press in women, JSCR 22(5) 2008, Table 2 (Brzycki, Lander, Lombardi, Mayhew, O\'Connor, Wathen) with original references', url: 'https://www.unm.edu/~rrobergs/478PredictionAccuracy.pdf' },
    { label: 'Reynolds JM, Gordon TJ, Robergs RA. Prediction of one repetition maximum strength, JSCR 20(3) 2006, Table 5 (includes Epley 1985)', url: 'https://www.unm.edu/~rrobergs/478RMStrengthPrediction.pdf' },
    { label: 'Calculator.net One Rep Max Calculator (independent check of Epley, Brzycki and Lombardi forms)', url: 'https://www.calculator.net/one-rep-max-calculator.html' },
  ],
  assumptions: [
    'Epley is used as weight x (1 + reps / 30); Epley\'s 1985 chart is often printed with 0.033 x reps, which differs by under 0.1%.',
    'With 1 rep, the weight lifted is your 1RM, so every formula returns the weight itself.',
    'The equations were built mostly from bench press and squat tests with up to about 10 reps; above 10 reps they agree less and are less reliable.',
    'Reps are limited to 1-30 (Brzycki cannot be used at 37 reps or more).',
    'The headline is the average of the seven formulas; it is an estimate, not a tested maximum.',
  ],
  method: [
    'Epley: 1RM = w x (1 + r/30). Brzycki: w x 36 / (37 - r). Lombardi: w x r^0.10.',
    'Mayhew et al.: 100w / (52.2 + 41.9 e^(-0.055r)). Wathen: 100w / (48.8 + 53.8 e^(-0.075r)).',
    "O'Connor et al.: w x (1 + 0.025r). Lander: 100w / (101.3 - 2.67123r).",
    'Estimated 1RM = average of the seven; the table multiplies it by 100% down to 50%.',
  ],
  faq: [
    { q: 'Which 1RM formula is most accurate?', a: 'Studies find no single winner; accuracy depends on the lift, the person and how many reps were done. Most formulas agree closely below about 10 reps, which is why this calculator shows all seven and their average.' },
    { q: 'How many reps should I test with?', a: 'Pick a weight you can lift with good form for 3 to 10 reps. Fewer reps give a closer estimate; sets of 15 or more spread the formulas apart.' },
    { q: 'Is it safe to test a true 1RM?', a: 'Maximal lifts carry more injury risk, especially for beginners. Estimating from a submaximal set avoids that. If you do test a true maximum, warm up well and use a spotter or safety bars.' },
    { q: 'How do I use the percentage table?', a: 'Programmes often prescribe loads as a percentage of 1RM, for example 75% for sets of 8-10. Read off the weight for the percentage your plan calls for.' },
  ],
  guide: 'Your one-rep max (1RM) is the heaviest weight you can lift once with good form. Testing it directly is tiring and carries some risk, so coaches often estimate it from a heavier set that you take close to failure. Enter the weight and the number of clean reps you completed.\n\nSeven well-known equations are used. Epley (1985) and O\'Connor and colleagues (1989) add a fixed share of the weight for each rep. Brzycki (1993) and Lander (1985) divide by a factor that falls in a straight line as reps rise. Lombardi (1989) uses a power of the rep count, and Mayhew and colleagues (1992) and Wathen (1994) use curves that flatten out at high reps. The formulas give almost the same answer at low reps and drift apart at higher counts, which is why the average is shown as the headline.\n\nThe percentage table turns the estimate into training loads, from 100% down to 50% of 1RM. Many strength plans are written this way, for example heavy work at 85-90% and lighter, higher-rep work at 60-70%.\n\nEstimates are best for reps between 1 and 10 and for big lifts such as the bench press, squat and deadlift. Fatigue, technique and experience all change the result. This is general information, not medical or coaching advice. Start lighter if you are new to lifting or returning from injury.',
};

export const INPUTS = [
  { id: 'weight', label: 'Weight lifted', type: 'number', default: 100, min: 0, step: 0.5, main: true },
  { id: 'reps', label: 'Reps completed', type: 'number', default: 5, min: 1, max: MAX_REPS, step: 1, required: true },
  { id: 'unit', label: 'Weight unit', type: 'select', default: 'kg', options: [{ value: 'kg', label: 'kg' }, { value: 'lb', label: 'lb' }] },
];

const NOTE = 'General information, not medical advice. Estimates use the Epley, Brzycki, Lombardi, Mayhew, O\'Connor, Wathen and Lander equations.';
const empty = (summary) => ({ headline: { label: 'Estimated one-rep max', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary, notes: [NOTE] });

export function estimates(w, r) {
  return FORMULAS.map((x) => ({ id: x.id, label: x.label, value: r === 1 ? w : x.f(w, r) }));
}

export function calculate(v) {
  const w = num(v.weight), r0 = num(v.reps);
  const unit = v.unit === 'lb' ? 'lb' : 'kg';
  if (!(w > 0)) return empty('Enter the weight you lifted.');
  if (!(r0 > 0)) return empty('Enter how many reps you completed (1 to 30).');
  if (w > 100000) return empty('That weight looks too large. Check the number.');
  const r = Math.round(r0);
  if (r > MAX_REPS) return empty('These formulas are not meant for more than 30 reps. Use a heavier weight you can lift 10 times or fewer.');
  if (r < 1) return empty('Enter at least 1 rep.');
  const est = estimates(w, r);
  const avg = est.reduce((s, e) => s + e.value, 0) / est.length;
  const lo = Math.min(...est.map((e) => e.value)), hi = Math.max(...est.map((e) => e.value));
  const notes = [NOTE];
  if (r !== r0) notes.push(`Reps rounded to ${r}.`);
  if (r === 1) notes.push('With 1 rep, the weight lifted is your one-rep max.');
  if (r > 10) notes.push('Above 10 reps the formulas disagree more and the estimate is less reliable.');
  const rows = [100, 95, 90, 85, 80, 75, 70, 65, 60, 55, 50].map((p) => [`${p}%`, `${f1(avg * p / 100)} ${unit}`]);
  return {
    headline: { label: 'Estimated one-rep max', amount: avg, display: { amount: avg, unit, digits: 1 } },
    gross: null,
    lines: [
      ...est.map((e) => ({ id: e.id, label: e.label, amount: e.value, kind: 'info', unit })),
      { id: 'range', label: 'Range of the seven', amount: 0, kind: 'info', text: `${f1(lo)}–${f1(hi)} ${unit}` },
    ],
    summary: `Lifting ${f1(w)} ${unit} for ${r} ${r === 1 ? 'rep' : 'reps'} suggests a one-rep max of about ${f1(avg)} ${unit} (formulas range ${f1(lo)}–${f1(hi)} ${unit}).`,
    notes,
    table: { title: 'Percentage of your estimated 1RM', columns: ['% of 1RM', 'Weight'], rows },
  };
}
