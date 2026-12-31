// Percentile calculator: the pth percentile of a list by the Excel PERCENTILE.INC linear method (NIST/Hyndman–Fan R7), by the
// nearest-rank method and by NIST's (N + 1)p method, and the percentile rank of a value (Excel PERCENTRANK.INC and the
// textbook (below + half of equal) / N formula). Pure ES module, no imports.

const MAX_VALUES = 100000;
const txt = (id, label, text) => ({ id, label, amount: 0, kind: 'info', text: String(text) });
const fmtN = (x, sig = 10) => {
  if (!Number.isFinite(x)) return '–';
  if (x === 0) return '0';
  const a = Math.abs(x);
  if (a < 1e-6 || a >= 1e15) return x.toExponential(Math.max(0, sig - 4)).replace(/\.?0+e/, 'e');
  return new Intl.NumberFormat('en-US', { maximumSignificantDigits: sig }).format(x);
};
const pct = (x) => `${fmtN(x * 100, 6)}%`;
const blank = (label, summary) => ({ headline: { label, amount: 0, display: { text: '–' } }, gross: null, lines: [], summary, notes: [] });
const ordinal = (k) => { const n = Math.round(k); const t = n % 100; const m = n % 10; return t >= 11 && t <= 13 ? 'th' : m === 1 ? 'st' : m === 2 ? 'nd' : m === 3 ? 'rd' : 'th'; };
const pName = (p) => (Number.isInteger(p) ? `${p}${ordinal(p)} percentile` : `${fmtN(p, 8)}th percentile`);
// Snap values a hair away from a whole number (floating-point noise such as 0.3 × 10 = 3.0000000000000004).
const snap = (x) => (Math.abs(x - Math.round(x)) < 1e-9 ? Math.round(x) : x);

export function parseList(s) {
  const tokens = String(s ?? '').split(/[\s,;]+/).filter(Boolean);
  const values = []; const bad = [];
  for (const tk of tokens) {
    const x = /^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(tk) ? Number(tk) : NaN;
    if (Number.isFinite(x)) values.push(x); else bad.push(tk);
    if (values.length > MAX_VALUES) break;
  }
  const capped = values.length > MAX_VALUES; if (capped) values.length = MAX_VALUES;
  return { values, bad, capped };
}
// Excel PERCENTILE.INC / R7: h = (N − 1)p + 1 (1-based), interpolate between the neighbours. p in [0, 1].
export function percentileInc(sorted, p) {
  const n = sorted.length; const h = snap((n - 1) * p + 1);
  const k = Math.floor(h); const d = h - k;
  if (k >= n) return { value: sorted[n - 1], h, k, d: 0 };
  return { value: sorted[k - 1] + d * (sorted[k] - sorted[k - 1]), h, k, d };
}
// Nearest rank: the smallest value with at least p of the data at or below it; rank = ceil(pN), at least 1.
export function nearestRank(sorted, p) { const n = sorted.length; const r = Math.max(1, Math.ceil(snap(p * n))); return { value: sorted[r - 1], rank: r }; }
// NIST e-Handbook: p(N + 1) = k + d; k = 0 -> Y1, k >= N -> YN, else Y[k] + d(Y[k+1] − Y[k]).
export function percentileNist(sorted, p) {
  const n = sorted.length; const h = snap(p * (n + 1)); const k = Math.floor(h); const d = h - k;
  if (k < 1) return { value: sorted[0], h, clamped: true };
  if (k >= n) return { value: sorted[n - 1], h, clamped: true };
  return { value: sorted[k - 1] + d * (sorted[k] - sorted[k - 1]), h, clamped: false };
}
const countBelow = (sorted, x) => { let lo = 0, hi = sorted.length; while (lo < hi) { const m = (lo + hi) >> 1; if (sorted[m] < x) lo = m + 1; else hi = m; } return lo; };
const countAtOrBelow = (sorted, x) => { let lo = 0, hi = sorted.length; while (lo < hi) { const m = (lo + hi) >> 1; if (sorted[m] <= x) lo = m + 1; else hi = m; } return lo; };
// Excel PERCENTRANK.INC (full precision): matched x -> (count below x) / (N − 1); otherwise linear between neighbours.
export function percentRankInc(sorted, x) {
  const n = sorted.length;
  if (n < 2 || x < sorted[0] || x > sorted[n - 1]) return null;
  const B = countBelow(sorted, x);
  if (sorted[B] === x) return B / (n - 1);
  const lo = sorted[B - 1]; const hi = sorted[B];
  const rl = countBelow(sorted, lo) / (n - 1); const ru = B / (n - 1); // count below hi is B
  return rl + (x - lo) / (hi - lo) * (ru - rl);
}
const trunc3 = (r) => Math.floor(r * 1000 + 1e-9) / 1000;

