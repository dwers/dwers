// Right triangle calculator: from any two of leg a, leg b, hypotenuse c, angle A, angle B and area, find the rest.
// Pure ES module, no imports.

const D2R = Math.PI / 180;
const UNITS = [
  { value: 'none', label: 'No unit' }, { value: 'mm', label: 'Millimetres (mm)' }, { value: 'cm', label: 'Centimetres (cm)' },
  { value: 'm', label: 'Metres (m)' }, { value: 'km', label: 'Kilometres (km)' }, { value: 'in', label: 'Inches (in)' },
  { value: 'ft', label: 'Feet (ft)' }, { value: 'yd', label: 'Yards (yd)' }, { value: 'mi', label: 'Miles (mi)' },
];
const num = (x) => { const n = Number(x); return Number.isFinite(n) ? n : 0; };
const nf = new Intl.NumberFormat('en-US', { maximumFractionDigits: 6 });
const fmt = (x) => (!Number.isFinite(x) ? '–' : x !== 0 && Math.abs(x) < 1e-4 ? String(Number(x.toPrecision(6))) : nf.format(Number(x.toPrecision(10))));

export const META = {
  id: 'right-triangle-calculator',
  category: 'math',
  title: 'Right Triangle Calculator (Sides, Angles, Area)',
  short: 'Right triangle',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Enter any two of the legs, hypotenuse, angles or area of a right triangle to find every side, angle, the area, perimeter and height.',
  checked: '2026-12-31',
  sources: [
    { label: 'Wolfram MathWorld: Right Triangle (a² + b² = c², area, inradius, circumradius)', url: 'https://mathworld.wolfram.com/RightTriangle.html' },
    { label: 'Wolfram MathWorld: Pythagorean Theorem', url: 'https://mathworld.wolfram.com/PythagoreanTheorem.html' },
    { label: 'NIST DLMF §4.17: exact values of sine, cosine and tangent', url: 'https://dlmf.nist.gov/4.17' },
  ],
  assumptions: [
    'The right angle is C, so c is the hypotenuse; angle A is opposite leg a and angle B is opposite leg b.',
    'Angles are in degrees and A + B = 90°.',
    'Enter exactly two values, not both angles: two angles fix the shape but not the size.',
    'With the hypotenuse and the area, the longer leg is called a; swap the labels if you need the other way round.',
  ],
  method: [
    'Two legs: c = √(a² + b²). A leg and the hypotenuse: the other leg = √(c² − a²).',
    'A side and an angle: sin A = a/c, cos A = b/c, tan A = a/b, and B = 90° − A.',
    'Area and a leg: the other leg = 2 × area / leg. Area and an angle: a = √(2 × area × tan A).',
    'Area and hypotenuse: a + b = √(c² + 4 × area) and a − b = √(c² − 4 × area), which needs area ≤ c²/4.',
    'Then area = ab/2, perimeter = a + b + c, height to the hypotenuse = ab/c, inradius = (a + b − c)/2 and circumradius = c/2 (MathWorld).',
  ],
  faq: [
    { q: 'Which side is the hypotenuse?', a: 'The hypotenuse is the longest side, across from the right angle. It must be longer than either leg, so a leg of 5 and a hypotenuse of 4 is not a right triangle.' },
    { q: 'Can I find the sides from the two angles?', a: 'No. Two angles (which always add up to 90°) give the shape but not the size. Add one length or the area.' },
    { q: 'What is the largest area for a given hypotenuse?', a: 'c²/4, when both legs are equal (a 45-45-90 triangle). Any larger area is impossible for that hypotenuse.' },
  ],
  guide: 'A right triangle has one 90° corner. The two sides that meet there are the legs, a and b, and the side across from it is the hypotenuse, c. Angle A sits across from leg a and angle B across from leg b, and together they always make 90°.\n\nFill in any two boxes and leave the rest empty. Two legs, a leg and the hypotenuse, a length and an angle, or the area with a length or an angle all work. Two angles alone do not, because a triangle can be scaled up or down without changing its angles.\n\nThe calculator uses the Pythagorean theorem, a² + b² = c², and the basic trig ratios: sine is opposite over hypotenuse, cosine is adjacent over hypotenuse and tangent is opposite over adjacent. From the full set of sides it adds the area (half the product of the legs), the perimeter, the height from the right angle down to the hypotenuse, and the radii of the circles inside and around the triangle. The hypotenuse is always a diameter of the circle around a right triangle, so that radius is simply c/2.\n\nThe steps show which formula was used. Values are rounded for display only.',
};

