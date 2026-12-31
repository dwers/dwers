// Z-score calculator: z from a value, mean and standard deviation; normal probabilities P(Z < z), P(Z > z) and between
// two z-scores; and the z-score for a percentile. Accurate normal CDF and inverse. Pure ES module, no imports.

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
const pctTxt = (p) => (p > 0 && p < 1e-6 ? `${fmtN(p * 100, 4)}%` : `${fmtN(p * 100, 6)}%`);
const num = (x) => (x === '' || x == null ? NaN : Number(x));
const info = (id, label, amount, text) => ({ id, label, amount: Number.isFinite(amount) ? amount : 0, kind: 'info', text: text ?? fmtN(amount) });
const blank = (label, summary) => ({ headline: { label, amount: 0, display: { text: '–' } }, gross: null, lines: [], summary, notes: [] });

export const META = {
  id: 'z-score-calculator',
  category: 'math',
  title: 'Z-Score Calculator (Normal Probability and Percentile)',
  short: 'Z-score',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Turn a value into a z-score, find P(Z < z), P(Z > z) or the area between two z-scores, or get the z-score for any percentile.',
  checked: '2026-12-31',
  sources: [
    { label: 'NIST/SEMATECH e-Handbook, 1.3.6.6.1 Normal Distribution', url: 'https://itl.nist.gov/div898/handbook/eda/section3/eda3661.htm' },
    { label: 'NIST/SEMATECH e-Handbook, 1.3.6.7.1 Cumulative Distribution Function of the Standard Normal Distribution (table, examples and critical values)', url: 'https://itl.nist.gov/div898/handbook/eda/section3/eda3671.htm' },
    { label: 'NIST Digital Library of Mathematical Functions 7.6 (series for erf)', url: 'https://dlmf.nist.gov/7.6' },
    { label: 'NIST Digital Library of Mathematical Functions 7.9 (continued fraction for erfc)', url: 'https://dlmf.nist.gov/7.9' },
  ],
  assumptions: [
    'The data are taken to follow a normal distribution; for other shapes the probabilities are only approximate.',
    'Probabilities are worked out to about 15 significant digits with the error function, not read from a printed table.',
    'For a z from a value, the mean and standard deviation you enter are treated as the true population values.',
  ],
  method: [
    'z = (x - mean) / standard deviation.',
    'P(Z < z) = ½ erfc(-z / √2) and P(Z > z) = ½ erfc(z / √2), using a series for small z and a continued fraction for large z.',
    'P(a < Z < b) = P(Z < b) - P(Z < a).',
    'For a percentile p, z is the value with P(Z < z) = p / 100, found with a rational first guess refined by Halley\'s method; the matching x = mean + z × SD.',
  ],
  faq: [
    { q: 'What does a z-score mean?', a: 'It is the number of standard deviations a value sits above (positive) or below (negative) the mean. A z of 1.5 is one and a half standard deviations above average.' },
    { q: 'What z-score is the 95th percentile?', a: 'About 1.645, so 95% of a normal distribution lies below z = 1.645. The middle 95% lies between -1.960 and +1.960.' },
    { q: 'Why does my table give a different number?', a: 'Many printed tables give the area from 0 to z instead of from minus infinity. Add 0.5 to such an entry for a positive z to get P(Z < z). Tables are also rounded to four or five decimals.' },
    { q: 'What is the two-tailed probability?', a: 'It is the chance of a value at least as far from the mean as yours in either direction, P(|Z| > |z|), which is twice the smaller tail. It is the two-tailed p-value of a z-test.' },
  ],
  guide: 'A z-score puts any value on a common scale. Subtract the mean and divide by the standard deviation, and the answer tells you how many standard deviations from average the value is. A test score of 85 in a class with mean 70 and standard deviation 10 has z = (85 - 70) / 10 = 1.5.\n\nOnce data are on that scale, the standard normal distribution gives probabilities. For z = 1.5, P(Z < 1.5) is about 0.9332, so the score beats roughly 93% of a normally distributed group, and P(Z > 1.5) is about 0.0668. The NIST handbook\'s example of a value below 1.53 gives 0.93699, and the area between -1 and 0.5 is about 0.5328.\n\nChoose what you want to work out. "Find z from a value" uses the value, mean and standard deviation. "Probabilities for a z-score" takes z directly. "Between two z-scores" gives the area between the first z and a second one. "z-score for a percentile" works backwards: type a percentile such as 97.5 and you get z = 1.959964, plus the matching raw value for the mean and standard deviation entered.\n\nAll probabilities are calculated with the error function to full double precision, so they agree with statistical software rather than with rounded printed tables.',
};

const MODES = [
  { value: 'x', label: 'Find z from a value x' },
  { value: 'z', label: 'Probabilities for a z-score' },
  { value: 'between', label: 'Probability between two z-scores' },
  { value: 'pct', label: 'z-score for a percentile' },
];
export const INPUTS = [
  { id: 'mode', label: 'Work out', type: 'select', default: 'x', options: MODES },
  { id: 'value', label: 'Value (x, z or percentile)', type: 'number', default: 85, step: 'any', allowZero: true, main: true, help: 'The raw value x, a z-score, the first z for "between", or a percentile from 0 to 100.' },
  { id: 'mean', label: 'Mean μ', type: 'number', default: 0, step: 'any', help: 'Used to find z from x, and to turn a percentile back into x.' },
  { id: 'sd', label: 'Standard deviation σ', type: 'number', default: 1, min: 0, step: 'any' },
  { id: 'z2', label: 'Second z-score (for "between")', type: 'number', default: 1, step: 'any', blank: true },
];

