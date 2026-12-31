// Confidence interval calculator: for a mean (z with a known population SD, or t with n - 1 degrees of freedom from a
// sample SD) and for a proportion (Wald and Wilson score intervals), at 80, 90, 95, 98 or 99% confidence.
// Pure ES module, no imports.

// ---- Special functions (shared block; copied into each engine that needs it) ----
const SQRT2 = Math.SQRT2, SQRT2PI = Math.sqrt(2 * Math.PI);
// log-gamma: upward shift to x >= 10, then the Stirling series (DLMF 5.11.1). Accurate to about 1e-15.
const LN_SQRT_2PI = 0.5 * Math.log(2 * Math.PI);
function stirlingCorr(x) { // the series part of DLMF 5.11.1, for x >= 10
  const z = 1 / (x * x);
  return (1 / 12 - z * (1 / 360 - z * (1 / 1260 - z * (1 / 1680 - z * (1 / 1188 - z * (691 / 360360 - z / 156)))))) / x;
}
function lgamma(x) {
  if (!(x > 0)) return NaN;
  let shift = 0;
  while (x < 10) { shift += Math.log(x); x += 1; }
  return (x - 0.5) * Math.log(x) - x + LN_SQRT_2PI + stirlingCorr(x) - shift;
}
// log of the beta function B(a, b), arranged so large arguments do not lose digits to cancellation.
function lbeta(a, b) {
  const p = Math.min(a, b), q = Math.max(a, b);
  if (q < 10) return lgamma(p) + lgamma(q) - lgamma(p + q);
  const r = p / (p + q);
  if (p >= 10) return -0.5 * Math.log(q) + LN_SQRT_2PI + stirlingCorr(p) + stirlingCorr(q) - stirlingCorr(p + q) + (p - 0.5) * Math.log(r) + q * Math.log1p(-r);
  return lgamma(p) + stirlingCorr(q) - stirlingCorr(p + q) + p - p * Math.log(p + q) + (q - 0.5) * Math.log1p(-r);
}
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
// Regularized incomplete beta I_x(a, b), with y = 1 - x passed in for accuracy (continued fraction as in GSL beta_inc.c; symmetry DLMF 8.17.4).
function betacf(x, a, b) {
  const tiny = 1e-300; let c = 1, d = 1 - (a + b) * x / (a + 1); d = Math.abs(d) < tiny ? tiny : d; d = 1 / d; let h = d;
  for (let m = 1; m <= 20000; m++) {
    const m2 = 2 * m;
    let aa = m * (b - m) * x / ((a + m2 - 1) * (a + m2));
    d = 1 + aa * d; d = Math.abs(d) < tiny ? tiny : d; c = 1 + aa / c; c = Math.abs(c) < tiny ? tiny : c; d = 1 / d; h *= d * c;
    aa = -(a + m) * (a + b + m) * x / ((a + m2) * (a + m2 + 1));
    d = 1 + aa * d; d = Math.abs(d) < tiny ? tiny : d; c = 1 + aa / c; c = Math.abs(c) < tiny ? tiny : c; d = 1 / d;
    const del = d * c; h *= del; if (Math.abs(del - 1) < 3e-16) break;
  }
  return h;
}
function ibeta(x, a, b, y = 1 - x) {
  if (x <= 0) return 0; if (y <= 0) return 1;
  const lx = x > 0.5 ? Math.log1p(-y) : Math.log(x), ly = y > 0.5 ? Math.log1p(-x) : Math.log(y);
  const lfront = a * lx + b * ly - lbeta(a, b);
  if (x < (a + 1) / (a + b + 2)) return Math.exp(lfront) * betacf(x, a, b) / a;
  return 1 - Math.exp(lfront) * betacf(y, b, a) / b;
}
// Upper-tail version 1 - I_x(a, b) without cancellation: equals I_y(b, a).
const ibetaUpper = (x, a, b, y = 1 - x) => ibeta(y, b, a, x);
// Regularized incomplete gamma P(a, x) and Q(a, x) = 1 - P (series and continued fraction, DLMF 8.7.1 and 8.9.2).
function gammaPQ(a, x) {
  if (x <= 0) return { P: 0, Q: 1 };
  // log of x^a e^-x / Γ(a); for a >= 10 written as a(log1p(d) - d) + ... to avoid cancelling large terms.
  const lfront = a >= 10 ? a * (Math.log1p((x - a) / a) - (x - a) / a) + 0.5 * Math.log(a) - LN_SQRT_2PI - stirlingCorr(a)
    : a * Math.log(x) - x - lgamma(a);
  if (x < a + 1) {
    let ap = a, del = 1 / a, s = del;
    for (let n = 1; n < 100000; n++) { ap += 1; del *= x / ap; s += del; if (Math.abs(del) < Math.abs(s) * 1e-16) break; }
    const P = s * Math.exp(lfront); return { P, Q: 1 - P };
  }
  const tiny = 1e-300; let b = x + 1 - a, c = 1 / tiny, d = 1 / b, h = d;
  for (let i = 1; i < 100000; i++) {
    const an = -i * (i - a); b += 2; d = an * d + b; d = Math.abs(d) < tiny ? tiny : d; c = b + an / c; c = Math.abs(c) < tiny ? tiny : c; d = 1 / d;
    const del = d * c; h *= del; if (Math.abs(del - 1) < 1e-16) break;
  }
  const Q = Math.exp(lfront) * h; return { P: 1 - Q, Q };
}
// Student t upper tail P(T > t) for df > 0.
function tSf(t, df) {
  const t2 = t * t; const x = df / (df + t2), y = t2 / (df + t2);
  const tail = 0.5 * ibeta(x, df / 2, 0.5, y);
  return t >= 0 ? tail : 1 - tail;
}
const tPdf = (t, df) => Math.exp(lgamma((df + 1) / 2) - lgamma(df / 2) - 0.5 * Math.log(df * Math.PI) - (df + 1) / 2 * Math.log1p(t * t / df));
// Inverse: t such that P(T > t) = q (0 < q < 1), by bracketing and bisection to full precision.
function tInvUpper(q, df) {
  if (q === 0.5) return 0;
  if (q > 0.5) return -tInvUpper(1 - q, df);
  let lo = 0, hi = 1; while (tSf(hi, df) > q && hi < 1e300) { lo = hi; hi *= 2; }
  for (let i = 0; i < 300 && hi - lo > 1e-15 * hi; i++) { const mid = (lo + hi) / 2; if (tSf(mid, df) > q) lo = mid; else hi = mid; }
  return (lo + hi) / 2;
}
// Chi-square and F upper tails.
const chiSf = (x, k) => (x <= 0 ? 1 : gammaPQ(k / 2, x / 2).Q);
const chiCdf = (x, k) => (x <= 0 ? 0 : gammaPQ(k / 2, x / 2).P);
function fSf(f, d1, d2) { if (f <= 0) return 1; const den = d2 + d1 * f; return ibeta(d2 / den, d2 / 2, d1 / 2, d1 * f / den); }
function fCdf(f, d1, d2) { if (f <= 0) return 0; const den = d2 + d1 * f; return ibeta(d1 * f / den, d1 / 2, d2 / 2, d2 / den); }
// ---- end shared block ----

