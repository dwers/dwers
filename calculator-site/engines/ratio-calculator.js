// Ratio calculator: simplify A:B (or A:B:C...), solve A:B = C:?, scale a ratio by a factor, and share a total in a ratio.
// Exact fraction arithmetic from ./fraction-calculator.js, so decimal and fraction terms simplify exactly.
import { parseFrac, q, qadd, qmul, qdiv, qsign, gcdB, qDec, qFracText, qRepeating, DASH, txt, qAmount, shorten } from './fraction-calculator.js';

export const META = {
  id: 'ratio-calculator',
  category: 'math',
  title: 'Ratio Calculator: Simplify, Solve A:B = C:?, Scale and Share',
  short: 'Ratios',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Simplify a ratio like 12:18 or 1.5:2.5, find the missing term in A:B = C:?, scale a ratio up or down, or share an amount in a given ratio.',
  checked: '2026-12-31',
  sources: [
    { label: 'Calculator.net: Ratio Calculator (A:B = C:D and scaling example)', url: 'https://calculator.net/ratio-calculator.html' },
    { label: 'Newcastle University maths support: Ratios (simplifying, 1:a form and sharing examples)', url: 'https://www.mas.ncl.ac.uk/ask/numeracy-maths-statistics/numeracy/ratios.html' },
  ],
  assumptions: [
    'Type the ratio with colons, e.g. 12:18 or 2:3:5. Terms may be whole numbers, decimals or fractions (1/2:1/3).',
    'A simplified ratio uses the smallest whole numbers with the same proportions.',
    'Solving A:B = C:D uses equal cross products: A x D = B x C.',
  ],
  method: [
    'Simplify: multiply every term by the lowest common denominator to clear decimals and fractions, then divide every term by their greatest common divisor.',
    'Solve A:B = C:?: the missing term D = B x C ÷ A.',
    'Scale: multiply every term by the same factor.',
    'Share a total: each share = total x term ÷ sum of the terms.',
  ],
  faq: [
    { q: 'How do I simplify a ratio with decimals?', a: 'Multiply both sides by 10, 100 or more until they are whole numbers, then divide by their greatest common divisor. 1.5:2.5 becomes 15:25, and dividing by 5 gives 3:5.' },
    { q: 'How do I find the missing number in a ratio?', a: 'Cross-multiply. For 3:4 = 6:?, the missing term is 4 x 6 ÷ 3 = 8, so 3:4 = 6:8.' },
    { q: 'How do I share an amount in a ratio?', a: 'Add the parts, divide the amount by that total to find one part, then multiply. Sharing 100 in the ratio 2:3: 2 + 3 = 5 parts, one part is 20, so the shares are 40 and 60.' },
    { q: 'Is 2:3 the same as 3:2?', a: 'No. The order matters: 2:3 means 2 of the first thing for every 3 of the second.' },
  ],
  guide: 'A ratio compares amounts of two or more things, such as 2 cups of flour to 3 cups of water, written 2:3. Multiplying or dividing every term by the same number gives an equivalent ratio, so 4:6, 2:3 and 1:1.5 all describe the same mix.\n\nTo simplify a ratio, divide every term by their greatest common divisor. 12:18 has GCD 6, so it simplifies to 2:3. If the terms are decimals or fractions, first multiply them by a number that makes them whole: 1.5:2.5 x 10 = 15:25, which simplifies to 3:5.\n\nA proportion says two ratios are equal, like 3:4 = 6:D. The cross products are equal (3 x D = 4 x 6), so D = 24 ÷ 3 = 8. This is how recipes are scaled and how map scales are read.\n\nTo share an amount in a ratio, add the parts, find the value of one part and multiply. Splitting 100 in the ratio 2:3 gives 5 parts of 20 each, so 40 and 60. The calculator works with exact fractions, so shares that do not divide evenly are shown as fractions as well as decimals.',
};