const box = (id, label, extra = {}) => ({ id, label, type: 'number', default: 0, min: 0, step: 0.1, blank: true, ...extra });
export const INPUTS = [
  { id: 'unit', label: 'Length unit', type: 'select', default: 'none', options: UNITS, main: true },
  box('a', 'Leg a'), box('b', 'Leg b'), box('c', 'Hypotenuse c'),
  box('A', 'Angle A (degrees, opposite leg a)', { max: 90 }), box('B', 'Angle B (degrees, opposite leg b)', { max: 90 }),
  box('area', 'Area'),
];

export function solveRight(g) {
  const keys = ['a', 'b', 'c', 'A', 'B', 'area'].filter((k) => g[k] > 0);
  const msg = (error) => ({ ok: false, error });
  if (keys.length < 2) return msg(keys.length ? 'Enter one more value: any two of the legs, hypotenuse, angles or area.' : 'Enter any two values: legs a and b, hypotenuse c, angles A and B, or the area.');
  if (keys.length > 2) return msg('Enter only two values and clear the others, so they cannot disagree.');
  if (keys.includes('A') && keys.includes('B')) return msg('Two angles fix the shape but not the size. Replace one angle with a side or the area.');
  for (const k of ['A', 'B']) if (g[k] >= 90) return msg(`Angle ${k} must be less than 90°.`);
  let { a, b, c, A, area } = g;
  const steps = [];
  const has = (k) => keys.includes(k);
  // turn a known B into A so the formulas below need only A
  if (has('B')) { A = 90 - g.B; steps.push(`A = 90° − B = 90° − ${fmt(g.B)}° = ${fmt(A)}°`); }
  const hasA = has('A') || has('B');
  if (has('a') && has('b')) { c = Math.hypot(a, b); steps.push(`c = √(a² + b²) = √(${fmt(a * a)} + ${fmt(b * b)}) = ${fmt(c)}`); }
  else if (has('c') && (has('a') || has('b'))) {
    const leg = has('a') ? a : b, o = has('a') ? 'b' : 'a';
    if (leg >= c) return msg(`The hypotenuse (${fmt(c)}) must be longer than leg ${has('a') ? 'a' : 'b'} (${fmt(leg)}).`);
    const other = Math.sqrt((c - leg) * (c + leg));
    steps.push(`${o} = √(c² − ${has('a') ? 'a' : 'b'}²) = √(${fmt(c * c)} − ${fmt(leg * leg)}) = ${fmt(other)}`);
    if (has('a')) b = other; else a = other;
  } else if (hasA && has('a')) { c = a / Math.sin(A * D2R); b = a / Math.tan(A * D2R); steps.push(`c = a / sin A = ${fmt(c)}; b = a / tan A = ${fmt(b)}`); }
  else if (hasA && has('b')) { a = b * Math.tan(A * D2R); c = b / Math.cos(A * D2R); steps.push(`a = b × tan A = ${fmt(a)}; c = b / cos A = ${fmt(c)}`); }
  else if (hasA && has('c')) { a = c * Math.sin(A * D2R); b = c * Math.cos(A * D2R); steps.push(`a = c × sin A = ${fmt(a)}; b = c × cos A = ${fmt(b)}`); }
  else if (has('area') && (has('a') || has('b'))) {
    if (has('a')) { b = 2 * area / a; steps.push(`b = 2 × area / a = 2 × ${fmt(area)} / ${fmt(a)} = ${fmt(b)}`); }
    else { a = 2 * area / b; steps.push(`a = 2 × area / b = 2 × ${fmt(area)} / ${fmt(b)} = ${fmt(a)}`); }
    c = Math.hypot(a, b); steps.push(`c = √(a² + b²) = ${fmt(c)}`);
  } else if (has('area') && has('c')) {
    const max = c * c / 4;
    if (area > max * (1 + 1e-12)) return msg(`No right triangle with hypotenuse ${fmt(c)} has an area above c²/4 = ${fmt(max)}.`);
    const sum = Math.sqrt(c * c + 4 * area), diff = Math.sqrt(Math.max(0, c * c - 4 * area));
    a = (sum + diff) / 2; b = (sum - diff) / 2;
    steps.push(`a + b = √(c² + 4 × area) = ${fmt(sum)}; a − b = √(c² − 4 × area) = ${fmt(diff)}; so a = ${fmt(a)}, b = ${fmt(b)}`);
  } else if (has('area') && hasA) {
    a = Math.sqrt(2 * area * Math.tan(A * D2R)); b = 2 * area / a; c = Math.hypot(a, b);
    steps.push(`a = √(2 × area × tan A) = ${fmt(a)}; b = 2 × area / a = ${fmt(b)}; c = √(a² + b²) = ${fmt(c)}`);
  } else return msg('That pair of values cannot fix a right triangle.');
  if (!(hasA)) { A = Math.atan2(a, b) / D2R; steps.push(`A = atan(a / b) = ${fmt(A)}°; B = 90° − A = ${fmt(90 - A)}°`); }
  const B = 90 - A;
  const K = a * b / 2;
  return { ok: true, a, b, c, A, B, area: K, per: a + b + c, h: a * b / c, r: (a + b - c) / 2, R: c / 2, steps };
}

