// Horsepower calculator: horsepower from torque and rpm (hp = lb-ft x rpm / 5252), torque from power and rpm, and power
// conversion between watts, kW, mechanical hp, metric hp (PS) and electric hp. Constants from NIST SP 811 Appendix B.8.
// Pure ES module, no imports.

const LBF = 0.45359237 * 9.80665; // N per pound-force (exact by definition)
const LBFT = 0.3048 * LBF; // N·m per lbf·ft, 1.355818 (NIST)
const HP = 550 * LBFT; // W per mechanical hp (550 ft·lbf/s), 745.6999 (NIST)
const PS = 75 * 9.80665; // W per metric hp (75 kgf·m/s), 735.49875 (NIST 735.4988)
const EHP = 746; // W per electric hp (exact, NIST)
const HP_CONST = 33000 / (2 * Math.PI); // 5252.113..., usually rounded to 5252
const POWER_UNITS = { W: 1, kW: 1000, hp: HP, ps: PS, ehp: EHP };
const POWER_NAMES = { W: 'W', kW: 'kW', hp: 'hp', ps: 'PS (metric hp)', ehp: 'electric hp' };

const num = (x) => (x === '' || x === null || x === undefined || !Number.isFinite(Number(x)) ? NaN : Number(x));
const f = (n, d = 2) => new Intl.NumberFormat('en-US', { maximumFractionDigits: d }).format(n);

