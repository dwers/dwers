// Area calculator for common flat shapes, with the answer in square units and in other area units.
// Pure ES module, no imports.

// Metres per unit, exact by definition (NIST Handbook 44 Appendix C).
const M = { mm: 0.001, cm: 0.01, m: 1, km: 1000, in: 0.0254, ft: 0.3048, yd: 0.9144, mi: 1609.344 };
const UNITS = [
  { value: 'mm', label: 'Millimetres (mm)' }, { value: 'cm', label: 'Centimetres (cm)' }, { value: 'm', label: 'Metres (m)' },
  { value: 'km', label: 'Kilometres (km)' }, { value: 'in', label: 'Inches (in)' }, { value: 'ft', label: 'Feet (ft)' },
  { value: 'yd', label: 'Yards (yd)' }, { value: 'mi', label: 'Miles (mi)' },
];
const ACRE_M2 = 4046.8564224; // 43,560 ft² exactly
const num = (x) => { const n = Number(x); return Number.isFinite(n) ? n : 0; };
const nf = new Intl.NumberFormat('en-US', { maximumFractionDigits: 6 });
const fmt = (x) => {
  if (!Number.isFinite(x)) return '–';
  if (x === 0) return '0';
  const a = Math.abs(x);
  if (a >= 1e15 || a < 1e-6) return Number(x.toPrecision(6)).toExponential().replace('e+', ' × 10^').replace('e-', ' × 10^-');
  if (a < 1) return String(Number(x.toPrecision(6)));
  return nf.format(Number(x.toPrecision(10)));
};

const SHAPES = {
  square: { label: 'Square', need: ['a'], names: { a: 'side' }, area: ({ a }) => a * a, per: ({ a }) => 4 * a, f: 'A = a²' },
  rectangle: { label: 'Rectangle', need: ['a', 'b'], names: { a: 'length', b: 'width' }, area: ({ a, b }) => a * b, per: ({ a, b }) => 2 * (a + b), f: 'A = a × b' },
  triangle: { label: 'Triangle (base and height)', need: ['a', 'b'], names: { a: 'base', b: 'height' }, area: ({ a, b }) => a * b / 2, f: 'A = ½ × a × b' },
  trapezoid: { label: 'Trapezoid (trapezium)', need: ['a', 'c', 'b'], names: { a: 'bottom base', c: 'top base', b: 'height' }, area: ({ a, b, c }) => (a + c) / 2 * b, f: 'A = ½ × (a + c) × b' },
  parallelogram: { label: 'Parallelogram', need: ['a', 'b'], names: { a: 'base', b: 'height' }, area: ({ a, b }) => a * b, f: 'A = a × b' },
  circle: { label: 'Circle', need: ['a'], names: { a: 'radius' }, area: ({ a }) => Math.PI * a * a, per: ({ a }) => 2 * Math.PI * a, f: 'A = πa²' },
  ellipse: { label: 'Ellipse', need: ['a', 'b'], names: { a: 'semi-axis a', b: 'semi-axis b' }, area: ({ a, b }) => Math.PI * a * b, f: 'A = π × a × b' },
  sector: { label: 'Circle sector', need: ['a', 'angle'], names: { a: 'radius', angle: 'angle' }, area: ({ a, th }) => a * a * th / 2, per: ({ a, th }) => 2 * a + a * th, f: 'A = ½ × a² × θ (θ in radians)' },
  polygon: { label: 'Regular polygon', need: ['n', 'a'], names: { n: 'number of sides', a: 'side' }, area: ({ a, n }) => n * a * a / (4 * Math.tan(Math.PI / n)), per: ({ a, n }) => n * a, f: 'A = n × a² / (4 tan(π/n))' },
};