export const META = {
  id: 'percentile-calculator',
  category: 'math',
  title: 'Percentile Calculator: Percentile of a List and Percentile Rank',
  short: 'Percentiles',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Find the pth percentile of a list by Excel’s PERCENTILE.INC method and by nearest rank, or the percentile rank of a value, with the working shown.',
  checked: '2026-12-31',
  sources: [
    { label: 'Microsoft Support: PERCENTILE.INC function (example: 30th percentile of 1, 3, 2, 4 is 1.9)', url: 'https://support.microsoft.com/office/percentile-inc-function-680f9539-45eb-410b-9a5e-c1355e5fe2ed' },
    { label: 'Microsoft Support: PERCENTRANK.INC function (examples 0.333, 0.555, 0.666, 0.583)', url: 'https://support.microsoft.com/en-us/Excel/functions/percentrank-inc-function' },
    { label: 'NIST/SEMATECH e-Handbook of Statistical Methods, 7.2.6.2 Percentiles ((N + 1)p method and the R7 method Excel uses)', url: 'https://www.itl.nist.gov/div898/handbook/prc/section2/prc262.htm' },
    { label: 'Wikipedia: Percentile (nearest-rank definition)', url: 'https://en.wikipedia.org/wiki/Percentile' },
    { label: 'Wikipedia: Percentile rank (scores below plus half the scores equal, over N)', url: 'https://en.wikipedia.org/wiki/Percentile_rank' },
  ],
  assumptions: [
    'Numbers can be separated by commas, spaces, semicolons or new lines, so do not type thousands separators.',
    `Lists are limited to ${MAX_VALUES.toLocaleString('en-US')} numbers; the sorted list is shown in the steps when it has 12 values or fewer.`,
    'The percentile p is entered from 0 to 100 (Excel’s k is p ÷ 100).',
    'Excel’s PERCENTRANK.INC is shown at full precision and also cut to 3 decimals as Excel shows it by default; it is only defined for values between the smallest and largest in the list.',
  ],
  method: [
    'Sort the list from smallest to largest: Y1 ≤ Y2 ≤ … ≤ YN.',
    'Excel PERCENTILE.INC (linear, R7): position h = (N − 1) × p/100 + 1; take Y at the whole part of h and move the fraction of h toward the next value.',
    'Nearest rank: rank = p/100 × N rounded up (at least 1); the percentile is the value at that rank, so it is always one of your numbers.',
    'NIST (N + 1)p method: position = p/100 × (N + 1), interpolated the same way, using Y1 or YN when the position falls outside the list.',
    'Percentile rank of x: (number below x + half the number equal to x) ÷ N × 100; Excel PERCENTRANK.INC = number below x ÷ (N − 1), interpolated between list values.',
  ],
  faq: [
    { q: 'Why do different calculators give different percentiles?', a: 'There is no single agreed formula. Excel’s PERCENTILE.INC interpolates between values using (N − 1)p + 1, the nearest-rank method always picks a value from the list, and NIST’s handbook uses (N + 1)p. For large lists the answers are close; for short lists they can differ a lot, so say which method you used.' },
    { q: 'What is the difference between a percentile and a percentile rank?', a: 'A percentile is a value: the 90th percentile of test scores might be 82 points. A percentile rank goes the other way: a score of 82 has a percentile rank of about 90, meaning about 90% of scores are below it.' },
    { q: 'Is the 50th percentile the median?', a: 'With Excel’s PERCENTILE.INC and NIST’s method, yes: both give the usual median. The nearest-rank method gives the lower of the two middle values when the list has an even count.' },
    { q: 'What do PERCENTILE.EXC and PERCENTILE.INC mean in Excel?', a: 'INC (inclusive) lets p run from 0 to 100 and treats the smallest and largest values as the 0th and 100th percentiles. EXC (exclusive) uses (N + 1)p like the NIST handbook and gives an error near the ends instead of clamping.' },
  ],
  guide: 'A percentile tells you where a value sits in a group. The 90th percentile is the value that about 90% of the data falls at or below, the 25th and 75th percentiles are the quartiles, and the 50th percentile is the median. Percentiles are used for test scores, children’s growth charts, salaries, website response times and anywhere a plain average would hide the spread.\n\nFor a list of numbers there are several standard ways to work a percentile out. This calculator names each one. The headline uses Excel’s PERCENTILE.INC by default, which most spreadsheets and statistics packages also use (NIST calls it method R7). It finds the position (N − 1) × p + 1 in the sorted list and interpolates between neighbouring values, so the 30th percentile of 1, 2, 3 and 4 is 1.9. The nearest-rank method instead rounds p × N up to a whole rank and reports that value from the list; it is simple, never invents a number that is not in the data, and is common in school textbooks. NIST’s own handbook uses the position (N + 1) × p, which matches Excel’s PERCENTILE.EXC.\n\nThe second mode works backwards and gives the percentile rank of a value you choose. The textbook formula counts the values below it, adds half of those equal to it, and divides by the count. Excel’s PERCENTRANK.INC counts the values below and divides by N − 1 instead, interpolating between list values; Excel cuts its answer to three decimals, so 5/9 shows as 0.555.\n\nShort lists give rough percentiles whichever method you use, so with only a handful of numbers treat the answer as a guide.',
};

