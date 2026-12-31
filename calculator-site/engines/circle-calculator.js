// Circle calculator: from the radius, diameter, circumference or area find the others, plus arc length, sector area,
// chord and segment for a central angle. Pure ES module, no imports.

const UNITS = [
  { value: 'none', label: 'No unit' }, { value: 'mm', label: 'Millimetres (mm)' }, { value: 'cm', label: 'Centimetres (cm)' },
  { value: 'm', label: 'Metres (m)' }, { value: 'km', label: 'Kilometres (km)' }, { value: 'in', label: 'Inches (in)' },
  { value: 'ft', label: 'Feet (ft)' }, { value: 'yd', label: 'Yards (yd)' }, { value: 'mi', label: 'Miles (mi)' },
];
const num = (x) => { const n = Number(x); return Number.isFinite(n) ? n : 0; };
const nf = new Intl.NumberFormat('en-US', { maximumFractionDigits: 6 });
const fmt = (x) => (!Number.isFinite(x) ? '–' : x !== 0 && Math.abs(x) < 1e-4 ? String(Number(x.toPrecision(6))) : nf.format(Number(x.toPrecision(10))));
const piForm = (k) => `${fmt(k) === '1' ? '' : fmt(k)}π`;

export const META = {
  id: 'circle-calculator',
  category: 'math',
  title: 'Circle Calculator (Radius, Diameter, Circumference, Area, Arc)',
  short: 'Circle calculator',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'Enter a circle\'s radius, diameter, circumference or area to get the rest, plus arc length, sector area and chord for any angle.',
  checked: '2026-12-31',
  sources: [
    { label: 'Wolfram MathWorld: Circle (C = 2πr, A = πr²)', url: 'https://mathworld.wolfram.com/Circle.html' },
    { label: 'Wolfram MathWorld: Circular Sector (arc s = rθ, area ½r²θ, chord 2r sin(θ/2))', url: 'https://mathworld.wolfram.com/CircularSector.html' },
  ],
  assumptions: [
    'π is used to full double precision (3.141592653589793).',
    'The central angle for the arc and sector is in degrees unless you pick radians, and is at most one full turn (360° or 2π).',
    'The segment is the part of the circle between the chord and the arc.',
  ],
  method: [
    'From the radius r: diameter d = 2r, circumference C = 2πr, area A = πr².',
    'From d: r = d/2. From C: r = C/(2π). From A: r = √(A/π).',
    'For a central angle θ in radians (degrees × π/180): arc length = rθ, sector area = ½r²θ, chord = 2r sin(θ/2), segment area = ½r²(θ − sin θ).',
  ],
  faq: [
    { q: 'How do I find the radius from the circumference?', a: 'Divide the circumference by 2π. A circumference of 31.4159 gives a radius of 31.4159 / 6.28319 = 5.' },
    { q: 'How do I find the radius from the area?', a: 'Divide the area by π and take the square root. An area of 50 gives r = √(50/π) = 3.989423.' },
    { q: 'What is the difference between a sector and a segment?', a: 'A sector is a pizza-slice shape bounded by two radii and the arc. A segment is the smaller piece cut off by a straight chord, bounded by the chord and the arc.' },
  ],
  guide: 'Every measurement of a circle follows from its radius, the distance from the centre to the edge. Choose which measurement you have, type it in, and the calculator finds the others: the diameter is twice the radius, the circumference is 2π times the radius, and the area is π times the radius squared.\n\nWorking backwards is just as quick. Half the diameter is the radius. The circumference divided by 2π is the radius. The square root of the area divided by π is the radius. From there everything else follows.\n\nFor part of a circle, give a central angle, the angle at the centre between two radii. The arc length is the curved distance along the edge between them, the radius times the angle in radians. The sector is the slice between the two radii and the arc, with area half the radius squared times the angle. The chord is the straight line joining the two ends of the arc, and the segment is the area between that chord and the arc. A 90° angle gives a quarter of the circle; 180° gives half.\n\nWhere the answer is a whole multiple of π, the calculator shows that exact form too, for example a circumference of 10π for a radius of 5.',
};

export const INPUTS = [
  { id: 'value', label: 'Value you know', type: 'number', default: 5, min: 0, step: 0.1, main: true },
  { id: 'known', label: 'That value is the', type: 'select', default: 'r', options: [{ value: 'r', label: 'Radius' }, { value: 'd', label: 'Diameter' }, { value: 'C', label: 'Circumference' }, { value: 'A', label: 'Area' }] },
  { id: 'angle', label: 'Central angle for arc and sector', type: 'number', default: 90, min: 0, step: 1 },
  { id: 'angleUnit', label: 'Angle in', type: 'select', default: 'deg', options: [{ value: 'deg', label: 'Degrees' }, { value: 'rad', label: 'Radians' }] },
  { id: 'unit', label: 'Length unit', type: 'select', default: 'none', options: UNITS, advanced: true },
];

