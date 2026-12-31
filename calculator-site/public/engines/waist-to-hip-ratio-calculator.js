// Waist-to-hip ratio calculator: WHR = waist circumference / hip circumference (same unit), compared with the WHO
// cut-offs for a substantially increased risk of metabolic complications: 0.90 or more for men, 0.85 or more for
// women (WHO expert consultation, Geneva, 8-11 December 2008, report published 2011). Pure ES module, no imports.

const IN = 2.54; // cm per inch, exact (NIST Handbook 133 Appendix E)
const CUT = { male: 0.90, female: 0.85 };
const num = (x) => { if (x === '' || x === null || x === undefined || typeof x === 'boolean') return NaN; const n = Number(x); return Number.isFinite(n) ? n : NaN; };
const f = (n, d = 2) => new Intl.NumberFormat('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }).format(n);
const NOTE = 'General information, not medical advice. Waist-to-hip ratio = waist ÷ hip; WHO cut-offs from the 2008 WHO expert consultation on waist circumference and waist-hip ratio.';

export const META = {
  id: 'waist-to-hip-ratio-calculator',
  category: 'health-and-fitness',
  title: 'Waist-to-Hip Ratio Calculator with WHO Cut-offs',
  short: 'Waist-to-hip ratio',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Work out your waist-to-hip ratio in cm or inches and see whether it is at or above the WHO cut-off for men (0.90) or women (0.85).',
  checked: '2026-12-31',
  sources: [
    { label: 'WHO: Waist circumference and waist-hip ratio, report of a WHO expert consultation, Geneva, 8-11 December 2008 (publication page)', url: 'https://who.int/publications/i/item/9789241501491' },
    { label: 'bmi360.net WHR calculator, quoting the WHO report Table A1: 0.90 or more (men), 0.85 or more (women), substantially increased risk of metabolic complications', url: 'https://bmi360.net/waist-to-hip-ratio-calculator/' },
    { label: 'MDCalc: Waist to hip ratio (cut-offs 0.90 men, 0.85 women; WHO measuring sites)', url: 'https://www.mdcalc.com/calc/10658/waist-to-hip-ratio' },
    { label: 'Wikipedia: Waist-hip ratio (WHO definition and measuring sites)', url: 'https://en.wikipedia.org/wiki/Waist%E2%80%93hip_ratio' },
    { label: 'NIST Handbook 133 Appendix E (1 inch = 2.54 cm exactly)', url: 'https://www.nist.gov/document/2027-hb-133-appendix-e' },
  ],
  assumptions: [
    'The WHO report gives one cut-off per sex for the ratio: 0.90 or more for men and 0.85 or more for women means a substantially increased risk of metabolic complications such as type 2 diabetes and heart disease.',
    'The ratio is compared with the cut-off after rounding to two decimals, as it is shown.',
    'Waist and hip must be in the same unit; the ratio itself has no unit, so cm and inches give the same answer.',
    'The cut-offs are for adults. Risk at a given ratio can differ between populations and with age, so treat it as a guide.',
    'The WHO report itself (a PDF on the WHO library server) could not be opened from here; the cut-offs were checked on the pages listed, which quote it.',
  ],
  method: [
    'Measure the waist midway between the lowest rib and the top of the hip bone, and the hips around the widest part of the buttocks, with the tape level and snug.',
    'Waist-to-hip ratio = waist ÷ hip.',
    'Men: 0.90 or more is at or above the WHO cut-off. Women: 0.85 or more is at or above the WHO cut-off.',
    'The waist at the cut-off for your hip size is hip x 0.90 (men) or hip x 0.85 (women).',
  ],
  faq: [
    { q: 'What is a healthy waist-to-hip ratio?', a: 'WHO uses 0.90 for men and 0.85 for women as the point where the risk of metabolic problems rises substantially. Below that is outside the WHO high-risk range.' },
    { q: 'Where exactly do I measure?', a: 'WHO measures the waist at the midpoint between the lower edge of the last rib you can feel and the top of the hip bone (iliac crest), and the hips around the widest part of the buttocks. Breathe out normally and keep the tape level.' },
    { q: 'Why does waist-to-hip ratio matter if my BMI is normal?', a: 'It shows where fat is stored. Fat around the waist is more closely linked with type 2 diabetes and heart disease than fat on the hips and thighs, even at the same weight.' },
    { q: 'Can I use inches?', a: 'Yes. Use the same unit for both measurements; the ratio is the same in cm or inches.' },
  ],
  guide: 'Your waist-to-hip ratio compares the size of your waist with the size of your hips. Divide the waist measurement by the hip measurement. A waist of 80 cm and hips of 100 cm give a ratio of 0.80. Because it is a ratio, it does not matter whether you measure in centimetres or inches, as long as both are in the same unit.\n\nThe ratio is a simple sign of where your body stores fat. Fat carried around the middle, sometimes called central or abdominal obesity, is more strongly linked with type 2 diabetes, high blood pressure and heart disease than fat carried on the hips. A World Health Organization expert consultation, held in Geneva in December 2008, set the cut-offs used here: a ratio of 0.90 or more for men, or 0.85 or more for women, means a substantially increased risk of these metabolic complications.\n\nTo measure, stand up straight with your feet together and breathe out gently. Measure your waist midway between your lowest rib and the top of your hip bone, and your hips around the widest part of your buttocks. Keep the tape snug but not tight, and level all the way round. The calculator also shows the waist size that would put you exactly on the cut-off for your hip size.\n\nThe ratio is one screening measure, not a diagnosis. Results can differ between populations and with age. This is general information, not medical advice; talk to a doctor or nurse about your own risk.',
};

export const INPUTS = [
  { id: 'units', label: 'Units', type: 'select', default: 'metric', options: [{ value: 'metric', label: 'Centimetres (cm)' }, { value: 'imperial', label: 'Inches (in)' }] },
  { id: 'sex', label: 'Sex', type: 'select', default: 'female', options: [{ value: 'female', label: 'Female' }, { value: 'male', label: 'Male' }] },
  { id: 'waist', label: 'Waist (cm, or inches)', type: 'number', default: 80, min: 0, step: 0.5, main: true },
  { id: 'hip', label: 'Hips (cm, or inches)', type: 'number', default: 100, min: 0, step: 0.5, required: true },
];

const blank = (summary) => ({ headline: { label: 'Waist-to-hip ratio', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary, notes: [NOTE] });

export function calculate(v) {
  const sex = v.sex === 'male' ? 'male' : 'female';
  const imp = v.units === 'imperial';
  const u = imp ? 'in' : 'cm';
  const w = num(v.waist), h = num(v.hip);
  const need = [];
  if (!(w > 0)) need.push('waist');
  if (!(h > 0)) need.push('hip');
  if (need.length) return blank(`Enter your ${need.join(' and ')} measurement${need.length > 1 ? 's' : ''} to see your waist-to-hip ratio.`);
  const ratio = w / h;
  const shown = Math.round(ratio * 100 + 1e-9) / 100; // half up, as shown (84.5 / 100 = 0.845 shows as 0.85)
  const cut = CUT[sex];
  const high = shown >= cut;
  const atCut = h * cut;
  const notes = [];
  const cm = (x) => (imp ? x * IN : x);
  if (ratio < 0.5 || ratio > 1.5) notes.push('That ratio is unusual; check that both measurements are in the same unit and in the right boxes.');
  if (cm(h) < 40 || cm(h) > 250 || cm(w) < 40 || cm(w) > 250) notes.push(`Those measurements look outside the usual adult range; check the units (${imp ? 'inches' : 'cm'}).`);
  notes.push(NOTE);
  const sexTxt = sex === 'male' ? 'men' : 'women';
  const risk = high ? 'Substantially increased risk (WHO)' : 'Below the WHO cut-off';
  const gap = w - atCut;
  return {
    headline: { label: 'Waist-to-hip ratio', amount: ratio, display: { text: f(ratio, 2) } },
    gross: null,
    lines: [
      { id: 'ratio', label: 'Waist-to-hip ratio', amount: ratio, kind: 'info', text: f(ratio, 2) },
      { id: 'risk', label: 'WHO risk of metabolic complications', amount: 0, kind: 'info', text: risk },
      { id: 'cutoff', label: `WHO cut-off for ${sexTxt}`, amount: cut, kind: 'info', text: `${f(cut, 2)} or more` },
      { id: 'waistAtCut', label: 'Waist at the cut-off for your hips', amount: atCut, kind: 'info', unit: u },
      { id: 'gap', label: gap >= 0 ? 'Waist above that point' : 'Waist below that point', amount: Math.abs(gap), kind: 'info', unit: u },
    ],
    summary: `Your waist-to-hip ratio is ${f(ratio, 2)}. For ${sexTxt} the WHO cut-off is ${f(cut, 2)}, so ${high ? 'you are at or above it, which means a substantially increased risk of metabolic complications' : 'you are below it'}.`,
    notes,
  };
}
