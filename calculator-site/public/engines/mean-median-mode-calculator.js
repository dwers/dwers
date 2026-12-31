// Mean, median and mode calculator: mean, median, mode(s), range, minimum, maximum, count and sum of a typed list,
// plus the geometric and harmonic means when every value is positive. Pure ES module, no imports.

const MAX_VALUES = 100000;
const fmtN = (x, sig = 10) => {
  if (!Number.isFinite(x)) return '–';
  if (x === 0) return '0';
  const a = Math.abs(x);
  if (a < 1e-6 || a >= 1e15) return x.toExponential(Math.max(0, sig - 4)).replace(/\.?0+e/, 'e');
  return new Intl.NumberFormat('en-US', { maximumSignificantDigits: sig }).format(x);
};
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
function sum(xs) { let s = 0, c = 0; for (const x of xs) { const t = s + x; c += Math.abs(s) >= Math.abs(x) ? (s - t) + x : (x - t) + s; s = t; } return s + c; }
const info = (id, label, amount, text) => ({ id, label, amount: Number.isFinite(amount) ? amount : 0, kind: 'info', text: text ?? fmtN(amount) });
const blank = (summary) => ({ headline: { label: 'Mean (average)', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary, notes: [] });

export const META = {
  id: 'mean-median-mode-calculator',
  category: 'math',
  title: 'Mean, Median and Mode Calculator (with Range, Geometric and Harmonic Mean)',
  short: 'Mean, median, mode',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Find the mean, median, mode, range, min, max, count and sum of a list of numbers, plus the geometric and harmonic mean for positive data.',
  checked: '2026-12-31',
  sources: [
    { label: 'NIST/SEMATECH e-Handbook of Statistical Methods, 1.3.5.1 Measures of Location (mean, median, mode)', url: 'https://itl.nist.gov/div898/handbook/eda/section3/eda351.htm' },
    { label: 'NIST/SEMATECH e-Handbook, 1.3.5.6 Measures of Scale (range)', url: 'https://itl.nist.gov/div898/handbook/eda/section3/eda356.htm' },
    { label: 'NIST Dataplot Reference Manual: GEOMETRIC MEAN', url: 'https://itl.nist.gov/div898/software/dataplot/refman2/auxillar/geommean.htm' },
    { label: 'NIST Dataplot Reference Manual: HARMONIC MEAN', url: 'https://itl.nist.gov/div898/software/dataplot/refman2/auxillar/harmmean.htm' },
  ],
  assumptions: [
    'Numbers can be separated by commas, spaces, semicolons or new lines, so do not type thousands separators.',
    'When several values tie for the most frequent, all of them are listed as modes; when every value appears once, there is no mode.',
    'The geometric and harmonic means are only given when every value is greater than zero.',
    `Lists are limited to ${MAX_VALUES.toLocaleString('en-US')} numbers.`,
  ],
  method: [
    'Mean = sum of the values / count.',
    'Median: sort the values; it is the middle one for an odd count, or the average of the two middle ones for an even count.',
    'Mode = the value or values that appear most often.',
    'Range = maximum - minimum.',
    'Geometric mean = the nth root of the product of the values (worked out with logarithms); harmonic mean = count / sum of 1/value.',
  ],
  faq: [
    { q: 'Which average should I use?', a: 'The mean uses every value, so it suits data without extreme outliers. The median is the middle value and is not pulled by a few very large or very small numbers, which is why it is used for house prices and incomes. The mode is the most common value and is the only average that also works for categories.' },
    { q: 'Can a list have more than one mode?', a: 'Yes. If two or more values tie for the highest count the data is bimodal or multimodal, and all of them are modes. If every value appears exactly once, there is no mode.' },
    { q: 'When is the geometric mean used?', a: 'For growth rates and ratios that multiply together, such as average yearly investment growth: the geometric mean of growth factors 1.10 and 0.90 is about 0.995, showing a small overall loss even though the plain mean is 1.00.' },
    { q: 'When is the harmonic mean used?', a: 'For averaging rates over the same amount of something, such as speeds over equal distances. Driving one mile at 30 mph and one mile at 60 mph averages 40 mph, the harmonic mean, not 45.' },
  ],
  guide: 'The mean, median and mode are three ways to describe the centre of a set of numbers. The mean adds the values and divides by how many there are. The median is the middle value once the list is sorted; with an even count it is halfway between the two middle values. The mode is the value that turns up most often, and a list can have one mode, several or none.\n\nTake 2, 3, 3, 5, 7 and 10. The mean is 30 / 6 = 5, the median is halfway between 3 and 5, so 4, and the mode is 3. The range, the gap between the largest and smallest values, is 10 - 2 = 8.\n\nFor positive data the calculator also gives two less familiar averages. The geometric mean multiplies the values and takes the nth root, which suits growth factors and ratios. The harmonic mean divides the count by the sum of the reciprocals, which suits rates such as speeds or prices per unit. For any set of positive numbers the harmonic mean is never larger than the geometric mean, which is never larger than the ordinary mean.\n\nPaste numbers straight from a spreadsheet column; spaces, commas and new lines all work as separators.',
};

export const INPUTS = [
  { id: 'data', label: 'Numbers', type: 'text', default: '2, 3, 3, 5, 7, 10', placeholder: 'e.g. 2, 3, 3, 5, 7, 10', main: true, help: 'Separate with commas, spaces or new lines.' },
];

export function calculate(v) {
  const { values: xs, bad, capped } = parseList(v.data);
  if (bad.length) return blank(`These entries are not numbers: ${bad.slice(0, 5).join(', ')}${bad.length > 5 ? ' …' : ''}. Separate numbers with commas, spaces or new lines.`);
  const n = xs.length;
  if (!n) return blank('Type or paste at least one number to see the mean, median and mode.');
  const total = sum(xs);
  let mean = total / n;
  if (!Number.isFinite(mean)) return blank('The numbers are too large to add up accurately. Try smaller units.');
  mean += sum(xs.map((x) => x - mean)) / n;
  const s = [...xs].sort((a, b) => a - b);
  const median = n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
  const min = s[0]; const max = s[n - 1];
  const counts = new Map(); for (const x of s) counts.set(x, (counts.get(x) || 0) + 1);
  let top = 0; for (const c of counts.values()) top = Math.max(top, c);
  const modes = top > 1 ? [...counts].filter(([, c]) => c === top).map(([x]) => x) : [];
  const positive = s[0] > 0;
  const gm = positive ? Math.exp(sum(xs.map(Math.log)) / n) : NaN;
  const hm = positive ? n / sum(xs.map((x) => 1 / x)) : NaN;
  const modeText = !modes.length ? (n === 1 ? fmtN(s[0]) : 'No mode (every value appears once)') : modes.length > 10 ? `${modes.slice(0, 10).map((x) => fmtN(x)).join(', ')} … (${modes.length} modes)` : modes.map((x) => fmtN(x)).join(', ');
  const notes = [];
  if (capped) notes.push(`Only the first ${MAX_VALUES.toLocaleString('en-US')} numbers were used.`);
  if (!positive) notes.push('The geometric and harmonic means need every value to be greater than zero, so they are not shown.');
  if (modes.length > 1) notes.push(`${modes.length} values tie as the most frequent (each appears ${top} times), so all are modes.`);
  const mid = n % 2 ? `the middle value (position ${(n + 1) / 2} of ${n})` : `the average of positions ${n / 2} and ${n / 2 + 1} (${fmtN(s[n / 2 - 1])} and ${fmtN(s[n / 2])})`;
  return {
    headline: { label: 'Mean (average)', amount: mean, display: { text: fmtN(mean) } },
    gross: null,
    lines: [
      info('mean', 'Mean', mean),
      info('median', 'Median', median),
      { id: 'mode', label: modes.length > 1 ? 'Modes' : 'Mode', amount: modes.length ? modes[0] : (n === 1 ? s[0] : 0), kind: 'info', text: modeText },
      info('range', 'Range (max - min)', max - min),
      info('min', 'Minimum', min),
      info('max', 'Maximum', max),
      info('count', 'Count', n, n.toLocaleString('en-US')),
      info('sum', 'Sum', total),
      info('geo', 'Geometric mean', gm, positive ? fmtN(gm) : 'Needs all values > 0'),
      info('harm', 'Harmonic mean', hm, positive ? fmtN(hm) : 'Needs all values > 0'),
    ],
    summary: `The mean is ${fmtN(total, 10)} / ${n} = ${fmtN(mean, 8)}; the median is ${mid} = ${fmtN(median, 8)}; the mode is ${modes.length ? modes.slice(0, 10).map((x) => fmtN(x, 8)).join(', ') : (n === 1 ? fmtN(s[0]) : 'none')}.`,
    notes,
    table: n <= 60 ? { title: 'Your numbers sorted', columns: ['Position', 'Value'], rows: s.map((x, i) => [String(i + 1), fmtN(x)]) } : undefined,
  };
}
