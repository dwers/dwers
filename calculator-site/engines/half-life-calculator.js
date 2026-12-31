// Half-life calculator: N(t) = N0 × (1/2)^(t/T), solved for whichever of N, N0, t or T is missing, with the decay constant
// λ = ln 2 / T, the mean lifetime τ = T / ln 2 = 1/λ, and a table of what is left after each half-life. Pure ES module.

const UNITS = [
  { value: 's', label: 'Seconds', sec: 1, one: 'second', many: 'seconds' },
  { value: 'min', label: 'Minutes', sec: 60, one: 'minute', many: 'minutes' },
  { value: 'h', label: 'Hours', sec: 3600, one: 'hour', many: 'hours' },
  { value: 'd', label: 'Days', sec: 86400, one: 'day', many: 'days' },
  { value: 'y', label: 'Years (365.25 days)', sec: 31557600, one: 'year', many: 'years' },
];
const unitOf = (u) => UNITS.find((x) => x.value === u) || UNITS[4];
const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
const sup = (k) => String(k).split('').map((c) => SUP[c] ?? c).join('');
function fmt(x, sig = 8) {
  if (!Number.isFinite(x)) return '–';
  if (x === 0) return '0';
  const e = Math.floor(Math.log10(Math.abs(x)));
  if (e >= 12 || e < -5) { const [m, ex] = x.toExponential(sig - 1).split('e'); return `${m.replace(/\.?0+$/, '')} × 10${sup(Number(ex))}`; }
  return new Intl.NumberFormat('en-US', { maximumSignificantDigits: sig }).format(x);
}
// A positive amount given by its log10 (for values below the smallest double).
const fmtLog = (L) => { const e = Math.floor(L); let m = Math.pow(10, L - e); let ee = e; if (m >= 9.99999995) { m /= 10; ee++; } return `${String(Number(m.toPrecision(8)))} × 10${sup(ee)}`; };
const txt = (id, label, text) => ({ id, label, amount: 0, kind: 'info', text: String(text) });
const DASH = (label, summary) => ({ headline: { label, amount: 0, display: { text: '–' } }, gross: null, lines: [], summary, notes: [] });
const val = (x) => (x === '' || x === null || x === undefined || !Number.isFinite(Number(x)) ? null : Number(x));
const tU = (x, u) => `${fmt(x)} ${x === 1 ? u.one : u.many}`;

export const META = {
  id: 'half-life-calculator',
  category: 'math',
  title: 'Half-Life Calculator: Amount Left, Time, Half-Life, Decay Constant',
  short: 'Half-life and decay',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Solve N = N0 × (1/2)^(t/T) for the amount left, starting amount, time or half-life, and get the decay constant and mean lifetime.',
  checked: '2026-12-31',
  sources: [
    { label: 'OpenStax College Physics 2e, 31.5 Half-Life and Activity (N = N0 e^(−λt), λ = 0.693/t½, carbon-14 dating example)', url: 'https://openstax.org/books/college-physics-2e/pages/31-5-half-life-and-activity' },
    { label: 'HyperPhysics (Georgia State University): Radioactive Half-Life (mean lifetime is 1/λ; neutron example)', url: 'https://hyperphysics.gsu.edu/hbase/Nuclear/halfli2.html' },
    { label: 'Calculator.net: Half-Life Calculator (carbon-14 example, independent check)', url: 'https://www.calculator.net/half-life-calculator.html' },
  ],
  assumptions: [
    'Decay is exponential with a constant half-life, as for radioactive isotopes, first-order chemical reactions and drug elimination.',
    'The amount can be in any unit (grams, atoms, becquerels, percent); the answer is in the same unit.',
    'A year is taken as 365.25 days when time and half-life use different units.',
    'For decay the amount left must be smaller than the starting amount; both must be greater than zero.',
  ],
  method: [
    'Amount left: N = N0 × (1/2)^(t/T), where T is the half-life.',
    'Starting amount: N0 = N × 2^(t/T).',
    'Time: t = T × log₂(N0 / N).',
    'Half-life: T = t ÷ log₂(N0 / N).',
    'Decay constant λ = ln 2 / T ≈ 0.693147 / T; mean lifetime τ = 1/λ = T / ln 2 ≈ 1.442695 × T.',
  ],
  faq: [
    { q: 'What does half-life mean?', a: 'It is the time it takes for half of a decaying amount to disappear. After one half-life 50% is left, after two 25%, after three 12.5%, and so on. It never quite reaches zero.' },
    { q: 'How old is a sample with 25% of its carbon-14 left?', a: '25% is two halvings, so the age is two half-lives: 2 × 5,730 years = 11,460 years.' },
    { q: 'What is the difference between half-life and mean lifetime?', a: 'The mean lifetime τ is the average time a single atom survives before decaying. It is longer than the half-life: τ = T ÷ ln 2 ≈ 1.44 × T. After one mean lifetime about 36.8% (1/e) is left.' },
    { q: 'How is the decay constant related to half-life?', a: 'λ = ln 2 ÷ T ≈ 0.693 ÷ T. It is the fraction decaying per unit of time when the fraction is small, and N = N0 × e^(−λt) is the same formula as N0 × (1/2)^(t/T).' },
  ],
  guide: 'Half-life is the time it takes for half of something to decay away. It is a property of radioactive isotopes such as carbon-14 (5,730 years), iodine-131 (about 8 days) and uranium-238 (about 4.5 billion years), and the same idea describes first-order chemical reactions and how quickly the body clears a medicine.\n\nThe amount left follows N = N0 × (1/2)^(t/T), where N0 is the starting amount, t the time that has passed and T the half-life. Every half-life halves what is there: 100 g becomes 50 g, then 25 g, then 12.5 g. Choose which of the four values you want and fill in the other three; the calculator rearranges the formula with logarithms. To find an age from the share that is left, enter 100 as the starting amount and the percent remaining as the amount left.\n\nPhysics books often write the same law as N = N0 × e^(−λt). The decay constant λ = ln 2 ÷ T is the decay rate per unit of time, and the mean lifetime τ = 1/λ is the average time one atom lasts, about 1.44 half-lives. The calculator gives both in the units you chose.\n\nThe time and half-life can be in different units, for example a half-life in years and a time in days; a year is counted as 365.25 days. The table shows what remains after each whole half-life so you can see the curve flatten out.',
};

