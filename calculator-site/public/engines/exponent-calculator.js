// Exponent calculator: a^b for negative, fractional and very large exponents (exact BigInt powers where the answer is a
// fraction or whole number of up to 20,000 digits), and solving x^b = c for the base or a^x = c for the exponent.
import { parseFrac, q, qabs, qneg, qpow, qdiv, qeq, qsign, qcmp, irootB, qLog10, qToNumber, qDec, qNice, termDecimals, qRoundSig, intToDec, qRepeating, qFracText, fmtFloat, sup, shorten, decDigits, DASH, txt, qAmount, Q1 } from './fraction-calculator.js';

export const MAX_DIGITS = 20000; // largest exact answer worked out digit by digit; beyond this the answer is shown in scientific form

// Exact k-th root of a non-negative fraction, or null when it is not a perfect power.
export function qRootExact(a, k) {
  if (decDigits(a.n) > 4000 || decDigits(a.d) > 4000) return null;
  const rn = irootB(a.n, k); const rd = irootB(a.d, k);
  return rn ** BigInt(k) === a.n && rd ** BigInt(k) === a.d ? { n: rn, d: rd } : null;
}
const digitsOf = (a) => Math.max(decDigits(a.n), decDigits(a.d));
// a^b with a, b exact fractions. Returns { exact } or { approx: { sign, L, x } } (value = sign x 10^L, x = JS number if in range) or { err }.
export function powerQ(a, b) {
  if (a.n === 0n) {
    if (b.n > 0n) return { exact: q(0n) };
    if (b.n === 0n) return { exact: Q1, note: '0⁰ is taken as 1, the usual convention in algebra; some texts leave it undefined.' };
    return { err: '0 to a negative power means dividing by zero, so it is undefined.' };
  }
  const p = b.n; const k = b.d; // b = p/k in lowest terms
  const neg = a.n < 0n;
  if (neg && k % 2n === 0n) return { err: `A negative base to the power ${qFracText(b)} is not a real number (it needs an even root of a negative number).` };
  const oddP = p % 2n !== 0n;
  const sign = neg && oddP ? -1 : 1;
  const absA = qabs(a);
  const est = Number(p < 0n ? -p : p) / Number(k) * digitsOf(absA);
  if (est <= MAX_DIGITS) {
    const r = k === 1n ? absA : qRootExact(absA, k);
    if (r) { const v = qpow(r, p); return { exact: sign < 0 ? qneg(v) : v }; }
  }
  const bn = qToNumber(b);
  const L = bn * qLog10(absA);
  let x = null;
  if (Math.abs(L) < 300) { const an = qToNumber(absA); const pw = Math.pow(an, bn); x = Number.isFinite(pw) && pw > 0 ? sign * pw : sign * Math.pow(10, L); }
  return { approx: { sign, L, x }, tooBig: est > MAX_DIGITS };
}
// Text for an approximate value sign x 10^L.
export function fmtApprox(ap) {
  if (ap.x !== null && Number.isFinite(ap.x)) return fmtFloat(ap.x, 12);
  const e = Math.floor(ap.L); const intDigits = String(Math.abs(e)).length;
  const dg = Math.max(3, Math.min(12, 15 - intDigits));
  let m = Math.pow(10, ap.L - e); let ee = e;
  let ms = m.toFixed(dg - 1); if (ms.startsWith('10')) { ee += 1; ms = (m / 10).toFixed(dg - 1); }
  return `${ap.sign < 0 ? '-' : ''}${ms.replace(/\.?0+$/, '')} × 10${sup(ee)}`;
}
export function fmtExact(x) {
  if (termDecimals(x) >= 0) return qNice(x, 12);
  const r = qRepeating(x, 12);
  return r && r.length <= 30 ? `${qFracText(x)} = ${r}` : `${qFracText(x)} ≈ ${qNice(x, 12)}`;
}
const fx = (s) => shorten(s, 80);

