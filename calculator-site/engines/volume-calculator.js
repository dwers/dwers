// Volume calculator for common solids, in cubic units, litres and US and UK gallons. Pure ES module, no imports.

const M = { mm: 0.001, cm: 0.01, m: 1, km: 1000, in: 0.0254, ft: 0.3048, yd: 0.9144, mi: 1609.344 }; // NIST HB44 App. C, exact
const UNITS = [
  { value: 'mm', label: 'Millimetres (mm)' }, { value: 'cm', label: 'Centimetres (cm)' }, { value: 'm', label: 'Metres (m)' },
  { value: 'km', label: 'Kilometres (km)' }, { value: 'in', label: 'Inches (in)' }, { value: 'ft', label: 'Feet (ft)' },
  { value: 'yd', label: 'Yards (yd)' }, { value: 'mi', label: 'Miles (mi)' },
];
const US_GAL_M3 = 231 * 0.0254 ** 3; // 231 in³ exactly = 3.785411784 L
const UK_GAL_M3 = 4.54609e-3;        // 4.54609 dm³ exactly (Weights and Measures Act 1985)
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
  sphere: { label: 'Sphere', need: ['a'], names: { a: 'radius' }, f: 'V = 4/3 πr³', v: ({ a }) => 4 / 3 * PI * a ** 3 },
  cube: { label: 'Cube', need: ['a'], names: { a: 'edge' }, f: 'V = a³', v: ({ a }) => a ** 3 },
  box: { label: 'Rectangular box', need: ['a', 'b', 'h'], names: { a: 'length', b: 'width', h: 'height' }, f: 'V = a × b × h', v: ({ a, b, h }) => a * b * h },
  cylinder: { label: 'Cylinder', need: ['a', 'h'], names: { a: 'radius', h: 'height' }, f: 'V = πr²h', v: ({ a, h }) => PI * a * a * h },
  cone: { label: 'Cone', need: ['a', 'h'], names: { a: 'base radius', h: 'height' }, f: 'V = 1/3 πr²h', v: ({ a, h }) => PI * a * a * h / 3 },
  pyramid: { label: 'Pyramid (rectangular base)', need: ['a', 'h'], names: { a: 'base length', b: 'base width', h: 'height' }, f: 'V = 1/3 × base area × h', v: ({ a, b, h }) => a * (b > 0 ? b : a) * h / 3 },
  capsule: { label: 'Capsule', need: ['a', 'h'], names: { a: 'radius', h: 'length of the straight part' }, f: 'V = πr²(4/3 r + h)', v: ({ a, h }) => PI * a * a * (4 / 3 * a + h) },
  frustum: { label: 'Cone frustum (cut-off cone)', need: ['a', 'b', 'h'], names: { a: 'bottom radius', b: 'top radius', h: 'height' }, f: 'V = 1/3 πh(R² + Rr + r²)', v: ({ a, b, h }) => PI * h * (a * a + a * b + b * b) / 3 },
  ellipsoid: { label: 'Ellipsoid', need: ['a', 'b', 'c'], names: { a: 'semi-axis a', b: 'semi-axis b', c: 'semi-axis c' }, f: 'V = 4/3 π × a × b × c', v: ({ a, b, c }) => 4 / 3 * PI * a * b * c },
};