const SOLVE = [
  { value: 'N', label: 'Amount left N(t)' }, { value: 'N0', label: 'Starting amount N0' },
  { value: 't', label: 'Time t' }, { value: 'T', label: 'Half-life T' },
];
export const INPUTS = [
  { id: 'solve', label: 'What do you want to find?', type: 'select', default: 'N', options: SOLVE, main: true },
  { id: 'N0', label: 'Starting amount N0', type: 'number', default: 100, min: 0, step: 'any', blank: true },
  { id: 'N', label: 'Amount left N(t)', type: 'number', default: 25, min: 0, step: 'any', blank: true },
  { id: 't', label: 'Time passed t', type: 'number', default: 10, min: 0, step: 'any', blank: true, allowZero: true },
  { id: 'tUnit', label: 'Time unit', type: 'select', default: 'y', options: UNITS.map(({ value, label }) => ({ value, label })) },
  { id: 'T', label: 'Half-life T', type: 'number', default: 5730, min: 0, step: 'any', blank: true },
  { id: 'TUnit', label: 'Half-life unit', type: 'select', default: 'y', options: UNITS.map(({ value, label }) => ({ value, label })) },
];

export function calculate(v) {
  const solve = SOLVE.some((s) => s.value === v.solve) ? v.solve : 'N';
  const tu = unitOf(v.tUnit); const Tu = unitOf(v.TUnit);
  const N0 = val(v.N0); const N = val(v.N); const t = val(v.t); const T = val(v.T);
  const need = { N: ['N0', 't', 'T'], N0: ['N', 't', 'T'], t: ['N0', 'N', 'T'], T: ['N0', 'N', 't'] }[solve];
  const names = { N0: 'starting amount N0', N: 'amount left N', t: 'time t', T: 'half-life T' };
  const got = { N0, N, t, T };
  const missing = need.filter((k) => got[k] === null);
  const hl = SOLVE.find((s) => s.value === solve).label;
  if (missing.length) return DASH(hl, `Enter the ${missing.map((k) => names[k]).join(', the ')}.`);
  if (need.includes('N0') && !(N0 > 0)) return DASH(hl, 'The starting amount N0 must be greater than 0.');
  if (need.includes('N') && !(N > 0)) return DASH(hl, 'The amount left N must be greater than 0 (it halves forever but never reaches 0).');
  if (need.includes('T') && !(T > 0)) return DASH(hl, 'The half-life T must be greater than 0.');
  if (need.includes('t') && t < 0) return DASH(hl, 'The time t cannot be negative.');
  const ratio = Tu.sec / tu.sec; // half-life expressed in time units = T × ratio
  const notes = [];
  let r = {}; // all four values, with t in tu and T in Tu
  if (solve === 'N') {
    const h = t / (T * ratio);
    const L = Math.log10(N0) - h * Math.log10(2);
    const n = N0 * Math.pow(2, -h);
    r = { N0, t, T, h, N: n, NL: L };
    if (n === 0 || n < 1e-300) notes.push('So many half-lives have passed that the amount left is extremely small; it is shown in scientific form.');
  } else if (solve === 'N0') {
    const h = t / (T * ratio); const n0 = N * Math.pow(2, h);
    if (!Number.isFinite(n0)) return DASH(hl, 'That is too many half-lives: the starting amount would be larger than the calculator can show.');
    r = { N, t, T, h, N0: n0 };
  } else if (solve === 't') {
    if (!(N < N0)) return DASH(hl, N === N0 ? 'With nothing decayed yet, the time is 0.' : 'For decay the amount left must be smaller than the starting amount.');
    const h = Math.log2(N0 / N); r = { N0, N, T, h, t: h * T * ratio };
  } else {
    if (!(N < N0)) return DASH(hl, 'For decay the amount left must be smaller than the starting amount.');
    if (!(t > 0)) return DASH(hl, 'The time t must be greater than 0 to find the half-life.');
    const h = Math.log2(N0 / N); r = { N0, N, t, h, T: t / h / ratio };
  }
  const Tx = r.T; const lam = Math.LN2 / Tx; const tau = Tx / Math.LN2;
  const nText = r.NL !== undefined && (r.N === 0 || r.N < 1e-300) ? fmtLog(r.NL) : fmt(r.N);
  const frac = r.NL !== undefined ? Math.pow(10, r.NL - Math.log10(r.N0)) : r.N / r.N0;
  const fracText = r.NL !== undefined && frac < 1e-300 ? fmtLog(r.NL - Math.log10(r.N0) + 2) + '%' : `${fmt(frac * 100)}%`;
  const head = { N: { amount: r.N, text: nText }, N0: { amount: r.N0, text: fmt(r.N0) }, t: { amount: r.t, text: tU(r.t, tu) }, T: { amount: r.T, text: tU(r.T, Tu) } }[solve];
  const lines = [
    txt('N0', 'Starting amount N0', fmt(r.N0)), txt('N', 'Amount left N(t)', nText),
    txt('t', 'Time t', tU(r.t, tu)), txt('T', 'Half-life T', tU(r.T, Tu)),
    txt('halves', 'Number of half-lives t/T', fmt(r.h)),
    txt('left', 'Share left', fracText), txt('decayed', 'Share decayed', `${fmt((1 - frac) * 100)}%`),
    txt('lambda', 'Decay constant λ', `${fmt(lam)} per ${Tu.one}`), txt('tau', 'Mean lifetime τ', tU(tau, Tu)),
  ];
  const steps = [];
  const Tin = ratio === 1 ? fmt(r.T) : `${fmt(r.T * ratio)} (${tU(r.T, Tu)} in ${tu.many})`;
  if (solve === 'N') steps.push(['Half-lives passed', `t ÷ T = ${fmt(r.t)} ÷ ${Tin} = ${fmt(r.h)}`], ['Amount left', `N = ${fmt(r.N0)} × (1/2)^${fmt(r.h)} = ${nText}`]);
  if (solve === 'N0') steps.push(['Half-lives passed', `t ÷ T = ${fmt(r.t)} ÷ ${Tin} = ${fmt(r.h)}`], ['Starting amount', `N0 = ${fmt(r.N)} × 2^${fmt(r.h)} = ${fmt(r.N0)}`]);
  if (solve === 't') steps.push(['Half-lives passed', `log₂(N0 ÷ N) = log₂(${fmt(r.N0)} ÷ ${fmt(r.N)}) = ${fmt(r.h)}`], ['Time', `t = ${fmt(r.h)} × ${Tin} = ${tU(r.t, tu)}`]);
  if (solve === 'T') steps.push(['Half-lives passed', `log₂(N0 ÷ N) = log₂(${fmt(r.N0)} ÷ ${fmt(r.N)}) = ${fmt(r.h)}`], ['Half-life', `T = t ÷ ${fmt(r.h)} = ${fmt(r.t)} ${tu.many} ÷ ${fmt(r.h)} = ${tU(r.T, Tu)}`]);
  steps.push(['Decay constant', `λ = ln 2 ÷ T = 0.693147 ÷ ${fmt(r.T)} = ${fmt(lam)} per ${Tu.one}`], ['Mean lifetime', `τ = 1 ÷ λ = ${tU(tau, Tu)}`]);
  const rows = [];
  const maxH = Math.min(20, Math.max(5, Math.ceil(r.h)));
  for (let k = 0; k <= maxH; k++) rows.push([String(k), tU(k * r.T, Tu), fmt(r.N0 / 2 ** k), `${fmt(100 / 2 ** k)}%`]);
  const summary = solve === 'N' ? `After ${tU(r.t, tu)}, ${fmt(r.N0)} decays to ${nText} (${fracText} left), which is ${fmt(r.h)} half-lives.`
    : solve === 'N0' ? `To have ${fmt(r.N)} left after ${tU(r.t, tu)} (${fmt(r.h)} half-lives), you need to start with ${fmt(r.N0)}.`
      : solve === 't' ? `Going from ${fmt(r.N0)} to ${fmt(r.N)} takes ${fmt(r.h)} half-lives, which is ${tU(r.t, tu)}.`
        : `The half-life is ${tU(r.T, Tu)}: ${fmt(r.N0)} fell to ${fmt(r.N)} in ${tU(r.t, tu)}, which is ${fmt(r.h)} halvings.`;
  return { headline: { label: hl, amount: Number.isFinite(head.amount) ? head.amount : 0, display: { text: head.text } }, gross: null, lines, summary, notes,
    table: { title: 'Amount left after each half-life', columns: ['Half-lives', 'Time', 'Amount left', 'Share left'], rows } };
}
