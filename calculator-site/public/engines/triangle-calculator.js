// Triangle solver: from any three values (at least one side) find every side, angle, the area, perimeter, heights,
// inradius and circumradius. Handles SSS, SAS, ASA, AAS and SSA (both triangles in the ambiguous case).
// Pure ES module, no imports.

const D2R = Math.PI / 180;
const UNITS = [
  { value: 'none', label: 'No unit' }, { value: 'mm', label: 'Millimetres (mm)' }, { value: 'cm', label: 'Centimetres (cm)' },
  { value: 'm', label: 'Metres (m)' }, { value: 'km', label: 'Kilometres (km)' }, { value: 'in', label: 'Inches (in)' },
  { value: 'ft', label: 'Feet (ft)' }, { value: 'yd', label: 'Yards (yd)' }, { value: 'mi', label: 'Miles (mi)' },
];
const num = (x) => { const n = Number(x); return Number.isFinite(n) ? n : 0; };
const nf = new Intl.NumberFormat('en-US', { maximumFractionDigits: 6 });
export const fmt = (x) => {
  if (!Number.isFinite(x)) return '–';
  if (x !== 0 && Math.abs(x) < 1e-4) return Number(x.toPrecision(6)).toString();
  return nf.format(Number(x.toPrecision(10)));
};

export const META = {
  id: 'triangle-calculator',
  category: 'math',
  title: 'Triangle Calculator (SSS, SAS, ASA, AAS, SSA)',
  short: 'Triangle calculator',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Solve any triangle from three values: every side and angle, area, perimeter, heights, inradius and circumradius, with both answers when SSA is ambiguous.',
  checked: '2026-12-31',
  sources: [
    { label: 'Wolfram MathWorld: Triangle (Heron\'s formula, area, law of cosines)', url: 'https://mathworld.wolfram.com/Triangle.html' },
    { label: 'Wolfram MathWorld: Law of Sines (a/sin A = 2R)', url: 'https://mathworld.wolfram.com/LawofSines.html' },
    { label: 'Wolfram MathWorld: Inradius (r = area / semiperimeter)', url: 'https://mathworld.wolfram.com/Inradius.html' },
    { label: 'Lumen Learning Precalculus: Non-right Triangles, Law of Sines (worked examples used as checks)', url: 'https://courses.lumenlearning.com/pdx-precalculus/chapter/non-right-triangles-law-of-sines/' },
  ],
  assumptions: [
    'Side a is opposite angle A, side b opposite angle B and side c opposite angle C.',
    'Angles are entered and shown in degrees; the three angles add up to 180°.',
    'Enter exactly three values, at least one of them a side. Three angles alone fix the shape but not the size.',
    'Blank or zero boxes count as not given.',
  ],
  method: [
    'SSS: each angle from the law of cosines, cos A = (b² + c² − a²) / 2bc; the sides must pass the triangle inequality.',
    'SAS: the third side from the law of cosines, c² = a² + b² − 2ab cos C, then the angles as in SSS.',
    'ASA and AAS: the third angle is 180° minus the other two, then each side from the law of sines, a / sin A = b / sin B = c / sin C.',
    'SSA: sin B = b sin A / a. If that is above 1 there is no triangle; if B and 180° − B both fit, there are two triangles.',
    'Area = ½ab sin C (checked with Heron\'s formula), heights = 2 × area / side, inradius r = area / semiperimeter, circumradius R = abc / (4 × area).',
  ],
  faq: [
    { q: 'Why can SSA give two triangles?', a: 'When you know two sides and an angle that is not between them, the side opposite the angle can swing to meet the base in two places. The law of sines then gives an acute angle and its supplement (180° minus it), and both make valid triangles if they leave room for the third angle.' },
    { q: 'Which side is side a?', a: 'Label the corners A, B and C. Side a is the side across from corner A, side b across from B and side c across from C. Keep each angle with the side opposite it.' },
    { q: 'What are the inradius and circumradius?', a: 'The inradius is the radius of the largest circle that fits inside the triangle, touching all three sides. The circumradius is the radius of the circle that passes through all three corners.' },
  ],
  guide: 'Pick the case that matches what you know, or leave it on any three values, then fill in three boxes. At least one must be a side. Side a sits across from angle A, side b across from angle B and side c across from angle C, so keep each angle paired with the side opposite it.\n\nThere are five cases. SSS is three sides. SAS is two sides and the angle between them. ASA is two angles and the side between them, and AAS is two angles and a side that is not between them. Both angle cases are solved the same way, because once two angles are known the third is 180° minus their sum. SSA is two sides and an angle that is not between them. It is the tricky one: depending on the numbers there may be no triangle, one triangle or two different triangles. When there are two, both are shown.\n\nThe calculator uses the law of cosines and the law of sines, both standard results you can find on Wolfram MathWorld. The area comes from half of two sides times the sine of the angle between them, and is checked against Heron\'s formula. The heights are the distances from each corner straight down to the opposite side. The inradius and circumradius are the radii of the circles inside and around the triangle.\n\nEvery answer is rounded for display only; the steps keep full precision until the end.',
};

