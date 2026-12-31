// Quadratic formula calculator: solves ax^2 + bx + c = 0 with x = (-b ± √(b^2 - 4ac)) / 2a.
// Real or complex roots, discriminant, vertex, exact simplified radical form (for whole-number or short-decimal inputs)
// and decimals. Pure ES module, no imports.

const num = (x) => { if (x === '' || x === null || x === undefined) return NaN; const n = Number(String(x).replace(/,/g, '').trim()); return Number.isFinite(n) ? n : NaN; };
const babs = (x) => (x < 0n ? -x : x);
const bgcd = (a, b) => { a = babs(a); b = babs(b); while (b) { [a, b] = [b, a % b]; } return a; };
function isqrt(n) { if (n < 2n) return n; let x = BigInt(Math.floor(Math.sqrt(Number(n)))); while (x * x > n) x--; while ((x + 1n) * (x + 1n) <= n) x++; return x; }

// Write a decimal for display: up to `p` decimal places, trailing zeros dropped, no "-0".
function dec(x, p) {
  if (!Number.isFinite(x)) return '–';
  const ax = Math.abs(x);
  let s;
  if (ax !== 0 && (ax >= 1e15 || ax < 1e-9)) s = x.toExponential(Math.min(p, 12)).replace(/\.?0+e/, 'e');
  else { s = x.toFixed(p); if (s.includes('.')) s = s.replace(/\.?0+$/, ''); }
  if (/^-0(\.0*)?$/.test(s)) s = '0';
  return s;
}
// Reduced fraction n/d as text (d > 0 after reduction).
function frac(n, d) {
  if (d < 0n) { n = -n; d = -d; }
  const g = bgcd(n, d) || 1n; n /= g; d /= g;
  return d === 1n ? String(n) : `${n}/${d}`;
}
// Split |D| into k^2 * m with m square-free (trial division up to the cube root; |D| is capped at 10^18).
function squarePart(D) {
  let rest = babs(D), k = 1n, m = 1n;
  // |D| <= 10^18: after trial division to 10^6 what is left is 1, a prime, or a product of two primes above 10^6.
  for (let p = 2n; p * p <= rest && p <= 1000000n; p += (p === 2n ? 1n : 2n)) {
    let e = 0; while (rest % p === 0n) { rest /= p; e++; }
    for (let i = 0; i < Math.floor(e / 2); i++) k *= p;
    if (e % 2) m *= p;
  }
  if (rest > 1n) { const r = isqrt(rest); if (r * r === rest) k *= r; else m *= rest; }
  return { k, m };
}
// Decimal places in a typed number (null if written in exponent form).
function places(x) { const s = String(x); if (/e/i.test(s)) return null; const i = s.indexOf('.'); return i < 0 ? 0 : s.length - i - 1; }

