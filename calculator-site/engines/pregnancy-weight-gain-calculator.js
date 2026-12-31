// Pregnancy weight gain calculator: recommended total gain and weekly gain in the 2nd and 3rd trimesters by
// pre-pregnancy BMI, for one baby or twins, following the 2009 Institute of Medicine (now NASEM) guidelines that
// CDC and ACOG use. Pure ES module, no imports.

const KG_PER_LB = 0.45359237;
const CM_PER_IN = 2.54;
const n1 = (x) => (Math.round(x * 10 + 1e-9) / 10).toLocaleString('en-US', { maximumFractionDigits: 1 });
const n2 = (x) => (Math.round(x * 100 + 1e-9) / 100).toLocaleString('en-US', { maximumFractionDigits: 2 });
const num = (x) => (x === '' || x == null ? NaN : Number(x));
const NOTE = 'This is general information, not medical advice. Your doctor or midwife can tell you what gain is right for you and your pregnancy.';

// IOM 2009 Table S-1 (singletons): total kg, total lb, 2nd/3rd trimester weekly mean (range) kg and lb.
const SINGLE = {
  under: { kg: [12.5, 18], lb: [28, 40], wkKg: [0.51, 0.44, 0.58], wkLb: [1, 1, 1.3] },
  normal: { kg: [11.5, 16], lb: [25, 35], wkKg: [0.42, 0.35, 0.5], wkLb: [1, 0.8, 1] },
  over: { kg: [7, 11.5], lb: [15, 25], wkKg: [0.28, 0.23, 0.33], wkLb: [0.6, 0.5, 0.7] },
  obese: { kg: [5, 9], lb: [11, 20], wkKg: [0.22, 0.17, 0.27], wkLb: [0.5, 0.4, 0.6] },
};
// IOM 2009 provisional guidelines for twins (kg, lb). Underweight: IOM gave none; CDC shows 50-62 lb from Luke et al. 2003.
const TWINS = {
  under: { kg: [50 * KG_PER_LB, 62 * KG_PER_LB], lb: [50, 62], luke: true },
  normal: { kg: [17, 25], lb: [37, 54] },
  over: { kg: [14, 23], lb: [31, 50] },
  obese: { kg: [11, 19], lb: [25, 42] },
};
const CAT = { under: 'Underweight (BMI under 18.5)', normal: 'Healthy weight (BMI 18.5 to 24.9)', over: 'Overweight (BMI 25 to 29.9)', obese: 'Obesity (BMI 30 or more)' };
const FIRST_TRI = { kg: [0.5, 2], lb: [1.1, 4.4] }; // IOM assumption for first-trimester gain

