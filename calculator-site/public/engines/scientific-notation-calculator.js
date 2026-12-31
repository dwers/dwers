// Scientific notation calculator: convert a number to scientific, E and engineering notation (and back to a decimal), and add,
// subtract, multiply or divide two numbers, rounding the answer by the significant-figure rules (fewest significant figures for
// x and ÷, least precise decimal place for + and −). Exact arithmetic from ./fraction-calculator.js.
import { parseNum, cleanNum, q, qadd, qsub, qmul, qdiv, qScale10, qRoundInt, qRoundSig, qExp10, intToDec, sigToPlain, qDec, sup, DASH, txt, qAmount, shorten } from './fraction-calculator.js';

export const META = {
  id: 'scientific-notation-calculator',
  category: 'math',
  title: 'Scientific Notation Calculator: Convert, E and Engineering Notation',
  short: 'Scientific notation',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Convert numbers to and from scientific, E and engineering notation, and add, subtract, multiply or divide them with the right significant figures.',
  checked: '2026-12-31',
  sources: [
    { label: 'Calculator.net: Scientific Notation Calculator (definitions and worked examples)', url: 'https://www.calculator.net/scientific-notation-calculator.html' },
    { label: 'Wikipedia: Engineering notation', url: 'https://en.wikipedia.org/wiki/Engineering_notation' },
    { label: 'LibreTexts Chemistry (Tro): Significant Figures in Calculations', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Map:_Introductory_Chemistry_(Tro)/02:_Measurement_and_Problem_Solving/2.04:_Significant_Figures_in_Calculations' },
  ],
  assumptions: [
    'Type numbers as 0.0004212, 4.212e-4, 4.212E-4 or 4.212 x 10^-4.',
    'Significant figures are counted from what you type: leading zeros never count, zeros after a decimal point do, and trailing zeros in a whole number without a decimal point (1200) are treated as not significant. Write 1.200e3 or 1200. to show four.',
    'Multiplying or dividing keeps the fewest significant figures of the two numbers; adding or subtracting keeps the least precise decimal place. Rounding is half up (away from zero), the usual textbook rule.',
    'Exact numbers (counts, defined constants) have unlimited significant figures; set the significant figures box to override the rules in that case.',
  ],
  method: [
    'Scientific notation: move the decimal point until one non-zero digit is left of it; the number of places moved is the power of ten (left = positive, right = negative).',
    'E notation writes the same thing with E in place of "x 10^", e.g. 4.212E-4. Engineering notation uses only powers of ten that are multiples of 3, so the coefficient is 1 to 999.',
    'Multiply: multiply the coefficients and add the exponents. Divide: divide the coefficients and subtract the exponents.',
    'Add or subtract: rewrite both numbers with the same power of ten, then add or subtract the coefficients.',
    'Finally normalise the coefficient to between 1 and 10 and round to the significant figures the rules allow.',
  ],
  faq: [
    { q: 'How do I write 0.0004212 in scientific notation?', a: 'Move the decimal point 4 places right to get 4.212, so the power of ten is −4: 4.212 x 10⁻⁴, or 4.212E-4 in E notation.' },
    { q: 'What is engineering notation?', a: 'Scientific notation where the power of ten is a multiple of 3 (10³, 10⁶, 10⁻³ ...), matching metric prefixes such as kilo, mega and milli. 1.234 x 10⁸ becomes 123.4 x 10⁶.' },
    { q: 'How many significant figures does a product have?', a: 'As many as the factor with the fewest. 23.096 x 90.300 has five in each, so 2085.5688 is reported as 2.0856 x 10³; 125 x 9.000 is limited by 125 to three: 1.13 x 10³.' },
    { q: 'How many significant figures does a sum have?', a: 'It is limited by decimal places, not by significant figures: 13.77 + 908.226 = 921.996, which rounds to the hundredths place as 922.00.' },
  ],
  guide: 'Scientific notation writes a number as a coefficient between 1 and 10 multiplied by a power of ten. 700 is 7 x 10², one million is 1 x 10⁶ and 0.0004212 is 4.212 x 10⁻⁴. It makes very large and very small numbers easy to read and compare, and it shows exactly how many digits are meaningful.\n\nE notation is the same idea written for keyboards and calculators: 4.212E-4 means 4.212 x 10⁻⁴. Engineering notation restricts the power of ten to multiples of three, so the coefficient runs from 1 to 999 and matches metric prefixes: 123.4 x 10⁶ watts is 123.4 megawatts.\n\nTo multiply, multiply the coefficients and add the exponents: (1.5 x 10³) x (4 x 10⁵) = 6 x 10⁸. To divide, divide the coefficients and subtract the exponents. To add or subtract, first give both numbers the same power of ten.\n\nIn science, the answer should not look more precise than the measurements. For multiplication and division, keep as many significant figures as the input with the fewest. For addition and subtraction, round to the last decimal place that both numbers have. This calculator counts significant figures from the way you type each number, shows the exact answer and the rounded one, and lets you set the significant figures yourself when one of the numbers is exact.',
};

const MODES = [
  { value: 'convert', label: 'Convert one number' },
  { value: 'add', label: 'Add (A + B)' },
  { value: 'sub', label: 'Subtract (A − B)' },
  { value: 'mul', label: 'Multiply (A × B)' },
  { value: 'div', label: 'Divide (A ÷ B)' },
];
export const INPUTS = [
  { id: 'mode', label: 'What do you want to do?', type: 'select', default: 'convert', options: MODES },
  { id: 'a', label: 'Number A', type: 'text', default: '0.0004212', placeholder: 'e.g. 0.0004212 or 6.02e23', main: true },
  { id: 'b', label: 'Number B (for + − × ÷)', type: 'text', default: '1.5e3', placeholder: 'e.g. 1.5e3 or 3 x 10^8' },
  { id: 'sig', label: 'Significant figures (0 = automatic)', type: 'number', default: 0, min: 0, max: 100, step: 1, help: 'Automatic counts them from what you type.' },
];

const SYM = { add: '+', sub: '−', mul: '×', div: '÷' };
// Significant figures and the place of the last significant digit, read from the typed text.
export function sigInfo(raw) {
  const s = cleanNum(raw).replace(/^[+-]/, '');
  const m = /^(\d*)(?:\.(\d*))?(?:[eE]([+-]?\d+))?$/.exec(s);
  if (!m) return null;
  const ip = m[1] || ''; const fp = m[2]; const ex = Number(m[3] || 0);
  if (fp !== undefined) {
    const digits = (ip + fp).replace(/^0+/, '');
    return digits ? { sig: digits.length, lsd: ex - fp.length } : { sig: 1, lsd: ex - fp.length, zero: true };
  }
  const st = ip.replace(/^0+/, '');
  if (!st) return { sig: 1, lsd: ex, zero: true };
  const core = st.replace(/0+$/, '');
  return { sig: core.length, lsd: ex + (st.length - core.length), trailing: st.length > core.length };
}
// The three notations (plus plain decimal) for a value rounded to `sig` significant figures.
function forms(x, sig) {
  const s = qRoundSig(x, sig);
  if (!s) return { sci: '0', e: '0E0', eng: '0', plain: '0', r: 0n, exp: 0 };
  const mant = intToDec(s.r, sig - 1);
  const e3 = Math.floor(s.e / 3) * 3; const em = intToDec(s.r, sig - 1 - (s.e - e3));
  const amb = sig - 1 - (s.e - e3) < 0 && sig > 1 ? ` (${sig} significant figures)` : '';
  return { sci: `${mant} × 10${sup(s.e)}`, e: `${mant}E${s.e}`, eng: `${em} × 10${sup(e3)}${amb}`, plain: sigToPlain(s.r, s.e, sig), r: s.r, exp: s.e, mant };
}
// Exact value in scientific form (all digits if it ends within 30 significant figures, otherwise 15 with ≈).
function exactSci(x) {
  if (x.n === 0n) return '0';
  for (let k = 1; k <= 30; k++) { const s = qRoundSig(x, k, 'trunc'); if (qScale10(q(s.r), s.e - k + 1).n * x.d === x.n * qScale10(q(s.r), s.e - k + 1).d) return `${intToDec(s.r, k - 1)} × 10${sup(s.e)}`; }
  const s = qRoundSig(x, 15); return `≈ ${intToDec(s.r, 14)} × 10${sup(s.e)}`;
}
const coef = (x) => (x.n === 0n ? { c: q(0n), e: 0 } : { c: qScale10(x, -qExp10(x)), e: qExp10(x) });
const cs = (c) => qDec(c, 20).text + (qDec(c, 20).exact ? '' : '…');

export function calculate(v) {
  const label = 'Scientific notation';
  const mode = MODES.some((m) => m.value === v.mode) ? v.mode : 'convert';
  const A = parseNum(v.a);
  if (A.err === 'empty') return DASH(label, 'Enter a number, like 0.0004212 or 6.02e23.');
  if (A.err) return DASH(label, `Number A: ${A.err}`);
  const ia = sigInfo(v.a);
  if (!ia) return DASH(label, 'Number A: repeating decimals are not supported here.');
  let want = Number(v.sig); want = Number.isFinite(want) ? Math.max(0, Math.min(1000, Math.round(want))) : 0;
  const a = A.v;
  const notes = [];
  if (mode === 'convert') {
    const sig = want || ia.sig;
    const f = forms(a, sig);
    if (!want && ia.trailing) notes.push(`Trailing zeros in ${String(v.a).trim()} were not counted as significant. Type ${String(v.a).trim()}. or use the box to keep them.`);
    const ca = coef(a);
    return {
      headline: { label, amount: qAmount(a), display: { text: shorten(f.sci, 80) } },
      gross: null,
      lines: [
        txt('sci', 'Scientific notation', shorten(f.sci, 80)),
        txt('e', 'E notation', shorten(f.e, 80)),
        txt('eng', 'Engineering notation', shorten(f.eng, 80)),
        txt('plain', 'Decimal', shorten(f.plain, 80)),
        txt('sig', 'Significant figures', String(sig)),
      ],
      summary: `${shorten(String(v.a).trim(), 40)} is ${shorten(f.sci, 60)} in scientific notation (${shorten(f.e, 40)}) with ${sig} significant figure${sig === 1 ? '' : 's'}.`,
      notes,
      table: a.n === 0n ? undefined : { title: 'Steps', columns: ['Step', 'Working'], rows: [
        ['Move the decimal point after the first non-zero digit', `${shorten(cs(ca.c), 60)}`],
        [`Places moved (${ca.e >= 0 ? 'left' : 'right'})`, `${Math.abs(ca.e)}, so the power of ten is ${ca.e}`],
        [`Round to ${sig} significant figure${sig === 1 ? '' : 's'}`, shorten(f.sci, 80)],
      ] },
    };
  }
  const B = parseNum(v.b);
  if (B.err === 'empty') return DASH(label, 'Enter number B for the calculation.');
  if (B.err) return DASH(label, `Number B: ${B.err}`);
  const ib = sigInfo(v.b);
  if (!ib) return DASH(label, 'Number B: repeating decimals are not supported here.');
  const b = B.v;
  if (mode === 'div' && b.n === 0n) return DASH(label, 'You cannot divide by zero.');
  const res = mode === 'add' ? qadd(a, b) : mode === 'sub' ? qsub(a, b) : mode === 'mul' ? qmul(a, b) : qdiv(a, b);
  const ca = coef(a); const cb = coef(b);
  const fa = forms(a, ia.sig).sci; const fb = forms(b, ib.sig).sci;
  const steps = [['Write A and B in scientific notation', `${shorten(fa, 40)} and ${shorten(fb, 40)}`]];
  let sig; let rule;
  if (mode === 'mul' || mode === 'div') {
    const c = mode === 'mul' ? qmul(ca.c, cb.c) : qdiv(ca.c, cb.c); const e = mode === 'mul' ? ca.e + cb.e : ca.e - cb.e;
    steps.push([mode === 'mul' ? 'Multiply the coefficients' : 'Divide the coefficients', `${cs(ca.c)} ${SYM[mode]} ${cs(cb.c)} = ${shorten(cs(c), 40)}`], [mode === 'mul' ? 'Add the exponents' : 'Subtract the exponents', `${ca.e} ${mode === 'mul' ? '+' : '−'} ${cb.e < 0 ? '(' + cb.e + ')' : cb.e} = ${e}`]);
    sig = want || Math.min(ia.sig, ib.sig);
    rule = want ? `${want} significant figures (your choice)` : `${sig} significant figure${sig === 1 ? '' : 's'}, the fewer of A (${ia.sig}) and B (${ib.sig})`;
  } else {
    const top = Math.max(ca.e, cb.e);
    const sa = qScale10(a, -top); const sb = qScale10(b, -top);
    steps.push([`Give both the power 10${sup(top)}`, `${shorten(cs(sa), 30)} × 10${sup(top)} and ${shorten(cs(sb), 30)} × 10${sup(top)}`], [mode === 'add' ? 'Add the coefficients' : 'Subtract the coefficients', `${shorten(cs(mode === 'add' ? qadd(sa, sb) : qsub(sa, sb)), 40)} × 10${sup(top)}`]);
    if (want) { sig = want; rule = `${want} significant figures (your choice)`; }
    else {
      const lsd = Math.max(ia.lsd, ib.lsd);
      const rounded = qScale10(q(qRoundInt(qScale10(res, -lsd))), lsd);
      if (rounded.n === 0n) sig = 0; else sig = qExp10(rounded) - lsd + 1;
      rule = `the 10^${lsd} place (${lsd < 0 ? `${-lsd} decimal place${lsd === -1 ? '' : 's'}` : lsd === 0 ? 'ones' : `nearest ${10 ** Math.min(lsd, 20)}`}), the least precise of A and B`;
      if (sig < 1) {
        return { headline: { label: `A ${SYM[mode]} B`, amount: 0, display: { text: '0' } }, gross: null,
          lines: [txt('exact', 'Exact answer', shorten(exactSci(res), 80))], summary: `The answer rounds to 0 at the precision of the inputs (exact answer ${shorten(exactSci(res), 40)}).`,
          notes: ['The difference is smaller than the precision of the numbers you typed.'], table: { title: 'Steps', columns: ['Step', 'Working'], rows: steps } };
      }
    }
  }
  const f = forms(res, sig);
  steps.push(['Normalise and round to ' + rule.split(',')[0], shorten(f.sci, 80)]);
  if (res.n === 0n) return { headline: { label: `A ${SYM[mode]} B`, amount: 0, display: { text: '0' } }, gross: null, lines: [txt('exact', 'Exact answer', '0')], summary: 'The answer is 0.', notes, table: { title: 'Steps', columns: ['Step', 'Working'], rows: steps } };
  return {
    headline: { label: `A ${SYM[mode]} B`, amount: qAmount(res), display: { text: shorten(f.sci, 80) } },
    gross: null,
    lines: [
      txt('sci', 'Scientific notation (rounded)', shorten(f.sci, 80)),
      txt('e', 'E notation', shorten(f.e, 80)),
      txt('eng', 'Engineering notation', shorten(f.eng, 80)),
      txt('plain', 'Decimal (rounded)', shorten(f.plain, 80)),
      txt('exact', 'Exact answer', shorten(exactSci(res), 80)),
      txt('sig', 'Significant figures kept', String(sig)),
    ],
    summary: `${shorten(String(v.a).trim(), 30)} ${SYM[mode]} ${shorten(String(v.b).trim(), 30)} = ${shorten(f.sci, 60)}, rounded to ${rule}.`,
    notes,
    table: { title: 'Steps', columns: ['Step', 'Working'], rows: steps },
  };
}
