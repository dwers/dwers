// Mixed number calculator: mixed number -> improper fraction, improper fraction -> mixed number, and decimal -> fraction
// (exact for terminating decimals and for repeating decimals written with brackets, e.g. 0.(3) or 1.2(45)).
import { parseFrac, cleanNum, q, gcdB, pow10, qMixed, qFracText, qDec, qRepeating, DASH, txt, qAmount, shorten } from './fraction-calculator.js';

export const META = {
  id: 'mixed-number-calculator',
  category: 'math',
  title: 'Mixed Number, Improper Fraction and Decimal to Fraction Converter',
  short: 'Mixed numbers',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Convert a mixed number to an improper fraction and back, or turn any decimal, including repeating decimals like 0.(3), into an exact fraction.',
  checked: '2026-12-31',
  sources: [
    { label: 'CalculatorSoup: Mixed Numbers Calculator (mixed number to improper fraction method)', url: 'https://calculatorsoup.com/calculators/math/mixednumbers.php' },
    { label: 'Calculator.net: Fraction Calculator (decimal to fraction example 0.1234 = 617/5000)', url: 'https://www.calculator.net/fraction-calculator.html' },
  ],
  assumptions: [
    'Type a mixed number with a space: 2 3/4. A minus sign in front applies to the whole number, so -2 3/4 = -11/4.',
    'Repeating digits go in brackets: 0.(3) is 0.333..., 0.1(6) is 0.1666... and 0.(142857) is 1/7.',
    'A decimal without brackets is treated as exact as typed, so 0.333 is 333/1000, not 1/3.',
  ],
  method: [
    'Mixed to improper: whole number x denominator + numerator, over the same denominator, then simplify.',
    'Improper to mixed: divide the numerator by the denominator; the quotient is the whole number and the remainder goes over the denominator.',
    'Terminating decimal: write the digits over 10, 100, 1000 ... (one zero per decimal place) and simplify by the GCD.',
    'Repeating decimal: (all digits up to the end of the first repeat − the digits before the repeat) over (as many 9s as repeating digits, followed by as many 0s as non-repeating decimal digits), then simplify.',
  ],
  faq: [
    { q: 'How do I convert 2 3/4 to an improper fraction?', a: 'Multiply the whole number by the denominator and add the numerator: 2 x 4 + 3 = 11. Keep the denominator: 2 3/4 = 11/4.' },
    { q: 'How do I turn 0.(3) into a fraction?', a: 'Let x = 0.333... Then 10x = 3.333..., and subtracting gives 9x = 3, so x = 3/9 = 1/3. The calculator does the same with any repeating pattern.' },
    { q: 'Why is 0.333 not 1/3?', a: 'Without the repeat marked, 0.333 stops after three digits and equals 333/1000 exactly. Write 0.(3) for the repeating decimal that equals 1/3.' },
    { q: 'Is 0.(9) really equal to 1?', a: 'Yes. Using the same method, x = 0.999..., 10x − x = 9, so 9x = 9 and x = 1.' },
  ],
  guide: 'A mixed number combines a whole number and a proper fraction, like 2 3/4. An improper fraction has a numerator at least as big as its denominator, like 11/4. They are two ways of writing the same value, and you often need to switch: improper fractions are easier to multiply and divide, mixed numbers are easier to read.\n\nTo turn a mixed number into an improper fraction, multiply the whole number by the denominator and add the numerator: 2 3/4 becomes (2 x 4 + 3)/4 = 11/4. To go back, divide: 11 ÷ 4 = 2 remainder 3, so 11/4 = 2 3/4.\n\nA decimal that ends is a fraction over a power of ten. 0.375 has three decimal places, so it is 375/1000; dividing top and bottom by 125 gives 3/8. A repeating decimal is also exactly a fraction. For 0.1(6) = 0.1666..., take the digits through the first repeat (16) minus the digits before the repeat (1) to get 15, and put it over 90 (one 9 for the repeating digit, one 0 for the non-repeating digit): 15/90 = 1/6.\n\nThis calculator shows every step and simplifies the result using the greatest common divisor. It works with exact whole-number arithmetic, so long decimals and very large numbers come out exactly.',
};

const MODES = [
  { value: 'toImproper', label: 'Mixed number → improper fraction' },
  { value: 'toMixed', label: 'Improper fraction → mixed number' },
  { value: 'toFraction', label: 'Decimal → fraction' },
];
export const INPUTS = [
  { id: 'mode', label: 'Convert', type: 'select', default: 'toImproper', options: MODES },
  { id: 'value', label: 'Number to convert', type: 'text', default: '2 3/4', placeholder: 'e.g. 2 3/4, 11/4 or 0.1(6)', main: true },
];