export const META = {
  id: 'quadratic-formula-calculator',
  category: 'math',
  title: 'Quadratic Formula Calculator (Real and Complex Roots)',
  short: 'Quadratic formula',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Solve ax² + bx + c = 0: real or complex roots, the discriminant, the vertex, exact simplified radical form and decimals, with worked steps.',
  checked: '2026-12-31',
  sources: [
    { label: 'Newcastle University: The quadratic formula (formula, discriminant cases, worked examples)', url: 'https://www.mas.ncl.ac.uk/ask/numeracy-maths-statistics/core-mathematics/pure-maths/algebra/the-quadratic-formula.html' },
    { label: 'CalculatorSoup: Quadratic Formula Calculator (worked examples with radical and complex roots, vertex)', url: 'https://calculatorsoup.com/calculators/algebra/quadratic-formula-calculator.php' },
    { label: 'Wikipedia: Quadratic formula (discriminant cases, numerically stable form)', url: 'https://en.wikipedia.org/wiki/Quadratic_formula' },
  ],
  assumptions: [
    'The exact (radical) form is given when a, b and c are whole numbers or short decimals; decimals are first multiplied by a power of 10 so all three are whole numbers, which does not change the roots.',
    'Decimal roots are worked out with the numerically stable form of the formula (one root from the formula, the other from c/(a·x1)) to avoid loss of accuracy when b² is much larger than 4ac.',
    'If a is 0 the equation is linear (bx + c = 0) and is solved as such.',
  ],
  method: [
    'Discriminant D = b² − 4ac.',
    'If D > 0 there are two real roots, if D = 0 one repeated real root, and if D < 0 two complex roots that are conjugates.',
    'Roots x = (−b ± √D) / 2a; for D < 0, √D = i√(−D).',
    'The square root is simplified by taking out square factors (√44 = 2√11) and the fractions are reduced.',
    'Vertex = (−b/2a, c − b²/4a); the axis of symmetry is x = −b/2a.',
  ],
  faq: [
    { q: 'What does the discriminant tell you?', a: 'D = b² − 4ac. If D is positive the parabola crosses the x-axis twice (two real roots), if D is zero it touches it once (one repeated root), and if D is negative it never crosses it, so the roots are a pair of complex numbers.' },
    { q: 'How do I simplify the square root?', a: 'Take out the largest square factor. For x² − 8x + 5 = 0, D = 44 = 4 × 11, so √44 = 2√11 and the roots are (8 ± 2√11)/2 = 4 ± √11.' },
    { q: 'What if a is 0?', a: 'Then there is no x² term and the equation is linear: bx + c = 0 gives x = −c/b. The calculator solves that case and says so.' },
    { q: 'What are complex roots?', a: 'When D is negative there is no real square root, so the roots are written with i = √−1. For 5x² + 20x + 32 = 0, D = −240 and x = −2 ± (2√15/5)i, about −2 ± 1.54919i.' },
  ],
  guide: 'A quadratic equation has the form ax² + bx + c = 0, where a is not zero. The quadratic formula x = (−b ± √(b² − 4ac)) / 2a gives every solution, whether or not the equation factors neatly. Type the three coefficients, including their signs: for x² − 8x + 5 = 0 enter a = 1, b = −8 and c = 5.\n\nThe number under the square root, b² − 4ac, is the discriminant. A positive discriminant means two different real roots, zero means one repeated root, and a negative value means two complex roots of the form p ± qi. The calculator shows the discriminant first, then the roots as exact simplified radicals and as decimals to the number of places you choose.\n\nThe graph of y = ax² + bx + c is a parabola. Its turning point, the vertex, sits at x = −b/2a, and the vertical line through it is the axis of symmetry. If a is positive the parabola opens upward and the vertex is the lowest point; if a is negative it opens downward and the vertex is the highest point. The y-intercept is c.\n\nThe working table follows the textbook steps so you can check homework: the discriminant, the simplified square root and each root. If your coefficients have decimals, they are scaled up to whole numbers before the exact form is found, so 0.5x² + x − 1 = 0 is treated as 5x² + 10x − 10 = 0, which has the same roots.',
};

export const INPUTS = [
  { id: 'a', label: 'a (x² coefficient)', type: 'number', default: 1, step: 1, main: true, allowZero: true },
  { id: 'b', label: 'b (x coefficient)', type: 'number', default: -8, step: 1, required: true },
  { id: 'c', label: 'c (constant)', type: 'number', default: 5, step: 1, required: true },
  { id: 'places', label: 'Decimal places', type: 'number', default: 6, min: 0, max: 12, step: 1, advanced: true },
];

const dash = { text: '–' };
const fail = (summary) => ({ headline: { label: 'Roots', amount: 0, display: dash }, gross: null, lines: [], summary, notes: [] });
const sgn = (n) => (n < 0 ? `- ${String(n).replace('-', '')}` : `+ ${n}`);
function eqText(a, b, c) {
  const t = [];
  const co = (n, v) => { const s = String(n); const abs = s.replace('-', ''); return (abs === '1' && v ? '' : abs) + v; };
  for (const [n, v] of [[a, 'x²'], [b, 'x'], [c, '']]) {
    if (String(n) === '0') continue;
    const neg = String(n).startsWith('-');
    t.push(t.length ? `${neg ? '-' : '+'} ${co(n, v)}` : `${neg ? '-' : ''}${co(n, v)}`);
  }
  return `${t.join(' ') || '0'} = 0`;
}

