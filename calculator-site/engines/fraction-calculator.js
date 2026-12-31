// Fraction calculator: add, subtract, multiply or divide two fractions typed as text ('3/4', '-1 1/2', '5', '0.25').
// Exact BigInt fraction arithmetic. This file also exports the small exact-number toolkit (Q*) that the other math
// calculators on the site import, so every math page rounds and converts the same way. Pure ES module, no imports.

// ---------- exact rational toolkit (shared) ----------
const absB = (x) => (x < 0n ? -x : x);
export function gcdB(a, b) { a = absB(a); b = absB(b); while (b) { const t = a % b; a = b; b = t; } return a; }
export function q(n, d = 1n) {
  n = BigInt(n); d = BigInt(d);
  if (d === 0n) return null;
  if (d < 0n) { n = -n; d = -d; }
  const g = gcdB(n, d) || 1n;
  return { n: n / g, d: d / g };
}
export const Q0 = { n: 0n, d: 1n };
export const Q1 = { n: 1n, d: 1n };
export const qadd = (a, b) => q(a.n * b.d + b.n * a.d, a.d * b.d);
export const qsub = (a, b) => q(a.n * b.d - b.n * a.d, a.d * b.d);
export const qmul = (a, b) => q(a.n * b.n, a.d * b.d);
export const qdiv = (a, b) => (b.n === 0n ? null : q(a.n * b.d, a.d * b.n));
export const qneg = (a) => ({ n: -a.n, d: a.d });
export const qabs = (a) => ({ n: absB(a.n), d: a.d });
export const qsign = (a) => (a.n > 0n ? 1 : a.n < 0n ? -1 : 0);
export const qcmp = (a, b) => { const x = a.n * b.d - b.n * a.d; return x > 0n ? 1 : x < 0n ? -1 : 0; };
export const qeq = (a, b) => a.n === b.n && a.d === b.d;
export const qIsInt = (a) => a.d === 1n;
export const pow10 = (k) => 10n ** BigInt(k);
export function qpow(a, k) { // integer power k (BigInt or number); null for 0 to a negative power
  k = BigInt(k);
  if (k < 0n) { if (a.n === 0n) return null; return q(a.d ** -k, a.n ** -k); }
  return { n: a.n ** k, d: a.d ** k };
}
export const qScale10 = (a, k) => (k >= 0 ? q(a.n * pow10(k), a.d) : q(a.n, a.d * pow10(-k)));
export const MAX_EXP = 10000; // largest power of ten accepted in typed numbers, so huge inputs cannot hang the page
export const MAX_LEN = 2000;  // longest typed number accepted