const DEC_RE = /^([+-]?)(\d*)(?:\.(\d*?)(?:\((\d+)\))?)?$/;

export function calculate(v) {
  const mode = MODES.some((m) => m.value === v.mode) ? v.mode : 'toImproper';
  const raw = String(v.value ?? '').trim();
  const P = parseFrac(raw);
  if (P.err === 'empty') return DASH('Result', 'Enter a number to convert, like 2 3/4, 11/4 or 0.375.');
  if (P.err) return DASH('Result', P.err + (mode === 'toFraction' ? ' For a repeating decimal put the repeat in brackets, like 0.(3).' : ''));
  const x = P.v; const imp = qFracText(x); const mix = qMixed(x);
  const dec = qDec(x, 12); const rep = qRepeating(x, 60);
  const decText = dec.exact ? dec.text : (rep || '≈ ' + dec.text);
  const steps = [];
  const neg = x.n < 0n;
  let head; let label; let summary;
  if (mode === 'toImproper') {
    const m = /^([+-]?)(\d+)\s+(\d+)\s*\/\s*(\d+)$/.exec(raw.replace(/[\u2212\u2013]/g, '-'));
    if (m) {
      const [, sg, w, n, d] = m; const top = BigInt(w) * BigInt(d) + BigInt(n);
      steps.push(['Whole number × denominator + numerator', `${w} × ${d} + ${n} = ${top}`], ['Put it over the denominator', `${sg === '-' ? '-' : ''}${top}/${d}`]);
      const g = gcdB(top, BigInt(d)); if (g > 1n) steps.push([`Simplify (divide by GCD ${g})`, imp]);
    } else steps.push(['As a single fraction', imp]);
    head = imp; label = 'Improper fraction'; summary = `${raw} = ${shorten(imp, 80)} as an improper fraction.`;
  } else if (mode === 'toMixed') {
    const n = neg ? -x.n : x.n; const w = n / x.d; const r = n % x.d;
    steps.push(['Divide the numerator by the denominator', `${n} ÷ ${x.d} = ${w} remainder ${r}`]);
    steps.push(['Whole number, then remainder over the denominator', mix]);
    if (imp !== raw.replace(/\s+/g, '') && /\//.test(raw)) steps.unshift(['Simplify first', `${raw} = ${imp}`]);
    head = mix; label = 'Mixed number'; summary = `${raw} = ${shorten(mix, 80)} as a mixed number.`;
  } else {
    const m = DEC_RE.exec(cleanNum(raw));
    if (m && (m[3] || m[4])) {
      const [, sg, ip = '', fp = '', rp = ''] = m; const s = sg === '-' ? '-' : '';
      if (!rp) {
        const top = BigInt((ip || '0') + fp); const bot = pow10(fp.length);
        steps.push([`Digits over 1 followed by ${fp.length} zero${fp.length === 1 ? '' : 's'}`, `${s}${top}/${bot}`]);
        const g = gcdB(top, bot); if (g > 1n) steps.push([`Simplify (divide by GCD ${g})`, imp]);
      } else {
        const all = BigInt((ip || '0') + fp + rp); const pre = BigInt((ip || '0') + fp); const top = all - pre;
        const bot = (pow10(rp.length) - 1n) * pow10(fp.length);
        steps.push(['Digits through the first repeat minus digits before it', `${all} − ${pre} = ${top}`]);
        steps.push([`Over ${rp.length} nine${rp.length === 1 ? '' : 's'}${fp.length ? ` and ${fp.length} zero${fp.length === 1 ? '' : 's'}` : ''}`, `${s}${top}/${bot}`]);
        const g = gcdB(top, bot); if (g > 1n) steps.push([`Simplify (divide by GCD ${g})`, imp]);
      }
    } else steps.push(['As a fraction', imp]);
    head = imp; label = 'Fraction'; summary = `${raw} = ${shorten(imp, 80)}${mix !== imp ? ` (${shorten(mix, 80)})` : ''} as a fraction.`;
  }
  return {
    headline: { label, amount: qAmount(x), display: { text: shorten(head, 80) } },
    gross: null,
    lines: [
      txt('improper', 'Improper fraction', shorten(imp, 80)),
      txt('mixed', 'Mixed number', shorten(mix, 80)),
      txt('decimal', 'Decimal', shorten(decText, 80)),
    ],
    summary,
    notes: x.d === 1n && mode !== 'toFraction' ? ['This is a whole number, so the fraction has denominator 1.'] : [],
    table: { title: 'Steps', columns: ['Step', 'Working'], rows: steps.map((r) => [r[0], shorten(r[1], 200)]) },
  };
}