// Exact roots for whole-number a, b, c (BigInt). Returns { text, roots: [..], sqrtText } or null when too large.
function exact(A, B, C) {
  const D = B * B - 4n * A * C;
  const den = 2n * A;
  if (babs(D) > 10n ** 18n) return { D, tooBig: true };
  const { k, m } = squarePart(D);
  const neg = D < 0n;
  if (D === 0n) { const r = frac(-B, den); return { D, k, m, text: `x = ${r}`, roots: [r], sqrtText: '0' }; }
  const sqrtText = `${k === 1n && (m !== 1n || neg) ? '' : k}${neg ? 'i' : ''}${m === 1n ? '' : '√' + m}`;
  if (m === 1n && !neg) { const r1 = frac(-B + k, den), r2 = frac(-B - k, den); return { D, k, m, text: `x = ${r1} or x = ${r2}`, roots: [r1, r2], sqrtText }; }
  // x = -B/den ± (k/den)√m  (times i if D < 0)
  const re = frac(-B, den);
  let sn = k, sd = babs(den); const g = bgcd(sn, sd) || 1n; sn /= g; sd /= g;
  let rad = m === 1n ? String(sn) : `${sn === 1n ? '' : sn}√${m}`;
  if (sd !== 1n) rad = `${rad}/${sd}`;
  let part;
  if (neg) part = !rad.includes('√') ? (rad === '1' ? 'i' : rad.includes('/') ? `(${rad})i` : `${rad}i`) : rad === `√${m}` ? `i√${m}` : `(${rad})i`;
  else part = rad;
  const text = re === '0' ? `x = ± ${part}` : `x = ${re} ± ${part}`;
  const r1 = re === '0' ? part : `${re} + ${part}`, r2 = re === '0' ? `-${part}` : `${re} - ${part}`;
  return { D, k, m, text, roots: [r1, r2], sqrtText };
}