// Tidy a typed number: trim, unicode minus, drop thousands commas, spaces and underscores.
export const cleanNum = (s) => String(s ?? '').trim().replace(/[\u2212\u2013]/g, '-').replace(/[,_\s]/g, '').replace(/[×x]10\^/i, 'e');
const NUM_RE = /^([+-]?)(\d*)(?:\.(\d*?)(?:\((\d+)\))?)?(?:[eE]([+-]?\d+))?$/;
// Parse a decimal string: '12', '-3.25', '.5', '1.2e5', '6.02E-23', '0.(3)', '1.2(34)'. Returns { v } or { err }.
export function parseNum(raw) {
  const s = cleanNum(raw);
  if (s === '') return { err: 'empty' };
  if (s.length > MAX_LEN) return { err: `That number is longer than ${MAX_LEN} characters.` };
  const m = NUM_RE.exec(s);
  if (!m || (!m[2] && !m[3] && !m[4])) return { err: `"${String(raw).trim().slice(0, 40)}" is not a number.` };
  const [, sign, ip, fp = '', rp = '', ex = '0'] = m;
  const e = Number(ex);
  if (!Number.isSafeInteger(e) || Math.abs(e) > MAX_EXP) return { err: `Powers of ten beyond ±${MAX_EXP} are not supported.` };
  let v = q(BigInt(ip || '0') * pow10(fp.length) + BigInt(fp || '0'), pow10(fp.length));
  if (rp) v = qadd(v, q(BigInt(rp), (pow10(rp.length) - 1n) * pow10(fp.length)));
  v = qScale10(v, e);
  return { v: sign === '-' ? qneg(v) : v };
}
// A JS number (from a number box) to an exact fraction of the decimal the visitor typed.
export function qFromNumber(x) {
  if (typeof x === 'string') return parseNum(x).v || null;
  if (!Number.isFinite(x)) return null;
  return parseNum(String(x)).v || null;
}
// Parse a fraction: '3/4', '-3/4', '3/-4', '1 1/2', '-1 1/2', '5', '2.5', '1.5/2'. Returns { v } or { err }.
export function parseFrac(raw) {
  let s = String(raw ?? '').trim().replace(/[\u2212\u2013]/g, '-').replace(/[⁄∕÷]/g, '/').replace(/\s+/g, ' ').replace(/\s*\/\s*/g, '/');
  if (s === '') return { err: 'empty' };
  if (s.length > MAX_LEN) return { err: `That is longer than ${MAX_LEN} characters.` };
  let m = /^([+-]?)(\d+) (\d+)\/(\d+)$/.exec(s);
  if (m) {
    const den = BigInt(m[4]);
    if (den === 0n) return { err: 'The denominator cannot be 0.' };
    const v = q(BigInt(m[2]) * den + BigInt(m[3]), den);
    return { v: m[1] === '-' ? qneg(v) : v, mixed: true };
  }
  m = /^([^/]+)\/([^/]+)$/.exec(s);
  if (m) {
    const a = parseNum(m[1]); const b = parseNum(m[2]);
    if (a.err || b.err) return { err: `"${s.slice(0, 40)}" is not a fraction. Type it like 3/4, -1 1/2 or 5.` };
    if (b.v.n === 0n) return { err: 'The denominator cannot be 0.' };
    return { v: qdiv(a.v, b.v) };
  }
  const p = parseNum(s);
  if (p.err) return { err: p.err === 'empty' ? 'empty' : `"${s.slice(0, 40)}" is not a fraction. Type it like 3/4, -1 1/2 or 5.` };
  return p;
}

