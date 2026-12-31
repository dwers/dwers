// Slope calculator: from two points, the slope (as an exact fraction where the inputs allow), angle, grade, distance,
// midpoint and the line's equation; or, from one point, a slope (or angle) and a distance, the two possible second points.
// Pure ES module; it reuses the exact number parser and radical simplifier from root-calculator.js.
import { parseExact, simplifyRadical } from './root-calculator.js';

const txt = (id, label, text) => ({ id, label, amount: 0, kind: 'info', text: String(text) });
const DASH = (label, summary) => ({ headline: { label, amount: 0, display: { text: '–' } }, gross: null, lines: [], summary, notes: [] });
const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
const sup = (k) => String(k).split('').map((c) => SUP[c] ?? c).join('');
function fmt(x, sig = 10) {
  if (!Number.isFinite(x)) return '–';
  if (x === 0 || Object.is(x, -0)) return '0';
  const e = Math.floor(Math.log10(Math.abs(x)));
  if (e >= 15 || e < -6) { const [m, ex] = x.toExponential(sig - 1).split('e'); return `${m.replace(/\.?0+$/, '')} × 10${sup(Number(ex))}`; }
  return String(Number(x.toPrecision(Math.min(15, Math.max(sig, e + 3)))));
}
// ---- exact fractions {n, d} with BigInt, d > 0 ----
const babs = (a) => (a < 0n ? -a : a);
const gcd = (a, b) => { a = babs(a); b = babs(b); while (b) [a, b] = [b, a % b]; return a; };
const Q = (n, d = 1n) => { if (d < 0n) { n = -n; d = -d; } const g = gcd(n, d) || 1n; return { n: n / g, d: d / g }; };
const add = (a, b) => Q(a.n * b.d + b.n * a.d, a.d * b.d);
const subQ = (a, b) => Q(a.n * b.d - b.n * a.d, a.d * b.d);
const mul = (a, b) => Q(a.n * b.n, a.d * b.d);
const div = (a, b) => Q(a.n * b.d, a.d * b.n);
const num = (a) => Number(a.n) / Number(a.d);
const isZero = (a) => a.n === 0n;
// Short exact text: whole number, terminating decimal, or a/b.
function qText(a) {
  if (a.d === 1n) return a.n.toString();
  let d = a.d; let k = 0; while (d % 2n === 0n) { d /= 2n; k++; } let k5 = 0; while (d % 5n === 0n) { d /= 5n; k5++; }
  const places = Math.max(k, k5);
  if (d === 1n && places <= 8) { const sc = a.n * 10n ** BigInt(places) / a.d; const neg = sc < 0n; const s = babs(sc).toString().padStart(places + 1, '0'); return `${neg ? '-' : ''}${s.slice(0, -places)}.${s.slice(-places)}`; }
  return `${a.n}/${a.d}`;
}
const qFull = (a) => { const s = qText(a); return s.includes('/') ? `${s} ≈ ${fmt(num(a))}` : s; };
const tooLong = (a) => a.n.toString().length + a.d.toString().length > 40;
const show = (a) => (tooLong(a) ? fmt(num(a)) : qText(a));
const deg = (r) => r * 180 / Math.PI;

function readQ(raw, name) { const p = parseExact(raw); if (p.err === 'empty') return { miss: true }; if (p.err) return { err: `${name}: ${p.err}` }; return { v: p.v }; }

