// Surface area calculator for common solids: total, side (lateral) and base areas, in square units and other area units.
// Pure ES module, no imports.

const M = { mm: 0.001, cm: 0.01, m: 1, km: 1000, in: 0.0254, ft: 0.3048, yd: 0.9144, mi: 1609.344 }; // NIST HB44 App. C, exact
const UNITS = [
  { value: 'mm', label: 'Millimetres (mm)' }, { value: 'cm', label: 'Centimetres (cm)' }, { value: 'm', label: 'Metres (m)' },
  { value: 'km', label: 'Kilometres (km)' }, { value: 'in', label: 'Inches (in)' }, { value: 'ft', label: 'Feet (ft)' },
  { value: 'yd', label: 'Yards (yd)' }, { value: 'mi', label: 'Miles (mi)' },
];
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
const PI = Math.PI;

const SHAPES = {
  sphere: { label: 'Sphere', need: ['a'], names: { a: 'radius' }, f: 'S = 4πr²', calc: ({ a }) => ({ total: 4 * PI * a * a }) },
  cube: { label: 'Cube', need: ['a'], names: { a: 'edge' }, f: 'S = 6a²', calc: ({ a }) => ({ total: 6 * a * a, lateral: 4 * a * a, base: a * a }) },
  box: { label: 'Rectangular box', need: ['a', 'b', 'h'], names: { a: 'length', b: 'width', h: 'height' }, f: 'S = 2(ab + ah + bh)', calc: ({ a, b, h }) => ({ total: 2 * (a * b + a * h + b * h), lateral: 2 * h * (a + b), base: a * b }) },
  cylinder: { label: 'Cylinder', need: ['a', 'h'], names: { a: 'radius', h: 'height' }, f: 'S = 2πrh + 2πr²', calc: ({ a, h }) => ({ total: 2 * PI * a * (a + h), lateral: 2 * PI * a * h, base: PI * a * a }) },
  cone: { label: 'Cone', need: ['a', 'h'], names: { a: 'base radius', h: 'height' }, f: 'S = πr√(r² + h²) + πr²', calc: ({ a, h }) => { const s = Math.hypot(a, h); return { total: PI * a * s + PI * a * a, lateral: PI * a * s, base: PI * a * a, slant: s }; } },
  pyramid: { label: 'Pyramid (rectangular base)', need: ['a', 'h'], names: { a: 'base length', b: 'base width', h: 'height' }, f: 'S = ab + a√(h² + (b/2)²) + b√(h² + (a/2)²)', calc: ({ a, b, h }) => {
    const w = b > 0 ? b : a; const sa = Math.hypot(h, w / 2), sb = Math.hypot(h, a / 2);
    return { total: a * w + a * sa + w * sb, lateral: a * sa + w * sb, base: a * w, slant: sa, slant2: w !== a ? sb : undefined };
  } },
  capsule: { label: 'Capsule', need: ['a', 'h'], names: { a: 'radius', h: 'length of the straight part' }, f: 'S = 2πr(2r + h)', calc: ({ a, h }) => ({ total: 2 * PI * a * (2 * a + h), lateral: 2 * PI * a * h }) },
};

export const META = {
  id: 'surface-area-calculator',
  category: 'math',
  title: 'Surface Area Calculator (Sphere, Cube, Box, Cylinder, Cone, Pyramid, Capsule)',
  short: 'Surface area',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Find the surface area of a sphere, cube, box, cylinder, cone, pyramid or capsule, with the side and base areas, in m², ft² and more.',
  checked: '2026-12-31',
  sources: [
    { label: 'Wolfram MathWorld: Sphere (S = 4πr²)', url: 'https://mathworld.wolfram.com/Sphere.html' },
    { label: 'Wolfram MathWorld: Cuboid (S = 2(ab + bc + ca); cube 6a²)', url: 'https://mathworld.wolfram.com/Cuboid.html' },
    { label: 'Wolfram MathWorld: Cylinder (S = 2πrh + 2πr²)', url: 'https://mathworld.wolfram.com/Cylinder.html' },
    { label: 'Wolfram MathWorld: Cone (lateral area πr√(r² + h²))', url: 'https://mathworld.wolfram.com/Cone.html' },
    { label: 'Wolfram MathWorld: Square Pyramid (S = a(a + √(a² + 4h²)))', url: 'https://mathworld.wolfram.com/SquarePyramid.html' },
    { label: 'Wolfram MathWorld: Capsule (S = 2πr(2r + h))', url: 'https://mathworld.wolfram.com/Capsule.html' },
    { label: 'NIST Handbook 44 (2026) Appendix C: length units', url: 'https://www.nist.gov/document/2026-nist-handbook-44-appendix-c' },
  ],
  assumptions: [
    'Cylinders and cones are right circular: the top is straight above the centre of the base.',
    'The pyramid is a right pyramid with a rectangular base and its tip above the centre; leave the width empty for a square base.',
    'A capsule is a cylinder with a half-sphere on each end; h is the length of the straight middle part only.',
    'Surface area includes every face, top and bottom included; the side (lateral) area leaves out the bases.',
  ],
  method: [
    'Sphere 4πr². Cube 6a². Box 2(ab + ah + bh).',
    'Cylinder: side 2πrh plus two circles πr². Cone: side πrs with slant height s = √(r² + h²), plus the base πr².',
    'Pyramid: base ab plus two pairs of triangles with slant heights √(h² + (b/2)²) and √(h² + (a/2)²).',
    'Capsule: side 2πrh plus a full sphere 4πr², which is 2πr(2r + h).',
  ],
  faq: [
    { q: 'What is the difference between surface area and lateral area?', a: 'Surface area counts every face. Lateral (side) area leaves out the top and bottom, which is what you need for a label around a can or the walls of a tank.' },
    { q: 'How much paint do I need for a cylinder tank?', a: 'Find the surface area of the parts you will paint (side only, or side and top), then divide by the coverage on the tin, for example 10 m² per litre per coat.' },
    { q: 'What is the slant height of a cone?', a: 'The distance from the tip down the side to the edge of the base: √(r² + h²). A cone with radius 3 and height 4 has a slant height of 5.' },
  ],
  guide: 'Choose a solid, choose the unit you measured in, and fill in the boxes it needs. Box a is the main size: the radius of a sphere, cylinder, cone or capsule, the edge of a cube, or the length of a box or pyramid base. Box b is the width of a box or pyramid base. Box h is the height, or for a capsule the length of its straight middle section.\n\nSurface area is the total area of every outside face, the amount of material needed to wrap the shape. A sphere has 4πr². A cube has six square faces, 6a². A box has three pairs of rectangles. A cylinder is two circles and a rolled-up rectangle whose length is the circumference, 2πr. A cone is a circle plus a curved side of πr times the slant height. A pyramid is its base plus four triangles. A capsule is a cylinder side plus two half-spheres that together make one sphere.\n\nThe results also list the side (lateral) area and the base area where they apply, so you can leave out a lid or a floor. The total is shown in your unit squared and in square metres, square centimetres, square feet and square inches, using the exact definitions of the inch and foot.',
};

