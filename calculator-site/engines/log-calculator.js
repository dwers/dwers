// Logarithm calculator: log base b of x (any base, plus ln, log10 and log2 side by side), and solving b^y = x for whichever
// of x, y or b is missing. Exact answers are spotted when y is a simple fraction (log₈ 4 = 2/3). Pure ES module; it reuses
// the exact number parser and whole-number root from root-calculator.js.
import { parseExact, iroot } from './root-calculator.js';

const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
const SUB = { '-': '₋', '.': '.', 0: '₀', 1: '₁', 2: '₂', 3: '₃', 4: '₄', 5: '₅', 6: '₆', 7: '₇', 8: '₈', 9: '₉' };
const sup = (k) => String(k).split('').map((c) => SUP[c] ?? c).join('');
const sub = (k) => (/^[-0-9.]+$/.test(String(k)) ? String(k).split('').map((c) => SUB[c] ?? c).join('') : `(${k})`);
function fmt(x, sig = 12) {
  if (!Number.isFinite(x)) return '–';
  if (x === 0) return '0';
  const e = Math.floor(Math.log10(Math.abs(x)));
  if (e >= 15 || e < -6) { const [m, ex] = x.toExponential(sig - 1).split('e'); return `${m.replace(/\.?0+$/, '')} × 10${sup(Number(ex))}`; }
  return String(Number(x.toPrecision(sig)));
}
const shorten = (s, max = 60) => (s.length <= max ? s : `${s.slice(0, 25)}…${s.slice(-12)} (${s.replace(/[^0-9]/g, '').length} digits)`);
const txt = (id, label, text) => ({ id, label, amount: 0, kind: 'info', text: String(text) });
const DASH = (label, summary, notes = []) => ({ headline: { label, amount: 0, display: { text: '–' } }, gross: null, lines: [], summary, notes });
const babs = (a) => (a < 0n ? -a : a);
const blog10 = (a) => { const s = a.toString(); if (s.length <= 300) return Math.log10(Number(a)); return Math.log10(Number(s.slice(0, 17))) + s.length - 17; };
const digits = (a) => babs(a).toString().length;
const fracText = (a) => (a.d === 1n ? a.n.toString() : `${a.n}/${a.d}`);
function termDec(a) {
  let d = a.d; let k2 = 0; let k5 = 0; while (d % 2n === 0n) { d /= 2n; k2++; } while (d % 5n === 0n) { d /= 5n; k5++; }
  if (d !== 1n) return null; const k = Math.max(k2, k5); if (k === 0) return a.n.toString(); if (k > 30) return null;
  const sc = a.n * 10n ** BigInt(k) / a.d; const neg = sc < 0n; let s = babs(sc).toString().padStart(k + 1, '0');
  s = `${s.slice(0, -k)}.${s.slice(-k)}`.replace(/0+$/, '').replace(/\.$/, ''); return (neg ? '-' : '') + s;
}
const show = (a) => shorten(termDec(a) ?? fracText(a));