// Equation text pieces
function lineEq(m, b) {
  const ms = isZero(m) ? '' : m.n === m.d ? 'x' : m.n === -m.d ? '-x' : `${show(m)}x`;
  if (isZero(m)) return `y = ${show(b)}`;
  if (isZero(b)) return `y = ${ms}`;
  return `y = ${ms} ${b.n < 0n ? '−' : '+'} ${show(Q(babs(b.n), b.d))}`;
}
// Standard form Ax + By = C with whole numbers, A > 0 (or B > 0 when A = 0).
function standardForm(dy, dx, p1) {
  let A = dy; let B = Q(-dx.n, dx.d); let C = add(mul(A, p1.x), mul(B, p1.y));
  const L = [A.d, B.d, C.d].reduce((s, d) => s / gcd(s, d) * d, 1n);
  let a = A.n * (L / A.d); let b = B.n * (L / B.d); let c = C.n * (L / C.d);
  const g = [a, b, c].reduce((s, x) => gcd(s, x), 0n) || 1n; a /= g; b /= g; c /= g;
  if (a < 0n || (a === 0n && b < 0n)) { a = -a; b = -b; c = -c; }
  if ((a.toString() + b.toString() + c.toString()).length > 45) return null;
  const term = (k, v, first) => (k === 0n ? '' : `${first ? (k < 0n ? '-' : '') : (k < 0n ? ' − ' : ' + ')}${babs(k) === 1n ? '' : babs(k)}${v}`);
  const left = (term(a, 'x', true) + term(b, 'y', a === 0n)).trim();
  return `${left} = ${c}`;
}

export const META = {
  id: 'slope-calculator',
  category: 'math',
  title: 'Slope Calculator: Slope, Angle, Distance and Line Equation from Two Points',
  short: 'Slope of a line',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Find the slope, angle, grade, distance, midpoint and y = mx + b from two points, or the second point from one point, a slope and a distance.',
  checked: '2026-12-31',
  sources: [
    { label: 'Wolfram MathWorld: Slope (m = Δy/Δx = tan θ; slope-intercept form y = mx + b)', url: 'https://mathworld.wolfram.com/Slope.html' },
    { label: 'Calculator.net: Slope Calculator (formulas and worked example (3, 4), (6, 8))', url: 'https://www.calculator.net/slope-calculator.html' },
  ],
  assumptions: [
    'Coordinates can be whole numbers, decimals or fractions such as 1/2; with these the slope, intercepts and equation are given exactly.',
    'A vertical line (x1 = x2) has an undefined slope and an angle of 90°; its equation is x = constant.',
    'The angle is measured from the positive x-axis, between −90° and 90°; the grade is the slope as a percentage.',
    'From one point, a slope and a distance there are two possible second points, one in each direction along the line.',
  ],
  method: [
    'Slope m = (y2 − y1) ÷ (x2 − x1).',
    'Angle θ = arctan(m); grade = m × 100%.',
    'Distance d = √((x2 − x1)² + (y2 − y1)²); midpoint = ((x1 + x2) ÷ 2, (y1 + y2) ÷ 2).',
    'Intercept b = y1 − m × x1, giving y = mx + b; the x-intercept is −b ÷ m.',
    'Second point: Δx = d ÷ √(1 + m²) (or d × cos θ), Δy = m × Δx; the points are (x1 + Δx, y1 + Δy) and (x1 − Δx, y1 − Δy).',
  ],
  faq: [
    { q: 'What does the slope of a line mean?', a: 'It is how far the line rises for each step to the right: rise over run. A slope of 2 climbs 2 units for every 1 across, a negative slope falls, 0 is flat and a vertical line has no defined slope.' },
    { q: 'How do I turn a slope into an angle?', a: 'Take the arctangent: θ = arctan(m). A slope of 1 is 45°, a slope of 4/3 is about 53.13°, and a slope of 0.1 (a 10% grade) is about 5.71°.' },
    { q: 'Does the order of the two points matter?', a: 'No. Swapping them changes the sign of both the rise and the run, so the slope, distance, midpoint and equation stay the same.' },
    { q: 'What is the difference between slope and grade?', a: 'Grade is the slope written as a percentage, used for roads and ramps. A 1-in-12 ramp has slope 1/12 ≈ 0.0833, a grade of 8.33%.' },
  ],
  guide: 'The slope of a straight line measures its steepness: how much y changes for each unit that x changes. Given two points (x1, y1) and (x2, y2), the slope is m = (y2 − y1) ÷ (x2 − x1), often remembered as rise over run. For the points (3, 4) and (6, 8) the rise is 4 and the run is 3, so the slope is 4/3.\n\nThis calculator keeps fractions exact. Enter whole numbers, decimals or fractions and the slope, the y-intercept and the equation come out as exact fractions, such as y = 4/3x, together with decimal values. It also gives the standard form Ax + By = C with whole numbers, which many textbooks ask for, and the x-intercept where the line crosses the x-axis.\n\nThe same two points give more useful facts. The angle of the line is arctan(m), so a slope of 4/3 rises at about 53.13°. The grade, used for roads, roofs and ramps, is the slope as a percentage. The distance between the points comes from the Pythagorean theorem, √(3² + 4²) = 5 here, shown as a simplified square root when it is not a whole number. The midpoint is the average of the coordinates.\n\nThe second mode works the other way round: start from one point, a slope (or an angle) and a distance, and it finds the two points that lie that far away along the line, one in each direction. This is handy for plotting, surveying and drawing lines of a set length in design software.',
};