export const META = {
  id: 'volume-calculator',
  category: 'math',
  title: 'Volume Calculator (Litres, Gallons, Cubic Metres and Feet)',
  short: 'Volume calculator',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Volume of a sphere, cube, box, cylinder, cone, pyramid, capsule, frustum or ellipsoid, in cubic units, litres and US and UK gallons.',
  checked: '2026-12-31',
  sources: [
    { label: 'Wolfram MathWorld: Sphere (V = 4/3 πr³)', url: 'https://mathworld.wolfram.com/Sphere.html' },
    { label: 'Wolfram MathWorld: Cuboid (V = abc)', url: 'https://mathworld.wolfram.com/Cuboid.html' },
    { label: 'Wolfram MathWorld: Cylinder (V = πr²h)', url: 'https://mathworld.wolfram.com/Cylinder.html' },
    { label: 'Wolfram MathWorld: Cone (V = 1/3 πr²h)', url: 'https://mathworld.wolfram.com/Cone.html' },
    { label: 'Wolfram MathWorld: Pyramid (V = 1/3 × base area × height)', url: 'https://mathworld.wolfram.com/Pyramid.html' },
    { label: 'Wolfram MathWorld: Capsule (V = πr²(4/3 r + h))', url: 'https://mathworld.wolfram.com/Capsule.html' },
    { label: 'Wolfram MathWorld: Conical Frustum (V = 1/3 πh(R₁² + R₁R₂ + R₂²))', url: 'https://mathworld.wolfram.com/ConicalFrustum.html' },
    { label: 'Wolfram MathWorld: Ellipsoid (V = 4/3 πabc)', url: 'https://mathworld.wolfram.com/Ellipsoid.html' },
    { label: 'NIST Handbook 44 (2026) Appendix C: inch, foot, US gallon (231 in³), litre (1 dm³)', url: 'https://www.nist.gov/document/2026-nist-handbook-44-appendix-c' },
    { label: 'UK Weights and Measures Act 1985, Schedule 1: gallon = 4.54609 cubic decimetres', url: 'https://www.legislation.gov.uk/ukpga/1985/72/schedule/1' },
  ],
  assumptions: [
    'Cylinders, cones and frustums are right circular; the pyramid tip is above the centre of a rectangular base (leave the width empty for a square base).',
    'A capsule is a cylinder with a half-sphere on each end; h is the straight middle length only.',
    'A litre is exactly 1 cubic decimetre (1,000 cm³); a US gallon is exactly 231 cubic inches (3.785411784 L); a UK (imperial) gallon is exactly 4.54609 L.',
  ],
  method: [
    'Sphere 4/3 πr³; cube a³; box a × b × h; cylinder πr²h; cone and pyramid one third of base area × height.',
    'Capsule πr²(4/3 r + h): a cylinder plus one whole sphere. Frustum 1/3 πh(R² + Rr + r²). Ellipsoid 4/3 π × a × b × c.',
    'The volume is changed to cubic metres by multiplying by the cube of the metres in one unit, then to litres (× 1,000) and gallons.',
  ],
  faq: [
    { q: 'How many litres are in a cubic metre?', a: 'Exactly 1,000. A litre is a cubic decimetre, a cube 10 cm on each side, and a cubic metre holds 10 × 10 × 10 of them.' },
    { q: 'Why are US and UK gallons different?', a: 'They have different legal definitions. The US gallon is 231 cubic inches, 3.785411784 litres. The UK imperial gallon is 4.54609 litres, about 20% bigger.' },
    { q: 'How much water does a round pool hold?', a: 'Use the cylinder with the pool\'s radius (half the width) and water depth. A pool 4 m across and 1.2 m deep holds π × 2² × 1.2 = 15.08 m³, about 15,080 litres.' },
  ],
  guide: 'Pick a solid and the unit you measured in, then fill in its boxes. Box a is the main size: the radius of a sphere, cylinder, cone or capsule, the edge of a cube, the base length of a box or pyramid, the bottom radius of a frustum or the first semi-axis of an ellipsoid. Box b is the width of a box or pyramid base, the top radius of a frustum or the second semi-axis. Box c is the third semi-axis of an ellipsoid. Box h is the height, or the straight middle length of a capsule.\n\nA cylinder or box is base area times height. A cone or pyramid holds exactly one third of the cylinder or box that fits around it. A sphere is four thirds π r³, and an ellipsoid is the same with three different radii. A capsule is a cylinder plus one whole sphere from its two rounded ends. A frustum is a cone with its top cut off flat, like a bucket or lampshade.\n\nThe answer is given in your unit cubed and in cubic metres, litres, millilitres, cubic feet, cubic inches, US gallons and UK gallons. All conversions use exact legal definitions, so a cubic foot is 28.316846592 litres and a US gallon 3.785411784 litres.\n\nFor a tank or pool, measure the inside, and use the water depth rather than the full height if it is not filled to the top.',
};