// A number field that may also be the constant e. Returns { q (exact fraction) | null, num, ln, isE } or { err } / { miss }.
function readNum(raw, name) {
  const s = String(raw ?? '').trim();
  if (!s) return { miss: true };
  if (/^e$/i.test(s)) return { q: null, num: Math.E, ln: 1, isE: true, text: 'e' };
  const p = parseExact(s);
  if (p.err) return { err: `${name}: ${p.err}` };
  const a = p.v; const num = Number(a.n) / Number(a.d);
  let ln = NaN;
  if (a.n > 0n) ln = Number.isFinite(num) && num > 1e-300 && num < 1e300 ? Math.log(num) : (blog10(a.n) - blog10(a.d)) * Math.LN10;
  return { q: a, num: Number.isFinite(num) ? num : (a.n > 0n ? Infinity : -Infinity), ln, isE: false, text: show(a) };
}
// log_b(x) with the most accurate built-in for bases 10, 2 and e.
function logB(xr, br) {
  if (br.isE) return xr.ln;
  if (Number.isFinite(xr.num) && xr.num > 1e-300) { if (br.q && br.q.n === 10n && br.q.d === 1n) return Math.log10(xr.num); if (br.q && br.q.n === 2n && br.q.d === 1n) return Math.log2(xr.num); }
  if (br.q && br.q.n === 10n && br.q.d === 1n && xr.q) return blog10(xr.q.n) - blog10(xr.q.d);
  return xr.ln / br.ln;
}
// Is y = p/k exactly (with k <= 12) such that b^(p/k) = x? b and x exact positive fractions. Returns { p, k } or null.
function exactLog(b, x, y) {
  if (!Number.isFinite(y)) return null;
  for (let k = 1; k <= 12; k++) {
    const p = Math.round(y * k);
    if (Math.abs(p / k - y) > 1e-9 * Math.max(1, Math.abs(y))) continue;
    if (Math.abs(p) > 2000 || (Math.abs(p) * Math.max(digits(b.n), digits(b.d)) > 40000) || k * Math.max(digits(x.n), digits(x.d)) > 40000) return null;
    // b^p = x^k  <=>  bn^p * xd^k = xn^k * bd^p (for p < 0 swap top and bottom of b)
    const P = BigInt(Math.abs(p)); const K = BigInt(k);
    const bn = p >= 0 ? b.n : b.d; const bd = p >= 0 ? b.d : b.n;
    if (bn ** P * x.d ** K === x.n ** K * bd ** P) { let g = gcd(Math.abs(p), k); return { p: p / g, k: k / g }; }
  }
  return null;
}
const gcd = (a, b) => { while (b) [a, b] = [b, a % b]; return a || 1; };
const yText = (e) => (e.k === 1 ? String(e.p) : `${e.p}/${e.k}`);

export const META = {
  id: 'log-calculator',
  category: 'math',
  title: 'Log Calculator: Logarithm Any Base, ln, log10 and log2',
  short: 'Logarithms (log, ln)',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Find log base b of x, the natural log, log10 and log2, or solve b^y = x for the number, the exponent or the base, with worked steps.',
  checked: '2026-12-31',
  sources: [
    { label: 'Wolfram MathWorld: Logarithm (definition b^y = x, change of base, ln and common log notation)', url: 'https://mathworld.wolfram.com/Logarithm.html' },
    { label: 'Lumen College Algebra: Use the change-of-base formula for logarithms (worked examples)', url: 'https://courses.lumenlearning.com/ivytech-collegealgebra/chapter/use-the-change-of-base-formula-for-logarithms/' },
  ],
  assumptions: [
    'Logarithms are real: the number x must be greater than 0, and the base b must be greater than 0 and not equal to 1.',
    'Type e for Euler’s number (about 2.718281828459) in the base or number box; ln means log base e.',
    'Answers are rounded to 12 significant figures; when the answer is a simple fraction such as 2/3 (denominator up to 12) the calculator checks it exactly.',
    'Very large or very small numbers such as 1e400 are accepted and handled with their digit count.',
  ],
  method: [
    'log_b(x) is the exponent y for which b^y = x.',
    'Change of base: log_b(x) = ln(x) ÷ ln(b) = log10(x) ÷ log10(b).',
    'Solve for x: x = b^y.',
    'Solve for the base: b = x^(1/y), which needs y ≠ 0.',
    'The answer is checked by raising the base back to the power.',
  ],
  faq: [
    { q: 'What is the difference between log and ln?', a: 'ln is the natural logarithm, base e ≈ 2.71828. On most calculators and in school maths log means base 10, but many science and programming texts write log for ln, so check which one is meant.' },
    { q: 'Why can’t I take the log of a negative number or zero?', a: 'A positive base raised to any real power is always positive, so no real exponent gives 0 or a negative number. The real logarithm is only defined for x > 0.' },
    { q: 'How do I work out log base 5 of 36 on a normal calculator?', a: 'Use change of base: log 36 ÷ log 5 = 1.5563 ÷ 0.6990 ≈ 2.2266. Natural logs give the same answer.' },
    { q: 'What is an antilog?', a: 'It undoes a logarithm: the antilog of y in base b is b^y. The antilog of 3 in base 10 is 1,000.' },
  ],
  guide: 'A logarithm answers the question “what power do I need?”. Because 10³ = 1,000, the base-10 logarithm of 1,000 is 3, written log₁₀ 1000 = 3. In general log_b(x) = y means exactly the same as b^y = x, so a logarithm is just an exponent seen from the other side.\n\nThree bases are used so often they have their own names. The common logarithm, base 10, measures orders of magnitude and appears in pH, decibels and the Richter scale. The natural logarithm, ln, uses base e ≈ 2.71828 and appears wherever growth or decay is continuous, from interest to radioactivity. The binary logarithm, base 2, counts doublings and bits in computing. This calculator shows all three alongside your chosen base.\n\nAny other base can be worked out with the change-of-base rule: log_b(x) = ln x ÷ ln b. For example log₅ 36 = ln 36 ÷ ln 5 ≈ 3.5835 ÷ 1.6094 ≈ 2.2266. When the answer is a simple fraction the calculator says so exactly, so log₈ 4 is shown as 2/3 rather than 0.666666666667.\n\nSwitch the mode to solve b^y = x for any missing value: the number x from a base and exponent (an antilog), or the base b from the number and the exponent, which takes a root. Logarithms only exist for positive numbers and for a positive base other than 1; the calculator tells you when an input breaks those rules.',
};