const MODES = [
  { value: 'simplify', label: 'Simplify A : B' },
  { value: 'solve', label: 'Solve A : B = C : ?' },
  { value: 'scale', label: 'Scale a ratio by a factor' },
  { value: 'share', label: 'Share a total in the ratio' },
];
export const INPUTS = [
  { id: 'mode', label: 'What do you want to do?', type: 'select', default: 'simplify', options: MODES },
  { id: 'ratio', label: 'Ratio A : B', type: 'text', default: '12:18', placeholder: 'e.g. 12:18 or 2:3:5', main: true },
  { id: 'c', label: 'C (for A : B = C : ?)', type: 'text', default: '6', placeholder: 'e.g. 6' },
  { id: 'factor', label: 'Scale factor', type: 'text', default: '2', placeholder: 'e.g. 2 or 1/3' },
  { id: 'total', label: 'Total to share', type: 'text', default: '100', placeholder: 'e.g. 100' },
];

const show = (a) => { const d = qDec(a, 10); if (d.exact) return d.text; const r = qRepeating(a, 12); return `${qFracText(a)} (${r || '≈ ' + d.text})`; };
const lcmB = (a, b) => (a / gcdB(a, b)) * b;

function simplest(terms) {
  const L = terms.reduce((m, t) => lcmB(m, t.d), 1n);
  const ints = terms.map((t) => t.n * (L / t.d));
  const g = ints.reduce((m, x) => gcdB(m, x), 0n) || 1n;
  return { L, ints, g, out: ints.map((x) => x / g) };
}

