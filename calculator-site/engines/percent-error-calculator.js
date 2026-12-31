// Percent error calculator: |measured − true| / |true| × 100, plus the signed error, absolute error and relative error.
// Exact fraction arithmetic from ./fraction-calculator.js.
import { qFromNumber, qsub, qdiv, qmul, qabs, qsign, q, qDec, group, DASH, txt, qAmount } from './fraction-calculator.js';

export const META = {
  id: 'percent-error-calculator',
  category: 'math',
  title: 'Percent Error Calculator (with Signed Error and Steps)',
  short: 'Percent error',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Work out the percent error between a measured (observed) value and the true (accepted) value, with the signed error and each step shown.',
  checked: '2026-12-31',
  sources: [
    { label: 'Calculator.net: Percent Error Calculator (formula and worked example)', url: 'https://calculator.net/percent-error-calculator.html' },
    { label: 'UMass Amherst Physics 132 lab manual: percent uncertainty and error', url: 'https://openbooks.library.umass.edu/p132-lab-manual/chapter/percent-uncertainty/' },
  ],
  assumptions: [
    'The true value is the accepted or theoretical value; it cannot be zero.',
    'Percent error uses the size of the error, so it is never negative. The signed error keeps the sign: positive means the measurement is above the true value.',
    'Both are divided by the size of the true value |true|, so the sign of the signed error still means above or below when the true value is negative.',
  ],
  method: [
    'Error = measured − true.',
    'Relative error = |measured − true| ÷ |true|.',
    'Percent error = relative error × 100.',
    'Signed percent error = (measured − true) ÷ |true| × 100.',
  ],
  faq: [
    { q: 'Can percent error be negative?', a: 'Percent error as usually defined uses the absolute value, so it is zero or positive. Many lab reports also give a signed error, which is negative when the measurement is below the true value.' },
    { q: 'What is a good percent error?', a: 'It depends on the experiment and the equipment. In school labs, under about 5% is often treated as good agreement, but the real test is whether the error is within the uncertainty of your measurements.' },
    { q: 'What if the true value is zero?', a: 'Percent error is undefined then, because you would divide by zero. Report the absolute error (measured − true) instead.' },
    { q: 'Is percent error the same as percent difference?', a: 'No. Percent error compares a measurement with a known true value. Percent difference compares two measurements with each other, using their average.' },
  ],
  guide: 'Percent error tells you how far a measurement is from the accepted (true) value, as a share of that true value. Subtract the true value from your measured value, ignore the sign, divide by the true value and multiply by 100.\n\nFor example, if you measure 56.891 and the true value is 62.327, the error is 56.891 − 62.327 = −5.436. Its size, 5.436, divided by 62.327 is 0.08722, so the percent error is about 8.722%. The signed percent error is −8.722%, which tells you the measurement came out low.\n\nUse percent error when there is a known reference, such as the acceleration due to gravity, a textbook constant or a certified mass. When you are comparing two of your own measurements with no reference, use percentage difference instead, which divides by the average of the two values.\n\nA small percent error does not prove an experiment was careful, and a large one does not always mean a mistake: it should be compared with the uncertainty of the instruments. This calculator keeps full precision and shows each step, so you can copy the working into a lab report and round at the end to the number of significant figures your data supports.',
};

export const INPUTS = [
  { id: 'measured', label: 'Measured (observed) value', type: 'number', default: 56.891, step: 'any', main: true, allowZero: true },
  { id: 'truev', label: 'True (accepted) value', type: 'number', default: 62.327, step: 'any', required: true },
  { id: 'dp', label: 'Decimal places to show', type: 'number', default: 4, min: 0, max: 12, step: 1, advanced: true },
];

const H = q(100n);

export function calculate(v) {
  const label = 'Percent error';
  const M = qFromNumber(v.measured); const T = qFromNumber(v.truev);
  if (!M || !T) return DASH(label, 'Enter the measured value and the true value.');
  if (T.n === 0n) return DASH(label, 'The true value cannot be 0: percent error divides by it. Use the absolute error instead.');
  let dp = Number(v.dp); dp = Number.isFinite(dp) ? Math.min(12, Math.max(0, Math.round(dp))) : 4;
  const show = (a) => group(qDec(a, dp).text);
  const err = qsub(M, T); const rel = qdiv(qabs(err), qabs(T)); const pe = qmul(rel, H); const spe = qmul(qdiv(err, qabs(T)), H);
  const ms = group(qDec(M, 12).text); const ts = group(qDec(T, 12).text); const es = group(qDec(err, 12).text);
  const s = qsign(err);
  const exactNote = qDec(pe, dp).exact ? '' : ` (rounded to ${dp} decimal place${dp === 1 ? '' : 's'})`;
  return {
    headline: { label, amount: qAmount(pe), display: { text: `${show(pe)}%` } },
    gross: null,
    lines: [
      txt('pe', 'Percent error', `${show(pe)}%`),
      txt('signed', 'Signed percent error', `${s > 0 ? '+' : ''}${show(spe)}%`),
      txt('abs', 'Error (measured − true)', es),
      txt('rel', 'Relative error', group(qDec(rel, Math.max(dp + 2, 6)).text)),
    ],
    summary: s === 0 ? `The measured value equals the true value, so the percent error is 0%.` : `The measurement is ${show(pe)}%${exactNote} ${s > 0 ? 'above' : 'below'} the true value (${ms} vs ${ts}).`,
    notes: [],
    table: { title: 'Working', columns: ['Step', 'Working'], rows: [
      ['Error = measured − true', `${ms} − ${T.n < 0n ? '(' + ts + ')' : ts} = ${es}`],
      ['Size of the error', group(qDec(qabs(err), 12).text)],
      ['Divide by |true|', `${group(qDec(qabs(err), 12).text)} ÷ ${group(qDec(qabs(T), 12).text)} = ${group(qDec(rel, 12).text)}`],
      ['Multiply by 100', `${show(pe)}%`],
    ] },
  };
}