export function calculate(v) {
  const a0 = num(v.a), b0 = num(v.b), c0 = num(v.c);
  let p = Math.round(num(v.places)); if (!Number.isFinite(p)) p = 6; p = Math.min(12, Math.max(0, p));
  if ([a0, b0, c0].some(Number.isNaN)) return fail('Enter the three coefficients a, b and c (use 0 for a missing term).');
  if (Math.max(Math.abs(a0), Math.abs(b0), Math.abs(c0)) > 1e150) return fail('Those coefficients are too large to work with accurately; keep them below 10^150.');
  const notes = [];
  // Linear case
  if (a0 === 0) {
    if (b0 === 0) {
      const t = c0 === 0 ? 'Every x is a solution' : 'No solution';
      return { headline: { label: 'Roots', amount: 0, display: { text: t } }, gross: null, lines: [], summary: c0 === 0 ? 'With a = b = c = 0 the equation reads 0 = 0, which is true for every x.' : `With a = b = 0 the equation reads ${c0} = 0, which is never true, so there is no solution.`, notes: ['a is 0, so this is not a quadratic equation.'] };
    }
    const x = -c0 / b0;
    let ex = null;
    if (Number.isSafeInteger(b0) && Number.isSafeInteger(c0)) ex = frac(-BigInt(c0), BigInt(b0));
    return {
      headline: { label: 'Root (linear equation)', amount: x, display: { text: `x = ${ex && ex.includes('/') ? ex + ' ≈ ' + dec(x, p) : dec(x, p)}` } },
      gross: null,
      lines: [{ id: 'root1', label: 'Root', amount: 0, kind: 'info', text: dec(x, p) }],
      summary: `a is 0, so ${b0}x ${sgn(c0)} = 0 is a linear equation with the single root x = -c/b = ${ex || dec(x, p)}.`,
      notes: ['a is 0, so this is not a quadratic equation; it was solved as bx + c = 0.'],
    };
  }
  const D = b0 * b0 - 4 * a0 * c0;
  // Exact form: scale short decimals up to whole numbers
  let ex = null, scale = 1;
  const pl = [a0, b0, c0].map(places);
  if (pl.every((q) => q !== null) && Math.max(...pl) <= 6) {
    scale = 10 ** Math.max(...pl);
    const ints = [a0, b0, c0].map((x) => Math.round(x * scale));
    if (ints.every(Number.isSafeInteger) && ints.every((n, i) => Math.abs(n - [a0, b0, c0][i] * scale) < 1e-6 * Math.max(1, Math.abs(n)))) {
      let [A, B, C] = ints.map(BigInt);
      const g = bgcd(bgcd(A, B), C) || 1n; // divide out a common factor so the working stays small
      if (scale > 1 || g > 1n) notes.push(`Worked as ${eqText(A / g, B / g, C / g)}${scale > 1 ? ` (multiplied by ${scale}${g > 1n ? ` and divided by ${g}` : ''} to clear decimals)` : ` (divided by the common factor ${g})`}; the roots are the same.`);
      A /= g; B /= g; C /= g;
      ex = exact(A, B, C);
      if (ex.tooBig) { notes.push('The discriminant is above 10^18, so the exact radical form is not simplified; decimals are shown.'); ex = { ...ex, text: null }; }
    }
  }
  let r1, r2, im = 0, kind;
  const vx = -b0 / (2 * a0), vy = c0 - (b0 * b0) / (4 * a0);
  if (D > 0) {
    kind = 'two real roots';
    const q = -0.5 * (b0 + (b0 >= 0 ? 1 : -1) * Math.sqrt(D));
    const x1 = q / a0, x2 = c0 / q;
    [r1, r2] = x1 >= x2 ? [x1, x2] : [x2, x1];
  } else if (D === 0) {
    kind = 'one repeated real root'; r1 = r2 = vx;
  } else {
    kind = 'two complex roots'; r1 = r2 = vx; im = Math.sqrt(-D) / (2 * Math.abs(a0));
  }
  const decTxt = D < 0 ? (dec(r1, p) === '0' ? [`${dec(im, p)}i`, `-${dec(im, p)}i`] : [`${dec(r1, p)} + ${dec(im, p)}i`, `${dec(r1, p)} - ${dec(im, p)}i`]) : D === 0 ? [dec(r1, p)] : [dec(r1, p), dec(r2, p)];
  const exactText = ex && ex.text ? ex.text : null;
  const head = exactText || `x = ${decTxt.join(' or ')}`;
  const lines = [
    { id: 'discriminant', label: 'Discriminant (b² - 4ac)', amount: 0, kind: 'info', text: ex && ex.D !== undefined && scale === 1 && !notes.length ? String(ex.D) : dec(D, p) },
    { id: 'type', label: 'Type of roots', amount: 0, kind: 'info', text: kind },
  ];
  if (exactText) lines.push({ id: 'exact', label: 'Exact roots', amount: 0, kind: 'info', text: exactText.replace(/x = /g, '') });
  lines.push({ id: 'root1', label: D === 0 ? 'Root (decimal)' : 'Root 1 (decimal)', amount: 0, kind: 'info', text: decTxt[0] });
  if (decTxt[1]) lines.push({ id: 'root2', label: 'Root 2 (decimal)', amount: 0, kind: 'info', text: decTxt[1] });
  lines.push(
    { id: 'vertex', label: 'Vertex', amount: 0, kind: 'info', text: `(${dec(vx, p)}, ${dec(vy, p)})` },
    { id: 'axis', label: 'Axis of symmetry', amount: 0, kind: 'info', text: `x = ${dec(vx, p)}` },
    { id: 'opens', label: 'Parabola opens', amount: 0, kind: 'info', text: a0 > 0 ? 'upward (vertex is the minimum)' : 'downward (vertex is the maximum)' },
    { id: 'yint', label: 'y-intercept', amount: 0, kind: 'info', text: `(0, ${dec(c0, p)})` },
    { id: 'sum', label: 'Sum of roots (-b/a)', amount: 0, kind: 'info', text: dec(-b0 / a0, p) },
    { id: 'product', label: 'Product of roots (c/a)', amount: 0, kind: 'info', text: dec(c0 / a0, p) },
  );
  const rows = [
    ['Equation', eqText(a0, b0, c0)],
    ['Formula', 'x = (-b ± √(b² - 4ac)) / 2a'],
    ['Discriminant', `D = (${b0})² - 4(${a0})(${c0}) = ${dec(D, p)}`],
  ];
  if (ex && ex.text && scale === 1 && !notes.length) {
    rows.push(['Square root', D < 0 ? `√(${ex.D}) = i√${-ex.D} = ${ex.sqrtText}` : `√${ex.D} = ${ex.sqrtText}`]);
    rows.push(['Substitute', `x = (${-b0} ± ${ex.sqrtText}) / ${2 * a0}`]);
    rows.push(['Simplify', ex.text]);
  } else if (ex && ex.text) {
    rows.push(['Exact form', ex.text]);
  }
  rows.push(['Decimals', `x = ${decTxt.join(' or ')}`]);
  rows.push(['Vertex', `x = -b/2a = ${dec(vx, p)}; y = c - b²/4a = ${dec(vy, p)}`]);
  return {
    headline: { label: 'Roots', amount: D >= 0 ? r1 : 0, display: { text: head } },
    gross: null,
    lines,
    summary: `${eqText(a0, b0, c0)} has ${kind}: ${exactText ? exactText.replace(/x = /g, '') + (/[±/]/.test(exactText) ? ' (' + decTxt.join(', ') + ')' : '') : decTxt.join(', ')}. The vertex is at (${dec(vx, p)}, ${dec(vy, p)}).`,
    notes,
    table: { title: 'Working', columns: ['Step', 'Working'], rows },
  };
}