export const META = {
  id: 'pregnancy-weight-gain-calculator',
  category: 'health-and-fitness',
  title: 'Pregnancy Weight Gain Calculator (Single or Twins)',
  short: 'Pregnancy weight gain',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Recommended total and weekly pregnancy weight gain for your pre-pregnancy BMI, one baby or twins, from the IOM/NASEM guidelines used by CDC and ACOG.',
  checked: '2026-12-31',
  sources: [
    { label: 'IOM/NRC (2009) Weight Gain During Pregnancy: Reexamining the Guidelines, Summary and Table S-1 (National Academies Press)', url: 'https://www.nationalacademies.org/read/12584/chapter/2' },
    { label: 'IOM 2009 report summary on NCBI Bookshelf (twins provisional guidelines)', url: 'https://www.ncbi.nlm.nih.gov/books/NBK32799/' },
    { label: 'CDC: Weight gain during pregnancy (single and twin tables)', url: 'https://www.cdc.gov/maternal-infant-health/pregnancy-weight' },
    { label: 'MSD Manual Professional: Guidelines for weight gain during pregnancy (IOM 2009 and ACOG Committee Opinion 548)', url: 'https://www.msdmanuals.com/professional/multimedia/table/guidelines-for-weight-gain-during-pregnancy' },
  ],
  assumptions: [
    'BMI is worked out from your weight and height before pregnancy: weight in kg divided by height in metres squared.',
    'BMI is rounded to one decimal before grouping. BMI groups: under 18.5 underweight, 18.5 to 24.9 healthy weight, 25 to 29.9 overweight, 30 or more obesity (all classes of obesity share one range).',
    'Weekly rates apply to the second and third trimesters and assume a gain of 0.5 to 2 kg (1.1 to 4.4 lb) in the first trimester, as the IOM report does.',
    'For twins the IOM gave provisional totals only, and none for underweight; the underweight twin range shown is the 50 to 62 lb that CDC lists from a separate study (Luke et al., 2003).',
    'The "on track" range for a given week is a straight-line guide built from the first-trimester assumption and the weekly rates; it is not an official chart.',
  ],
  method: [
    'BMI = pre-pregnancy weight (kg) / height (m)²; imperial entries are converted (1 lb = 0.45359237 kg, 1 in = 2.54 cm).',
    'The BMI group picks the total gain range: 12.5-18 kg, 11.5-16 kg, 7-11.5 kg or 5-9 kg for one baby; 17-25 kg, 14-23 kg or 11-19 kg for twins.',
    'Weekly gain in the 2nd and 3rd trimesters: about 0.51, 0.42, 0.28 or 0.22 kg a week (1, 1, 0.6 or 0.5 lb).',
    'Guide for a given week after 13: first-trimester range plus the weekly range for each week after week 13.',
  ],
  faq: [
    { q: 'How much weight should I gain in pregnancy?', a: 'It depends on your BMI before pregnancy. With one baby the guidelines are 28-40 lb (12.5-18 kg) if underweight, 25-35 lb (11.5-16 kg) at a healthy weight, 15-25 lb (7-11.5 kg) if overweight and 11-20 lb (5-9 kg) with obesity.' },
    { q: 'How much should I gain with twins?', a: 'The provisional guidelines are 37-54 lb (17-25 kg) at a healthy weight, 31-50 lb (14-23 kg) if overweight and 25-42 lb (11-19 kg) with obesity. CDC lists 50-62 lb for underweight people from a separate study.' },
    { q: 'How much should I gain in the first trimester?', a: 'Not much: the guidelines assume about 0.5 to 2 kg (1.1 to 4.4 lb) in the first 13 weeks, and CDC notes that the first trimester generally needs no extra calories. Most of the gain comes in the second and third trimesters.' },
    { q: 'Is it a problem if I gain more or less?', a: 'Gaining outside the range is common and is a reason to talk with your care team, not to worry. They can look at your health, your baby\'s growth and your eating and activity, and help you find a plan that suits you.' },
  ],
  guide: 'How much weight to gain during pregnancy depends mostly on your weight before you were pregnant, measured by your body mass index (BMI). In 2009 the Institute of Medicine, now part of the National Academies (NASEM), set ranges for each BMI group. CDC and the American College of Obstetricians and Gynecologists (ACOG) still use them.\n\nEnter your height and your weight before pregnancy. The calculator works out your BMI and shows the total gain range for one baby or twins, plus the usual weekly gain in the second and third trimesters. Gain in the first trimester is small, around 0.5 to 2 kg (1 to 4 lb).\n\nIf you add how many weeks pregnant you are and your weight now, you will also see a rough range for this point in pregnancy and how much you have gained so far. Treat this as a guide only: weight goes up in steps, not in a straight line, and one reading does not tell the whole story.\n\nThe ranges are the same for all classes of obesity, and the twin ranges are provisional because there was less research to go on. For triplets or more, or for teenagers, the guidelines do not give a range, so ask your care team. Your doctor or midwife knows your history and will help you set the goal that is right for you.',
};

export const INPUTS = [
  { id: 'units', label: 'Units', type: 'select', default: 'metric', options: [{ value: 'metric', label: 'Metric (kg, cm)' }, { value: 'imperial', label: 'Imperial (lb, ft, in)' }] },
  { id: 'weight', label: 'Weight before pregnancy (kg or lb)', type: 'number', default: 62, min: 0, step: 0.1, main: true },
  { id: 'heightCm', label: 'Height (cm)', type: 'number', default: 165, min: 0, step: 0.5, blank: true, help: 'For metric.' },
  { id: 'heightFt', label: 'Height (feet)', type: 'number', default: 5, min: 0, step: 1, blank: true, help: 'For imperial.' },
  { id: 'heightIn', label: 'Height (inches)', type: 'number', default: 5, min: 0, max: 11.9, step: 0.5, blank: true, help: 'For imperial, added to feet.' },
  { id: 'babies', label: 'Expecting', type: 'select', default: 'one', options: [{ value: 'one', label: 'One baby' }, { value: 'twins', label: 'Twins' }] },
  { id: 'week', label: 'Weeks pregnant now (optional)', type: 'number', default: 20, min: 0, max: 42, step: 1, blank: true, advanced: true },
  { id: 'current', label: 'Weight now (optional, kg or lb)', type: 'number', default: 68, min: 0, step: 0.1, blank: true, advanced: true },
];