export const META = {
  id: 'horsepower-calculator',
  category: 'science-and-tech',
  title: 'Horsepower Calculator: Torque and RPM, Watts, kW and Metric HP',
  short: 'Horsepower',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Find horsepower from torque and rpm (lb-ft x rpm / 5252), torque from horsepower, or convert between hp, metric hp (PS), kW and watts.',
  checked: '2026-12-31',
  sources: [
    { label: 'NIST Guide to the SI (SP 811), Appendix B.8: horsepower 745.6999 W, metric 735.4988 W, electric 746 W, lbf·ft 1.355818 N·m', url: 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8' },
    { label: 'AJ Design: horsepower from torque (HP = T x RPM / 5252; 5252.113 = 33,000 / 2π) with examples', url: 'https://www.ajdesigner.com/horsepower-from-torque/' },
    { label: 'HowStuffWorks: How do you convert engine torque to horsepower? (300 lb-ft at 4,000 rpm example)', url: 'https://auto.howstuffworks.com/question622.htm' },
  ],
  assumptions: [
    'Mechanical horsepower is 550 foot-pounds-force per second, 745.6999 W; metric horsepower (PS, CV, pk) is 75 kilogram-force metres per second, 735.49875 W; electric horsepower is exactly 746 W.',
    'The 5252 in hp = lb-ft x rpm / 5252 is 33,000 / 2π = 5252.113; the calculator uses the exact value, which differs from 5252 by about 0.002%.',
    'Torque and rpm are taken at the same moment (the same point on a dyno curve). Crank and wheel figures differ by drivetrain losses, which are not modelled.',
  ],
  method: [
    'Power in watts = torque in N·m x 2π x rpm / 60. In US units this is hp = lb-ft x rpm / 5252.',
    'Torque = power x 60 / (2π x rpm), or lb-ft = hp x 5252 / rpm.',
    'Conversions: 1 hp = 745.6999 W, 1 PS = 735.49875 W, 1 electric hp = 746 W, 1 lb-ft = 1.355818 N·m (NIST).',
  ],
  faq: [
    { q: 'Why do torque and horsepower curves cross at 5,252 rpm?', a: 'Because hp = lb-ft x rpm / 5252, the two numbers are equal at 5,252 rpm when torque is in lb-ft and power in mechanical hp. With N·m and kW the curves cross at a different rpm.' },
    { q: 'What is the difference between hp, PS and kW?', a: 'Mechanical hp (used in the US and UK) is 745.7 W. Metric horsepower (PS in Germany, CV in France and Italy) is 735.5 W, about 1.4% smaller, so 100 hp is 101.4 PS. Many countries now quote engine power in kW: 100 hp is 74.57 kW.' },
    { q: 'How much horsepower is 300 lb-ft at 4,000 rpm?', a: '300 x 4,000 / 5,252 = about 228.5 hp, which is 170.4 kW or 231.7 PS.' },
  ],
  guide: 'Horsepower measures how fast an engine or motor does work. Torque measures the twisting force at the shaft. The two are linked by speed: power = torque x rotational speed. In US units, horsepower = torque in pound-feet x rpm / 5252. An engine making 350 lb-ft at 4,000 rpm is producing about 266.6 hp at that speed.\n\nThe number 5252 comes from the definition of horsepower as 33,000 foot-pounds of work per minute, divided by 2π radians per turn. For metric units the same rule is kilowatts = newton metres x rpm / 9,549.\n\nThere are several horsepowers. Mechanical (imperial) horsepower is 745.7 W. Metric horsepower, written PS, CV or pk, is 735.5 W. Electric motors are rated in electric horsepower of exactly 746 W. This calculator converts between them, kilowatts and watts using the conversion factors published by NIST.\n\nChoose what you want to work out: horsepower from torque and rpm, torque from power and rpm, or a straight power conversion. Torque can be entered in lb-ft or N·m. Remember that a manufacturer\'s peak torque and peak power usually happen at different rpm, so multiply torque by the rpm at which it was measured.',
};

export const INPUTS = [
  { id: 'mode', label: 'Work out', type: 'select', default: 'hp', main: true, options: [{ value: 'hp', label: 'Horsepower from torque and rpm' }, { value: 'torque', label: 'Torque from power and rpm' }, { value: 'convert', label: 'Convert power (W, kW, hp, PS)' }] },
  { id: 'torque', label: 'Torque', type: 'number', default: 300, min: 0, step: 1, blank: true },
  { id: 'torqueUnit', label: 'Torque unit', type: 'select', default: 'lbft', options: [{ value: 'lbft', label: 'Pound-feet (lb-ft)' }, { value: 'nm', label: 'Newton metres (N·m)' }] },
  { id: 'rpm', label: 'Engine speed (rpm)', type: 'number', default: 4000, min: 0, step: 100, blank: true },
  { id: 'power', label: 'Power (for torque or convert)', type: 'number', default: 200, min: 0, step: 1, blank: true },
  { id: 'powerUnit', label: 'Power unit', type: 'select', default: 'hp', options: Object.entries(POWER_NAMES).map(([value, label]) => ({ value, label: value === 'hp' ? 'Mechanical hp (550 ft·lbf/s)' : value === 'ehp' ? 'Electric hp (746 W)' : value === 'ps' ? 'Metric hp (PS, CV)' : value === 'kW' ? 'Kilowatts (kW)' : 'Watts (W)' })) },
];

const empty = (summary, label = 'Horsepower') => ({ headline: { label, amount: 0, display: { text: '–' } }, gross: null, lines: [], summary, notes: [] });

export function calculate(v) {
  const mode = ['hp', 'torque', 'convert'].includes(v.mode) ? v.mode : 'hp';
  const tUnit = v.torqueUnit === 'nm' ? 'nm' : 'lbft';
  const pUnit = POWER_UNITS[v.powerUnit] ? v.powerUnit : 'hp';
  const T0 = num(v.torque), rpm = num(v.rpm), P0 = num(v.power);
  let W, Nm = null;
  if (mode === 'hp') {
    if (!Number.isFinite(T0)) return empty('Enter the torque.');
    if (!Number.isFinite(rpm)) return empty('Enter the engine speed in rpm.');
    if (T0 < 0 || rpm < 0) return empty('Torque and rpm cannot be negative.');
    if (T0 > 1e9 || rpm > 1e7) return empty('Those numbers are too large. Check them.');
    Nm = tUnit === 'nm' ? T0 : T0 * LBFT;
    W = Nm * 2 * Math.PI * rpm / 60;
  } else {
    if (!Number.isFinite(P0)) return empty(mode === 'torque' ? 'Enter the power.' : 'Enter the power to convert.', mode === 'torque' ? 'Torque' : 'Horsepower');
    if (P0 < 0) return empty('Power cannot be negative.', mode === 'torque' ? 'Torque' : 'Horsepower');
    if (P0 > 1e12) return empty('That power is too large. Check the number.', mode === 'torque' ? 'Torque' : 'Horsepower');
    W = P0 * POWER_UNITS[pUnit];
    if (mode === 'torque') {
      if (!Number.isFinite(rpm) || rpm <= 0) return empty('Enter the engine speed in rpm (more than 0).', 'Torque');
      if (rpm > 1e7) return empty('That rpm is too large. Check the number.', 'Torque');
      Nm = W * 60 / (2 * Math.PI * rpm);
    }
  }
  const hp = W / HP;
  const lines = [
    { id: 'hp', label: 'Mechanical horsepower', amount: hp, kind: 'info', unit: 'hp' },
    { id: 'ps', label: 'Metric horsepower', amount: W / PS, kind: 'info', unit: 'PS' },
    { id: 'kw', label: 'Kilowatts', amount: W / 1000, kind: 'info', unit: 'kW' },
    { id: 'w', label: 'Watts', amount: W, kind: 'info', unit: 'W' },
    { id: 'ehp', label: 'Electric horsepower', amount: W / EHP, kind: 'info', unit: 'hp (746 W)' },
  ];
  if (Nm !== null) {
    lines.push({ id: 'lbft', label: 'Torque', amount: Nm / LBFT, kind: 'info', unit: 'lb-ft' });
    lines.push({ id: 'nm', label: 'Torque', amount: Nm, kind: 'info', unit: 'N·m' });
  }
  const notes = [];
  if (mode === 'hp') notes.push(`Uses the exact constant 33,000 / 2π = ${f(HP_CONST, 3)} (often rounded to 5252).`);
  if (mode === 'torque') {
    const lbft = Nm / LBFT;
    return {
      headline: { label: 'Torque', amount: lbft, display: { amount: lbft, unit: 'lb-ft', digits: 1 } },
      gross: null, lines, notes,
      summary: `${f(P0, 3)} ${POWER_NAMES[pUnit]} at ${f(rpm, 0)} rpm needs ${f(lbft, 1)} lb-ft (${f(Nm, 1)} N·m) of torque.`,
    };
  }
  return {
    headline: { label: 'Horsepower', amount: hp, display: { amount: hp, unit: 'hp', digits: 1 } },
    gross: null, lines, notes,
    summary: mode === 'hp'
      ? `${f(T0, 2)} ${tUnit === 'nm' ? 'N·m' : 'lb-ft'} at ${f(rpm, 0)} rpm is ${f(hp, 1)} hp (${f(W / 1000, 1)} kW, ${f(W / PS, 1)} PS).`
      : `${f(P0, 3)} ${POWER_NAMES[pUnit]} is ${f(hp, 2)} hp, ${f(W / PS, 2)} PS, ${f(W / 1000, 3)} kW.`,
  };
}