export const INPUTS = [
  { id: 'shape', label: 'Solid', type: 'select', default: 'cylinder', main: true, options: Object.entries(SHAPES).map(([value, s]) => ({ value, label: s.label })) },
  { id: 'a', label: 'Length a', type: 'number', default: 0, min: 0, step: 0.1, blank: true, help: 'Radius, edge, base length, bottom radius or semi-axis a' },
  { id: 'b', label: 'Length b', type: 'number', default: 0, min: 0, step: 0.1, blank: true, help: 'Width, top radius (frustum) or semi-axis b' },
  { id: 'c', label: 'Semi-axis c (ellipsoid)', type: 'number', default: 0, min: 0, step: 0.1, blank: true },
  { id: 'h', label: 'Height h', type: 'number', default: 0, min: 0, step: 0.1, blank: true, help: 'For a capsule, the straight middle length' },
  { id: 'unit', label: 'Length unit', type: 'select', default: 'm', options: UNITS },
];

export const volumeOf = (shape, d) => SHAPES[shape].v(d);

export function calculate(v) {
  const shape = SHAPES[v.shape] ? v.shape : 'cylinder';
  const S = SHAPES[shape];
  const unit = M[v.unit] ? v.unit : 'm';
  const d = { a: Math.max(0, num(v.a)), b: Math.max(0, num(v.b)), c: Math.max(0, num(v.c)), h: Math.max(0, num(v.h)) };
  const none = (summary) => ({ headline: { label: 'Volume', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary, notes: [] });
  if (S.need.some((k) => !(d[k] > 0))) return none(`For a ${S.label.toLowerCase()}, enter ${S.need.map((k) => `the ${S.names[k]} in box ${k}`).join(' and ')}${shape === 'pyramid' ? ' (and the base width in box b if the base is not square)' : ''}.`);
  const V = S.v(d);
  const m3 = V * M[unit] ** 3;
  const u3 = ` ${unit}³`;
  const L = (id, label, text) => ({ id, label, amount: 0, kind: 'info', text });
  const lines = [L('volume', `Volume (${unit}³)`, fmt(V) + u3)];
  const conv = [['m3', 'Cubic metres', m3, 'm³'], ['litres', 'Litres', m3 * 1000, 'L'], ['ml', 'Millilitres (cm³)', m3 * 1e6, 'mL'], ['ft3', 'Cubic feet', m3 / 0.3048 ** 3, 'ft³'], ['in3', 'Cubic inches', m3 / 0.0254 ** 3, 'in³'], ['usgal', 'US gallons', m3 / US_GAL_M3, 'US gal'], ['ukgal', 'UK gallons', m3 / UK_GAL_M3, 'UK gal']];
  for (const [id, label, x, s] of conv) if (s !== `${unit}³`) lines.push(L(id, label, `${fmt(x)} ${s}`));
  const keys = shape === 'pyramid' ? (d.b > 0 ? ['a', 'b', 'h'] : ['a', 'h']) : S.need;
  const used = keys.map((k) => `${S.names[k]} ${fmt(d[k])} ${unit}`).join(', ');
  const steps = [`${S.label}: ${used}`, S.f, `V = ${fmt(V)}${u3}`];
  if (unit !== 'm') steps.push(`In cubic metres: ${fmt(V)} × ${M[unit]}³ = ${fmt(m3)} m³`);
  steps.push(`Litres = m³ × 1,000 = ${fmt(m3 * 1000)} L; US gallons = litres ÷ 3.785411784 = ${fmt(m3 / US_GAL_M3)}`);
  const unused = ['a', 'b', 'c', 'h'].filter((k) => d[k] > 0 && !keys.includes(k));
  const notes = [];
  if (unused.length) notes.push(`Box ${unused.join(' and ')} is not used for a ${S.label.toLowerCase()}.`);
  if (shape === 'pyramid' && !(d.b > 0)) notes.push('Width b was left empty, so the base is taken as a square.');
  return {
    headline: { label: 'Volume', amount: V, display: { text: fmt(V) + u3 } },
    gross: null,
    lines,
    summary: `${S.label} with ${used}: volume ${fmt(V)}${u3}, which is ${fmt(m3 * 1000)} litres or ${fmt(m3 / US_GAL_M3)} US gallons.`,
    notes,
    table: { title: 'Worked steps', columns: ['Step', 'Working'], rows: steps.map((x, i) => [String(i + 1), x]) },
  };
}