const MODES = [{ value: 'two', label: 'Two points known' }, { value: 'point', label: 'One point, slope and distance' }];
const SLOPEKIND = [{ value: 'slope', label: 'Slope m' }, { value: 'angle', label: 'Angle in degrees' }];
export const INPUTS = [
  { id: 'mode', label: 'What do you know?', type: 'select', default: 'two', options: MODES, main: true },
  { id: 'x1', label: 'x1', type: 'text', default: '3', placeholder: 'e.g. 3' },
  { id: 'y1', label: 'y1', type: 'text', default: '4', placeholder: 'e.g. 4' },
  { id: 'x2', label: 'x2 (two points)', type: 'text', default: '6', placeholder: 'e.g. 6' },
  { id: 'y2', label: 'y2 (two points)', type: 'text', default: '8', placeholder: 'e.g. 8' },
  { id: 'kind', label: 'Direction given as (one point)', type: 'select', default: 'slope', options: SLOPEKIND },
  { id: 'm', label: 'Slope m or angle (one point)', type: 'text', default: '4/3', placeholder: 'e.g. 4/3, -2 or 30 for 30°' },
  { id: 'd', label: 'Distance (one point)', type: 'text', default: '5', placeholder: 'e.g. 5' },
];

export function calculate(v) {
  return v.mode === 'point' ? fromPoint(v) : twoPoints(v);
}

