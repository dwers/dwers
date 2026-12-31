// Pythagorean theorem calculator: the missing side of a right triangle from the other two, with an exact root form
// for whole-number sides. Pure ES module, no imports.

const UNITS = [
  { value: 'none', label: 'No unit' }, { value: 'mm', label: 'Millimetres (mm)' }, { value: 'cm', label: 'Centimetres (cm)' },
  { value: 'm', label: 'Metres (m)' }, { value: 'km', label: 'Kilometres (km)' }, { value: 'in', label: 'Inches (in)' },
  { value: 'ft', label: 'Feet (ft)' }, { value: 'yd', label: 'Yards (yd)' }, { value: 'mi', label: 'Miles (mi)' },
];
const num = (x) => { const n = Number(x); return Number.isFinite(n) ? n : 0; };
const nf = new Intl.NumberFormat('en-US', { maximumFractionDigits: 6 });
const fmt = (x) => (!Number.isFinite(x) ? '–' : x !== 0 && Math.abs(x) < 1e-4 ? String(Number(x.toPrecision(6))) : nf.format(Number(x.toPrecision(10))));

// √n for a whole number n as k√m with m square-free (n up to 10^12; larger returns null).
export function simplifyRoot(n) {
  if (!Number.isSafeInteger(n) || n < 0 || n > 1e12) return null;
  let k = 1, m = n;
  for (let p = 2; p * p <= m; p++) { while (m % (p * p) === 0) { m /= p * p; k *= p; } }
  return { k, m };
}
const rootText = ({ k, m }) => (m === 1 ? String(k) : `${k === 1 ? '' : k}√${m}`);

export const META = {
  id: 'pythagorean-theorem-calculator',
  category: 'math',
  title: 'Pythagorean Theorem Calculator (Find the Missing Side)',
  short: 'Pythagorean theorem',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Find the missing side of a right triangle with a² + b² = c²: the hypotenuse from two legs, or a leg from the hypotenuse and the other leg.',
  checked: '2026-12-31',
  sources: [
    { label: 'Wolfram MathWorld: Pythagorean Theorem', url: 'https://mathworld.wolfram.com/PythagoreanTheorem.html' },
    { label: 'Wolfram MathWorld: Right Triangle', url: 'https://mathworld.wolfram.com/RightTriangle.html' },
  ],
  assumptions: [
    'The triangle has a right angle; a and b are the legs that meet at it and c is the hypotenuse across from it.',
    'An exact root form (for example 5√2) is shown when the squares add up to a whole number up to 10^12.',
  ],
  method: [
    'Hypotenuse: c = √(a² + b²).',
    'Leg: a = √(c² − b²) or b = √(c² − a²); the hypotenuse must be the longest side.',
    'For whole-number results under the root, square factors are taken out, for example √50 = √(25 × 2) = 5√2.',
  ],
  faq: [
    { q: 'What is the Pythagorean theorem?', a: 'In a right triangle the square of the hypotenuse equals the sum of the squares of the two legs: a² + b² = c². So legs of 3 and 4 give a hypotenuse of 5, because 9 + 16 = 25.' },
    { q: 'Why do I get an error when finding a leg?', a: 'The hypotenuse is always the longest side. If the hypotenuse you enter is not longer than the leg, c² − a² is zero or negative and no right triangle exists.' },
    { q: 'What are Pythagorean triples?', a: 'Whole numbers that fit a² + b² = c² exactly, such as 3-4-5, 5-12-13 and 8-15-17. Any multiple of a triple, like 6-8-10, is also a triple.' },
  ],
  guide: 'The Pythagorean theorem links the three sides of any right triangle: the two legs squared and added together equal the hypotenuse squared, a² + b² = c². Choose which side you want to find, then type the other two.\n\nTo find the hypotenuse, square both legs, add them and take the square root. Legs of 6 and 8 give 36 + 64 = 100, and √100 = 10. To find a leg, square the hypotenuse, subtract the square of the known leg, and take the square root. A hypotenuse of 13 and a leg of 5 give 169 − 25 = 144, so the missing leg is 12.\n\nWhen the numbers under the root are whole, the calculator also gives the exact form. Legs of 5 and 5 give √50, which simplifies to 5√2, about 7.071068. That form is often what homework asks for.\n\nThe same rule finds a straight-line distance: how far apart two points are on a map, the diagonal of a screen or a room, or how long a ladder needs to be to reach a given height from a given distance out.',
};