const side = (id, l) => ({ id, label: `Side ${l}`, type: 'number', default: 0, min: 0, step: 0.1, blank: true });
const ang = (id, l) => ({ id, label: `Angle ${l} (degrees, opposite side ${l.toLowerCase()})`, type: 'number', default: 0, min: 0, max: 180, step: 0.1, blank: true });
export const INPUTS = [
  { id: 'case', label: 'What you know', type: 'select', default: 'auto', main: true, options: [
    { value: 'auto', label: 'Any three values' }, { value: 'SSS', label: 'SSS: three sides' }, { value: 'SAS', label: 'SAS: two sides and the angle between' },
    { value: 'ASA', label: 'ASA: two angles and the side between' }, { value: 'AAS', label: 'AAS: two angles and another side' }, { value: 'SSA', label: 'SSA: two sides and another angle' }] },
  side('a', 'a'), side('b', 'b'), side('c', 'c'), ang('A', 'A'), ang('B', 'B'), ang('C', 'C'),
  { id: 'unit', label: 'Length unit', type: 'select', default: 'none', options: UNITS, advanced: true },
];

const L = ['a', 'b', 'c'];
const AN = ['A', 'B', 'C'];

function finish(s, Adeg) {
  // s = [a,b,c], Adeg = [A,B,C] in degrees
  const [a, b, c] = s;
  const area = 0.5 * a * b * Math.sin(Adeg[2] * D2R);
  const per = a + b + c, sp = per / 2;
  const heron = Math.sqrt(Math.max(0, sp * (sp - a) * (sp - b) * (sp - c)));
  return { s, A: Adeg, area, heron, per, sp, h: s.map((x) => 2 * area / x), r: area / sp, R: (a * b * c) / (4 * area) };
}

function kind(t) {
  const big = Math.max(...t.A);
  const ak = Math.abs(big - 90) < 1e-9 ? 'right' : big > 90 ? 'obtuse' : 'acute';
  const [a, b, c] = t.s; const eq = (x, y) => Math.abs(x - y) <= 1e-9 * Math.max(x, y);
  const sk = eq(a, b) && eq(b, c) ? 'equilateral' : eq(a, b) || eq(b, c) || eq(a, c) ? 'isosceles' : 'scalene';
  return `${sk}, ${ak}`;
}

