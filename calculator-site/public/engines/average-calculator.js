// Average calculator: mean of a typed list with count, sum, median, mode, min, max and range; weighted average when a second
// list of weights is given. Exact fraction arithmetic from ./fraction-calculator.js (like Python's statistics.mean).
import { parseNum, q, qadd, qmul, qdiv, qsub, qcmp, qsign, qDec, qNice, qRepeating, group, DASH, txt, qAmount, shorten } from './fraction-calculator.js';

export const META = {
  id: 'average-calculator',
  category: 'math',
  title: 'Average Calculator: Mean, Median, Mode and Weighted Average',
  short: 'Average (mean)',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Find the average (mean) of a list of numbers with the count, sum, median, mode, minimum, maximum and range, or a weighted average using a list of weights.',
  checked: '2026-12-31',
  sources: [
    { label: 'Omni Calculator: Average Calculator (mean and weighted mean examples)', url: 'https://www.omnicalculator.com/math/average' },
    { label: 'Google Docs Editors Help: AVERAGE.WEIGHTED function (examples)', url: 'https://support.google.com/docs/answer/9084098' },
  ],
  assumptions: [
    'Separate the numbers with commas, spaces, semicolons or new lines. Do not use commas as thousands separators.',
    'The median of an even number of values is the mean of the two middle values.',
    'Every value that appears the most often is listed as a mode; if every value appears once there is no mode.',
    'Weights are matched to values in order and need not add up to 1 or 100.',
  ],
  method: [
    'Mean = sum of the values ÷ number of values.',
    'Median: sort the values; take the middle one, or the mean of the two middle ones.',
    'Weighted average = (value1 x weight1 + value2 x weight2 + ...) ÷ (weight1 + weight2 + ...).',
    'Range = largest value − smallest value.',
  ],
  faq: [
    { q: 'What is the difference between mean, median and mode?', a: 'The mean adds everything and divides by the count. The median is the middle value once the list is sorted. The mode is the value that appears most often. In 1, 2, 2, 3, 12 the mean is 4, the median is 2 and the mode is 2.' },
    { q: 'When should I use the median instead of the mean?', a: 'When a few very large or small values would pull the mean away from a typical value, such as incomes or house prices. Four people earning $1,000 and one earning $16,000 have a mean of $4,000 but a median of $1,000.' },
    { q: 'How do I work out a weighted average?', a: 'Multiply each value by its weight, add the results and divide by the total of the weights. Grades of 95, 90, 85, 88 and 82 weighted 25%, 10%, 15%, 20% and 30% average 87.7.' },
    { q: 'Do weights have to add up to 100%?', a: 'No. The calculator divides by the total of the weights, so credits (3, 4, 4, 2) or percentages work the same way.' },
  ],
  guide: 'The average most people mean is the arithmetic mean: add up the numbers and divide by how many there are. For 24, 55, 17, 87 and 100 the sum is 283 and there are 5 numbers, so the mean is 283 ÷ 5 = 56.6.\n\nThe median is the middle number once the list is sorted, and the mode is the number that appears most often. They are useful when a list has a few extreme values. Four salaries of $1,000 and one of $16,000 have a mean of $4,000, but the median, $1,000, describes the typical person far better.\n\nA weighted average gives some values more say than others. Each value is multiplied by its weight, the products are added and the total is divided by the sum of the weights. A grade point average is a weighted average of grade points with course credits as weights; a final course grade is a weighted average of test scores with their percentage weights.\n\nType or paste your numbers separated by commas, spaces or line breaks. For a weighted average, put the weights in the second box in the same order. The calculator uses exact arithmetic, so long lists of decimals add up without rounding error, and it shows the working: the sum and count for the mean, the sorted middle values for the median, and each value times its weight.',
};

export const INPUTS = [
  { id: 'list', label: 'Numbers', type: 'text', default: '24, 55, 17, 87, 100', placeholder: 'e.g. 24, 55, 17, 87, 100', main: true },
  { id: 'weights', label: 'Weights (optional, same order)', type: 'text', default: '', placeholder: 'e.g. 3, 4, 4, 2', help: 'Leave empty for a plain average.' },
  { id: 'dp', label: 'Decimal places to show', type: 'number', default: 4, min: 0, max: 12, step: 1, advanced: true },
];

const MAX_ITEMS = 10000;
function parseList(s) {
  const raw = String(s ?? '').trim();
  if (!raw) return { list: [] };
  const toks = raw.split(/[\s,;]+/).filter(Boolean);
  if (toks.length > MAX_ITEMS) return { err: `Up to ${MAX_ITEMS.toLocaleString('en-US')} numbers are supported.` };
  const list = [];
  for (const tk of toks) { const p = parseNum(tk); if (p.err) return { err: `"${tk.slice(0, 30)}" is not a number.` }; list.push(p.v); }
  return { list, toks };
}