function twoPoints(v) {
  const r = { x1: readQ(v.x1, 'x1'), y1: readQ(v.y1, 'y1'), x2: readQ(v.x2, 'x2'), y2: readQ(v.y2, 'y2') };
  for (const k of Object.keys(r)) if (r[k].err) return DASH('Slope', r[k].err);
  const miss = Object.keys(r).filter((k) => r[k].miss);
  if (miss.length) return DASH('Slope', `Enter both points: ${miss.join(', ')} ${miss.length === 1 ? 'is' : 'are'} missing.`);
  const p1 = { x: r.x1.v, y: r.y1.v }; const p2 = { x: r.x2.v, y: r.y2.v };
  const dx = subQ(p2.x, p1.x); const dy = subQ(p2.y, p1.y);
  if (isZero(dx) && isZero(dy)) return DASH('Slope', 'The two points are the same, so they do not define a line. Enter two different points.');
  const mid = { x: div(add(p1.x, p2.x), Q(2n)), y: div(add(p1.y, p2.y), Q(2n)) };
  const d2 = add(mul(dx, dx), mul(dy, dy)); const dist = Math.sqrt(num(d2));
  let distText = fmt(dist);
  if (d2.d === 1n && d2.n <= 1000000000000n) {
    const { out, inside } = simplifyRadical(Number(d2.n), 2);
    distText = inside === 1 ? String(out) : `${out === 1 ? '' : out}√${inside} ≈ ${fmt(dist)}`;
  }
  const P = (p) => `(${show(p.x)}, ${show(p.y)})`;
  const lines = []; const steps = [];
  steps.push(['Rise and run', `Δy = ${show(p2.y)} − ${show(p1.y)} = ${show(dy)}; Δx = ${show(p2.x)} − ${show(p1.x)} = ${show(dx)}`]);
  let headline; let summary; let eq; let mAmt = 0;
  if (isZero(dx)) {
    eq = `x = ${show(p1.x)}`;
    headline = { label: 'Slope m', amount: 0, display: { text: 'Undefined (vertical)' } };
    lines.push(txt('m', 'Slope m', 'Undefined (vertical line)'), txt('angle', 'Angle', '90°'), txt('eq', 'Equation', eq), txt('xint', 'x-intercept', show(p1.x)), txt('yint', 'y-intercept', isZero(p1.x) ? 'Every point (the line is the y-axis)' : 'None'));
    steps.push(['Slope', `Δx = 0, so the slope is undefined and the line is vertical: ${eq}`]);
    summary = `The line through ${P(p1)} and ${P(p2)} is vertical (${eq}), so its slope is undefined; the distance between the points is ${distText}.`;
  } else {
    const m = div(dy, dx); mAmt = num(m);
    const b = subQ(p1.y, mul(m, p1.x));
    eq = lineEq(m, b);
    const ang = deg(Math.atan(mAmt));
    headline = { label: 'Slope m', amount: mAmt, display: { text: show(m) } };
    lines.push(txt('m', 'Slope m', tooLong(m) ? fmt(mAmt) : qFull(m)), txt('angle', 'Angle θ', `${fmt(ang)}°`), txt('grade', 'Grade', `${fmt(mAmt * 100)}%`),
      txt('eq', 'Equation (y = mx + b)', eq), txt('b', 'y-intercept b', tooLong(b) ? fmt(num(b)) : qFull(b)),
      txt('xint', 'x-intercept', isZero(m) ? (isZero(b) ? 'Every point (the line is the x-axis)' : 'None') : (() => { const xi = div(Q(-b.n, b.d), m); return tooLong(xi) ? fmt(num(xi)) : qFull(xi); })()));
    steps.push(['Slope', `m = Δy ÷ Δx = ${show(dy)} ÷ ${show(dx)} = ${show(m)}${m.d !== 1n ? ` ≈ ${fmt(mAmt)}` : ''}`],
      ['Angle', `θ = arctan(${show(m)}) = ${fmt(ang)}°`],
      ['Intercept', `b = y1 − m × x1 = ${show(p1.y)} − ${show(m)} × ${show(p1.x)} = ${show(b)}`], ['Equation', eq]);
    summary = `The slope through ${P(p1)} and ${P(p2)} is ${show(m)}${m.d !== 1n ? ` (${fmt(mAmt)})` : ''}, an angle of ${fmt(ang)}°; the line is ${eq} and the points are ${distText} apart.`;
  }
  const sf = standardForm(dy, dx, p1); if (sf) lines.push(txt('std', 'Standard form', sf));
  lines.push(txt('dx', 'Run Δx', show(dx)), txt('dy', 'Rise Δy', show(dy)), txt('dist', 'Distance', distText), txt('mid', 'Midpoint', P(mid)));
  steps.push(['Distance', `√(${show(dx)}² + ${show(dy)}²) = √${show(d2)} = ${distText}`], ['Midpoint', `((${show(p1.x)} + ${show(p2.x)}) ÷ 2, (${show(p1.y)} + ${show(p2.y)}) ÷ 2) = ${P(mid)}`]);
  return { headline, gross: null, lines, summary, notes: [], table: { title: 'Steps', columns: ['Step', 'Working'], rows: steps } };
}