const FIND = [{ value: 'percentile', label: 'The pth percentile of the list' }, { value: 'rank', label: 'The percentile rank of a value' }];
const METHODS = [{ value: 'inc', label: 'Excel PERCENTILE.INC (linear interpolation)' }, { value: 'nearest', label: 'Nearest rank' }, { value: 'nist', label: 'NIST (N + 1)p / PERCENTILE.EXC' }];
const RANKS = [{ value: 'excel', label: 'Excel PERCENTRANK.INC' }, { value: 'mid', label: 'Below + half of equal, over N' }];
export const INPUTS = [
  { id: 'data', label: 'Your numbers', type: 'text', default: '1, 3, 2, 4', placeholder: 'e.g. 12, 15, 9, 22, 18', main: true },
  { id: 'find', label: 'What do you want to find?', type: 'select', default: 'percentile', options: FIND },
  { id: 'p', label: 'Percentile p (0 to 100)', type: 'number', default: 90, min: 0, max: 100, step: 'any', blank: true, allowZero: true },
  { id: 'x', label: 'Value to rank', type: 'text', default: '3', placeholder: 'e.g. 18' },
  { id: 'method', label: 'Percentile method', type: 'select', default: 'inc', options: METHODS, advanced: true },
  { id: 'rankMethod', label: 'Percentile rank method', type: 'select', default: 'excel', options: RANKS, advanced: true },
];

export function calculate(v) {
  const { values, bad, capped } = parseList(v.data);
  const find = v.find === 'rank' ? 'rank' : 'percentile';
  const hl = find === 'rank' ? 'Percentile rank' : 'Percentile';
  if (bad.length) return blank(hl, `“${String(bad[0]).slice(0, 20)}” is not a number. Separate numbers with commas or spaces, without thousands separators.`);
  if (!values.length) return blank(hl, 'Enter a list of numbers.');
  const sorted = values.slice().sort((a, b) => a - b); const n = sorted.length;
  const notes = capped ? [`Only the first ${MAX_VALUES.toLocaleString('en-US')} numbers were used.`] : [];
  return find === 'rank' ? rank(v, sorted, n, notes) : percentile(v, sorted, n, notes);
}

function percentile(v, sorted, n, notes) {
  const pRaw = v.p;
  if (pRaw === '' || pRaw === null || pRaw === undefined || !Number.isFinite(Number(pRaw))) return blank('Percentile', 'Enter the percentile p, from 0 to 100.');
  const p = Number(pRaw);
  if (p < 0 || p > 100) return blank('Percentile', 'The percentile p must be from 0 to 100.');
  const method = METHODS.some((m) => m.value === v.method) ? v.method : 'inc';
  const P = p / 100;
  const inc = percentileInc(sorted, P); const nr = nearestRank(sorted, P); const ni = percentileNist(sorted, P);
  const val = method === 'nearest' ? nr.value : method === 'nist' ? ni.value : inc.value;
  const mName = METHODS.find((m) => m.value === method).label;
  const lines = [
    { id: 'inc', label: 'Excel PERCENTILE.INC', amount: inc.value, kind: 'info', text: fmtN(inc.value) },
    { id: 'nearest', label: 'Nearest rank', amount: nr.value, kind: 'info', text: `${fmtN(nr.value)} (rank ${nr.rank})` },
    { id: 'nist', label: 'NIST (N + 1)p', amount: ni.value, kind: 'info', text: fmtN(ni.value) },
    txt('n', 'Count N', n), txt('minmax', 'Smallest – largest', `${fmtN(sorted[0])} – ${fmtN(sorted[n - 1])}`),
  ];
  if (ni.clamped && n > 1) notes.push(`For the NIST method the position ${fmtN(ni.h)} is outside 1 to ${n}, so the ${ni.h < 1 ? 'smallest' : 'largest'} value is used (Excel PERCENTILE.EXC would give an error here).`);
  if (n < 5) notes.push('With so few numbers the methods can differ a lot; treat the answer as rough.');
  const steps = [['Sort', n <= 12 ? sorted.map((y) => fmtN(y)).join(', ') : `${n} values from ${fmtN(sorted[0])} to ${fmtN(sorted[n - 1])}`]];
  if (method === 'inc') {
    steps.push(['Position', `h = (N − 1) × p + 1 = (${n} − 1) × ${fmtN(P)} + 1 = ${fmtN(inc.h)}`]);
    if (inc.d > 0) steps.push(['Interpolate', `Y${inc.k} + ${fmtN(inc.d)} × (Y${inc.k + 1} − Y${inc.k}) = ${fmtN(sorted[inc.k - 1])} + ${fmtN(inc.d)} × (${fmtN(sorted[inc.k])} − ${fmtN(sorted[inc.k - 1])}) = ${fmtN(inc.value)}`]);
    else steps.push(['Read off', `h is a whole number, so the answer is Y${Math.min(inc.k, n)} = ${fmtN(inc.value)}`]);
  } else if (method === 'nearest') {
    steps.push(['Rank', `p × N = ${fmtN(P)} × ${n} = ${fmtN(P * n)}, rounded up = ${nr.rank}`], ['Read off', `Y${nr.rank} = ${fmtN(nr.value)}`]);
  } else {
    steps.push(['Position', `p × (N + 1) = ${fmtN(P)} × ${n + 1} = ${fmtN(ni.h)}`], ['Answer', ni.clamped ? `Outside the list, so ${fmtN(ni.value)}` : fmtN(ni.value)]);
  }
  return { headline: { label: `${pName(p)} (${method === 'inc' ? 'PERCENTILE.INC' : method === 'nearest' ? 'nearest rank' : 'NIST'})`, amount: val, display: { text: fmtN(val) } }, gross: null, lines,
    summary: `The ${pName(p)} of your ${n} numbers is ${fmtN(val)} by the ${mName} method${method !== 'nearest' ? `; the nearest-rank method gives ${fmtN(nr.value)}` : `; Excel’s PERCENTILE.INC gives ${fmtN(inc.value)}`}.`,
    notes, table: { title: 'Steps', columns: ['Step', 'Working'], rows: steps } };
}