export function solve(vals) {
  // vals: { a,b,c,A,B,C } positive numbers or 0 for unknown. Returns { ok, case, sols: [...], steps, error }
  const sides = L.filter((k) => vals[k] > 0), angs = AN.filter((k) => vals[k] > 0);
  const n = sides.length + angs.length;
  if (n === 0) return { ok: false, error: 'Enter three values: sides a, b, c and angles A, B, C (at least one side).' };
  if (n < 3) return { ok: false, error: `Enter one more value${n === 1 ? ' or two' : ''}: a triangle needs three values, at least one a side.` };
  if (n > 3) return { ok: false, error: 'You entered more than three values. Clear the extra boxes: three values (at least one side) fix a triangle, and more could disagree.' };
  if (!sides.length) return { ok: false, error: 'Three angles fix the shape but not the size. Replace one angle with a side.' };
  for (const k of angs) if (vals[k] >= 180) return { ok: false, error: `Angle ${k} must be less than 180°.` };
  const steps = [];
  const s = [vals.a, vals.b, vals.c], A = [vals.A, vals.B, vals.C];
  const lawCos = (i) => { const [x, y, z] = [s[i], s[(i + 1) % 3], s[(i + 2) % 3]]; const cv = Math.min(1, Math.max(-1, (y * y + z * z - x * x) / (2 * y * z))); return Math.acos(cv) / D2R; };

  if (sides.length === 3) {
    const [a, b, c] = s;
    const sorted = [...s].sort((x, y) => x - y);
    if (sorted[0] + sorted[1] <= sorted[2] * (1 + 1e-12)) return { ok: false, error: `No triangle: the two shorter sides (${fmt(sorted[0])} and ${fmt(sorted[1])}) must add up to more than the longest (${fmt(sorted[2])}).` };
    A[0] = lawCos(0); A[1] = lawCos(1); A[2] = 180 - A[0] - A[1];
    steps.push(`cos A = (b² + c² − a²) / 2bc = (${fmt(b * b)} + ${fmt(c * c)} − ${fmt(a * a)}) / ${fmt(2 * b * c)}, so A = ${fmt(A[0])}°`);
    steps.push(`cos B = (a² + c² − b²) / 2ac, so B = ${fmt(A[1])}°`);
    steps.push(`C = 180° − A − B = ${fmt(A[2])}°`);
    return { ok: true, case: 'SSS', sols: [finish(s, A)], steps };
  }

  if (sides.length === 2) {
    const ai = AN.indexOf(angs[0]);
    const missing = L.findIndex((k) => !(vals[k] > 0));
    if (ai === missing) {
      // SAS: the angle is between the two known sides (opposite the missing side)
      const [x, y] = [s[(ai + 1) % 3], s[(ai + 2) % 3]];
      s[ai] = Math.sqrt(x * x + y * y - 2 * x * y * Math.cos(A[ai] * D2R));
      steps.push(`${L[ai]}² = ${L[(ai + 1) % 3]}² + ${L[(ai + 2) % 3]}² − 2${L[(ai + 1) % 3]}${L[(ai + 2) % 3]} cos ${AN[ai]} = ${fmt(x * x)} + ${fmt(y * y)} − ${fmt(2 * x * y)} × cos ${fmt(A[ai])}°, so ${L[ai]} = ${fmt(s[ai])}`);
      const j = (ai + 1) % 3, k = (ai + 2) % 3;
      A[j] = lawCos(j); A[k] = 180 - A[ai] - A[j];
      steps.push(`${AN[j]} from the law of cosines = ${fmt(A[j])}°; ${AN[k]} = 180° − ${AN[ai]} − ${AN[j]} = ${fmt(A[k])}°`);
      return { ok: true, case: 'SAS', sols: [finish(s, A)], steps };
    }
    // SSA: known angle is opposite a known side
    const oi = 3 - ai - missing; // index of the other known side (its opposite angle is unknown)
    const sinO = s[oi] * Math.sin(A[ai] * D2R) / s[ai];
    steps.push(`sin ${AN[oi]} = ${L[oi]} sin ${AN[ai]} / ${L[ai]} = ${fmt(s[oi])} × sin ${fmt(A[ai])}° / ${fmt(s[ai])} = ${fmt(sinO)}`);
    if (sinO > 1 + 1e-12) return { ok: false, case: 'SSA', error: `No triangle fits: sin ${AN[oi]} would be ${fmt(sinO)}, which is more than 1. Side ${L[ai]} is too short to reach the other side.`, steps };
    const base = Math.asin(Math.min(1, sinO)) / D2R;
    const cands = Math.abs(sinO - 1) <= 1e-12 ? [90] : [base, 180 - base];
    const sols = [];
    for (const O of cands) {
      if (A[ai] + O >= 180 - 1e-9) continue;
      const S = [...s], An = [...A];
      An[oi] = O; An[missing] = 180 - A[ai] - O;
      S[missing] = s[ai] * Math.sin(An[missing] * D2R) / Math.sin(A[ai] * D2R);
      sols.push(finish(S, An));
    }
    if (!sols.length) return { ok: false, case: 'SSA', error: `No triangle fits: angle ${AN[ai]} of ${fmt(A[ai])}° leaves no room for angle ${AN[oi]}.`, steps };
    if (sols.length === 2) steps.push(`${AN[oi]} = ${fmt(sols[0].A[oi])}° or 180° − ${fmt(sols[0].A[oi])}° = ${fmt(sols[1].A[oi])}°; both leave room for ${AN[missing]}, so two triangles fit`);
    else steps.push(`${AN[oi]} = ${fmt(sols[0].A[oi])}°${cands.length === 2 ? ` (180° − ${fmt(base)}° = ${fmt(180 - base)}° leaves no room for ${AN[missing]})` : ''}`);
    for (const [i, t] of sols.entries()) steps.push(`${sols.length === 2 ? `Triangle ${i + 1}: ` : ''}${AN[missing]} = 180° − ${fmt(A[ai])}° − ${fmt(t.A[oi])}° = ${fmt(t.A[missing])}°; ${L[missing]} = ${L[ai]} sin ${AN[missing]} / sin ${AN[ai]} = ${fmt(t.s[missing])}`);
    return { ok: true, case: 'SSA', sols, steps };
  }

  // one side, two angles: ASA or AAS
  const si = L.indexOf(sides[0]);
  const sum = A.reduce((x, y) => x + y, 0);
  if (sum >= 180 - 1e-9) return { ok: false, error: `The two angles add up to ${fmt(sum)}°; they must add up to less than 180°.` };
  const mi = A.findIndex((x) => !(x > 0));
  A[mi] = 180 - sum;
  steps.push(`${AN[mi]} = 180° − ${angs.map((k) => `${fmt(vals[k])}°`).join(' − ')} = ${fmt(A[mi])}°`);
  const k = s[si] / Math.sin(A[si] * D2R);
  steps.push(`Law of sines: ${L[si]} / sin ${AN[si]} = ${fmt(s[si])} / sin ${fmt(A[si])}° = ${fmt(k)}`);
  for (let i = 0; i < 3; i++) if (i !== si) { s[i] = k * Math.sin(A[i] * D2R); steps.push(`${L[i]} = ${fmt(k)} × sin ${fmt(A[i])}° = ${fmt(s[i])}`); }
  return { ok: true, case: si === mi ? 'ASA' : 'AAS', sols: [finish(s, A)], steps };
}