export const META = {
  id: 'exponent-calculator',
  category: 'math',
  title: 'Exponent Calculator: Powers, Negative and Fractional Exponents',
  short: 'Exponents (powers)',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Work out a^b for any base and exponent, including negative, fractional and huge exponents with exact answers, or solve for the base or exponent.',
  checked: '2026-12-31',
  sources: [
    { label: 'OpenStax College Algebra, 1.2 Exponents and Scientific Notation (rules of exponents)', url: 'https://openstax.org/books/college-algebra/pages/1-2-exponents-and-scientific-notation' },
    { label: 'OpenStax College Algebra 2e, 1.3 Radicals and Rational Exponents', url: 'https://openstax.org/books/college-algebra-2e/pages/1-3-radicals-and-rational-exponents' },
  ],
  assumptions: [
    'Bases and exponents can be whole numbers, decimals or fractions; type 1/3 for a cube root, because 0.333 is read exactly as 333/1000.',
    'A fractional exponent p/q means the q-th root raised to the power p. A negative base gives a real answer only when q is odd.',
    'Exact answers are worked out with whole-number arithmetic up to 20,000 digits; larger or irrational answers are shown to about 12 significant figures.',
    '0⁰ is taken as 1.',
  ],
  method: [
    'Whole-number exponent n: multiply the base by itself n times. Negative exponent: a^−n = 1 ÷ a^n.',
    'Fractional exponent p/q: a^(p/q) = (q-th root of a)^p, exact when the root is a whole number or fraction.',
    'Solve x^b = c for the base: x = c^(1/b), with ± when b has an even numerator and an odd denominator.',
    'Solve a^x = c for the exponent: x = log(c) ÷ log(a); the calculator checks whether the answer is an exact fraction.',
  ],
  faq: [
    { q: 'What does a negative exponent mean?', a: 'It means one over the positive power: 2⁻³ = 1 ÷ 2³ = 1/8 = 0.125.' },
    { q: 'What does a fractional exponent mean?', a: 'The bottom of the fraction is a root and the top is a power: 8^(2/3) is the cube root of 8 (which is 2) squared, so 4.' },
    { q: 'Why is (−8)^(1/3) allowed but (−8)^(1/2) not?', a: 'Every real number has one real cube root, so (−8)^(1/3) = −2. No real number squared gives −8, so (−8)^(1/2) is not a real number.' },
    { q: 'How big is 2^1000?', a: 'It has 302 digits and starts 1.0715086071862673 x 10³⁰¹. The calculator works out such powers exactly and shows the number of digits.' },
  ],
  guide: 'An exponent says how many times to multiply a number by itself: 2⁵ = 2 x 2 x 2 x 2 x 2 = 32. The number being multiplied (2) is the base and the small raised number (5) is the exponent or power.\n\nThe rules of exponents extend this idea. Any non-zero number to the power 0 is 1. A negative exponent means a reciprocal, so 10⁻² = 1/100 = 0.01. A fractional exponent means a root: 9^(1/2) is the square root of 9, which is 3, and 8^(2/3) is the cube root of 8 squared, which is 4. When multiplying powers of the same base you add the exponents (2³ x 2⁴ = 2⁷); when dividing you subtract them.\n\nPowers grow very quickly. 2^64 is already more than 18 quintillion, and 2^1000 has 302 digits. This calculator uses exact whole-number arithmetic, so it gives every digit of large whole-number powers (up to 20,000 digits) instead of rounding them, along with the scientific form and the number of digits. Irrational answers such as 2^(1/2) are shown to about 12 significant figures.\n\nIt can also run the formula backwards. To find the base when you know the power and the answer, take a root: x³ = 125 gives x = 5, and x² = 9 gives x = 3 or −3. To find the exponent, divide logarithms: 2^x = 32 gives x = log 32 ÷ log 2 = 5.',
};

const MODES = [
  { value: 'power', label: 'Find a^b' },
  { value: 'base', label: 'Solve x^b = c for the base x' },
  { value: 'exp', label: 'Solve a^x = c for the exponent x' },
];
export const INPUTS = [
  { id: 'mode', label: 'What do you want to find?', type: 'select', default: 'power', options: MODES, main: true },
  { id: 'a', label: 'Base a', type: 'text', default: '2', placeholder: 'e.g. 2, -8 or 1.5' },
  { id: 'b', label: 'Exponent b', type: 'text', default: '10', placeholder: 'e.g. 10, -3 or 2/3' },
  { id: 'c', label: 'Result c (to solve)', type: 'text', default: '1024', placeholder: 'e.g. 1024' },
];

function readQ(raw, name) { const p = parseFrac(raw); if (p.err === 'empty') return { miss: true }; if (p.err) return { err: `${name}: ${p.err.replace('is not a fraction. Type it like 3/4, -1 1/2 or 5', 'is not a number')}` }; return { v: p.v }; }
const sq = (x) => (x.d === 1n && x.n >= 0n ? x.n.toString() : `(${qFracText(x)})`);
const exText = (b) => (b.d === 1n ? sup(b.n.toString()) : `^(${qFracText(b)})`);