const floorDiv = (n, d) => { const t = n / d; return (n % d !== 0n && (n < 0n) !== (d < 0n)) ? t - 1n : t; };
// Round a fraction to a whole number. Modes: half-away (school rounding), half-up (ties toward +inf), half-down (ties toward -inf),
// half-zero (ties toward zero), half-even (banker's), ceil, floor, trunc (toward zero), away (away from zero).
export function qRoundInt(a, mode = 'half-away') {
  const fl = floorDiv(a.n, a.d); const rem = a.n - fl * a.d; // 0 <= rem < d
  if (rem === 0n) return fl;
  const neg = a.n < 0n;
  switch (mode) {
    case 'floor': return fl;
    case 'ceil': return fl + 1n;
    case 'trunc': return neg ? fl + 1n : fl;
    case 'away': return neg ? fl : fl + 1n;
    default: {
      const c = 2n * rem - a.d; // <0 below half, 0 tie, >0 above
      if (c < 0n) return fl;
      if (c > 0n) return fl + 1n;
      if (mode === 'half-up') return fl + 1n;
      if (mode === 'half-down') return fl;
      if (mode === 'half-zero') return neg ? fl + 1n : fl;
      if (mode === 'half-even') return fl % 2n === 0n ? fl : fl + 1n;
      return neg ? fl : fl + 1n; // half-away
    }
  }
}
// Integer (BigInt) times 10^-scale as a plain decimal string with exactly max(scale,0) decimals.
export function intToDec(r, scale) {
  const neg = r < 0n; let s = absB(r).toString();
  if (scale <= 0) { s = r === 0n ? '0' : s + '0'.repeat(-scale); }
  else { s = s.padStart(scale + 1, '0'); s = s.slice(0, -scale) + '.' + s.slice(-scale); }
  return (neg && /[1-9]/.test(s) ? '-' : '') + s;
}
// Round to `dp` decimal places (dp may be negative: -1 = nearest 10) and return the plain decimal string.
export function qToFixed(a, dp, mode = 'half-away') { return intToDec(qRoundInt(qScale10(a, dp), mode), dp); }
export const decDigits = (n) => absB(n).toString().length;
// Exponent of the leading digit: floor(log10|a|), exactly. a must be non-zero.
export function qExp10(a) {
  const n = absB(a.n); let e = decDigits(n) - decDigits(a.d);
  const ge = (k) => (k >= 0 ? n >= a.d * pow10(k) : n * pow10(-k) >= a.d);
  if (!ge(e)) e -= 1;
  return e;
}
// Round to `sig` significant figures. Returns { r: BigInt with sig digits (signed), e: exponent of leading digit } or null for 0.
export function qRoundSig(a, sig, mode = 'half-away') {
  if (a.n === 0n) return null;
  let e = qExp10(a);
  let r = qRoundInt(qScale10(a, sig - 1 - e), mode);
  if (absB(r) >= pow10(sig)) { e += 1; r = qRoundInt(qScale10(a, sig - 1 - e), mode); }
  if (r === 0n) return null;
  return { r, e };
}
// Plain decimal string of r x 10^(e - sig + 1) where r has sig digits.
export const sigToPlain = (r, e, sig) => intToDec(r, sig - 1 - e);
// Is the decimal expansion terminating? Returns its number of decimals, or -1.
export function termDecimals(a) {
  let d = a.d; let k2 = 0; let k5 = 0;
  while (d % 2n === 0n) { d /= 2n; k2++; }
  while (d % 5n === 0n) { d /= 5n; k5++; }
  return d === 1n ? Math.max(k2, k5) : -1;
}
// Readable decimal: exact when it terminates within maxDp places, otherwise rounded to maxDp places with trailing zeros removed.
export function qDec(a, maxDp = 12) {
  const t = termDecimals(a);
  if (t >= 0 && t <= maxDp) return { text: intToDec(a.n * pow10(t) / a.d, t), exact: true };
  let s = qToFixed(a, maxDp);
  if (s.includes('.')) s = s.replace(/0+$/, '').replace(/\.$/, '');
  if (s === '-0') s = '0';
  return { text: s, exact: false };
}
// Repeating-decimal notation, e.g. 1/3 -> '0.(3)', 1/6 -> '0.1(6)'. null when the repeat is longer than maxLen digits.
export function qRepeating(a, maxLen = 60) {
  const neg = a.n < 0n; const n = absB(a.n); const d = a.d;
  const ip = n / d; let r = n % d;
  if (r === 0n) return (neg ? '-' : '') + ip.toString();
  const seen = new Map(); let digits = '';
  while (r !== 0n && !seen.has(r)) {
    if (digits.length > maxLen + 40) return null;
    seen.set(r, digits.length); r *= 10n; digits += (r / d).toString(); r %= d;
  }
  let body;
  if (r === 0n) body = digits; else { const at = seen.get(r); if (digits.length - at > maxLen) return null; body = digits.slice(0, at) + '(' + digits.slice(at) + ')'; }
  return (neg ? '-' : '') + ip.toString() + '.' + body;
}
// Approximate JS number (for logs and powers of non-exact values).
export function qToNumber(a) {
  if (absB(a.n) < 2n ** 53n && a.d < 2n ** 53n) return Number(a.n) / Number(a.d);
  if (a.n === 0n) return 0;
  const s = qRoundSig(a, 17);
  return Number(`${s.r}e${s.e - 16}`);
}
// log10 of a positive fraction as a JS number, accurate for very large or small values.
export function log10Big(n) { const s = absB(n).toString(); return s.length <= 15 ? Math.log10(Number(s)) : Math.log10(Number(s.slice(0, 17))) + (s.length - 17); }
export const qLog10 = (a) => log10Big(a.n) - log10Big(a.d);
// Floor of the k-th root of a non-negative BigInt (Newton's method).
export function irootB(n, k) {
  n = BigInt(n); k = BigInt(k);
  if (n < 2n || k === 1n) return n;
  let x = 1n << BigInt(Math.ceil(n.toString(2).length / Number(k)) + 1);
  for (;;) { const y = ((k - 1n) * x + n / x ** (k - 1n)) / k; if (y >= x) break; x = y; }
  while (x ** k > n) x -= 1n;
  while ((x + 1n) ** k <= n) x += 1n;
  return x;
}
// Mixed-number text: 7/2 -> '3 1/2', -7/2 -> '-3 1/2', 4 -> '4', 3/4 -> '3/4'.
export function qMixed(a) {
  const neg = a.n < 0n; const n = absB(a.n); const w = n / a.d; const r = n % a.d;
  if (r === 0n) return (neg ? '-' : '') + w.toString();
  return (neg ? '-' : '') + (w ? `${w} ` : '') + `${r}/${a.d}`;
}
export const qFracText = (a) => (a.d === 1n ? a.n.toString() : `${a.n}/${a.d}`);
// Group thousands in a plain decimal string: '1234567.5' -> '1,234,567.5'.
export const group = (s) => { const m = /^(-?)(\d+)(\.\d+)?$/.exec(s); return m ? m[1] + m[2].replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (m[3] || '') : s; };
// Format a JS number with `sig` significant figures, switching to x 10^n for very large or small values.
const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
export const sup = (k) => String(k).split('').map((c) => SUP[c] ?? c).join('');
export function fmtFloat(x, sig = 12) {
  if (!Number.isFinite(x)) return '–';
  if (x === 0) return '0';
  const e = Math.floor(Math.log10(Math.abs(x)));
  if (e >= 15 || e < -6) { const [m, ex] = x.toExponential(sig - 1).split('e'); return `${m.replace(/\.?0+$/, '')} × 10${sup(Number(ex))}`; }
  return String(Number(x.toPrecision(sig)));
}
// Shortened display for very long digit strings.
export const shorten = (s, max = 60) => (s.length <= max ? s : `${s.slice(0, 25)}…${s.slice(-15)} (${s.replace(/[^0-9]/g, '').length} digits)`);
// Friendly display of an exact value: grouped decimal to dp places, or m × 10ⁿ (12 significant figures) when the number has
// more than 15 whole digits (30 for whole numbers) or is non-zero but too small to show in dp places.
export function qNice(a, dp = 10, sig = 12) {
  if (a.n !== 0n) {
    const e = qExp10(a);
    if ((e >= 15 && !(a.d === 1n && e < 30)) || e < -dp) {
      const r = qRoundSig(a, sig);
      let m = intToDec(r.r, sig - 1); if (m.includes('.')) m = m.replace(/0+$/, '').replace(/\.$/, '');
      return `${m} × 10${sup(r.e)}`;
    }
  }
  return group(qDec(a, dp).text);
}
export const DASH = (label, summary, notes = []) => ({ headline: { label, amount: 0, display: { text: '–' } }, gross: null, lines: [], summary, notes });
export const txt = (id, label, text) => ({ id, label, amount: 0, kind: 'info', text: String(text) });
export const qAmount = (a) => { const x = qToNumber(a); return Number.isFinite(x) ? x : 0; };

