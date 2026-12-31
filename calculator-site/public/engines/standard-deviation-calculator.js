// Standard deviation calculator: population and sample standard deviation and variance of a typed list of numbers,
// with the mean, the sum of squared deviations and a step-by-step table. Pure ES module, no imports.

const MAX_VALUES = 100000;
const fmtN = (x, sig = 10) => {
  if (!Number.isFinite(x)) return '–';
  if (x === 0) return '0';
  const a = Math.abs(x);
  if (a < 1e-6 || a >= 1e15) return x.toExponential(Math.max(0, sig - 4)).replace(/\.?0+e/, 'e');
  return new Intl.NumberFormat('en-US', { maximumSignificantDigits: sig }).format(x);
};
// Split a typed list on commas, semicolons, spaces, tabs or new lines. Returns { values, bad, capped }.
function parseList(s) {
  const tokens = String(s ?? '').split(/[\s,;]+/).filter(Boolean);
  const values = []; const bad = [];
  for (const tk of tokens) {
    const x = /^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(tk) ? Number(tk) : NaN;
    if (Number.isFinite(x)) values.push(x); else bad.push(tk);
    if (values.length > MAX_VALUES) break;
  }
  const capped = values.length > MAX_VALUES; if (capped) values.length = MAX_VALUES;
  return { values, bad, capped };
}
// Neumaier compensated sum, so long lists of decimals add up without drift.
function sum(xs) { let s = 0, c = 0; for (const x of xs) { const t = s + x; c += Math.abs(s) >= Math.abs(x) ? (s - t) + x : (x - t) + s; s = t; } return s + c; }
const info = (id, label, amount, text) => ({ id, label, amount: Number.isFinite(amount) ? amount : 0, kind: 'info', text: text ?? fmtN(amount) });
const blank = (summary, notes = []) => ({ headline: { label: 'Standard deviation', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary, notes });

export const META = {
  id: 'standard-deviation-calculator',
  category: 'math',
  title: 'Standard Deviation Calculator (Sample and Population, with Steps)',
  short: 'Standard deviation',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Paste a list of numbers to get the sample and population standard deviation, variance, mean and sum of squares, with a step-by-step table.',
  checked: '2026-12-31',
  sources: [
    { label: 'NIST/SEMATECH e-Handbook of Statistical Methods, 1.3.5.6 Measures of Scale (variance and standard deviation)', url: 'https://itl.nist.gov/div898/handbook/eda/section3/eda356.htm' },
    { label: 'NIST/SEMATECH e-Handbook, 1.3.5.1 Measures of Location (mean)', url: 'https://itl.nist.gov/div898/handbook/eda/section3/eda351.htm' },
    { label: 'Math is Fun: Standard Deviation Formulas (population and sample worked examples)', url: 'https://www.mathsisfun.com/data/standard-deviation-formulas.html' },
  ],
  assumptions: [
    'Numbers can be separated by commas, spaces, semicolons or new lines, so do not type thousands separators (write 1500, not 1,500).',
    'The sample figures divide the sum of squares by n - 1 (Bessel\'s correction); the population figures divide by n.',
    `Lists are limited to ${MAX_VALUES.toLocaleString('en-US')} numbers.`,
  ],
  method: [
    'Mean = sum of the values / n.',
    'Sum of squares = the total of (value - mean) squared for every value.',
    'Population variance = sum of squares / n; sample variance = sum of squares / (n - 1).',
    'Standard deviation = square root of the variance; standard error of the mean = sample standard deviation / square root of n.',
  ],
  faq: [
    { q: 'Should I use the sample or the population standard deviation?', a: 'Use the population figure when your list is every member of the group you care about, such as the scores of everyone in one class. Use the sample figure when the list is a sample drawn from a bigger group and you want to estimate that group\'s spread. Most statistics work uses the sample version.' },
    { q: 'Why divide by n - 1 for a sample?', a: 'Deviations measured from the sample\'s own mean are on average a little smaller than deviations from the true mean. Dividing by n - 1 instead of n corrects that bias in the variance.' },
    { q: 'What is the difference between variance and standard deviation?', a: 'The variance is the average squared distance from the mean, so it is in squared units. The standard deviation is its square root, which puts it back into the same units as the data.' },
    { q: 'Can the standard deviation be negative?', a: 'No. It is a square root of a sum of squares, so it is zero when every value is the same and positive otherwise.' },
  ],
  guide: 'The standard deviation measures how far values typically sit from their mean. A small figure means the numbers cluster tightly; a large one means they are spread out. It is in the same units as your data, which makes it easier to read than the variance.\n\nTo work it out by hand, find the mean, subtract it from every value, square each difference and add the squares up. That total is the sum of squares. Divide it by n for the population variance, or by n - 1 for the sample variance, then take the square root. The table under the result shows each of those steps for your own numbers.\n\nFor example, the six values 9, 2, 5, 4, 12 and 7 have a mean of 6.5 and a sum of squares of 65.5. As a sample, the variance is 65.5 / 5 = 13.1 and the standard deviation is about 3.619. Treated as a whole population, the variance is 65.5 / 6 = 10.917 and the standard deviation is about 3.304.\n\nThe calculator also gives the standard error of the mean, the sample standard deviation divided by the square root of n, which tells you how precisely the sample mean estimates the true mean. Paste numbers straight from a spreadsheet column; new lines work as separators.',
};

export const INPUTS = [
  { id: 'data', label: 'Numbers', type: 'text', default: '9, 2, 5, 4, 12, 7', placeholder: 'e.g. 9, 2, 5, 4, 12, 7', main: true, help: 'Separate with commas, spaces or new lines.' },
  { id: 'kind', label: 'Your data is', type: 'select', default: 'sample', options: [{ value: 'sample', label: 'A sample (divide by n - 1)' }, { value: 'population', label: 'A whole population (divide by n)' }] },
];

export function calculate(v) {
  const { values: xs, bad, capped } = parseList(v.data);
  const pop = v.kind === 'population';
  if (bad.length) return blank(`These entries are not numbers: ${bad.slice(0, 5).join(', ')}${bad.length > 5 ? ' …' : ''}. Separate numbers with commas, spaces or new lines.`);
  const n = xs.length;
  if (!n) return blank('Type or paste at least one number to see the standard deviation.');
  const total = sum(xs);
  let mean = total / n;
  if (!Number.isFinite(mean)) return blank('The numbers are too large to add up accurately. Try smaller units.');
  mean += sum(xs.map((x) => x - mean)) / n; // second-pass correction of the mean
  const devs = xs.map((x) => x - mean);
  const ss = sum(devs.map((d) => d * d));
  const varP = ss / n;
  const varS = n > 1 ? ss / (n - 1) : NaN;
  const sdP = Math.sqrt(varP);
  const sdS = Math.sqrt(varS);
  const se = n > 1 ? sdS / Math.sqrt(n) : NaN;
  const head = pop ? sdP : sdS;
  const notes = [];
  if (capped) notes.push(`Only the first ${MAX_VALUES.toLocaleString('en-US')} numbers were used.`);
  if (n === 1) notes.push('With a single value the sample standard deviation is undefined (it divides by n - 1 = 0). The population figure is 0.');
  if (n > 60) notes.push(`The steps table shows the first 60 of your ${n.toLocaleString('en-US')} values.`);
  const lines = [
    info('count', 'Count (n)', n, n.toLocaleString('en-US')),
    info('sum', 'Sum', total),
    info('mean', 'Mean', mean),
    info('ss', 'Sum of squares Σ(x - mean)²', ss),
    info('var_s', 'Sample variance s² (÷ n - 1)', varS, n > 1 ? fmtN(varS) : '–'),
    info('sd_s', 'Sample standard deviation s', sdS, n > 1 ? fmtN(sdS) : '–'),
    info('var_p', 'Population variance σ² (÷ n)', varP),
    info('sd_p', 'Population standard deviation σ', sdP),
    info('se', 'Standard error of the mean (s / √n)', se, n > 1 ? fmtN(se) : '–'),
  ];
  const rows = xs.slice(0, 60).map((x, i) => [String(i + 1), fmtN(x), fmtN(devs[i]), fmtN(devs[i] * devs[i])]);
  const shown = pop || n === 1 ? `population standard deviation σ = √(${fmtN(ss, 8)} / ${n}) = ${fmtN(sdP, 8)}` : `sample standard deviation s = √(${fmtN(ss, 8)} / ${n - 1}) = ${fmtN(sdS, 8)}`;
  return {
    headline: { label: pop ? 'Population standard deviation' : 'Sample standard deviation', amount: Number.isFinite(head) ? head : 0, display: { text: Number.isFinite(head) ? fmtN(head) : '–' } },
    gross: null,
    lines,
    summary: `For ${n.toLocaleString('en-US')} ${n === 1 ? 'value' : 'values'} with mean ${fmtN(mean, 8)} and sum of squares ${fmtN(ss, 8)}, the ${shown}.`,
    notes,
    table: { title: 'Steps: deviation from the mean', columns: ['#', 'Value x', 'x - mean', '(x - mean)²'], rows },
  };
}
