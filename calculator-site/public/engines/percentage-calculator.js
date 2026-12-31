// Percentage calculator: X% of Y, X is what percent of Y, percentage change from X to Y, increase or decrease Y by X%,
// and percentage difference. Exact fraction arithmetic from ./fraction-calculator.js, so 0.1% of 0.3 is exactly 0.0003.
import { qFromNumber, qmul, qdiv, qsub, qadd, qabs, qsign, q, Q1, qDec, qNice, qRepeating, group, DASH, txt, qAmount } from './fraction-calculator.js';

export const META = {
  id: 'percentage-calculator',
  category: 'math',
  title: 'Percentage Calculator: % of a Number, % Change, % Difference',
  short: 'Percentages',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Find X% of Y, what percent X is of Y, the percentage change from X to Y, Y increased or decreased by X%, or the percentage difference, with working.',
  checked: '2026-12-31',
  sources: [
    { label: 'Calculator.net: Percentage Calculator (formulas and worked examples)', url: 'https://www.calculator.net/percent-calculator.html?ctype=3' },
    { label: 'CalculatorSoup: Percent Difference Calculator', url: 'https://www.calculatorsoup.com/calculators/algebra/percent-difference-calculator.php' },
  ],
  assumptions: [
    'Percentage change is measured against the starting value X, using its size |X| so a rise always shows as positive.',
    'Percentage difference compares two values with no starting point, against their average: |X − Y| ÷ ((X + Y) ÷ 2) × 100.',
    'Arithmetic is exact; answers that do not end are shown to 10 decimal places, with the repeating digits in brackets.',
  ],
  method: [
    'X% of Y = X ÷ 100 × Y.',
    'X is what percent of Y = X ÷ Y × 100.',
    'Percentage change from X to Y = (Y − X) ÷ |X| × 100.',
    'Increase Y by X% = Y × (1 + X ÷ 100); decrease Y by X% = Y × (1 − X ÷ 100).',
    'Percentage difference = |X − Y| ÷ ((X + Y) ÷ 2) × 100.',
  ],
  faq: [
    { q: 'What is the difference between percentage change and percentage difference?', a: 'Percentage change has a direction: it compares a new value with an old one, so 10 to 6 is a 40% decrease. Percentage difference has no direction: it compares two values against their average, so 10 and 6 differ by 50%.' },
    { q: 'If a price rises 10% and then falls 10%, is it back where it started?', a: 'No. 500 up 10% is 550, and 550 down 10% is 495, because the second 10% is taken from the larger number.' },
    { q: 'How do I find the original number before a percentage increase?', a: 'Divide by 1 plus the rate. If 550 is 500 after a 10% rise, 550 ÷ 1.10 = 500. Use the "X is what percent of Y" mode to check: 550 is 110% of 500.' },
    { q: 'Why can percentage change not start from zero?', a: 'Change is measured relative to the starting value, and dividing by zero is undefined. Going from 0 to any other number has no percentage change.' },
  ],
  guide: 'A percent means "per hundred", so 15% is 15/100 = 0.15. Most percentage questions are one of a few patterns, and this calculator does each of them with the working shown.\n\nTo find a percentage of a number, multiply: 15% of 80 is 0.15 x 80 = 12. To find what percent one number is of another, divide and multiply by 100: 12 is 12 ÷ 80 x 100 = 15% of 80.\n\nPercentage change compares a new value with a starting value: subtract the start from the new value, divide by the start and multiply by 100. From 80 to 100 is (100 − 80) ÷ 80 x 100 = 25% up; from 100 back to 80 is only 20% down, because the starting point changed. To increase a number by a percentage, multiply by 1 plus the rate (500 up 10% = 500 x 1.1 = 550); to decrease it, multiply by 1 minus the rate (500 x 0.9 = 450).\n\nPercentage difference is used when neither value is the starting point, for example two measurements or two shop prices. It divides the gap by the average of the two values: 10 and 6 differ by 4, their average is 8, so the difference is 50%. Because it uses the average, swapping the two values gives the same answer. With negative numbers the average can be small or zero, and the result stops being meaningful, so the calculator warns you.',
};

const MODES = [
  { value: 'of', label: 'What is X% of Y?' },
  { value: 'what', label: 'X is what percent of Y?' },
  { value: 'change', label: 'Percentage change from X to Y' },
  { value: 'increase', label: 'Increase Y by X%' },
  { value: 'decrease', label: 'Decrease Y by X%' },
  { value: 'diff', label: 'Percentage difference between X and Y' },
];
export const INPUTS = [
  { id: 'mode', label: 'What do you want to find?', type: 'select', default: 'of', options: MODES },
  { id: 'x', label: 'X', type: 'number', default: 15, step: 'any', main: true, allowZero: true, help: 'The percent in "X% of Y" and increase/decrease; otherwise the first value.' },
  { id: 'y', label: 'Y', type: 'number', default: 80, step: 'any', required: true },
];