// ---------- fraction calculator ----------
export const META = {
  id: 'fraction-calculator',
  category: 'math',
  title: 'Fraction Calculator (Add, Subtract, Multiply, Divide) with Steps',
  short: 'Fractions',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Add, subtract, multiply or divide fractions and mixed numbers like 3/4 or -1 1/2. See the answer simplified, as a mixed number and a decimal, with steps.',
  checked: '2026-12-31',
  sources: [
    { label: 'Calculator.net: Fraction Calculator (formulas and worked examples)', url: 'https://www.calculator.net/fraction-calculator.html' },
    { label: 'CalculatorSoup: Mixed Numbers Calculator (worked examples with mixed numbers)', url: 'https://calculatorsoup.com/calculators/math/mixednumbers.php' },
  ],
  assumptions: [
    'Each box takes one number: a fraction (3/4), a mixed number (1 1/2), a whole number (5) or a decimal (0.25).',
    'A minus sign in front of a mixed number applies to the whole of it, so -1 1/2 means -(1 + 1/2) = -3/2.',
    'All arithmetic is exact (no rounding) until the decimal is shown; repeating decimals are marked with brackets, e.g. 0.(3).',
  ],
  method: [
    'Turn each input into an improper fraction a/b (for a mixed number: whole x denominator + numerator, over the denominator).',
    'Add or subtract: a/b ± c/d = (a x d ± c x b) / (b x d). Multiply: (a x c) / (b x d). Divide: (a x d) / (b x c).',
    'Simplify by dividing the top and bottom by their greatest common divisor (GCD).',
    'Write the result as a mixed number (whole part and remainder) and as a decimal by long division.',
  ],
  faq: [
    { q: 'How do I type a mixed number?', a: 'Put a space between the whole number and the fraction, like 2 3/4. For a negative mixed number type -2 3/4, which means minus two and three quarters.' },
    { q: 'Why does the calculator use the least common denominator?', a: 'Any common denominator works, but the least common denominator (the LCM of the two bottoms) keeps the numbers small. 3/4 + 1/6 uses 12: 9/12 + 2/12 = 11/12.' },
    { q: 'How do you divide fractions?', a: 'Flip the second fraction and multiply: 3/4 ÷ 1/6 = 3/4 x 6/1 = 18/4 = 9/2, which is 4 1/2.' },
    { q: 'What does 0.(3) mean?', a: 'The digits in brackets repeat forever, so 0.(3) is 0.333... = 1/3 and 0.1(6) is 0.1666... = 1/6.' },
  ],
  guide: 'A fraction is a top number (numerator) over a bottom number (denominator). To add or subtract fractions they need the same denominator. The quickest common denominator is the least common multiple of the two bottoms: for 3/4 + 1/6 that is 12, so 3/4 becomes 9/12, 1/6 becomes 2/12, and the sum is 11/12.\n\nMultiplying is simpler: multiply the tops together and the bottoms together, then simplify. 3/4 x 1/6 = 3/24 = 1/8. To divide, flip the second fraction (take its reciprocal) and multiply, so 3/4 ÷ 1/6 = 3/4 x 6 = 18/4 = 9/2.\n\nTo simplify, divide the top and bottom by their greatest common divisor. 18/4 has GCD 2, giving 9/2. An improper fraction like 9/2 can also be written as a mixed number: 2 goes into 9 four times with 1 left over, so 9/2 = 4 1/2.\n\nThis calculator accepts fractions, mixed numbers, whole numbers and decimals in either box, works with exact whole-number arithmetic so there is no rounding error, and shows each step so you can check your own working. The decimal is exact when it ends; when it repeats, the repeating part is shown in brackets.',
};

