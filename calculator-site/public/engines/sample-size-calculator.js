// Sample size calculator: how many people to survey for a proportion with a given margin of error and confidence,
// with the finite population correction; and the margin of error for a given sample size. Pure ES module, no imports.

// ---- Normal distribution functions ----
const SQRT2 = Math.SQRT2, SQRT2PI = Math.sqrt(2 * Math.PI);
// erfc(x) for x >= 0: positive-term series for erf below 1.5 (DLMF 7.6.2), continued fraction above (DLMF 7.9.1).
function erfcPos(x) {
  if (x < 1.5) {
    let term = x, s = x; const x2 = x * x;
    for (let n = 1; n < 200; n++) { term *= 2 * x2 / (2 * n + 1); s += term; if (term < s * 1e-17) break; }
    return 1 - 2 / Math.sqrt(Math.PI) * Math.exp(-x2) * s;
  }
  // Lentz evaluation of erfc(x) = exp(-x²)/√π · 1/(x + (1/2)/(x + 1/(x + (3/2)/(x + 2/(x + ...)))))
  const tiny = 1e-300; let f = x, C = x, D = 0;
  for (let n = 1; n < 500; n++) {
    const an = n / 2; D = x + an * D; D = D === 0 ? tiny : 1 / D; C = x + an / C; if (C === 0) C = tiny;
    const delta = C * D; f *= delta; if (Math.abs(delta - 1) < 1e-16) break;
  }
  return Math.exp(-x * x) / Math.sqrt(Math.PI) / f;
}
const erfc = (x) => (x >= 0 ? erfcPos(x) : 2 - erfcPos(-x));
// Standard normal: lower tail Φ(z) and upper tail Q(z) = 1 - Φ(z), each accurate in its own tail.
const normCdf = (z) => 0.5 * erfc(-z / SQRT2);
const normSf = (z) => 0.5 * erfc(z / SQRT2);
const normPdf = (z) => Math.exp(-0.5 * z * z) / SQRT2PI;
// Inverse normal: Acklam's rational starting value, then two Halley steps on the accurate CDF.
function normInv(p) {
  if (!(p > 0 && p < 1)) return p === 0 ? -Infinity : p === 1 ? Infinity : NaN;
  if (p > 0.5) return -normInv(1 - p);
  const a = [-3.969683028665376e+01, 2.209460984245205e+02, -2.759285104469687e+02, 1.383577518672690e+02, -3.066479806614716e+01, 2.506628277459239e+00];
  const b = [-5.447609879822406e+01, 1.615858368580409e+02, -1.556989798598866e+02, 6.680131188771972e+01, -1.328068155288572e+01];
  const c = [-7.784894002430293e-03, -3.223964580411365e-01, -2.400758277161838e+00, -2.549732539343734e+00, 4.374664141464968e+00, 2.938163982698783e+00];
  const d = [7.784695709041462e-03, 3.224671290700398e-01, 2.445134137142996e+00, 3.754408661907416e+00];
  let x;
  if (p < 0.02425) { const q = Math.sqrt(-2 * Math.log(p)); x = (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
  else { const q = p - 0.5, r = q * q; x = (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1); }
  for (let i = 0; i < 2; i++) { const e = normCdf(x) - p; const u = e * SQRT2PI * Math.exp(0.5 * x * x); x -= u / (1 + 0.5 * x * u); }
  return x;
}

const fmtN = (x, sig = 10) => {
  if (!Number.isFinite(x)) return '–';
  if (x === 0) return '0';
  const a = Math.abs(x);
  if (a < 1e-6 || a >= 1e15) return x.toExponential(Math.max(0, sig - 5)).replace(/\.?0+e/, 'e');
  return new Intl.NumberFormat('en-US', { maximumSignificantDigits: sig }).format(x);
};
const intTxt = (x) => new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(x);
const num = (x) => (x === '' || x == null ? NaN : Number(x));
const info = (id, label, amount, text) => ({ id, label, amount: Number.isFinite(amount) ? amount : 0, kind: 'info', text: text ?? fmtN(amount) });
const blank = (label, summary) => ({ headline: { label, amount: 0, display: { text: '–' } }, gross: null, lines: [], summary, notes: [] });
const LEVELS = ['80', '85', '90', '95', '98', '99', '99.9'];
const zFor = (level) => -normInv((1 - level / 100) / 2);
// Round a sample size up, ignoring floating-point dust such as 1067.0000000000002.
const ceilN = (x) => Math.ceil(x - 1e-9 * Math.max(1, x));

export const META = {
  id: 'sample-size-calculator',
  category: 'math',
  title: 'Sample Size Calculator (Margin of Error and Confidence)',
  short: 'Sample size',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Find how many responses a survey needs for a margin of error and confidence level, with finite population correction, or the margin for a sample.',
  checked: '2026-12-31',
  sources: [
    { label: 'Penn State STAT 506, Lesson 2: Confidence Intervals and Sample Size (formulas with and without finite population correction, worked examples)', url: 'https://online.stat.psu.edu/stat506/Lesson02' },
    { label: 'NIST/SEMATECH e-Handbook, 7.2.4.1 Confidence intervals for a proportion (normal approximation)', url: 'https://itl.nist.gov/div898/handbook/prc/section2/prc241.htm' },
    { label: 'NIST/SEMATECH e-Handbook, 1.3.6.7.1 Standard normal table and critical values', url: 'https://itl.nist.gov/div898/handbook/eda/section3/eda3671.htm' },
    { label: 'Calculator.net Sample Size Calculator (independent check: 95%, ±5%, 50% needs 385)', url: 'https://www.calculator.net/sample-size-calculator.html' },
  ],
  assumptions: [
    'The sample is a simple random sample and the normal approximation to the binomial applies.',
    'If you do not know the likely proportion, 50% gives the largest, safest sample size.',
    'Sample sizes are rounded up to the next whole person. Leave the population size blank for a very large or unknown population.',
    'The z value is calculated exactly (1.959964 for 95%), so results can differ by one from tables that use 1.96.',
  ],
  method: [
    'z = the two-sided normal critical value for the confidence level (1.645 for 90%, 1.959964 for 95%, 2.575829 for 99%).',
    'Unlimited population: n₀ = z² × p(1 - p) / E², where E is the margin of error as a decimal.',
    'Finite population N: n = n₀ × N / (n₀ + N - 1), the same as N p(1 - p) / ((N - 1) E² / z² + p(1 - p)).',
    'Margin of error for a sample of n: E = z × √(p(1 - p) / n), multiplied by √((N - n) / (N - 1)) when the population size is given.',
  ],
  faq: [
    { q: 'How many people do I need for a 5% margin of error?', a: 'About 385 at 95% confidence for a large population, assuming a 50% split. For 3% you need 1,068, and for 1% you need 9,604.' },
    { q: 'Why use 50% as the proportion?', a: 'The term p(1 - p) is largest at 50%, so it gives the biggest sample size. If you have a good earlier estimate, such as 20%, using it gives a smaller sample with the same precision.' },
    { q: 'Does population size matter?', a: 'Only when the sample is a noticeable share of the population. For a city of a million people the answer is almost the same as for an unlimited population, but for a company of 500 staff the 95%, ±5% sample falls from 385 to 218.' },
    { q: 'Is the margin of error the whole story?', a: 'No. It only covers random sampling error. Poor question wording, non-response and a sample that is not random can bias a survey far more than the margin suggests.' },
  ],
  guide: 'Before running a survey you need to know how many responses to collect. The answer depends on three things: how precise you want to be (the margin of error), how sure you want to be (the confidence level) and how the answers are likely to split (the expected proportion).\n\nFor a large population the formula is n = z² × p(1 - p) / E². With 95% confidence z is 1.96, and with no idea of the split you use p = 50%, so a margin of ±5% needs 1.96² × 0.25 / 0.05² ≈ 384.1, rounded up to 385. Halving the margin roughly quadruples the sample, which is why ±3% takes 1,068 responses. Penn State\'s course notes give the presidential approval example: with an expected 22% approval, ±3% at 95% needs 733, against 1,068 for the cautious 50% assumption.\n\nWhen your population is small, the finite population correction reduces the sample, because each response covers a bigger share of everyone. For a population of 500, the 385 above becomes 218.\n\nSwitch to "Margin of error for a sample size" to work the other way: type the number of responses you have and you get the margin of error at your chosen confidence. A table under the result shows the same calculation at every common confidence level.',
};

export const INPUTS = [
  { id: 'mode', label: 'Work out', type: 'select', default: 'size', options: [{ value: 'size', label: 'Sample size for a margin of error' }, { value: 'moe', label: 'Margin of error for a sample size' }] },
  { id: 'value', label: 'Margin of error % (or the sample size n)', type: 'number', default: 5, min: 0, step: 'any', main: true, help: 'For a sample size, type the margin of error in percent, e.g. 5 for ±5%. For a margin of error, type the number of responses.' },
  { id: 'level', label: 'Confidence level', type: 'select', default: '95', options: LEVELS.map((l) => ({ value: l, label: `${l}%` })) },
  { id: 'p', label: 'Expected proportion (%)', type: 'percent', default: 50, min: 0, max: 100, step: 'any', help: 'Use 50% if unsure.' },
  { id: 'pop', label: 'Population size (blank = unlimited)', type: 'number', default: 10000, min: 0, step: 1, blank: true },
];

function sizeFor(E, p, z, N) {
  const n0 = z * z * p * (1 - p) / (E * E);
  const nf = N > 0 ? n0 * N / (n0 + N - 1) : n0;
  return { n0, nf, n: ceilN(nf) };
}
function moeFor(n, p, z, N) {
  const fpc = N > 0 ? Math.sqrt((N - n) / (N - 1)) : 1;
  return z * Math.sqrt(p * (1 - p) / n) * fpc;
}

export function calculate(v) {
  const mode = v.mode === 'moe' ? 'moe' : 'size';
  const level = LEVELS.includes(String(v.level)) ? Number(v.level) : 95;
  const z = zFor(level);
  const pPct = Number.isFinite(num(v.p)) ? num(v.p) : 50;
  const p = pPct / 100;
  const Nraw = num(v.pop);
  const N = Number.isFinite(Nraw) && Nraw > 0 ? Nraw : 0;
  const val = num(v.value);
  const headLabel = mode === 'size' ? 'Sample size needed' : 'Margin of error';
  if (!(p > 0 && p < 1)) return blank(headLabel, 'Enter an expected proportion between 0% and 100% (use 50% if unsure).');
  if (N && (!Number.isInteger(N) || N < 2)) return blank(headLabel, 'The population size must be a whole number of at least 2, or blank for unlimited.');
  if (!(Number.isFinite(val) && val > 0)) return blank(headLabel, mode === 'size' ? 'Enter the margin of error you want, in percent.' : 'Enter the sample size.');
  const popTxt = N ? `a population of ${intTxt(N)}` : 'an unlimited population';

  if (mode === 'size') {
    if (val >= 100) return blank(headLabel, 'The margin of error must be less than 100%.');
    const E = val / 100;
    const r = sizeFor(E, p, z, N);
    const rows = LEVELS.map((l) => { const s = sizeFor(E, p, zFor(Number(l)), N); return [`${l}%`, fmtN(zFor(Number(l)), 6), intTxt(s.n)]; });
    const notes = [];
    if (N && r.n > 0.05 * N) notes.push(`The sample is ${fmtN(100 * r.n / N, 3)}% of the population, so the finite population correction matters here.`);
    return {
      headline: { label: headLabel, amount: r.n, display: { text: intTxt(r.n) } },
      gross: null,
      lines: [
        info('n', 'Sample size (rounded up)', r.n, intTxt(r.n)),
        info('n0', 'Unlimited population n₀ (before rounding)', r.n0),
        ...(N ? [info('nf', 'After finite population correction (before rounding)', r.nf)] : []),
        info('z', `z for ${level}% confidence`, z),
        info('p', 'Proportion used', p, `${fmtN(pPct, 8)}%`),
        info('margin', 'Margin of error', E, `±${fmtN(val, 8)}%`),
      ],
      summary: `n₀ = ${fmtN(z, 7)}² × ${fmtN(p, 6)} × ${fmtN(1 - p, 6)} / ${fmtN(E, 6)}² = ${fmtN(r.n0, 8)}${N ? `, corrected for ${popTxt} to ${fmtN(r.nf, 8)}` : ''}, so you need ${intTxt(r.n)} responses for ±${fmtN(val, 8)}% at ${level}% confidence.`,
      notes,
      table: { title: `Sample size by confidence level (±${fmtN(val, 8)}%)`, columns: ['Confidence', 'z', 'Sample size'], rows },
    };
  }

  const n = val;
  if (!Number.isInteger(n)) return blank(headLabel, 'The sample size must be a whole number.');
  if (N && n > N) return blank(headLabel, 'The sample size cannot be larger than the population.');
  const E = moeFor(n, p, z, N);
  const rows = LEVELS.map((l) => [`${l}%`, fmtN(zFor(Number(l)), 6), `±${fmtN(100 * moeFor(n, p, zFor(Number(l)), N), 6)}%`]);
  return {
    headline: { label: headLabel, amount: E * 100, display: { text: `±${fmtN(E * 100, 6)}%` } },
    gross: null,
    lines: [
      info('margin', 'Margin of error', E * 100, `±${fmtN(E * 100, 8)}%`),
      info('z', `z for ${level}% confidence`, z),
      info('se', 'Standard error √(p(1 - p)/n)', Math.sqrt(p * (1 - p) / n)),
      ...(N ? [info('fpc', 'Finite population correction √((N - n)/(N - 1))', Math.sqrt((N - n) / (N - 1)))] : []),
      info('p', 'Proportion used', p, `${fmtN(pPct, 8)}%`),
    ],
    summary: `With ${intTxt(n)} responses from ${popTxt}, a ${fmtN(pPct, 8)}% result has a margin of error of ±${fmtN(E * 100, 6)}% at ${level}% confidence (${fmtN(z, 7)} × √(${fmtN(p, 6)} × ${fmtN(1 - p, 6)} / ${intTxt(n)})${N ? ' × the finite population correction' : ''}).`,
    notes: N && n === N ? ['The whole population was sampled, so there is no sampling error.'] : [],
    table: { title: 'Margin of error by confidence level', columns: ['Confidence', 'z', 'Margin of error'], rows },
  };
}