function rank(v, sorted, n, notes) {
  const xs = String(v.x ?? '').trim();
  if (!xs) return blank('Percentile rank', 'Enter the value you want the percentile rank of.');
  if (!/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(xs.replace(/,/g, ''))) return blank('Percentile rank', `“${xs.slice(0, 20)}” is not a number.`);
  const x = Number(xs.replace(/,/g, ''));
  const B = countBelow(sorted, x); const E = countAtOrBelow(sorted, x) - B;
  const mid = (B + 0.5 * E) / n;
  const ex = percentRankInc(sorted, x);
  const method = v.rankMethod === 'mid' ? 'mid' : 'excel';
  const useMid = method === 'mid' || ex === null;
  const head = useMid ? mid : ex;
  if (method === 'excel' && ex === null) notes.push(n < 2 ? 'Excel’s PERCENTRANK.INC needs at least 2 numbers, so the textbook formula is shown.' : `Excel’s PERCENTRANK.INC is only defined from ${fmtN(sorted[0])} to ${fmtN(sorted[n - 1])} (it returns #N/A outside), so the textbook formula is shown.`);
  const lines = [
    { id: 'excel', label: 'Excel PERCENTRANK.INC', amount: ex ?? 0, kind: 'info', text: ex === null ? 'Not defined (#N/A)' : `${fmtN(ex, 10)} (Excel shows ${trunc3(ex).toFixed(3)})` },
    { id: 'mid', label: 'Below + half of equal, over N', amount: mid, kind: 'info', text: pct(mid) },
    txt('below', 'Values below', `${B} of ${n} (${pct(B / n)})`),
    txt('equal', 'Values equal', String(E)),
    txt('atorbelow', 'Values at or below', `${B + E} of ${n} (${pct((B + E) / n)})`),
  ];
  const steps = [['Count', `${B} value${B === 1 ? '' : 's'} below ${fmtN(x)}, ${E} equal, N = ${n}`]];
  if (useMid) steps.push(['Textbook rank', `(${B} + ½ × ${E}) ÷ ${n} × 100 = ${pct(mid)}`]);
  else if (E > 0) steps.push(['PERCENTRANK.INC', `${B} ÷ (${n} − 1) = ${fmtN(ex, 10)}`]);
  else steps.push(['PERCENTRANK.INC', `Between list values ${fmtN(sorted[B - 1])} and ${fmtN(sorted[B])}: interpolate their ranks to ${fmtN(ex, 10)}`]);
  return { headline: { label: `Percentile rank of ${fmtN(x)} (${useMid ? 'below + half of equal' : 'PERCENTRANK.INC'})`, amount: head * 100, display: { amount: head * 100, unit: '%', digits: 2 } }, gross: null, lines,
    summary: `${fmtN(x)} has a percentile rank of ${pct(head)} in your ${n} numbers (${useMid ? 'values below plus half of those equal, divided by N' : 'Excel PERCENTRANK.INC'}); ${pct(B / n)} of the values are below it.`,
    notes, table: { title: 'Steps', columns: ['Step', 'Working'], rows: steps } };
}