const MODES = [
  { value: 'log', label: 'Find y = log_b(x)' },
  { value: 'x', label: 'Find x = b^y (antilog)' },
  { value: 'b', label: 'Find the base b from x and y' },
];
const BASES = [
  { value: '10', label: '10 (common log)' }, { value: 'e', label: 'e (natural log, ln)' }, { value: '2', label: '2 (binary log)' }, { value: 'custom', label: 'Other base (type it below)' },
];
export const INPUTS = [
  { id: 'mode', label: 'What do you want to find?', type: 'select', default: 'log', options: MODES, main: true },
  { id: 'base', label: 'Base b', type: 'select', default: '10', options: BASES },
  { id: 'b', label: 'Other base b', type: 'text', default: '5', placeholder: 'e.g. 5, 0.5 or e', help: 'Only used when Base b is set to Other.' },
  { id: 'x', label: 'Number x', type: 'text', default: '1000', placeholder: 'e.g. 1000, 0.01 or 1e400' },
  { id: 'y', label: 'Exponent y (the log)', type: 'text', default: '3', placeholder: 'e.g. 3, -2 or 0.5' },
];

function baseOf(v) {
  const kind = BASES.some((o) => o.value === v.base) ? v.base : '10';
  if (kind === 'custom') return readNum(v.b, 'Base b');
  return readNum(kind, 'Base b');
}
function checkBase(br) {
  if (br.miss) return 'Enter the base b, or pick 10, e or 2.';
  if (br.err) return br.err;
  if (!(br.num > 0)) return 'The base must be greater than 0.';
  if (br.q && br.q.n === br.q.d) return 'The base cannot be 1, because 1 to any power is 1.';
  return null;
}
const bLabel = (br) => (br.isE ? 'e' : br.text);
const logName = (br) => (br.isE ? 'ln' : `log${sub(br.text)}`);

export function calculate(v) {
  const mode = MODES.some((m) => m.value === v.mode) ? v.mode : 'log';
  if (mode === 'log') return findLog(v);
  if (mode === 'x') return findX(v);
  return findBase(v);
}