function powerResult(a, b) {
  const label = `${sq(a)}${exText(b)}`;
  const r = powerQ(a, b);
  if (r.err) return DASH(label, r.err);
  const steps = [];
  const p = b.n; const k = b.d;
  if (p < 0n) steps.push(['Negative exponent', `${sq(a)}${exText(b)} = 1 ÷ ${sq(a)}${exText(qabs(b))}`]);
  if (k > 1n) steps.push(['Fractional exponent', `${sq(a)}${exText(b)} = (${k === 2n ? 'square' : k === 3n ? 'cube' : k + 'th'} root of ${qFracText(a)})${sup((p < 0n ? -p : p).toString())}${p < 0n ? ', then 1 ÷ that' : ''}`]);
  if (k === 1n && (p < 0n ? -p : p) <= 10n && (p < 0n ? -p : p) >= 2n && digitsOf(a) <= 12) steps.push(['Repeated multiplication', `${Array(Number(p < 0n ? -p : p)).fill(sq(a)).join(' × ')}`]);
  if (r.exact) {
    const x = r.exact; const s = fmtExact(x);
    const lines = [txt('value', 'Value', fx(s))];
    if (x.d !== 1n) lines.push(txt('fraction', 'As a fraction', fx(qFracText(x))));
    if (x.d === 1n && decDigits(x.n) > 15) lines.push(txt('digits', 'Number of digits', String(decDigits(x.n))), txt('full', 'Exact value', fx(x.n.toString())));
    if (!s.includes('×') && x.n !== 0n && (decDigits(x.n) > 15 || qcmp(qabs(x), q(1n, 10n ** 6n)) < 0)) {
      const r15 = qRoundSig(x, 15); let m = intToDec(r15.r, 14); if (m.includes('.')) m = m.replace(/0+$/, '').replace(/\.$/, '');
      lines.push(txt('sci', 'Scientific notation', `${m} × 10${sup(r15.e)}`));
    }
    steps.push(['Answer (exact)', fx(s)]);
    if (termDecimals(x) > 12) lines.push(txt('exactdec', 'Exact decimal', fx(qDec(x, termDecimals(x)).text)));
    return { headline: { label, amount: qAmount(x), display: { text: fx(termDecimals(x) >= 0 ? s : qFracText(x)) } }, gross: null, lines,
      summary: `${label} = ${fx(s)}${x.d === 1n && decDigits(x.n) > 15 ? `, a ${decDigits(x.n)}-digit number` : ''}.`, notes: r.note ? [r.note] : [],
      table: { title: 'Steps', columns: ['Step', 'Working'], rows: steps } };
  }
  const s = fmtApprox(r.approx);
  steps.push(['Answer (rounded)', s]);
  const big = Math.abs(r.approx.L) >= 15;
  return { headline: { label, amount: r.approx.x !== null && Number.isFinite(r.approx.x) ? r.approx.x : 0, display: { text: s } }, gross: null,
    lines: [txt('value', 'Value (about 12 significant figures)', s), ...(big ? [txt('digits', r.approx.L >= 0 ? 'Digits before the decimal point' : 'Zeros after the decimal point', String(r.approx.L >= 0 ? Math.floor(r.approx.L) + 1 : -Math.floor(r.approx.L) - 1))] : [])],
    summary: `${label} ≈ ${s}.`, notes: r.tooBig ? ['The exact answer would have more than 20,000 digits, so it is shown in scientific form.'] : ['This power is not a whole number or fraction (it is irrational), so it is rounded.'],
    table: { title: 'Steps', columns: ['Step', 'Working'], rows: steps } };
}