const H = q(100n);
const show = (a, dp = 10) => qNice(a, dp);
const rep = (a) => { const d = qDec(a, 10); if (d.exact) return null; const r = qRepeating(a, 30); return r && r.length <= 50 ? group(r.replace(/\(.*$/, '')) + r.slice(r.indexOf('(')) : null; };
const pc = (a) => `${show(a)}%`;

export function calculate(v) {
  const mode = MODES.some((m) => m.value === v.mode) ? v.mode : 'of';
  const X = qFromNumber(v.x); const Y = qFromNumber(v.y);
  if (!X || !Y) return DASH('Answer', 'Enter both X and Y.');
  const xs = show(X); const ys = show(Y);
  const steps = []; let res; let isPct = false; let summary; let label; const notes = [];
  if (mode === 'of') {
    res = qmul(qdiv(X, H), Y); label = `${xs}% of ${ys}`;
    steps.push(['Turn the percent into a decimal', `${xs} ÷ 100 = ${show(qdiv(X, H))}`], ['Multiply by Y', `${show(qdiv(X, H))} × ${ys} = ${show(res)}`]);
    summary = `${xs}% of ${ys} is ${show(res)}.`;
  } else if (mode === 'what') {
    if (Y.n === 0n) return DASH('Answer', 'Y cannot be 0: there is no percentage of zero.');
    res = qmul(qdiv(X, Y), H); isPct = true; label = `${xs} as a percent of ${ys}`;
    steps.push(['Divide X by Y', `${xs} ÷ ${ys} = ${show(qdiv(X, Y))}`], ['Multiply by 100', `${show(qdiv(X, Y))} × 100 = ${pc(res)}`]);
    summary = `${xs} is ${pc(res)} of ${ys}.`;
  } else if (mode === 'change') {
    if (X.n === 0n) return DASH('Percentage change', 'The starting value X cannot be 0: a change from zero has no percentage.');
    const diff = qsub(Y, X); res = qmul(qdiv(diff, qabs(X)), H); isPct = true; label = `Change from ${xs} to ${ys}`;
    steps.push(['Difference (new − old)', `${ys} − ${X.n < 0n ? '(' + xs + ')' : xs} = ${show(diff)}`], ['Divide by the size of the old value', `${show(diff)} ÷ ${show(qabs(X))} = ${show(qdiv(diff, qabs(X)))}`], ['Multiply by 100', `${pc(res)}`]);
    const s = qsign(res);
    summary = s === 0 ? `There is no change from ${xs} to ${ys}.` : `Going from ${xs} to ${ys} is a ${pc(qabs(res))} ${s > 0 ? 'increase' : 'decrease'}.`;
    if (X.n < 0n) notes.push('The starting value is negative, so the change is measured against its size (absolute value).');
  } else if (mode === 'increase' || mode === 'decrease') {
    const f = mode === 'increase' ? qadd(Q1, qdiv(X, H)) : qsub(Q1, qdiv(X, H));
    res = qmul(Y, f); label = `${ys} ${mode === 'increase' ? 'increased' : 'decreased'} by ${xs}%`;
    const by = qmul(Y, qdiv(X, H));
    steps.push(['Multiplier', `1 ${mode === 'increase' ? '+' : '−'} ${xs} ÷ 100 = ${show(f)}`], ['Multiply Y', `${ys} × ${show(f)} = ${show(res)}`], [`Amount of the ${mode}`, `${ys} × ${xs}% = ${show(by)}`]);
    summary = `${ys} ${mode === 'increase' ? 'increased' : 'decreased'} by ${xs}% is ${show(res)} (a ${mode === 'increase' ? 'rise' : 'drop'} of ${show(qabs(by))}).`;
    if (mode === 'decrease' && qsign(qsub(X, H)) > 0) notes.push('A decrease of more than 100% takes the value past zero.');
  } else {
    const avg = qdiv(qadd(X, Y), q(2n));
    if (avg.n === 0n) return DASH('Percentage difference', 'The average of X and Y is 0, so the percentage difference is undefined.');
    const gap = qabs(qsub(X, Y)); res = qmul(qdiv(gap, avg), H); isPct = true; label = `Difference between ${xs} and ${ys}`;
    steps.push(['Gap |X − Y|', show(gap)], ['Average (X + Y) ÷ 2', show(avg)], ['Gap ÷ average × 100', `${show(gap)} ÷ ${show(avg)} × 100 = ${pc(res)}`]);
    summary = `${xs} and ${ys} differ by ${pc(qabs(res))} (relative to their average, ${show(avg)}).`;
    if (X.n < 0n || Y.n < 0n) notes.push('Percentage difference is meant for two positive values; with a negative value the result can be misleading.');
  }
  const r = rep(res);
  const lines = [txt('result', isPct ? 'Percent' : 'Result', isPct ? pc(res) : show(res))];
  if (r) lines.push(txt('repeating', 'Exact (repeating digits in brackets)', isPct ? r + '%' : r));
  if (mode === 'increase' || mode === 'decrease') lines.push(txt('amount', `Amount of the ${mode}`, show(qabs(qmul(Y, qdiv(X, H))))));
  if (mode === 'change') lines.push(txt('diff', 'Difference (Y − X)', show(qsub(Y, X))));
  return {
    headline: { label, amount: qAmount(res), display: { text: isPct ? pc(res) : show(res) } },
    gross: null,
    lines,
    summary,
    notes,
    table: { title: 'Working', columns: ['Step', 'Working'], rows: steps },
  };
}