const fmtN = (x, sig = 10) => {
  if (!Number.isFinite(x)) return '–';
  if (x === 0) return '0';
  const a = Math.abs(x);
  if (a < 1e-6 || a >= 1e15) return x.toExponential(Math.max(0, sig - 5)).replace(/\.?0+e/, 'e');
  return new Intl.NumberFormat('en-US', { maximumSignificantDigits: sig }).format(x);
};
const num = (x) => (x === '' || x == null ? NaN : Number(x));
const info = (id, label, amount, text) => ({ id, label, amount: Number.isFinite(amount) ? amount : 0, kind: 'info', text: text ?? fmtN(amount) });
const blank = (summary) => ({ headline: { label: 'Confidence interval', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary, notes: [] });
const LEVELS = ['80', '90', '95', '98', '99'];

export const META = {
  id: 'confidence-interval-calculator',
  category: 'math',
  title: 'Confidence Interval Calculator (Mean and Proportion)',
  short: 'Confidence interval',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Confidence interval for a mean (z or t) or a proportion (Wald and Wilson) at 80, 90, 95, 98 or 99%, with the margin of error and critical value.',
  checked: '2026-12-31',
  sources: [
    { label: 'NIST/SEMATECH e-Handbook, 1.3.5.2 Confidence Limits for the Mean (formula and worked example)', url: 'https://www.itl.nist.gov/div898/handbook/eda/section3/eda352.htm' },
    { label: 'NIST/SEMATECH e-Handbook, 7.2.4.1 Confidence intervals for a proportion (normal approximation and Wilson)', url: 'https://itl.nist.gov/div898/handbook/prc/section2/prc241.htm' },
    { label: 'NIST/SEMATECH e-Handbook, 1.3.6.7.2 Critical Values of the Student\'s t Distribution', url: 'https://itl.nist.gov/div898/handbook/eda/section3/eda3672.htm' },
    { label: 'NIST/SEMATECH e-Handbook, 1.3.6.7.1 Standard normal table and critical values', url: 'https://itl.nist.gov/div898/handbook/eda/section3/eda3671.htm' },
    { label: 'GNU Scientific Library, specfunc/beta_inc.c (continued fraction for the incomplete beta function behind the t distribution)', url: 'https://accserv.lepp.cornell.edu/svn/packages/gsl/specfunc/beta_inc.c' },
  ],
  assumptions: [
    'The sample is a simple random sample and observations are independent.',
    'For a mean, the data are roughly normal or the sample is large enough for the central limit theorem; the t interval uses n - 1 degrees of freedom.',
    'For a proportion, the Wald interval uses the normal approximation; the Wilson score interval is more reliable for small samples or proportions near 0 or 1.',
    'Critical values are calculated exactly (not read from a rounded table), so they may differ from a printed table in the fourth decimal.',
  ],
  method: [
    'Mean with known σ: x̄ ± z × σ / √n, where z is the two-sided normal critical value (1.959964 for 95%).',
    'Mean with sample s: x̄ ± t × s / √n, where t has n - 1 degrees of freedom (2.228 for 95% and n = 11).',
    'Proportion, Wald: p̂ ± z × √(p̂(1 - p̂) / n), with p̂ = successes / n.',
    'Proportion, Wilson: [p̂ + z²/(2n) ± z √(p̂(1 - p̂)/n + z²/(4n²))] / (1 + z²/n).',
  ],
  faq: [
    { q: 'What does a 95% confidence interval mean?', a: 'If you repeated the sampling many times and built an interval each time, about 95% of those intervals would contain the true value. It does not mean there is a 95% chance that this one interval contains it; the true value is fixed.' },
    { q: 'Should I use z or t for a mean?', a: 'Use z only when the population standard deviation is genuinely known. When you estimate it from the sample, use t, which is wider for small samples and almost equal to z once n is in the hundreds.' },
    { q: 'Why use the Wilson interval for a proportion?', a: 'The simple Wald interval can be too narrow and can even stretch below 0 or above 1 when the sample is small or the proportion is near 0 or 1. The Wilson score interval keeps the right coverage much better and always stays between 0 and 1.' },
    { q: 'How do I make the interval narrower?', a: 'Take a bigger sample (the width shrinks with the square root of n, so four times the sample halves it), or accept a lower confidence level.' },
  ],
  guide: 'A confidence interval gives a range of plausible values for something you have estimated from a sample, such as an average or a percentage. It is the estimate plus and minus a margin of error, and the margin is a critical value times the standard error.\n\nFor a mean, the standard error is the standard deviation divided by the square root of the sample size. If the population standard deviation is known, the critical value comes from the normal distribution: 1.645 for 90%, 1.960 for 95% and 2.576 for 99%. If you only have the sample standard deviation, which is the usual case, the critical value comes from the t distribution with n - 1 degrees of freedom. With 11 observations and 95% confidence it is 2.228, noticeably wider than 1.960. The NIST handbook\'s example of 195 measurements with mean 9.261460 and standard deviation 0.022789 gives a 95% interval of 9.258242 to 9.264679.\n\nFor a proportion, enter the number of successes and the sample size. The calculator shows the classic Wald interval and the Wilson score interval. With 26 successes out of 200 (13%), the 95% Wald interval is about 8.3% to 17.7%, and the Wilson interval is about 9.0% to 18.4%; the NIST handbook prefers Wilson because it works well for almost any sample size and proportion and never gives an impossible limit.\n\nPick the type of interval, then enter the sample size and the other values that type needs.',
};

export const INPUTS = [
  { id: 'type', label: 'Interval for', type: 'select', default: 'mean_t', options: [
    { value: 'mean_t', label: 'A mean, sample SD (t)' },
    { value: 'mean_z', label: 'A mean, known population SD (z)' },
    { value: 'prop', label: 'A proportion (Wald and Wilson)' },
  ] },
  { id: 'n', label: 'Sample size n', type: 'number', default: 30, min: 1, step: 1, main: true },
  { id: 'mean', label: 'Sample mean x̄ (for a mean)', type: 'number', default: 50, step: 'any', blank: true },
  { id: 'sd', label: 'Standard deviation (for a mean)', type: 'number', default: 10, min: 0, step: 'any', blank: true },
  { id: 'successes', label: 'Number of successes (for a proportion)', type: 'number', default: 12, min: 0, step: 1, blank: true },
  { id: 'level', label: 'Confidence level', type: 'select', default: '95', options: LEVELS.map((l) => ({ value: l, label: `${l}%` })) },
  { id: 'method', label: 'Proportion method shown first', type: 'select', default: 'wilson', options: [{ value: 'wilson', label: 'Wilson score (recommended)' }, { value: 'wald', label: 'Wald (normal approximation)' }], advanced: true },
];

export function calculate(v) {
  const type = ['mean_t', 'mean_z', 'prop'].includes(v.type) ? v.type : 'mean_t';
  const level = LEVELS.includes(String(v.level)) ? Number(v.level) : 95;
  const alpha = 1 - level / 100;
  const n = num(v.n);
  if (!(Number.isFinite(n) && n > 0)) return blank('Enter the sample size to see the confidence interval.');
  if (!Number.isInteger(n)) return blank('The sample size must be a whole number.');
  const z = -normInv(alpha / 2);

  if (type === 'prop') {
    const x = num(v.successes);
    if (!Number.isFinite(x) || x < 0 || !Number.isInteger(x)) return blank('Enter the number of successes as a whole number from 0 up to the sample size.');
    if (x > n) return blank('The number of successes cannot be more than the sample size.');
    const p = x / n;
    const se = Math.sqrt(p * (1 - p) / n);
    const waldLo = p - z * se, waldHi = p + z * se;
    const den = 1 + z * z / n;
    const centre = (p + z * z / (2 * n)) / den;
    const half = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / den;
    const wLo = Math.max(0, centre - half), wHi = Math.min(1, centre + half);
    const useWald = v.method === 'wald';
    const lo = useWald ? waldLo : wLo, hi = useWald ? waldHi : wHi;
    const pc = (q) => `${fmtN(q * 100, 6)}%`;
    const notes = [];
    if (n * p < 10 || n * (1 - p) < 10) notes.push('With fewer than about 10 successes or 10 failures the Wald interval is unreliable; use the Wilson interval.');
    if (waldLo < 0 || waldHi > 1) notes.push('The Wald interval runs outside 0 to 100%, a sign that the normal approximation does not fit here.');
    return {
      headline: { label: `${level}% ${useWald ? 'Wald' : 'Wilson'} interval for the proportion`, amount: p, display: { text: `${pc(lo)} to ${pc(hi)}` } },
      gross: null,
      lines: [
        info('phat', 'Sample proportion p̂', p, `${fmtN(p)} (${pc(p)})`),
        info('wilson_lo', 'Wilson lower limit', wLo),
        info('wilson_hi', 'Wilson upper limit', wHi),
        info('wald_lo', 'Wald lower limit', waldLo),
        info('wald_hi', 'Wald upper limit', waldHi),
        info('margin', 'Wald margin of error (± z × SE)', z * se),
        info('se', 'Standard error √(p̂(1 - p̂)/n)', se),
        info('crit', `Critical value z (${level}%)`, z),
      ],
      summary: `p̂ = ${fmtN(x)} / ${fmtN(n)} = ${fmtN(p, 6)}. With z = ${fmtN(z, 7)}, the ${level}% Wilson interval is ${pc(wLo)} to ${pc(wHi)} and the Wald interval is ${pc(waldLo)} to ${pc(waldHi)} (${fmtN(p, 6)} ± ${fmtN(z * se, 6)}).`,
      notes,
    };
  }

  const mean = Number.isFinite(num(v.mean)) ? num(v.mean) : 0;
  const sd = num(v.sd);
  if (!(Number.isFinite(sd) && sd >= 0)) return blank('Enter the standard deviation (zero or more).');
  const useT = type === 'mean_t';
  if (useT && n < 2) return blank('A t interval needs a sample size of at least 2 (it has n - 1 degrees of freedom).');
  const df = n - 1;
  const huge = useT && df > 1e7; // t and z agree to about 7 digits here, and the t routine loses accuracy
  const crit = useT && !huge ? tInvUpper(alpha / 2, df) : z;
  const se = sd / Math.sqrt(n);
  const moe = crit * se;
  const lo = mean - moe, hi = mean + moe;
  const notes = [];
  if (huge) notes.push('With more than 10 million degrees of freedom the normal value z is used for t; they agree to about 7 digits.');
  else if (useT && n >= 30) notes.push(`With ${fmtN(df)} degrees of freedom t = ${fmtN(crit, 6)} is close to the normal value z = ${fmtN(z, 6)}.`);
  if (sd === 0) notes.push('A standard deviation of 0 gives an interval of zero width.');
  return {
    headline: { label: `${level}% confidence interval for the mean`, amount: mean, display: { text: `${fmtN(lo, 8)} to ${fmtN(hi, 8)}` } },
    gross: null,
    lines: [
      info('lower', 'Lower limit', lo),
      info('upper', 'Upper limit', hi),
      info('mean', 'Sample mean', mean),
      info('margin', 'Margin of error', moe),
      info('se', `Standard error (${useT ? 's' : 'σ'} / √n)`, se),
      info('crit', useT ? `Critical value t (${level}%, ${fmtN(df)} df)` : `Critical value z (${level}%)`, crit),
    ],
    summary: `${fmtN(mean, 8)} ± ${fmtN(crit, 6)} × ${fmtN(sd, 8)} / √${fmtN(n)} = ${fmtN(mean, 8)} ± ${fmtN(moe, 6)}, so the ${level}% interval is ${fmtN(lo, 8)} to ${fmtN(hi, 8)}.`,
    notes,
  };
}