const dash = (summary, notes = []) => ({ headline: { label: 'Recommended total gain', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary, notes: [...notes, NOTE] });

export function calculate(v) {
  const imperial = v.units === 'imperial';
  const twins = v.babies === 'twins';
  const w = num(v.weight);
  if (!(w > 0)) return dash(`Enter your weight before pregnancy in ${imperial ? 'pounds' : 'kilograms'}.`);
  let hCm;
  if (imperial) { const ft = num(v.heightFt), inch = num(v.heightIn); const tot = (Number.isFinite(ft) ? ft : 0) * 12 + (Number.isFinite(inch) ? inch : 0); hCm = tot * CM_PER_IN; }
  else hCm = num(v.heightCm);
  if (!(hCm > 0)) return dash(`Enter your height in ${imperial ? 'feet and inches' : 'centimetres'} as well.`);
  const kg = imperial ? w * KG_PER_LB : w;
  const bmi = kg / ((hCm / 100) ** 2);
  if (bmi < 10 || bmi > 90 || hCm < 90 || hCm > 250) return dash(`That gives a BMI of ${n1(bmi)}, which looks unlikely. Please check the weight, height and units.`);
  const b1 = Math.round(bmi * 10) / 10; // group on BMI to one decimal, as the table ranges are written
  const cat = b1 < 18.5 ? 'under' : b1 < 25 ? 'normal' : b1 < 30 ? 'over' : 'obese';
  const g = (twins ? TWINS : SINGLE)[cat];
  const U = imperial ? 'lb' : 'kg';
  const main = imperial ? g.lb : g.kg, other = imperial ? g.kg : g.lb;
  const rng = (a, u, f = n1) => `${f(a[0])}–${f(a[1])} ${u}`;
  const lines = [
    { id: 'bmi', label: 'Pre-pregnancy BMI', amount: Math.round(bmi * 10) / 10, kind: 'info', unit: 'kg/m²' },
    { id: 'category', label: 'BMI group', amount: 0, kind: 'info', text: CAT[cat] },
    { id: 'total', label: `Recommended total gain (${twins ? 'twins' : 'one baby'})`, amount: 0, kind: 'info', text: `${rng(main, U)} (${rng(other, imperial ? 'kg' : 'lb')})` },
  ];
  const notes = [];
  if (!twins) {
    const wk = imperial ? g.wkLb : g.wkKg;
    lines.push({ id: 'weekly', label: 'Weekly gain, 2nd and 3rd trimesters', amount: wk[0], kind: 'info', text: `about ${n2(wk[0])} ${U} a week (range ${n2(wk[1])}–${n2(wk[2])})` });
    lines.push({ id: 'first', label: 'Gain in the first trimester', amount: 0, kind: 'info', text: rng(imperial ? FIRST_TRI.lb : FIRST_TRI.kg, U) });
  } else {
    notes.push('The IOM did not set weekly rates for twins; your care team will guide you on pacing.');
    if (g.luke) notes.push('The IOM had too little evidence to set a twin range for underweight people. The 50 to 62 lb range is the one CDC lists from a separate study (Luke et al., 2003).');
  }
  if (cat === 'obese' && bmi >= 40) notes.push('The same 5 to 9 kg (11 to 20 lb) range applies to every class of obesity; your care team may suggest a plan that suits you.');

  const week = num(v.week);
  const cur = num(v.current);
  let soFar = '';
  if (!twins && Number.isFinite(week) && week > 0) {
    if (week > 42) notes.push('Weeks pregnant should be 42 or less, so no range for this week is shown.');
    else {
      const f = imperial ? FIRST_TRI.lb : FIRST_TRI.kg, wk = imperial ? g.wkLb : g.wkKg;
      const extra = Math.max(0, week - 13);
      const lo = week <= 13 ? 0 : f[0] + wk[1] * extra, hi = week <= 13 ? f[1] : f[1] + wk[2] * extra;
      lines.push({ id: 'bynow', label: `Rough range by week ${Math.round(week * 10) / 10}`, amount: 0, kind: 'info', text: `${n1(lo)}–${n1(hi)} ${U}` });
      if (cur > 0) {
        const gain = cur - w;
        lines.push({ id: 'gained', label: 'Gained so far', amount: Math.round(gain * 10) / 10, kind: 'info', unit: U });
        soFar = gain < lo - 1e-9 ? ' So far you have gained a little less than this rough guide.' : gain > hi + 1e-9 ? ' So far you have gained a little more than this rough guide.' : ' So far your gain is within this rough guide.';
        if (gain < lo - 1e-9 || gain > hi + 1e-9) notes.push('Being outside the rough guide at one point is common. Mention it at your next check-up so your care team can look at the whole picture.');
      }
    }
  } else if (cur > 0) {
    lines.push({ id: 'gained', label: 'Gained so far', amount: Math.round((cur - w) * 10) / 10, kind: 'info', unit: U });
  }
  const summary = `With a pre-pregnancy BMI of ${n1(bmi)} (${CAT[cat].split(' (')[0].toLowerCase()}), the recommended total gain for ${twins ? 'twins' : 'one baby'} is ${rng(main, U)}.${soFar}`;
  return {
    headline: { label: 'Recommended total gain', amount: (main[0] + main[1]) / 2, display: { text: rng(main, U) } },
    gross: null,
    lines,
    summary,
    notes: [...notes, 'Ranges are from the IOM (now NASEM) 2009 guidelines used by CDC and ACOG.', NOTE],
  };
}
