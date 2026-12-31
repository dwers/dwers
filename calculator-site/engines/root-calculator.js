// Root calculator: square, cube and nth roots of any real number, with exact answers for perfect powers (whole numbers,
// decimals and fractions), the simplified radical form for whole numbers, the real root of a negative number for odd n,
// and the principal complex root when n is even and the number is negative. Pure ES module, no imports.

const MAX_N = 10000;           // largest root index accepted
const MAX_DIGITS = 5000;       // largest whole number (in digits) checked exactly for a perfect power
const SIMPLIFY_LIMIT = 1e12;   // simplified radical form worked out by trial division up to this size

const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
const sup = (k) => String(k).split('').map((c) => SUP[c] ?? c).join('');
function fmt(x, sig = 12) {
  if (!Number.isFinite(x)) return '–';
  if (x === 0) return '0';
  const e = Math.floor(Math.log10(Math.abs(x)));
  if (e >= 15 || e < -6) { const [m, ex] = x.toExponential(sig - 1).split('e'); return `${m.replace(/\.?0+$/, '')} × 10${sup(Number(ex))}`; }
  return String(Number(x.toPrecision(sig)));
}
const shorten = (s, max = 80) => (s.length <= max ? s : `${s.slice(0, 30)}…${s.slice(-15)} (${s.replace(/[^0-9]/g, '').length} digits)`);
const txt = (id, label, text) => ({ id, label, amount: 0, kind: 'info', text: String(text) });
const DASH = (label, summary, notes = []) => ({ headline: { label, amount: 0, display: { text: '–' } }, gross: null, lines: [], summary, notes });
const babs = (a) => (a < 0n ? -a : a);
const bgcd = (a, b) => { a = babs(a); b = babs(b); while (b) [a, b] = [b, a % b]; return a; };
const digits = (a) => babs(a).toString().length;

// Radical sign for index n: √, ∛, ∜, else ⁿ√.
export const rad = (n) => (n === 2 ? '√' : n === 3 ? '∛' : n === 4 ? '∜' : `${sup(n)}√`);

// Parse '27', '-8', '0.125', '1e6', '3/4', '-1 1/2' (spaces and thousands commas removed except in a mixed number) into an exact fraction.
export function parseExact(raw) {
  let s = String(raw ?? '').trim().replace(/[,_]/g, '').replace(/[−–]/g, '-');
  if (!s) return { err: 'empty' };
  const mixed = /^([+-]?)(\d+)\s+(\d+)\/(\d+)$/.exec(s);
  if (mixed) { const d = BigInt(mixed[4]); if (d === 0n) return { err: 'A fraction cannot have 0 on the bottom.' }; const n = BigInt(mixed[2]) * d + BigInt(mixed[3]); return red(mixed[1] === '-' ? -n : n, d); }
  s = s.replace(/\s+/g, '');
  const fr = /^([+-]?\d+)\/([+-]?\d+)$/.exec(s);
  if (fr) { const d = BigInt(fr[2]); if (d === 0n) return { err: 'A fraction cannot have 0 on the bottom.' }; return red(BigInt(fr[1]), d); }
  const m = /^([+-]?)(\d*)(?:\.(\d*))?(?:e([+-]?\d+))?$/i.exec(s);
  if (!m || (m[2] === '' && (m[3] ?? '') === '')) return { err: `“${String(raw).trim().slice(0, 30)}” is not a number. Type it like 27, -8, 0.125, 2e10 or 3/4.` };
  const ex = Number(m[4] || 0);
  if (Math.abs(ex) > 5000) return { err: 'That exponent is too large; keep it between -5000 and 5000.' };
  const frac = m[3] || '';
  let n = BigInt((m[2] || '0') + frac); let d = 10n ** BigInt(frac.length);
  if (ex > 0) n *= 10n ** BigInt(ex); else if (ex < 0) d *= 10n ** BigInt(-ex);
  return red(m[1] === '-' ? -n : n, d);
}
function red(n, d) { if (d < 0n) { n = -n; d = -d; } const g = bgcd(n, d) || 1n; return { v: { n: n / g, d: d / g } }; }