export const META = {
  id: 'area-calculator',
  category: 'math',
  title: 'Area Calculator (Square, Rectangle, Triangle, Circle and More)',
  short: 'Area calculator',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Find the area of a square, rectangle, triangle, trapezoid, parallelogram, circle, ellipse, sector or regular polygon, in m², ft², acres and more.',
  checked: '2026-12-31',
  sources: [
    { label: 'Wolfram MathWorld: Trapezoid (A = ½(a + b)h)', url: 'https://mathworld.wolfram.com/Trapezoid.html' },
    { label: 'Wolfram MathWorld: Parallelogram (A = bh)', url: 'https://mathworld.wolfram.com/Parallelogram.html' },
    { label: 'Wolfram MathWorld: Triangle (A = ½ah)', url: 'https://mathworld.wolfram.com/Triangle.html' },
    { label: 'Wolfram MathWorld: Circle (A = πr²)', url: 'https://mathworld.wolfram.com/Circle.html' },
    { label: 'Wolfram MathWorld: Ellipse (A = πab)', url: 'https://mathworld.wolfram.com/Ellipse.html' },
    { label: 'Wolfram MathWorld: Circular Sector (A = ½r²θ)', url: 'https://mathworld.wolfram.com/CircularSector.html' },
    { label: 'Wolfram MathWorld: Regular Polygon (A = ¼na² cot(π/n))', url: 'https://mathworld.wolfram.com/RegularPolygon.html' },
    { label: 'NIST Handbook 44 (2026) Appendix C: inch, foot, yard, mile, acre and hectare', url: 'https://www.nist.gov/document/2026-nist-handbook-44-appendix-c' },
  ],
  assumptions: [
    'All lengths are in the one unit you pick, and the area comes out in that unit squared.',
    'For a triangle, parallelogram or trapezoid, the height is measured straight across (at right angles to the base), not along a slanted side.',
    'A regular polygon has all sides and angles equal and at least 3 sides.',
    'Unit conversions use the exact definitions 1 in = 2.54 cm, 1 ft = 0.3048 m, 1 yd = 0.9144 m, 1 mi = 1,609.344 m, 1 acre = 43,560 ft² and 1 hectare = 10,000 m² (NIST).',
  ],
  method: [
    'Square a²; rectangle a × b; triangle ½ × base × height; parallelogram base × height; trapezoid ½ × (sum of the parallel sides) × height.',
    'Circle πr²; ellipse π × a × b (the two semi-axes); sector ½r²θ with θ in radians (degrees × π/180).',
    'Regular polygon with n sides of length a: n × a² / (4 tan(π/n)).',
    'The area is converted by multiplying by the square of the metres in one unit, then dividing by the size of the target unit.',
  ],
  faq: [
    { q: 'How do I find the area of a room in square feet?', a: 'Pick Rectangle and Feet, then type the length and width. A room 12 ft by 15 ft is 180 ft², which is also 16.72 m².' },
    { q: 'What height do I use for a triangle or parallelogram?', a: 'The perpendicular height: the straight-line distance from the base to the opposite corner or side, measured at right angles to the base. A slanted side is longer than the height and gives too big an area.' },
    { q: 'How many square feet are in an acre?', a: 'Exactly 43,560 ft², which is 4,046.8564224 m². A hectare is 10,000 m², about 2.47 acres.' },
  ],
  guide: 'Choose a shape, choose the unit you measured in, and fill in the boxes that shape needs. The boxes are shared between shapes, so the summary tells you which value was used as what. Box a is the main length: the side of a square, the length of a rectangle, the base of a triangle, parallelogram or trapezoid, the radius of a circle or sector, the first semi-axis of an ellipse, or the side of a regular polygon. Box b is the second length: the width of a rectangle, the height of a triangle, parallelogram or trapezoid, or the second semi-axis of an ellipse. Box c is only for the top base of a trapezoid.\n\nThe formulas are the standard ones: length times width for a rectangle, half base times height for a triangle, half the sum of the parallel sides times the height for a trapezoid, πr² for a circle and πab for an ellipse. A sector, a slice of a circle, takes half the radius squared times its angle in radians. A regular polygon such as a hexagon uses its number of sides and side length.\n\nThe answer is shown in your unit squared and in square metres, square centimetres, square feet, square inches, square yards, acres and hectares. Conversions use the exact legal definitions of the inch, foot, yard, mile and acre, so a 1 m square is exactly 10.763910 ft².',
};

export const INPUTS = [
  { id: 'shape', label: 'Shape', type: 'select', default: 'rectangle', main: true, options: Object.entries(SHAPES).map(([value, s]) => ({ value, label: s.label })) },
  { id: 'a', label: 'Length a', type: 'number', default: 0, min: 0, step: 0.1, blank: true, help: 'Side, length, base, radius or first semi-axis' },
  { id: 'b', label: 'Length b', type: 'number', default: 0, min: 0, step: 0.1, blank: true, help: 'Width, height or second semi-axis' },
  { id: 'c', label: 'Length c (trapezoid top base)', type: 'number', default: 0, min: 0, step: 0.1, blank: true },
  { id: 'n', label: 'Number of sides (regular polygon)', type: 'number', default: 6, min: 3, step: 1 },
  { id: 'angle', label: 'Sector angle (degrees)', type: 'number', default: 90, min: 0, max: 360, step: 1 },
  { id: 'unit', label: 'Length unit', type: 'select', default: 'm', options: UNITS },
];