export const INPUTS = [
  { id: 'find', label: 'Find', type: 'select', default: 'c', main: true, options: [{ value: 'c', label: 'Hypotenuse c (from legs a and b)' }, { value: 'a', label: 'Leg a (from leg b and hypotenuse c)' }, { value: 'b', label: 'Leg b (from leg a and hypotenuse c)' }] },
  { id: 'a', label: 'Leg a', type: 'number', default: 0, min: 0, step: 0.1, blank: true },
  { id: 'b', label: 'Leg b', type: 'number', default: 0, min: 0, step: 0.1, blank: true },
  { id: 'c', label: 'Hypotenuse c', type: 'number', default: 0, min: 0, step: 0.1, blank: true },
  { id: 'unit', label: 'Length unit', type: 'select', default: 'none', options: UNITS, advanced: true },
];

export function calculate(v) {
  const find = ['a', 'b', 'c'].includes(v.find) ? v.find : 'c';
  const unit = UNITS.some((u) => u.value === v.unit) ? v.unit : 'none';
  const u = unit === 'none' ? '' : ` ${unit}`;
  const a = Math.max(0, num(v.a)), b = Math.max(0, num(v.b)), c = Math.max(0, num(v.c));
  const label = find === 'c' ? 'Hypotenuse c' : `Leg ${find}`;
  const none = (summary) => ({ headline: { label, amount: 0, display: { text: '–' } }, gross: null, lines: [], summary, notes: [] });
  let x, sq, rows;
  if (find === 'c') {
    if (!(a > 0 && b > 0)) return none('Enter both legs, a and b, to find the hypotenuse.');
    x = Math.hypot(a, b); sq = a * a + b * b;
    rows = [`c² = a² + b² = ${fmt(a)}² + ${fmt(b)}² = ${fmt(a * a)} + ${fmt(b * b)} = ${fmt(sq)}`];
  } else {
    const k = find === 'a' ? b : a, kn = find === 'a' ? 'b' : 'a';
    if (!(k > 0 && c > 0)) return none(`Enter leg ${kn} and the hypotenuse c to find leg ${find}.`);
    if (k >= c) return none(`The hypotenuse (${fmt(c)}) must be longer than leg ${kn} (${fmt(k)}).`);
    x = Math.sqrt((c - k) * (c + k)); sq = c * c - k * k;
    rows = [`${find}² = c² − ${kn}² = ${fmt(c)}² − ${fmt(k)}² = ${fmt(c * c)} − ${fmt(k * k)} = ${fmt(sq)}`];
  }
  const used = find === 'c' ? [a, b] : find === 'a' ? [b, c] : [a, c];
  const exact = used.every(Number.isInteger) ? simplifyRoot(Math.round(sq)) : null;
  const exactTxt = exact && exact.m !== 1 ? rootText(exact) : null;
  rows.push(`${find} = √${fmt(sq)}${exactTxt ? ` = ${exactTxt}` : ''} = ${fmt(x)}`);
  const legs = find === 'c' ? [a, b] : find === 'a' ? [x, b] : [a, x];
  const hyp = find === 'c' ? x : c;
  const lines = [
    { id: 'answer', label, amount: 0, kind: 'info', text: fmt(x) + u },
    ...(exactTxt ? [{ id: 'exact', label: 'Exact form', amount: 0, kind: 'info', text: exactTxt + u }] : []),
    { id: 'square', label: `${find}²`, amount: 0, kind: 'info', text: fmt(sq) },
    { id: 'area', label: 'Area of the triangle', amount: 0, kind: 'info', text: fmt(legs[0] * legs[1] / 2) + (unit === 'none' ? ' sq units' : ` ${unit}²`) },
    { id: 'perimeter', label: 'Perimeter', amount: 0, kind: 'info', text: fmt(legs[0] + legs[1] + hyp) + u },
  ];
  return {
    headline: { label, amount: x, display: { text: fmt(x) + u } },
    gross: null,
    lines,
    summary: `${label} = √${fmt(sq)}${exactTxt ? ` = ${exactTxt}` : ''} = ${fmt(x)}${u}.`,
    notes: [],
    table: { title: 'Worked steps', columns: ['Step', 'Working'], rows: rows.map((r, i) => [String(i + 1), r]) },
  };
}
