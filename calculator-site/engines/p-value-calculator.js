// P-value calculator: from a z, t (df), chi-square (df) or F (df1, df2) statistic, left-, right- and two-tailed, using the
// regularized incomplete beta and gamma functions. Pure ES module, no imports.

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
const blank = (summary) => ({ headline: { label: 'P-value', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary, notes: [] });
const MAX_DF = 1e7;
const DISTS = { z: 'Normal (z)', t: 'Student t', chi2: 'Chi-square', f: 'F' };

export const META = {
  id: 'p-value-calculator',
  category: 'math',
  title: 'P-Value Calculator (z, t, Chi-Square and F)',
  short: 'P-value',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Get the left, right and two-tailed p-value for a z, t, chi-square or F test statistic with its degrees of freedom, accurate to many digits.',
  checked: '2026-12-31',
  sources: [
    { label: 'NIST/SEMATECH e-Handbook, 1.3.6.7.1 Standard normal table', url: 'https://itl.nist.gov/div898/handbook/eda/section3/eda3671.htm' },
    { label: 'NIST/SEMATECH e-Handbook, 1.3.6.7.2 Critical values of the t distribution', url: 'https://itl.nist.gov/div898/handbook/eda/section3/eda3672.htm' },
    { label: 'NIST/SEMATECH e-Handbook, 1.3.6.7.3 Upper critical values of the F distribution', url: 'https://itl.nist.gov/div898/handbook/eda/section3/eda3673.htm' },
    { label: 'NIST/SEMATECH e-Handbook, 1.3.6.7.4 Critical values of the chi-square distribution', url: 'https://itl.nist.gov/div898/handbook/eda/section3/eda3674.htm' },
    { label: 'NIST Digital Library of Mathematical Functions 8.17 (incomplete beta function, symmetry 8.17.4)', url: 'https://dlmf.nist.gov/8.17' },
    { label: 'NIST Digital Library of Mathematical Functions 8.7 and 8.9 (series and continued fraction for incomplete gamma)', url: 'https://dlmf.nist.gov/8.9' },
    { label: 'GNU Scientific Library, specfunc/beta_inc.c (continued fraction for the incomplete beta function)', url: 'https://accserv.lepp.cornell.edu/svn/packages/gsl/specfunc/beta_inc.c' },
  ],
  assumptions: [
    'The test statistic follows the chosen distribution when the null hypothesis is true.',
    'Degrees of freedom may be fractions (as in Welch\'s t-test) but must be greater than zero.',
    'For chi-square and F tests the usual p-value is the right tail; the two-tailed figure doubles the smaller tail and is meant for tests of a variance.',
    `Degrees of freedom are limited to ${(MAX_DF).toLocaleString('en-US')}.`,
  ],
  method: [
    'z: right tail = ½ erfc(z / √2), left tail = ½ erfc(-z / √2).',
    't with ν df: P(|T| > |t|) = I_x(ν/2, ½) with x = ν / (ν + t²), the regularized incomplete beta function; each tail is half of that.',
    'Chi-square with k df: right tail = Q(k/2, x/2), the regularized upper incomplete gamma function.',
    'F with d1 and d2 df: right tail = I_x(d2/2, d1/2) with x = d2 / (d2 + d1 F).',
    'Two-tailed p = 2 × the smaller tail, capped at 1. The incomplete beta uses a continued fraction (as in GSL) and the incomplete gamma a series or continued fraction (DLMF 8.7, 8.9), both to about 15 digits.',
  ],
  faq: [
    { q: 'What is a p-value?', a: 'It is the chance of getting a test statistic at least as extreme as yours if the null hypothesis were true. A small p-value, such as below 0.05, means the data would be unusual under the null hypothesis.' },
    { q: 'One-tailed or two-tailed?', a: 'Use two-tailed when a difference in either direction matters, which is the usual choice for z and t tests. Use one tail only when you decided before seeing the data that only one direction counts. Chi-square and F tests are normally right-tailed.' },
    { q: 'Is p < 0.05 proof of an effect?', a: 'No. It means the result would be surprising if there were no effect, not that the effect is large or important, and about 1 in 20 true null hypotheses will still give p < 0.05 by chance.' },
    { q: 'Why does my table give only a range?', a: 'Printed tables list a few critical values, so they can only say that p lies between, say, 0.025 and 0.01. This calculator computes the exact tail area for your statistic and degrees of freedom.' },
  ],
  guide: 'A p-value turns a test statistic into a probability. Choose the distribution your test uses, type the statistic and its degrees of freedom, and the calculator gives the area in the left tail, the right tail and both tails together.\n\nFor a z-test, z = 1.96 gives a two-tailed p-value of 0.05. For a t-test the degrees of freedom matter: t = 2.228 with 10 degrees of freedom also gives a two-tailed p of about 0.05, because the t distribution has heavier tails than the normal. These match the critical values printed in the NIST tables.\n\nChi-square tests, such as goodness of fit and tests of independence, and F tests, such as ANOVA and comparing two variances, look at the right tail. A chi-square value of 3.841 with 1 degree of freedom has p ≈ 0.05, as does F = 3.326 with 5 and 10 degrees of freedom.\n\nThe tail areas come from the regularized incomplete beta function (for t and F) and incomplete gamma function (for chi-square), calculated with continued fractions to roughly fifteen significant digits, so very small p-values such as 1e-12 are still accurate. Compare the p-value with the significance level you chose before collecting the data, often 0.05.',
};

export const INPUTS = [
  { id: 'dist', label: 'Distribution', type: 'select', default: 'z', options: Object.entries(DISTS).map(([value, label]) => ({ value, label })) },
  { id: 'stat', label: 'Test statistic (z, t, χ² or F)', type: 'number', default: 1.96, step: 'any', allowZero: true, main: true },
  { id: 'df1', label: 'Degrees of freedom (t, χ²), or df1 for F', type: 'number', default: 10, min: 0, step: 'any', blank: true },
  { id: 'df2', label: 'df2 (F only)', type: 'number', default: 20, min: 0, step: 'any', blank: true },
  { id: 'tail', label: 'Tail', type: 'select', default: 'auto', options: [
    { value: 'auto', label: 'Usual choice (two-tailed for z and t, right for χ² and F)' },
    { value: 'two', label: 'Two-tailed' }, { value: 'right', label: 'Right-tailed (upper)' }, { value: 'left', label: 'Left-tailed (lower)' },
  ] },
];

export function calculate(v) {
  const dist = DISTS[v.dist] ? v.dist : 'z';
  const x = num(v.stat);
  if (!Number.isFinite(x)) return blank('Enter the test statistic.');
  const d1 = num(v.df1), d2 = num(v.df2);
  const needs1 = dist !== 'z', needs2 = dist === 'f';
  if (needs1 && !(d1 > 0)) return blank(dist === 'f' ? 'Enter df1, the numerator degrees of freedom (greater than 0).' : 'Enter the degrees of freedom (greater than 0).');
  if (needs2 && !(d2 > 0)) return blank('Enter df2, the denominator degrees of freedom (greater than 0).');
  if ((needs1 && d1 > MAX_DF) || (needs2 && d2 > MAX_DF)) return blank(`Degrees of freedom are limited to ${MAX_DF.toLocaleString('en-US')}; for that many the z distribution is a very close match.`);
  if ((dist === 'chi2' || dist === 'f') && x < 0) return blank(`A ${dist === 'f' ? 'F' : 'chi-square'} statistic cannot be negative.`);

  let left, right;
  if (dist === 'z') { left = normCdf(x); right = normSf(x); }
  else if (dist === 't') {
    const t2 = x * x, half = 0.5 * ibeta(d1 / (d1 + t2), d1 / 2, 0.5, t2 / (d1 + t2)); // P(T > |t|)
    right = x >= 0 ? half : 1 - half; left = x >= 0 ? 1 - half : half;
  } else if (dist === 'chi2') { const g = gammaPQ(d1 / 2, x / 2); left = x === 0 ? 0 : g.P; right = x === 0 ? 1 : g.Q; }
  else { left = fCdf(x, d1, d2); right = fSf(x, d1, d2); }
  const two = Math.min(1, 2 * Math.min(left, right));
  const tailSel = ['two', 'right', 'left'].includes(v.tail) ? v.tail : (dist === 'z' || dist === 't' ? 'two' : 'right');
  const p = tailSel === 'two' ? two : tailSel === 'right' ? right : left;
  const dfTxt = dist === 't' || dist === 'chi2' ? ` with ${fmtN(d1)} df` : dist === 'f' ? ` with ${fmtN(d1)} and ${fmtN(d2)} df` : '';
  const sym = { z: 'z', t: 't', chi2: 'χ²', f: 'F' }[dist];
  const tailName = { two: 'two-tailed', right: 'right-tailed', left: 'left-tailed' }[tailSel];
  const sig = (a) => (p < a ? 'Yes' : 'No');
  const notes = [];
  if ((dist === 'chi2' || dist === 'f') && tailSel === 'two') notes.push('Two-tailed chi-square and F p-values double the smaller tail; most chi-square and F tests use the right tail only.');
  if ((dist === 'z' || dist === 't') && tailSel !== 'two') notes.push('A one-tailed p-value is only valid if you chose the direction before looking at the data.');
  if (p === 0) notes.push('The p-value is smaller than the smallest number the calculator can hold (about 1e-308).');
  return {
    headline: { label: `${tailName[0].toUpperCase()}${tailName.slice(1)} p-value`, amount: p, display: { text: fmtN(p, 6) } },
    gross: null,
    lines: [
      info('left', `Left tail P(${sym} ≤ ${fmtN(x, 8)})`, left),
      info('right', `Right tail P(${sym} ≥ ${fmtN(x, 8)})`, right),
      info('two', 'Two-tailed (2 × smaller tail)', two),
      { id: 'sig10', label: 'Significant at 10%?', amount: p < 0.1 ? 1 : 0, kind: 'info', text: sig(0.1) },
      { id: 'sig05', label: 'Significant at 5%?', amount: p < 0.05 ? 1 : 0, kind: 'info', text: sig(0.05) },
      { id: 'sig01', label: 'Significant at 1%?', amount: p < 0.01 ? 1 : 0, kind: 'info', text: sig(0.01) },
    ],
    summary: `For ${sym} = ${fmtN(x, 8)}${dfTxt} (${DISTS[dist]} distribution), the ${tailName} p-value is ${fmtN(p, 8)}, which is ${p < 0.05 ? 'below' : 'not below'} 0.05.`,
    notes,
  };
}