export function calculate(v) {
  const unit = UNITS.some((u) => u.value === v.unit) ? v.unit : 'none';
  const u = unit === 'none' ? '' : ` ${unit}`, u2 = unit === 'none' ? ' sq units' : ` ${unit}²`;
  const g = {}; for (const k of ['a', 'b', 'c', 'A', 'B', 'area']) g[k] = Math.max(0, num(v[k]));
  const r = solveRight(g);
  if (!r.ok) return { headline: { label: 'Hypotenuse c', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary: r.error, notes: [] };
  const L = (id, label, text) => ({ id, label, amount: 0, kind: 'info', text });
  const steps = [...r.steps, `Area = ab / 2 = ${fmt(r.area)}; perimeter = a + b + c = ${fmt(r.per)}`, `Height to hypotenuse = ab / c = ${fmt(r.h)}; inradius = (a + b − c) / 2 = ${fmt(r.r)}; circumradius = c / 2 = ${fmt(r.R)}`];
  return {
    headline: { label: 'Hypotenuse c', amount: r.c, display: { text: fmt(r.c) + u } },
    gross: null,
    lines: [
      L('a', 'Leg a', fmt(r.a) + u), L('b', 'Leg b', fmt(r.b) + u), L('c', 'Hypotenuse c', fmt(r.c) + u),
      L('A', 'Angle A', `${fmt(r.A)}°`), L('B', 'Angle B', `${fmt(r.B)}°`), L('C', 'Angle C', '90°'),
      L('area', 'Area', fmt(r.area) + u2), L('perimeter', 'Perimeter', fmt(r.per) + u),
      L('height', 'Height to the hypotenuse', fmt(r.h) + u), L('inradius', 'Inradius', fmt(r.r) + u), L('circumradius', 'Circumradius', fmt(r.R) + u),
    ],
    summary: `Legs ${fmt(r.a)} and ${fmt(r.b)}${u}, hypotenuse ${fmt(r.c)}${u}; angles ${fmt(r.A)}°, ${fmt(r.B)}° and 90°; area ${fmt(r.area)}${u2}.`,
    notes: g.area > 0 && g.c > 0 ? ['From the area and hypotenuse, the longer leg is shown as a.'] : [],
    table: { title: 'Worked steps', columns: ['Step', 'Working'], rows: steps.map((x, i) => [String(i + 1), x]) },
  };
}