export function circle(value, known) {
  const r = known === 'd' ? value / 2 : known === 'C' ? value / (2 * Math.PI) : known === 'A' ? Math.sqrt(value / Math.PI) : value;
  return { r, d: 2 * r, C: 2 * Math.PI * r, A: Math.PI * r * r };
}

export function calculate(v) {
  const known = ['r', 'd', 'C', 'A'].includes(v.known) ? v.known : 'r';
  const unit = UNITS.some((u) => u.value === v.unit) ? v.unit : 'none';
  const u = unit === 'none' ? '' : ` ${unit}`, u2 = unit === 'none' ? ' sq units' : ` ${unit}²`;
  const value = num(v.value);
  const names = { r: 'radius', d: 'diameter', C: 'circumference', A: 'area' };
  if (!(value > 0)) return { headline: { label: 'Area', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary: `Enter the ${names[known]} as a number above 0.`, notes: [] };
  const c = circle(value, known);
  const L = (id, label, text) => ({ id, label, amount: 0, kind: 'info', text });
  const exactR = known === 'r' || known === 'd'; // C and A are whole multiples of π only when r was typed directly
  const lines = [
    L('r', 'Radius', fmt(c.r) + u), L('d', 'Diameter', fmt(c.d) + u),
    L('C', 'Circumference', fmt(c.C) + u + (exactR ? ` (${piForm(c.d)})` : '')),
    L('A', 'Area', fmt(c.A) + u2 + (exactR ? ` (${piForm(c.r * c.r)})` : '')),
  ];
  const steps = [];
  if (known === 'd') steps.push(`r = d / 2 = ${fmt(value)} / 2 = ${fmt(c.r)}`);
  if (known === 'C') steps.push(`r = C / (2π) = ${fmt(value)} / ${fmt(2 * Math.PI)} = ${fmt(c.r)}`);
  if (known === 'A') steps.push(`r = √(A / π) = √(${fmt(value)} / ${fmt(Math.PI)}) = ${fmt(c.r)}`);
  if (known !== 'd') steps.push(`d = 2r = ${fmt(c.d)}`);
  if (known !== 'C') steps.push(`C = 2πr = 2 × π × ${fmt(c.r)} = ${fmt(c.C)}`);
  if (known !== 'A') steps.push(`A = πr² = π × ${fmt(c.r)}² = ${fmt(c.A)}`);
  const notes = [];
  const rad = v.angleUnit === 'rad';
  const ang = Math.max(0, num(v.angle));
  if (ang > 0) {
    const th = rad ? ang : ang * Math.PI / 180;
    if (th > 2 * Math.PI * (1 + 1e-12)) notes.push(`The angle is more than one full turn (${rad ? '2π' : '360°'}), so the arc and sector are not shown.`);
    else {
      const arc = c.r * th, sector = 0.5 * c.r * c.r * th, chord = 2 * c.r * Math.sin(th / 2), seg = 0.5 * c.r * c.r * (th - Math.sin(th));
      const at = rad ? `${fmt(ang)} rad` : `${fmt(ang)}°`;
      lines.push(L('arc', `Arc length (${at})`, fmt(arc) + u), L('sector', `Sector area (${at})`, fmt(sector) + u2), L('chord', `Chord (${at})`, fmt(Math.abs(chord) < 1e-12 * c.r ? 0 : chord) + u), L('segment', `Segment area (${at})`, fmt(seg) + u2));
      steps.push(`θ = ${rad ? `${fmt(ang)} rad` : `${fmt(ang)}° × π / 180 = ${fmt(th)} rad`}`);
      steps.push(`Arc = rθ = ${fmt(c.r)} × ${fmt(th)} = ${fmt(arc)}; sector = ½r²θ = ${fmt(sector)}`);
      steps.push(`Chord = 2r sin(θ/2) = ${fmt(chord)}; segment = ½r²(θ − sin θ) = ${fmt(seg)}`);
    }
  }
  return {
    headline: { label: known === 'A' ? 'Radius' : 'Area', amount: known === 'A' ? c.r : c.A, display: { text: known === 'A' ? fmt(c.r) + u : fmt(c.A) + u2 } },
    gross: null,
    lines,
    summary: `A circle with radius ${fmt(c.r)}${u} has diameter ${fmt(c.d)}${u}, circumference ${fmt(c.C)}${u} and area ${fmt(c.A)}${u2}.`,
    notes,
    table: { title: 'Worked steps', columns: ['Step', 'Working'], rows: steps.map((x, i) => [String(i + 1), x]) },
  };
}