function probLines(z) {
  const lo = normCdf(z), hi = normSf(z);
  const az = Math.abs(z), two = 2 * normSf(az), mid = 1 - two;
  return {
    lo, hi, two, mid,
    lines: [
      info('lower', 'P(Z < z), area to the left', lo),
      info('upper', 'P(Z > z), area to the right', hi),
      info('central', `P(-${fmtN(az, 6)} < Z < ${fmtN(az, 6)})`, mid),
      info('two_tailed', 'Two-tailed P(|Z| > |z|)', two),
      info('percentile', 'Percentile (share below)', lo * 100, pctTxt(lo)),
    ],
  };
}

export function calculate(v) {
  const mode = MODES.some((m) => m.value === v.mode) ? v.mode : 'x';
  const val = num(v.value);
  const mu = Number.isFinite(num(v.mean)) ? num(v.mean) : 0;
  const sd = num(v.sd);
  if (!Number.isFinite(val)) return blank(mode === 'pct' ? 'z-score' : 'Result', 'Enter a number to see the result.');

  if (mode === 'pct') {
    if (!(val > 0 && val < 100)) return blank('z-score', 'Enter a percentile between 0 and 100 (not 0 or 100 themselves, which are minus and plus infinity).');
    const p = val / 100;
    const z = val > 50 ? -normInv(1 - p) : normInv(p);
    const lines = [info('z', 'z-score', z), info('lower', 'P(Z < z)', p), info('upper', 'P(Z > z)', 1 - p)];
    const sdOk = Number.isFinite(sd) && sd > 0;
    if (sdOk) lines.push(info('x', `Value x = μ + zσ (μ ${fmtN(mu, 8)}, σ ${fmtN(sd, 8)})`, mu + z * sd));
    return {
      headline: { label: `z-score for the ${fmtN(val, 8)}th percentile`, amount: z, display: { text: fmtN(z, 8) } },
      gross: null, lines,
      summary: `${fmtN(val, 8)}% of a normal distribution lies below z = ${fmtN(z, 8)}${sdOk && !(mu === 0 && sd === 1) ? `, which is x = ${fmtN(mu, 8)} + ${fmtN(z, 8)} × ${fmtN(sd, 8)} = ${fmtN(mu + z * sd, 8)}` : ''}.`,
      notes: [],
    };
  }

  if (mode === 'between') {
    const z2 = Number.isFinite(num(v.z2)) ? num(v.z2) : 0;
    const a = Math.min(val, z2), b = Math.max(val, z2);
    // Use the tail that keeps precision: both above 0 -> upper tails, both below -> lower tails.
    const p = a >= 0 ? normSf(a) - normSf(b) : b <= 0 ? normCdf(b) - normCdf(a) : 1 - normCdf(a) - normSf(b);
    return {
      headline: { label: `P(${fmtN(a, 6)} < Z < ${fmtN(b, 6)})`, amount: p, display: { text: fmtN(p, 8) } },
      gross: null,
      lines: [
        info('between', 'Area between', p),
        info('pct_between', 'As a percentage', p * 100, pctTxt(p)),
        info('cdf_a', `P(Z < ${fmtN(a, 6)})`, normCdf(a)),
        info('cdf_b', `P(Z < ${fmtN(b, 6)})`, normCdf(b)),
        info('outside', 'Area outside the two', 1 - p),
      ],
      summary: `P(${fmtN(a, 6)} < Z < ${fmtN(b, 6)}) = P(Z < ${fmtN(b, 6)}) - P(Z < ${fmtN(a, 6)}) = ${fmtN(normCdf(b), 8)} - ${fmtN(normCdf(a), 8)} = ${fmtN(p, 8)} (${pctTxt(p)}).`,
      notes: [],
    };
  }

  let z = val; const notes = [];
  if (mode === 'x') {
    if (!(Number.isFinite(sd) && sd > 0)) return blank('z-score', 'Enter a standard deviation greater than zero.');
    z = (val - mu) / sd;
  }
  const P = probLines(z);
  const lines = [info('z', 'z-score', z), ...P.lines];
  if (Math.abs(z) > 38) notes.push('This z is so extreme that the smaller tail is below the smallest number a computer can hold, so it shows as 0.');
  const step = mode === 'x' ? `z = (${fmtN(val, 8)} - ${fmtN(mu, 8)}) / ${fmtN(sd, 8)} = ${fmtN(z, 8)}. ` : '';
  return {
    headline: mode === 'x' ? { label: 'z-score', amount: z, display: { text: fmtN(z, 8) } } : { label: `P(Z < ${fmtN(z, 6)})`, amount: P.lo, display: { text: fmtN(P.lo, 8) } },
    gross: null, lines,
    summary: `${step}P(Z < ${fmtN(z, 6)}) = ${fmtN(P.lo, 8)} and P(Z > ${fmtN(z, 6)}) = ${fmtN(P.hi, 8)}, so about ${pctTxt(P.lo)} of a normal distribution lies below it.`,
    notes,
  };
}