function findLog(v) {
  const br = baseOf(v); const xr = readNum(v.x, 'Number x');
  if (xr.miss) return DASH('Logarithm', 'Enter the number x to take the logarithm of.');
  if (xr.err) return DASH('Logarithm', xr.err);
  const be = checkBase(br); if (be) return DASH('Logarithm', be);
  if (!(xr.q ? xr.q.n > 0n : true)) return DASH('Logarithm', `The logarithm of ${xr.text} is not a real number: x must be greater than 0.`);
  const y = logB(xr, br);
  const label = `${logName(br)}(${xr.text})`;
  const ex = br.q && xr.q ? exactLog(br.q, xr.q, y) : (br.isE && xr.isE ? { p: 1, k: 1 } : null);
  const ys = ex ? yText(ex) : fmt(y);
  const yVal = ex ? ex.p / ex.k : y;
  const lnx = xr.ln; const lnb = br.ln;
  const log10x = xr.isE ? Math.LOG10E : logB(xr, { q: { n: 10n, d: 1n } });
  const log2x = xr.isE ? Math.LOG2E : (Number.isFinite(xr.num) && xr.num > 1e-300 ? Math.log2(xr.num) : lnx / Math.LN2);
  const lines = [txt('y', `${logName(br)}(x)`, ex && ex.k > 1 ? `${ys} ≈ ${fmt(yVal)}` : ys),
    txt('ln', 'Natural log ln(x)', fmt(lnx)), txt('log10', 'Common log log₁₀(x)', fmt(log10x)), txt('log2', 'Binary log log₂(x)', fmt(log2x))];
  const steps = [['Meaning', `${label} = y means ${bLabel(br)}^y = ${xr.text}`]];
  if (!br.isE) steps.push(['Change of base', `ln(${xr.text}) ÷ ln(${bLabel(br)}) = ${fmt(lnx)} ÷ ${fmt(lnb)}`]);
  steps.push(['Answer', ex ? `${ys}${ex.k > 1 ? ` ≈ ${fmt(yVal)}` : ''} (exact)` : `≈ ${ys}`]);
  const back = Math.exp(yVal * lnb);
  if (Number.isFinite(back) && back !== 0) steps.push(['Check', `${bLabel(br)}^${ex && ex.k > 1 ? `(${ys})` : ys} ${ex ? '=' : '≈'} ${ex && xr.q ? xr.text : fmt(back, 10)}`]);
  const notes = [];
  if (ex) notes.push(`The answer is exactly ${ys}, because ${bLabel(br)}${ex.k === 1 ? sup(ex.p) : `^(${ys})`} = ${xr.text}.`);
  return { headline: { label, amount: yVal, display: { text: ys } }, gross: null, lines,
    summary: `${label} = ${ex ? ys : `about ${ys}`}, because ${bLabel(br)} to the power ${ex ? ys : fmt(yVal, 8)} is ${xr.text}.`, notes,
    table: { title: 'Steps', columns: ['Step', 'Working'], rows: steps } };
}

function findX(v) {
  const br = baseOf(v); const yr = readNum(v.y, 'Exponent y');
  if (yr.miss) return DASH('x = b^y', 'Enter the exponent y.');
  if (yr.err) return DASH('x = b^y', yr.err);
  const be = checkBase(br); if (be) return DASH('x = b^y', be);
  const yNum = yr.num; const label = `${bLabel(br)}^${yr.text}`;
  const steps = [['Meaning', `x = ${bLabel(br)}^${yr.text}, so log${br.isE ? ' base e' : sub(br.text)}(x) = ${yr.text}`]];
  // Exact when the base is an exact fraction and y a whole number of modest size.
  if (br.q && yr.q && yr.q.d === 1n) {
    const p = yr.q.n; const P = babs(p);
    if (P * BigInt(Math.max(digits(br.q.n), digits(br.q.d))) <= 3000n) {
      let n = br.q.n ** P; let d = br.q.d ** P; if (p < 0n) [n, d] = [d, n];
      const a = { n, d }; const s = show(a); const num = Number(n) / Number(d);
      steps.push(['Answer (exact)', s]);
      const lines = [txt('x', 'x', s)];
      if (a.d !== 1n && !termDec(a)) lines.push(txt('dec', 'As a decimal', fmt(num)));
      if (digits(n) > 15 && a.d === 1n) lines.push(txt('digits', 'Number of digits', String(digits(n))));
      return { headline: { label, amount: Number.isFinite(num) ? num : 0, display: { text: s } }, gross: null, lines,
        summary: `${label} = ${s}.`, notes: [], table: { title: 'Steps', columns: ['Step', 'Working'], rows: steps } };
    }
  }
  const L = yNum * br.ln / Math.LN10; // log10 of the answer
  let s; let amt = 0;
  if (Math.abs(L) < 300) { amt = Math.exp(yNum * br.ln); if (br.q && br.q.n === 10n && br.q.d === 1n) amt = Math.pow(10, yNum); if (br.q && br.q.n === 2n && br.q.d === 1n) amt = Math.pow(2, yNum); s = fmt(amt); }
  else { const e = Math.floor(L); let m = Math.pow(10, L - e); let ee = e; if (m >= 9.9999999999995) { m /= 10; ee++; } s = `${String(Number(m.toPrecision(12)))} × 10${sup(ee)}`; }
  steps.push(['Work it out', `e^(${yr.text} × ln ${bLabel(br)}) = e^(${fmt(yNum * br.ln)})`], ['Answer (rounded)', s]);
  return { headline: { label, amount: Number.isFinite(amt) ? amt : 0, display: { text: s } }, gross: null, lines: [txt('x', 'x (12 significant figures)', s)],
    summary: `${label} ≈ ${s}.`, notes: Math.abs(L) >= 300 ? ['The answer is too large or small for ordinary decimals, so it is shown in scientific form.'] : [],
    table: { title: 'Steps', columns: ['Step', 'Working'], rows: steps } };
}