export function calculate(v) {
  const mode = MODES.some((m) => m.value === v.mode) ? v.mode : 'power';
  const A = readQ(v.a, 'Base a'); const B = readQ(v.b, 'Exponent b'); const C = readQ(v.c, 'Result c');
  for (const r of [A, B, C]) if (r.err) return DASH('Answer', r.err);
  if (mode === 'power') {
    if (A.miss || B.miss) return DASH('a^b', 'Enter the base a and the exponent b.');
    return powerResult(A.v, B.v);
  }
  if (mode === 'base') {
    if (B.miss || C.miss) return DASH('Base x', 'Enter the exponent b and the result c to solve x^b = c.');
    const b = B.v; const c = C.v; const label = `x${exText(b)} = ${qFracText(c)}`;
    if (b.n === 0n) return DASH(label, qeq(c, Q1) ? 'Every non-zero x works, because anything to the power 0 is 1.' : 'No x works: anything to the power 0 is 1.');
    if (c.n === 0n) return b.n > 0n ? { headline: { label, amount: 0, display: { text: 'x = 0' } }, gross: null, lines: [txt('x', 'x', '0')], summary: `${label} only when x = 0.`, notes: [] } : DASH(label, 'No x works: a negative power of a number is never 0.');
    const p = b.n; const k = b.d; const evenP = p % 2n === 0n;
    if (c.n < 0n && (evenP || k % 2n === 0n)) return DASH(label, `No real x works: x${exText(b)} can never be negative.`);
    const inv = qdiv(q(k), q(p)); // 1/b
    const r = powerQ(qabs(c), inv);
    if (r.err) return DASH(label, r.err);
    const signC = qsign(c);
    const both = evenP && k % 2n === 1n;
    const val = r.exact ? (signC < 0 ? qneg(r.exact) : r.exact) : null;
    const s = r.exact ? fmtExact(val) : (signC < 0 ? '-' : '') + fmtApprox(r.approx);
    const head = both ? `x = ±${s.replace(/^-/, '')}` : `x = ${s}`;
    return { headline: { label, amount: r.exact ? qAmount(val) : (r.approx.x || 0) * signC, display: { text: fx(head) } }, gross: null,
      lines: [txt('x', both ? 'Solutions' : 'Solution', fx(head)), txt('check', 'Check', fx(`${both ? '(±' + s + ')' : '(' + s + ')'}${exText(b)} = ${qFracText(c)}`))],
      summary: `${label} gives ${fx(head)}${r.exact ? '' : ' (rounded)'}${both ? ', because an even power of a negative number is positive' : ''}.`, notes: [],
      table: { title: 'Steps', columns: ['Step', 'Working'], rows: [['Raise both sides to the power 1/b', `x = ${qFracText(c)}^(${qFracText(inv)})`], ['Work it out', fx(s)], ...(both ? [['Even power, so the negative also works', fx(head)]] : [])] } };
  }
  if (A.miss || C.miss) return DASH('Exponent x', 'Enter the base a and the result c to solve a^x = c.');
  const a = A.v; const c = C.v; const label = `${sq(a)}^x = ${qFracText(c)}`;
  if (qeq(a, Q1) || a.n === 0n) {
    const ok = qeq(a, Q1) ? qeq(c, Q1) : c.n === 0n;
    return DASH(label, ok ? `Every ${a.n === 0n ? 'positive ' : ''}x works.` : `No x works: ${qFracText(a)} to any power is ${a.n === 0n ? '0 (or undefined)' : '1'}.`);
  }
  if (c.n === 0n) return DASH(label, 'No x works: a non-zero number to any power is never 0.');
  if (a.n > 0n && c.n < 0n) return DASH(label, 'No real x works: a positive base to any power is positive.');
  const x0 = qLog10(qabs(c)) / qLog10(qabs(a));
  let exact = null;
  for (let k = 1; k <= 12 && !exact; k++) {
    if (a.n < 0n && k % 2 === 0) continue;
    const p = Math.round(x0 * k);
    if (!Number.isFinite(p) || Math.abs(p) > 100000 || Math.abs(x0 * k - p) > 1e-6) continue;
    if (Math.abs(p) * digitsOf(a) > MAX_DIGITS || k * digitsOf(c) > MAX_DIGITS) continue;
    const lhs = qpow(a, BigInt(p)); const rhs = qpow(c, BigInt(k));
    if (lhs && rhs && qeq(lhs, rhs)) exact = q(BigInt(p), BigInt(k));
  }
  if (a.n < 0n && !exact) return DASH(label, 'No real x found: with a negative base, only some whole-number or fractional exponents give a real answer, and none fits.');
  const s = exact ? fmtExact(exact) : fmtFloat(x0, 12);
  return { headline: { label, amount: exact ? qAmount(exact) : x0, display: { text: fx(`x = ${s}`) } }, gross: null,
    lines: [txt('x', 'Exponent x', fx(s)), ...(exact && exact.d !== 1n ? [txt('fraction', 'As a fraction', qFracText(exact))] : []), txt('check', 'Check', fx(`${sq(a)}${exact ? exText(exact) : '^' + fmtFloat(x0, 12)} ${exact ? '=' : '≈'} ${qFracText(c)}`))],
    summary: `${label} gives x = ${fx(s)}${exact ? ' exactly' : ' (rounded)'}.`, notes: [],
    table: { title: 'Steps', columns: ['Step', 'Working'], rows: [['Take logarithms of both sides', `x × log(${qFracText(qabs(a))}) = log(${qFracText(qabs(c))})`], ['Divide', `x = log(${qFracText(qabs(c))}) ÷ log(${qFracText(qabs(a))}) = ${fmtFloat(x0, 12)}`], ...(exact ? [['Exact check', `${qFracText(a)}${exText(exact)} = ${qFracText(c)} exactly`]] : [])] } };
}