// Floor of the k-th root of a non-negative BigInt (Newton's method).
export function iroot(N, k) {
  if (N < 2n) return N;
  const K = BigInt(k);
  const bits = N.toString(2).length;
  let x = 1n << BigInt(Math.ceil(bits / k)); // always >= the root
  for (;;) { const y = ((K - 1n) * x + N / x ** (K - 1n)) / K; if (y >= x) break; x = y; }
  while (x ** K > N) x -= 1n;
  while ((x + 1n) ** K <= N) x += 1n;
  return x;
}
// log10 of a positive BigInt, accurate to about 15 significant figures.
function blog10(a) { const s = a.toString(); if (s.length <= 300) return Math.log10(Number(a)); return Math.log10(Number(s.slice(0, 17))) + s.length - 17; }
function fracText(a) { return a.d === 1n ? a.n.toString() : `${a.n}/${a.d}`; }
// Exact decimal of a fraction whose denominator has only factors 2 and 5, else null.
function termDec(a) {
  let d = a.d; let k2 = 0; let k5 = 0; while (d % 2n === 0n) { d /= 2n; k2++; } while (d % 5n === 0n) { d /= 5n; k5++; }
  if (d !== 1n) return null; const k = Math.max(k2, k5); if (k === 0) return a.n.toString(); if (k > 40) return null;
  const scaled = a.n * 10n ** BigInt(k) / a.d; const neg = scaled < 0n; let s = babs(scaled).toString().padStart(k + 1, '0');
  s = `${s.slice(0, -k)}.${s.slice(-k)}`.replace(/0+$/, '').replace(/\.$/, ''); return (neg ? '-' : '') + s;
}
// Simplified radical of a whole number m (0 < m <= 1e12): m = out^n x inside with inside n-th-power free.
export function simplifyRadical(m, n) {
  let out = 1; let inside = 1; let r = m;
  const take = (p, e) => { out *= p ** Math.floor(e / n); inside *= p ** (e % n); };
  for (let p = 2; p * p <= r; p += p === 2 ? 1 : 2) { if (r % p === 0) { let e = 0; while (r % p === 0) { r /= p; e++; } take(p, e); } }
  if (r > 1) take(r, 1);
  return { out, inside };
}
// Approximate |x|^(1/n) for an exact positive fraction a, as a JS number, or a log10 when out of range.
function approxRoot(a, n) {
  const L = (blog10(a.n) - blog10(a.d)) / n;
  if (Math.abs(L) < 300) {
    const xn = Number(a.n) / Number(a.d);
    if (Number.isFinite(xn) && xn > 0 && xn < 1e300 && xn > 1e-300) {
      let r = n === 2 ? Math.sqrt(xn) : n === 3 ? Math.cbrt(xn) : Math.pow(xn, 1 / n);
      if (n <= 50) { const f = r ** n - xn; const dfx = n * r ** (n - 1); if (Number.isFinite(f) && dfx > 0) { const r2 = r - f / dfx; if (Number.isFinite(r2) && r2 > 0 && Math.abs(r2 ** n - xn) <= Math.abs(f)) r = r2; } }
      return { x: r, L };
    }
    return { x: Math.pow(10, L), L };
  }
  return { x: null, L };
}
function fmtLog(sign, L) { const e = Math.floor(L); let m = Math.pow(10, L - e); let ee = e; if (m >= 9.9999999999995) { m /= 10; ee += 1; } return `${sign < 0 ? '-' : ''}${String(Number(m.toPrecision(12)))} × 10${sup(ee)}`; }