function fromPoint(v) {
  const x1 = readQ(v.x1, 'x1'); const y1 = readQ(v.y1, 'y1'); const dR = readQ(v.d, 'Distance');
  const kind = v.kind === 'angle' ? 'angle' : 'slope';
  const mRaw = String(v.m ?? '').trim();
  for (const r of [x1, y1, dR]) if (r.err) return DASH('Second point', r.err);
  if (x1.miss || y1.miss || dR.miss || !mRaw) return DASH('Second point', `Enter the point (x1, y1), the ${kind === 'angle' ? 'angle' : 'slope'} and the distance.`);
  const d = num(dR.v);
  if (!(d > 0)) return DASH('Second point', 'The distance must be greater than 0.');
  let cos; let sin; let mText; let mAmt; let vertical = false;
  if (kind === 'angle') {
    const a = readQ(mRaw, 'Angle'); if (a.err) return DASH('Second point', a.err);
    let th = num(a.v); th = ((th % 180) + 180) % 180; if (th > 90) th -= 180; // the same line for θ and θ ± 180°
    if (Math.abs(Math.abs(th) - 90) < 1e-12) { vertical = true; cos = 0; sin = 1; } else { const r = th * Math.PI / 180; cos = Math.cos(r); sin = Math.sin(r); }
    mAmt = vertical ? NaN : Math.tan(th * Math.PI / 180); mText = vertical ? 'undefined (90°)' : `${fmt(mAmt)} (angle ${fmt(th)}°)`;
  } else {
    if (/^(undefined|vertical|inf(inity)?|∞)$/i.test(mRaw)) { vertical = true; cos = 0; sin = 1; mText = 'undefined (vertical)'; }
    else {
      const m = readQ(mRaw, 'Slope'); if (m.err) return DASH('Second point', `${m.err} For a vertical line type “vertical”.`);
      mAmt = num(m.v); const k = 1 / Math.sqrt(1 + mAmt * mAmt);
      if (!Number.isFinite(mAmt) || k === 0) { vertical = true; cos = 0; sin = 1; } else { cos = k; sin = mAmt * k; }
      mText = show(m.v);
    }
  }
  const X = num(x1.v); const Y = num(y1.v);
  const dx = d * cos; const dy = d * sin;
  const clean = (z) => (Math.abs(z - Math.round(z)) < 1e-9 * Math.max(1, Math.abs(z)) ? Math.round(z) : z);
  const A = { x: clean(X + dx), y: clean(Y + dy) }; const B = { x: clean(X - dx), y: clean(Y - dy) };
  const P = (p) => `(${fmt(p.x)}, ${fmt(p.y)})`;
  const steps = vertical
    ? [['Direction', 'The line is vertical, so only y changes'], ['Points', `(x1, y1 ± d) = ${P(A)} and ${P(B)}`]]
    : [['Step along x', kind === 'angle' ? `Δx = d × cos θ = ${fmt(d)} × ${fmt(cos)} = ${fmt(dx)}` : `Δx = d ÷ √(1 + m²) = ${fmt(d)} ÷ √(1 + ${fmt(mAmt)}²) = ${fmt(dx)}`],
      ['Step along y', kind === 'angle' ? `Δy = d × sin θ = ${fmt(dy)}` : `Δy = m × Δx = ${fmt(mAmt)} × ${fmt(dx)} = ${fmt(dy)}`],
      ['Points', `(x1 + Δx, y1 + Δy) = ${P(A)}; (x1 − Δx, y1 − Δy) = ${P(B)}`]];
  return { headline: { label: 'Second point', amount: A.x, display: { text: `${P(A)} or ${P(B)}` } }, gross: null,
    lines: [txt('p2a', 'Second point (forward)', P(A)), txt('p2b', 'Second point (backward)', P(B)), txt('m', 'Slope', mText), txt('dx', 'Δx', fmt(dx)), txt('dy', 'Δy', fmt(dy))],
    summary: `Moving ${fmt(d)} from (${fmt(X)}, ${fmt(Y)}) along a line with slope ${mText} reaches ${P(A)} or, the other way, ${P(B)}.`, notes: [],
    table: { title: 'Steps', columns: ['Step', 'Working'], rows: steps } };
}