export function calculate(v) {
  const unit = UNITS.some((u) => u.value === v.unit) ? v.unit : 'none';
  const u = unit === 'none' ? '' : ` ${unit}`, u2 = unit === 'none' ? ' sq units' : ` ${unit}²`;
  const vals = {}; for (const k of [...L, ...AN]) vals[k] = Math.max(0, num(v[k]));
  const r = solve(vals);
  const blank = (msg) => ({ headline: { label: 'Area', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary: msg, notes: [], table: r.steps && r.steps.length ? { title: 'Worked steps', columns: ['Step', 'Working'], rows: r.steps.map((x, i) => [String(i + 1), x]) } : undefined });
  if (!r.ok) return blank(r.error);
  const two = r.sols.length === 2;
  const lines = [];
  r.sols.forEach((t, i) => {
    const tag = two ? ` (triangle ${i + 1})` : '';
    const add = (id, label, text) => lines.push({ id: `${id}${two ? i + 1 : ''}`, label: label + tag, amount: 0, kind: 'info', text });
    L.forEach((k, j) => add(`side_${k}`, `Side ${k}`, fmt(t.s[j]) + u));
    AN.forEach((k, j) => add(`angle_${k}`, `Angle ${k}`, `${fmt(t.A[j])}° (${fmt(t.A[j] * D2R)} rad)`));
    add('area', 'Area', fmt(t.area) + u2);
    add('perimeter', 'Perimeter', fmt(t.per) + u);
    add('semiperimeter', 'Semiperimeter', fmt(t.sp) + u);
    L.forEach((k, j) => add(`height_${k}`, `Height to side ${k}`, fmt(t.h[j]) + u));
    add('inradius', 'Inradius', fmt(t.r) + u);
    add('circumradius', 'Circumradius', fmt(t.R) + u);
    add('type', 'Type', kind(t));
  });
  const t0 = r.sols[0];
  const steps = [...r.steps];
  r.sols.forEach((t, i) => steps.push(`${two ? `Triangle ${i + 1}: ` : ''}area = ½ab sin C = ½ × ${fmt(t.s[0])} × ${fmt(t.s[1])} × sin ${fmt(t.A[2])}° = ${fmt(t.area)}; Heron's formula gives ${fmt(t.heron)}`));
  r.sols.forEach((t, i) => steps.push(`${two ? `Triangle ${i + 1}: ` : ''}r = area / s = ${fmt(t.area)} / ${fmt(t.sp)} = ${fmt(t.r)}; R = abc / (4 × area) = ${fmt(t.R)}`));
  const notes = [];
  if (v.case && v.case !== 'auto' && v.case !== r.case) notes.push(`You picked ${v.case}, but the boxes you filled make this the ${r.case} case, so it was solved as ${r.case}.`);
  if (two) notes.push('This is the ambiguous SSA case: two different triangles fit the values you gave.');
  const summary = two
    ? `Two triangles fit (${r.case}). Triangle 1: sides ${t0.s.map(fmt).join(', ')}${u}, angles ${t0.A.map(fmt).join('°, ')}°, area ${fmt(t0.area)}${u2}. Triangle 2: sides ${r.sols[1].s.map(fmt).join(', ')}${u}, angles ${r.sols[1].A.map(fmt).join('°, ')}°, area ${fmt(r.sols[1].area)}${u2}.`
    : `${r.case}: sides ${t0.s.map(fmt).join(', ')}${u}; angles ${t0.A.map(fmt).join('°, ')}°; area ${fmt(t0.area)}${u2}; perimeter ${fmt(t0.per)}${u}.`;
  return {
    headline: { label: two ? 'Area (triangle 1 of 2)' : 'Area', amount: t0.area, display: { text: fmt(t0.area) + u2 } },
    gross: null,
    lines,
    summary,
    notes,
    table: { title: 'Worked steps', columns: ['Step', 'Working'], rows: steps.map((x, i) => [String(i + 1), x]) },
  };
}