export function areaOf(shape, d) {
  const s = SHAPES[shape];
  return { area: s.area({ ...d, th: d.angle * Math.PI / 180 }), per: s.per ? s.per({ ...d, th: d.angle * Math.PI / 180 }) : null };
}

export function calculate(v) {
  const shape = SHAPES[v.shape] ? v.shape : 'rectangle';
  const S = SHAPES[shape];
  const unit = M[v.unit] ? v.unit : 'm';
  const d = { a: Math.max(0, num(v.a)), b: Math.max(0, num(v.b)), c: Math.max(0, num(v.c)), n: num(v.n), angle: num(v.angle) };
  const none = (summary) => ({ headline: { label: 'Area', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary, notes: [] });
  const boxName = { a: 'a', b: 'b', c: 'c', n: 'number of sides', angle: 'sector angle' };
  const missing = S.need.filter((k) => !(d[k] > 0));
  if (missing.length) return none(`For a ${S.label.toLowerCase()}, enter ${S.need.map((k) => `the ${S.names[k]}${k === 'n' || k === 'angle' ? '' : ` in box ${boxName[k]}`}`).join(', ')}.`);
  if (shape === 'polygon' && (!Number.isInteger(d.n) || d.n < 3)) return none('A regular polygon needs a whole number of sides, 3 or more.');
  if (shape === 'polygon' && d.n > 1e6) return none('Use at most 1,000,000 sides (a polygon with that many sides is practically a circle).');
  if (shape === 'sector' && d.angle > 360) return none('A sector angle can be at most 360°.');
  const { area, per } = areaOf(shape, d);
  const m2 = area * M[unit] * M[unit];
  const u = ` ${unit}`, u2 = ` ${unit}²`;
  const L = (id, label, text) => ({ id, label, amount: 0, kind: 'info', text });
  const used = S.need.map((k) => `${S.names[k]} ${fmt(d[k])}${k === 'angle' ? '°' : k === 'n' ? '' : u}`).join(', ');
  const lines = [L('area', `Area (${unit}²)`, fmt(area) + u2)];
  if (per != null) lines.push(L('perimeter', 'Perimeter', fmt(per) + u));
  const conv = [['m2', 'Square metres', m2, 'm²'], ['cm2', 'Square centimetres', m2 / 1e-4, 'cm²'], ['ft2', 'Square feet', m2 / (0.3048 * 0.3048), 'ft²'], ['in2', 'Square inches', m2 / (0.0254 * 0.0254), 'in²'], ['yd2', 'Square yards', m2 / (0.9144 * 0.9144), 'yd²'], ['acre', 'Acres', m2 / ACRE_M2, 'acres'], ['ha', 'Hectares', m2 / 1e4, 'ha']];
  for (const [id, label, x, s] of conv) if (!(s === `${unit}²`)) lines.push(L(id, label, `${fmt(x)} ${s}`));
  const steps = [`${S.label}: ${used}`, `${S.f}`, `A = ${fmt(area)}${u2}`];
  if (shape === 'sector') steps.splice(1, 0, `θ = ${fmt(d.angle)}° × π / 180 = ${fmt(d.angle * Math.PI / 180)} rad`);
  if (unit !== 'm') steps.push(`In square metres: ${fmt(area)} × ${M[unit]}² = ${fmt(m2)} m²`);
  const unused = ['a', 'b', 'c'].filter((k) => d[k] > 0 && !S.need.includes(k));
  return {
    headline: { label: 'Area', amount: area, display: { text: fmt(area) + u2 } },
    gross: null,
    lines,
    summary: `${S.label} with ${used}: area ${fmt(area)}${u2}${per != null ? `, perimeter ${fmt(per)}${u}` : ''}.`,
    notes: unused.length ? [`Box ${unused.join(' and ')} is not used for a ${S.label.toLowerCase()}.`] : [],
    table: { title: 'Worked steps', columns: ['Step', 'Working'], rows: steps.map((x, i) => [String(i + 1), x]) },
  };
}