export const META = {
  id: 'root-calculator',
  category: 'math',
  title: 'Root Calculator: Square Root, Cube Root and nth Root',
  short: 'Square, cube and nth roots',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Find the square root, cube root or any nth root of a number, with exact answers for perfect powers, simplified radicals and real roots of negatives.',
  checked: '2026-12-31',
  sources: [
    { label: 'Wolfram MathWorld: nth Root (definition, principal root, real root for odd n)', url: 'https://mathworld.wolfram.com/nthRoot.html' },
    { label: 'Wikipedia: Nth root (odd roots of negative numbers are real and negative; even roots of negatives are not real)', url: 'https://en.wikipedia.org/wiki/Nth_root' },
  ],
  assumptions: [
    'The root index n must be a whole number from 1 to 10,000; n = 2 is the square root and n = 3 the cube root.',
    'For a positive number and even n the calculator gives the positive (principal) root; the negative of it is also an nth root.',
    'For a negative number and odd n it gives the one real root, which is negative (for example ∛(−27) = −3).',
    'For a negative number and even n there is no real root, so the principal complex root is shown instead.',
    `Whole numbers up to ${MAX_DIGITS.toLocaleString('en-US')} digits, decimals and fractions are checked exactly for perfect powers; other answers are rounded to 12 significant figures (15 for roots of 100,000,000,000 or more).`,
    'The simplified radical form (such as √72 = 6√2) is given for whole numbers up to 1,000,000,000,000.',
  ],
  method: [
    'The nth root of x is the number r with rⁿ = x.',
    'For whole numbers and fractions the calculator first finds the whole-number root of the top and bottom exactly; if both are perfect nth powers the answer is exact.',
    'Otherwise it computes |x|^(1/n) in floating point, refines it with one Newton step, and puts a minus sign back for a negative x and odd n.',
    'Simplified radical: split x into prime factors, take every group of n equal factors outside the root, and leave the rest inside.',
    'Negative x with even n: the principal complex root is |x|^(1/n) × (cos(180°/n) + i sin(180°/n)).',
  ],
  faq: [
    { q: 'Why does a positive number have two square roots?', a: 'Both 5 × 5 and (−5) × (−5) equal 25, so 25 has square roots 5 and −5. The √ sign means the positive one, called the principal square root.' },
    { q: 'Can you take the cube root of a negative number?', a: 'Yes. (−3)³ = −27, so ∛(−27) = −3. Every odd root of a negative number is a negative real number.' },
    { q: 'Why is the square root of −4 not a real number?', a: 'Any real number squared is zero or positive, so nothing real squares to −4. In complex numbers the principal answer is 2i, because (2i)² = −4.' },
    { q: 'What does simplifying a radical mean?', a: 'Taking perfect powers out of the root. 72 = 36 × 2 and √36 = 6, so √72 = 6√2. The value is the same, about 8.485.' },
  ],
  guide: 'A root undoes a power. The square root of 49 is 7 because 7² = 49, and the cube root of 64 is 4 because 4³ = 64. In general the nth root of x is the number that gives x when multiplied by itself n times, written ⁿ√x or x^(1/n).\n\nThe sign of the number matters. A positive number has one positive root of every order, which is what the radical sign means; for even roots its negative is a root too. A negative number has a real root only when n is odd: ∛(−8) = −2 and the fifth root of −32 is −2. Even roots of negative numbers, such as √(−9), are not real numbers. This calculator then shows the principal complex root (3i for √(−9)) so you can see where the answer lives.\n\nWhen the number is a perfect power the answer is exact, even for very long whole numbers, decimals like 0.0016 (whose fourth root is exactly 0.2) and fractions like 27/64 (cube root 3/4). Otherwise the root is irrational and is shown to 12 significant figures with a check that raising it back to the nth power gives your number.\n\nFor whole numbers the calculator also gives the simplified radical form used in algebra classes: it splits the number into prime factors and moves every complete group of n equal factors outside the root. For example 54 = 3³ × 2, so ∛54 = 3∛2, and 72 = 2³ × 3², so √72 = 6√2.',
};

export const INPUTS = [
  { id: 'x', label: 'Number (x)', type: 'text', default: '64', placeholder: 'e.g. 64, -27, 0.0016 or 27/64', main: true },
  { id: 'n', label: 'Root n (2 = square root, 3 = cube root)', type: 'number', default: 2, min: 1, max: MAX_N, step: 1 },
];