export function calculate(v) {
  const mode = MODES.some((m) => m.value === v.mode) ? v.mode : 'simplify';
  const raw = String(v.ratio ?? '').trim();
  if (!raw) return DASH('Ratio', 'Enter a ratio, like 12:18.');
  const parts = raw.split(/\s*(?::|∶|\bto\b)\s*/i).filter((s) => s !== '');
  if (parts.length < 2) return DASH('Ratio', 'Type at least two terms separated by a colon, like 12:18.');
  if (parts.length > 20) return DASH('Ratio', 'Up to 20 terms are supported.');
  const terms = [];
  for (const p of parts) { const r = parseFrac(p); if (r.err) return DASH('Ratio', `"${p.slice(0, 30)}" is not a number.`); terms.push(r.v); }
  if (terms.every((t) => t.n === 0n)) return DASH('Ratio', 'At least one term must be non-zero.');
  const s = simplest(terms);
  const simpText = s.out.join(':');
  const steps = [];
  if (s.L > 1n) steps.push([`Multiply by ${s.L} to make whole numbers`, s.ints.join(':')]);
  steps.push([s.g > 1n ? `Divide by the GCD, ${s.g}` : 'Greatest common divisor is 1', simpText]);
  const notes = terms.some((t) => t.n < 0n) ? ['A ratio usually compares positive amounts; a negative term was kept as typed.'] : [];
  const lines = [txt('simplified', 'Simplified ratio', shorten(simpText, 80))];
  const sum = terms.reduce((m, t) => qadd(m, t), q(0n));
  if (terms[0].n !== 0n) lines.push(txt('unit', 'As 1 : n', shorten(['1', ...terms.slice(1).map((t) => { const u = qdiv(t, terms[0]); return qDec(u, 10).exact ? qDec(u, 10).text : qFracText(u); })].join(' : '), 80)));
  if (sum.n !== 0n && terms.every((t) => t.n >= 0n)) lines.push(txt('shares', 'Share of the total', shorten(terms.map((t) => `${qDec(qmul(qdiv(t, sum), q(100n)), 4).text}%`).join(' : '), 80)));

  if (mode === 'simplify') {
    return { headline: { label: 'Simplified ratio', amount: 0, display: { text: shorten(simpText, 80) } }, gross: null, lines,
      summary: `${raw} simplifies to ${shorten(simpText, 80)}.`, notes, table: { title: 'Steps', columns: ['Step', 'Result'], rows: steps } };
  }
  if (mode === 'solve') {
    if (terms.length !== 2) return DASH('Missing term', 'To solve A : B = C : ?, type a ratio with two terms, like 3:4.');
    const Cp = parseFrac(v.c);
    if (Cp.err === 'empty') return DASH('Missing term', 'Enter C, the first term of the second ratio.');
    if (Cp.err) return DASH('Missing term', `C: ${Cp.err}`);
    const [A, B] = terms; const C = Cp.v;
    if (A.n === 0n) return DASH('Missing term', 'A cannot be 0 when solving A : B = C : ?.');
    const D = qdiv(qmul(B, C), A);
    const as = show(A); const bs = show(B); const cs = show(C); const ds = show(D);
    return { headline: { label: `${as} : ${bs} = ${cs} : ?`, amount: qAmount(D), display: { text: shorten(ds, 80) } }, gross: null,
      lines: [txt('d', 'Missing term D', shorten(ds, 80)), txt('full', 'Completed proportion', shorten(`${as} : ${bs} = ${cs} : ${qDec(D, 10).exact ? ds : qFracText(D)}`, 80)), ...lines],
      summary: `${as} : ${bs} = ${cs} : ${shorten(ds, 80)}, because ${as} × D = ${bs} × ${cs}.`, notes,
      table: { title: 'Steps', columns: ['Step', 'Working'], rows: [
        ['Cross products are equal', `${as} × D = ${bs} × ${cs}`],
        ['Work out B × C', show(qmul(B, C))],
        ['Divide by A', `D = ${show(qmul(B, C))} ÷ ${as} = ${ds}`],
      ] } };
  }
  if (mode === 'scale') {
    const F = parseFrac(v.factor);
    if (F.err === 'empty') return DASH('Scaled ratio', 'Enter a scale factor, like 2 or 1/3.');
    if (F.err) return DASH('Scaled ratio', `Scale factor: ${F.err}`);
    const out = terms.map((t) => qmul(t, F.v));
    const text = out.map((t) => (qDec(t, 10).exact ? qDec(t, 10).text : qFracText(t))).join(' : ');
    return { headline: { label: `${raw} × ${qFracText(F.v)}`, amount: 0, display: { text: shorten(text, 80) } }, gross: null,
      lines: [txt('scaled', 'Scaled ratio', shorten(text, 80)), ...lines],
      summary: `${raw} scaled by ${qFracText(F.v)} is ${shorten(text, 80)}, which still simplifies to ${shorten(simpText, 80)}${qsign(F.v) === 0 ? ' (a factor of 0 makes every term 0)' : ''}.`, notes,
      table: { title: 'Steps', columns: ['Term', 'Times factor'], rows: terms.map((t, k) => [show(t), `${show(t)} × ${qFracText(F.v)} = ${show(out[k])}`]) } };
  }
  const T = parseFrac(v.total);
  if (T.err === 'empty') return DASH('Shares', 'Enter the total to share, like 100.');
  if (T.err) return DASH('Shares', `Total: ${T.err}`);
  if (sum.n === 0n) return DASH('Shares', 'The terms add up to 0, so the total cannot be shared.');
  const one = qdiv(T.v, sum);
  const shares = terms.map((t) => qmul(one, t));
  const text = shares.map((x) => (qDec(x, 10).exact ? qDec(x, 10).text : qDec(x, 4).text)).join(' : ');
  return { headline: { label: `${show(T.v)} shared ${raw}`, amount: 0, display: { text: shorten(text, 80) } }, gross: null,
    lines: [...shares.map((x, k) => txt(`share${k + 1}`, `Share ${k + 1}`, shorten(show(x), 80))), txt('part', 'Value of one part', shorten(show(one), 80)), ...lines],
    summary: `${show(T.v)} shared in the ratio ${raw} is ${shorten(text, 80)}.`,
    notes: shares.some((x) => !qDec(x, 10).exact) ? [...notes, 'Some shares do not divide exactly; the decimals are rounded, the fractions are exact.'] : notes,
    table: { title: 'Steps', columns: ['Step', 'Working'], rows: [
      ['Add the parts', `${terms.map(show).join(' + ')} = ${show(sum)}`],
      ['Value of one part', `${show(T.v)} ÷ ${show(sum)} = ${show(one)}`],
      ...terms.map((t, k) => [`Share ${k + 1}`, `${show(one)} × ${show(t)} = ${show(shares[k])}`]),
    ] } };
}