export const INPUTS = [
  { id: 'shape', label: 'Solid', type: 'select', default: 'cylinder', main: true, options: Object.entries(SHAPES).map(([value, s]) => ({ value, label: s.label })) },
  { id: 'a', label: 'Length a', type: 'number', default: 0, min: 0, step: 0.1, blank: true, help: 'Radius, edge, or base length' },
  { id: 'b', label: 'Width b (box or pyramid base)', type: 'number', default: 0, min: 0, step: 0.1, blank: true },
  { id: 'h', label: 'Height h', type: 'number', default: 0, min: 0, step: 0.1, blank: true, help: 'For a capsule, the straight middle length' },
  { id: 'unit', label: 'Length unit', type: 'select', default: 'm', options: UNITS },
];

export const surfaceOf = (shape, d) => SHAPES[shape].calc(d);

export function calculate(v) {
  const shape = SHAPES[v.shape] ? v.shape : 'cylinder';
  const S = SHAPES[shape];
  const unit = M[v.unit] ? v.unit : 'm';
  const d = { a: Math.max(0, num(v.a)), b: Math.max(0, num(v.b)), h: Math.max(0, num(v.h)) };
  const none = (summary) => ({ headline: { label: 'Surface area', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary, notes: [] });
  if (S.need.some((k) => !(d[k] > 0))) return none(`For a ${S.label.toLowerCase()}, enter ${S.need.map((k) => `the ${S.names[k]} in box ${k}`).join(' and ')}${shape === 'pyramid' ? ' (and the base width in box b if the base is not square)' : ''}.`);
  const r = S.calc(d);
  const u = ` ${unit}`, u2 = ` ${unit}²`, f2 = M[unit] * M[unit];
  const L = (id, label, text) => ({ id, label, amount: 0, kind: 'info', text });
  const lines = [L('total', 'Total surface area', fmt(r.total) + u2)];
  if (r.lateral != null) lines.push(L('lateral', 'Side (lateral) area', fmt(r.lateral) + u2));
  if (r.base != null) lines.push(L('base', shape === 'cylinder' ? 'Each end (circle)' : 'Base area', fmt(r.base) + u2));
  if (r.slant != null) lines.push(L('slant', shape === 'pyramid' && r.slant2 != null ? 'Slant height (faces on side a)' : 'Slant height', fmt(r.slant) + u));
  if (r.slant2 != null) lines.push(L('slant2', 'Slant height (faces on side b)', fmt(r.slant2) + u));
  const m2 = r.total * f2;
  for (const [id, label, x, s] of [['m2', 'Square metres', m2, 'm²'], ['cm2', 'Square centimetres', m2 / 1e-4, 'cm²'], ['ft2', 'Square feet', m2 / (0.3048 * 0.3048), 'ft²'], ['in2', 'Square inches', m2 / (0.0254 * 0.0254), 'in²']]) if (s !== `${unit}²`) lines.push(L(id, label, `${fmt(x)} ${s}`));
  const keys = shape === 'pyramid' ? (d.b > 0 ? ['a', 'b', 'h'] : ['a', 'h']) : S.need;
  const used = keys.map((k) => `${S.names[k]} ${fmt(d[k])}${u}`).join(', ');
  const steps = [`${S.label}: ${used}`, S.f];
  if (r.slant != null && shape === 'cone') steps.push(`Slant height s = √(r² + h²) = √(${fmt(d.a * d.a)} + ${fmt(d.h * d.h)}) = ${fmt(r.slant)}`);
  if (r.lateral != null) steps.push(`Side area = ${fmt(r.lateral)}${u2}`);
  steps.push(`Total = ${fmt(r.total)}${u2}`);
  const unused = ['a', 'b', 'h'].filter((k) => d[k] > 0 && !keys.includes(k));
  return {
    headline: { label: 'Surface area', amount: r.total, display: { text: fmt(r.total) + u2 } },
    gross: null,
    lines,
    summary: `${S.label} with ${used}: total surface area ${fmt(r.total)}${u2}.`,
    notes: [...(unused.length ? [`Box ${unused.join(' and ')} is not used for a ${S.label.toLowerCase()}.`] : []), ...(shape === 'pyramid' && !(d.b > 0) ? ['Width b was left empty, so the base is taken as a square.'] : [])],
    table: { title: 'Worked steps', columns: ['Step', 'Working'], rows: steps.map((x, i) => [String(i + 1), x]) },
  };
}