export function calculate(v) {
  const label = 'Average (mean)';
  const L = parseList(v.list);
  if (L.err) return DASH(label, `Numbers: ${L.err}`);
  if (!L.list.length) return DASH(label, 'Enter some numbers, separated by commas or spaces.');
  let dp = Number(v.dp); dp = Number.isFinite(dp) ? Math.min(12, Math.max(0, Math.round(dp))) : 4;
  const show = (a) => qNice(a, dp);
  const exact = (a) => qNice(a, 20);
  const xs = L.list; const n = xs.length;
  const sum = xs.reduce((m, x) => qadd(m, x), q(0n));
  const mean = qdiv(sum, q(BigInt(n)));
  const sorted = xs.map((x, i) => [x, i]).sort((a, b) => qcmp(a[0], b[0]) || a[1] - b[1]).map((p) => p[0]);
  const mid = Math.floor(n / 2);
  const median = n % 2 ? sorted[mid] : qdiv(qadd(sorted[mid - 1], sorted[mid]), q(2n));
  const min = sorted[0]; const max = sorted[n - 1];
  const counts = new Map(); for (const x of sorted) { const k = `${x.n}/${x.d}`; counts.set(k, (counts.get(k) || 0) + 1); }
  const top = Math.max(...counts.values());
  const modes = top > 1 ? sorted.filter((x, i) => i === 0 || qcmp(x, sorted[i - 1]) !== 0).filter((x) => counts.get(`${x.n}/${x.d}`) === top) : [];
  const steps = [
    ['Sum of the values', shorten(exact(sum), 120)],
    ['Divide by the count', `${shorten(exact(sum), 60)} ÷ ${n} = ${shorten(show(mean), 60)}`],
    ['Sorted values', shorten(sorted.map(exact).join(', '), 200)],
    [n % 2 ? `Middle value (number ${mid + 1})` : `Mean of numbers ${mid} and ${mid + 1}`, n % 2 ? exact(median) : `(${exact(sorted[mid - 1])} + ${exact(sorted[mid])}) ÷ 2 = ${show(median)}`],
  ];
  const lines = [
    txt('mean', 'Mean', show(mean)),
    txt('count', 'Count', String(n)),
    txt('sum', 'Sum', shorten(exact(sum), 80)),
    txt('median', 'Median', show(median)),
    txt('mode', 'Mode', modes.length ? shorten(modes.map(exact).join(', '), 80) + (modes.length > 1 ? ` (each ${top} times)` : ` (${top} times)`) : 'None (no value repeats)'),
    txt('min', 'Smallest', exact(min)),
    txt('max', 'Largest', exact(max)),
    txt('range', 'Range', exact(qsub(max, min))),
  ];
  const r = qRepeating(mean, 20);
  if (!qDec(mean, dp).exact && r && r.length <= 40) lines.splice(1, 0, txt('meanExact', 'Mean, exact', group(r.replace(/\(.*$/, '')) + r.slice(r.indexOf('('))));
  const W = parseList(v.weights);
  if (W.err) return DASH(label, `Weights: ${W.err}`);
  let headVal = mean;
  let headline = { label, amount: qAmount(mean), display: { text: show(mean) } };
  let summary = `The mean of ${n} number${n === 1 ? '' : 's'} is ${show(mean)} (sum ${shorten(exact(sum), 40)} ÷ ${n}); the median is ${show(median)}.`;
  const notes = [];
  let table = { title: 'Working', columns: ['Step', 'Working'], rows: steps };
  if (W.list.length) {
    if (W.list.length !== n) return DASH('Weighted average', `There are ${n} numbers but ${W.list.length} weights; give one weight per number.`);
    const sw = W.list.reduce((m, w) => qadd(m, w), q(0n));
    if (sw.n === 0n) return DASH('Weighted average', 'The weights add up to 0, so there is no weighted average.');
    const prods = xs.map((x, i) => qmul(x, W.list[i]));
    const swx = prods.reduce((m, p) => qadd(m, p), q(0n));
    const wavg = qdiv(swx, sw);
    if (W.list.some((w) => qsign(w) < 0)) notes.push('Some weights are negative, which is unusual for a weighted average.');
    headVal = wavg;
    headline = { label: 'Weighted average', amount: qAmount(wavg), display: { text: show(wavg) } };
    lines.unshift(txt('wavg', 'Weighted average', show(wavg)), txt('sumw', 'Sum of weights', exact(sw)), txt('sumwx', 'Sum of value × weight', shorten(exact(swx), 80)));
    summary = `The weighted average is ${show(wavg)} (${shorten(exact(swx), 40)} ÷ ${exact(sw)}); the plain mean of the ${n} values is ${show(mean)}.`;
    const rows = xs.slice(0, 58).map((x, i) => [String(i + 1), `${exact(x)} × ${exact(W.list[i])} = ${exact(prods[i])}`]);
    if (n > 58) notes.push(`The table shows the first 58 of ${n} values.`);
    rows.push(['Totals', `Σ(value × weight) = ${shorten(exact(swx), 60)}; Σ weight = ${exact(sw)}`], ['Weighted average', `${shorten(exact(swx), 60)} ÷ ${exact(sw)} = ${show(wavg)}`]);
    table = { title: 'Weighted working', columns: ['Value', 'Value × weight'], rows };
  }
  if (!qDec(headVal, dp).exact) notes.push(`Results are rounded to ${dp} decimal place${dp === 1 ? '' : 's'}; change this under More options.`);
  return { headline, gross: null, lines, summary, notes, table };
}