export const INPUTS = [
  { id: 'a', label: 'First fraction', type: 'text', default: '3/4', placeholder: 'e.g. 3/4 or -1 1/2', main: true },
  { id: 'op', label: 'Operation', type: 'select', default: 'add', options: [{ value: 'add', label: 'Add (+)' }, { value: 'sub', label: 'Subtract (−)' }, { value: 'mul', label: 'Multiply (×)' }, { value: 'div', label: 'Divide (÷)' }] },
  { id: 'b', label: 'Second fraction', type: 'text', default: '1/6', placeholder: 'e.g. 1/6 or 2', required: true },
];

const SYM = { add: '+', sub: '−', mul: '×', div: '÷' };
const lcm = (a, b) => (a / gcdB(a, b)) * b;

export function calculate(v) {
  const label = 'Answer';
  const A = parseFrac(v.a); const Bp = parseFrac(v.b);
  if (A.err === 'empty' || Bp.err === 'empty') return DASH(label, 'Enter two fractions, like 3/4 and 1/6.');
  if (A.err) return DASH(label, `First fraction: ${A.err}`);
  if (Bp.err) return DASH(label, `Second fraction: ${Bp.err}`);
  const op = SYM[v.op] ? v.op : 'add';
  const a = A.v; const b = Bp.v;
  if (op === 'div' && b.n === 0n) return DASH(label, 'You cannot divide by zero. Change the second fraction.');
  const res = op === 'add' ? qadd(a, b) : op === 'sub' ? qsub(a, b) : op === 'mul' ? qmul(a, b) : qdiv(a, b);
  const fa = qFracText(a); const fb = qFracText(b); const fr = qFracText(res);
  const steps = [];
  const inA = String(v.a).trim(); const inB = String(v.b).trim();
  if (inA !== fa || inB !== fb) steps.push(['Write as simple fractions', `${inA} = ${fa}; ${inB} = ${fb}`]);
  let raw;
  if (op === 'add' || op === 'sub') {
    const L = lcm(a.d, b.d); const an = a.n * (L / a.d); const bn = b.n * (L / b.d);
    raw = op === 'add' ? an + bn : an - bn;
    if (a.d !== b.d) steps.push(['Common denominator (LCM of ' + a.d + ' and ' + b.d + ')', `${L}: ${fa} = ${an}/${L}, ${fb} = ${bn}/${L}`]);
    steps.push([op === 'add' ? 'Add the numerators' : 'Subtract the numerators', `${an} ${SYM[op]} ${bn < 0n ? '(' + bn + ')' : bn} = ${raw}, so ${raw}/${L}`]);
    raw = [raw, L];
  } else if (op === 'mul') {
    raw = [a.n * b.n, a.d * b.d];
    steps.push(['Multiply tops and bottoms', `(${a.n} × ${b.n}) / (${a.d} × ${b.d}) = ${raw[0]}/${raw[1]}`]);
  } else {
    const rec = qdiv(Q1, b);
    raw = [a.n * rec.n, a.d * rec.d];
    steps.push(['Flip the second fraction and multiply', `${fa} × ${qFracText(rec)} = ${raw[0]}/${raw[1]}`]);
  }
  const g = gcdB(raw[0], raw[1]);
  if (g > 1n) steps.push(['Simplify (divide by GCD ' + g + ')', `${raw[0]}/${raw[1]} = ${fr}`]);
  else if (raw[1] !== 1n) steps.push(['Simplify', `${raw[0]}/${raw[1]} is already in lowest terms`]);
  const mixed = qMixed(res);
  if (mixed !== fr) steps.push(['Mixed number', `${fr} = ${mixed}`]);
  const dec = qDec(res, 12); const rep = qRepeating(res, 60);
  steps.push(['Decimal', rep && !dec.exact ? `${fr} = ${rep}` : `${fr} = ${dec.exact ? dec.text : '≈ ' + dec.text}`]);
  const decText = dec.exact ? dec.text : (rep || '≈ ' + dec.text);
  return {
    headline: { label: `${fa} ${SYM[op]} ${fb}`, amount: qAmount(res), display: { text: shorten(fr, 80) } },
    gross: null,
    lines: [
      txt('simplified', 'Simplified fraction', shorten(fr, 80)),
      txt('mixed', 'Mixed number', shorten(mixed, 80)),
      txt('decimal', 'Decimal', shorten(decText, 80)),
      ...(dec.exact ? [] : [txt('rounded', 'Decimal (12 places)', shorten(dec.text, 80))]),
    ],
    summary: `${inA} ${SYM[op]} ${inB} = ${shorten(fr, 80)}${mixed !== fr ? ` (${shorten(mixed, 80)})` : ''}, which is ${dec.exact ? dec.text : rep ? `${shorten(rep, 80)} (about ${shorten(dec.text, 80)})` : `about ${shorten(dec.text, 80)}`} as a decimal.`,
    notes: [],
    table: { title: 'Steps', columns: ['Step', 'Working'], rows: steps.map((r) => [r[0], shorten(r[1], 200)]) },
  };
}