export function calculate(v) {
  const p = parseExact(v.x);
  if (p.err === 'empty') return DASH('Root', 'Enter the number you want the root of.');
  if (p.err) return DASH('Root', p.err);
  const nRaw = v.n === '' || v.n === null || v.n === undefined ? 2 : Number(v.n);
  if (!Number.isFinite(nRaw) || nRaw < 1 || Math.floor(nRaw) !== nRaw) return DASH('Root', 'The root n must be a whole number of 1 or more (2 for a square root, 3 for a cube root).');
  if (nRaw > MAX_N) return DASH('Root', `The root n can be at most ${MAX_N.toLocaleString('en-US')}.`);
  const n = nRaw; const x = p.v; const R = rad(n);
  const xs = fracText(x); const xDisp = termDec(x) ?? xs;
  const label = `${R}${x.n < 0n || x.d !== 1n ? `(${xDisp})` : xDisp}`;
  const neg = x.n < 0n; const abs = { n: babs(x.n), d: x.d };
  const name = n === 1 ? 'first root' : n === 2 ? 'square root' : n === 3 ? 'cube root' : `${n}th root`;
  const steps = [];
  if (n === 1) {
    return { headline: { label, amount: Number(x.n) / Number(x.d) || 0, display: { text: shorten(xDisp) } }, gross: null, lines: [txt('root', 'Root', shorten(xDisp))],
      summary: `The first root of a number is the number itself: ${shorten(xDisp)}.`, notes: [] };
  }
  if (x.n === 0n) return { headline: { label, amount: 0, display: { text: '0' } }, gross: null, lines: [txt('root', 'Root', '0'), txt('check', 'Check', `0${sup(n)} = 0`)], summary: `The ${name} of 0 is 0.`, notes: [] };
  if (neg && n % 2 === 0) {
    const ap = approxRoot(abs, n);
    const notes = ['A negative number has no real root when n is even, because any real number raised to an even power is zero or positive.'];
    const mag = ap.x !== null ? ap.x : null;
    let ctext;
    if (n === 2) { const ex = exactRoot(abs, 2); const m = ex ? (termDec(ex) ?? fracText(ex)) : (mag !== null ? fmt(mag) : fmtLog(1, ap.L)); ctext = `${m}i`; steps.push(['Rewrite', `√(${xDisp}) = √${termDec(abs) ?? fracText(abs)} × √(−1)`], ['Principal value', `${m}i, since (${m}i)² = ${xDisp}`]); }
    else if (mag !== null) {
      const re = mag * Math.cos(Math.PI / n); const im = mag * Math.sin(Math.PI / n);
      ctext = `${fmt(re)} + ${fmt(im)}i`;
      steps.push(['Size of the root', `|x|^(1/${n}) = ${fmt(mag)}`], ['Angle', `180° ÷ ${n} = ${fmt(180 / n)}°`], ['Principal value', `${fmt(mag)} × (cos ${fmt(180 / n)}° + i sin ${fmt(180 / n)}°) = ${ctext}`]);
    } else ctext = `size ${fmtLog(1, ap.L)} at angle ${fmt(180 / n)}°`;
    return { headline: { label, amount: 0, display: { text: 'Not a real number' } }, gross: null,
      lines: [txt('root', 'Real root', 'None (n is even and x is negative)'), txt('complex', 'Principal complex root', ctext)],
      summary: `${label} is not a real number. Its principal complex value is ${ctext}.`, notes, table: { title: 'Steps', columns: ['Step', 'Working'], rows: steps } };
  }
  const sign = neg ? -1 : 1;
  const ex = exactRoot(abs, n);
  const lines = []; const notes = [];
  if (ex) {
    const r = { n: sign < 0 ? -ex.n : ex.n, d: ex.d };
    const dec = termDec(r); const rs = dec ?? fracText(r);
    lines.push(txt('root', 'Root', shorten(rs)));
    if (r.d !== 1n) { lines.push(txt('fraction', 'As a fraction', shorten(fracText(r)))); if (!dec) lines.push(txt('decimal', 'As a decimal', fmt(Number(r.n) / Number(r.d)))); }
    lines.push(txt('exact', 'Exact?', 'Yes, x is a perfect ' + (n === 2 ? 'square' : n === 3 ? 'cube' : `${n}th power`)));
    if (!neg && n % 2 === 0) lines.push(txt('other', 'Other real root', shorten(`-${rs}`)));
    const base = r.d === 1n && r.n >= 0n ? rs : `(${rs})`;
    steps.push(['Find r with r' + sup(n) + ' = x', `${shorten(base)}${sup(n)} = ${shorten(xDisp)}`]);
    if (neg) steps.push(['Sign', `n = ${n} is odd, so the root of a negative number is negative`]);
    steps.push(['Answer (exact)', shorten(rs)]);
    const amt = Number(r.n) / Number(r.d);
    return { headline: { label, amount: Number.isFinite(amt) ? amt : 0, display: { text: shorten(rs) } }, gross: null, lines,
      summary: `The ${name} of ${shorten(xDisp)} is ${shorten(rs)} exactly, because ${shorten(base)}${sup(n)} = ${shorten(xDisp)}.`, notes,
      table: { title: 'Steps', columns: ['Step', 'Working'], rows: steps } };
  }
  const ap = approxRoot(abs, n);
  const val = ap.x !== null ? sign * ap.x : null;
  const vs = val !== null ? fmt(val, Math.abs(val) >= 1e11 ? 15 : 12) : fmtLog(sign, ap.L);
  lines.push(txt('root', 'Root (rounded)', vs));
  lines.push(txt('exact', 'Exact?', 'No, the root is irrational'));
  if (!neg && n % 2 === 0) lines.push(txt('other', 'Other real root', vs.startsWith('-') ? vs : `-${vs}`));
  // Simplified radical for whole numbers
  if (x.d === 1n && abs.n <= BigInt(SIMPLIFY_LIMIT)) {
    const { out, inside } = simplifyRadical(Number(abs.n), n);
    if (out > 1) {
      const form = `${neg ? '-' : ''}${out}${R}${inside}`;
      lines.push(txt('simplified', 'Simplified radical', form));
      steps.push(['Factor out a perfect power', `${abs.n} = ${out}${sup(n)} × ${inside}`], ['Simplify', `${R}${neg ? `(${xDisp})` : xDisp} = ${neg ? '-' : ''}${out} × ${R}${inside} = ${form}`]);
    } else steps.push(['Simplify', `${abs.n} has no factor that is a perfect ${n === 2 ? 'square' : n === 3 ? 'cube' : `${n}th power`} above 1, so ${R}${abs.n} is already simplest`]);
  } else if (x.d === 1n) notes.push('The simplified radical form is only worked out for whole numbers up to 1,000,000,000,000.');
  if (x.d === 1n && digits(abs.n) > MAX_DIGITS) notes.push(`Numbers over ${MAX_DIGITS.toLocaleString('en-US')} digits are not checked for an exact root.`);
  if (neg) steps.push(['Sign', `n = ${n} is odd, so the root of a negative number is negative`]);
  if (val !== null && Math.abs(ap.L) < 300) { const back = val ** n; if (Number.isFinite(back)) { steps.push(['Check', `${vs.includes('×') || val < 0 ? `(${vs})` : vs}${sup(n)} ≈ ${fmt(back, 10)}`]); } }
  steps.push(['Answer (rounded)', vs]);
  return { headline: { label, amount: val !== null && Number.isFinite(val) ? val : 0, display: { text: vs } }, gross: null, lines,
    summary: `The ${name} of ${shorten(xDisp)} is about ${vs}.`, notes, table: { title: 'Steps', columns: ['Step', 'Working'], rows: steps } };
}
// Exact n-th root of a non-negative fraction, or null.
function exactRoot(a, n) {
  if (digits(a.n) > MAX_DIGITS || digits(a.d) > MAX_DIGITS) return null;
  const rn = iroot(a.n, n); const rd = iroot(a.d, n); const K = BigInt(n);
  return rn ** K === a.n && rd ** K === a.d ? { n: rn, d: rd } : null;
}