function findBase(v) {
  const xr = readNum(v.x, 'Number x'); const yr = readNum(v.y, 'Exponent y');
  if (xr.miss || yr.miss) return DASH('Base b', 'Enter the number x and the exponent y to find the base b with b^y = x.');
  for (const r of [xr, yr]) if (r.err) return DASH('Base b', r.err);
  if (!(xr.isE || xr.q.n > 0n)) return DASH('Base b', 'The number x must be greater than 0, because a positive base to any power is positive.');
  if (yr.num === 0) return DASH('Base b', 'The exponent y cannot be 0: any base to the power 0 is 1, so the base cannot be found.');
  if (xr.q && xr.q.n === xr.q.d) return DASH('Base b', 'With x = 1 the base would have to be 1, which is not allowed as a logarithm base.');
  const label = `b with b^${yr.text} = ${xr.text}`;
  const steps = [['Rearrange', `b^${yr.text} = ${xr.text}, so b = ${xr.text}^(1/${yr.text})`]];
  // Exact: y = p/k, b = x^(k/p) when the |p|-th root of x is exact.
  if (xr.q && yr.q && babs(yr.q.n) <= 1000n && yr.q.d <= 1000n) {
    const p = yr.q.n; const k = yr.q.d; const P = Number(babs(p));
    if (digits(xr.q.n) <= 3000 && digits(xr.q.d) <= 3000) {
      const rn = iroot(xr.q.n, P); const rd = iroot(xr.q.d, P);
      if (rn ** BigInt(P) === xr.q.n && rd ** BigInt(P) === xr.q.d && (Number(k) * Math.max(digits(rn), digits(rd)) <= 3000)) {
        let n = rn ** k; let d = rd ** k; if (p < 0n) [n, d] = [d, n];
        const a = { n, d }; const s = show(a);
        steps.push(['Answer (exact)', s], ['Check', `${a.d === 1n ? s : `(${s})`}^${yr.text} = ${xr.text}`]);
        const num = Number(n) / Number(d);
        return { headline: { label: 'Base b', amount: Number.isFinite(num) ? num : 0, display: { text: s } }, gross: null, lines: [txt('b', 'Base b', s)],
          summary: `The base is ${s}, because ${a.d === 1n ? s : `(${s})`}^${yr.text} = ${xr.text}.`, notes: [], table: { title: 'Steps', columns: ['Step', 'Working'], rows: steps } };
      }
    }
  }
  const lnb = xr.ln / yr.num; const L = lnb / Math.LN10;
  let s; let amt = 0;
  if (Math.abs(L) < 300) { amt = Math.exp(lnb); s = fmt(amt); } else { const e = Math.floor(L); s = `${String(Number(Math.pow(10, L - e).toPrecision(12)))} × 10${sup(e)}`; }
  steps.push(['Work it out', `e^(ln ${xr.text} ÷ ${yr.text}) = e^(${fmt(lnb)})`], ['Answer (rounded)', s]);
  return { headline: { label: 'Base b', amount: amt, display: { text: s } }, gross: null, lines: [txt('b', 'Base b (12 significant figures)', s)],
    summary: `The base is about ${s}: ${s}^${yr.text} ≈ ${xr.text}.`, notes: [], table: { title: 'Steps', columns: ['Step', 'Working'], rows: steps } };
}
