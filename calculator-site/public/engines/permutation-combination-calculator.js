// Permutation and combination calculator: nPr and nCr, with and without repetition, worked out exactly with BigInt.
// Very large answers are shown in scientific notation. Pure ES module, no imports.

const MAX_N = 1e9;          // largest n or r accepted
const MAX_EXACT_DIGITS = 20000; // answers longer than this are shown only approximately
const MAX_SHOWN_DIGITS = 1000;  // longest exact answer written out in full

// log-gamma via an upward shift and the Stirling series (DLMF 5.11.1), used only to estimate the size of an answer.
function lgamma(x) {
  let shift = 0;
  while (x < 10) { shift += Math.log(x); x += 1; }
  const z = 1 / (x * x);
  const corr = (1 / 12 - z * (1 / 360 - z * (1 / 1260 - z * (1 / 1680 - z / 1188)))) / x;
  return (x - 0.5) * Math.log(x) - x + 0.5 * Math.log(2 * Math.PI) + corr - shift;
}
const LN10 = Math.log(10);
const log10Fact = (n) => (n < 2 ? 0 : lgamma(n + 1) / LN10);
const group = (s) => s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const plain = (n) => new Intl.NumberFormat('en-US').format(n);

// Show a BigInt (or, when too large to compute, a base-10 logarithm) as text.
function show(big, log10) {
  if (big !== null) {
    const s = big.toString();
    if (s.length <= 21) return { text: group(s), exact: group(s), digits: s.length, approx: Number(big) };
    let m = Number(s.slice(0, 15)) / 1e14, e = s.length - 1;
    if (Number(m.toPrecision(10)) >= 10) { m /= 10; e += 1; }
    const sci = `${Number(m.toPrecision(10))} × 10^${plain(e)}`;
    return { text: sci, exact: s.length <= MAX_SHOWN_DIGITS ? group(s) : `${plain(s.length)} digits; too long to show in full`, digits: s.length, approx: Number(big) };
  }
  const e = Math.floor(log10); const m = 10 ** (log10 - e);
  return { text: `≈ ${m.toFixed(log10 > 1e8 ? 3 : 5).replace(/\.?0+$/, '')} × 10^${plain(e)}`, exact: `About ${plain(e + 1)} digits; too large to work out exactly here`, digits: e + 1, approx: Number.POSITIVE_INFINITY };
}
function perm(n, r) { // n! / (n - r)!
  if (r > n) return 0n;
  let res = 1n; for (let i = n - r + 1; i <= n; i++) res *= BigInt(i); return res;
}
function comb(n, r) { // n! / (r! (n - r)!)
  if (r > n) return 0n;
  const k = Math.min(r, n - r); let res = 1n; const base = BigInt(n - k);
  for (let i = 1; i <= k; i++) res = res * (base + BigInt(i)) / BigInt(i);
  return res;
}
const log10Perm = (n, r) => log10Fact(n) - log10Fact(n - r);
const log10Comb = (n, r) => log10Fact(n) - log10Fact(r) - log10Fact(n - r);
function result(kind, n, r) {
  // Returns { big, log10 } where big is the exact BigInt or null when the answer is too long.
  if (kind === 'npr') { if (r > n) return { big: 0n }; const L = log10Perm(n, r); return L < MAX_EXACT_DIGITS ? { big: perm(n, r) } : { big: null, log10: L }; }
  if (kind === 'ncr') { if (r > n) return { big: 0n }; const L = log10Comb(n, r); return L < MAX_EXACT_DIGITS ? { big: comb(n, r) } : { big: null, log10: L }; }
  if (kind === 'npr_rep') { if (n === 0) return { big: r === 0 ? 1n : 0n }; const L = r * Math.log10(n); return L < MAX_EXACT_DIGITS ? { big: BigInt(n) ** BigInt(r) } : { big: null, log10: L }; }
  // Combinations with repetition: C(n + r - 1, r)
  if (n === 0) return { big: r === 0 ? 1n : 0n };
  const L = log10Comb(n + r - 1, r); return L < MAX_EXACT_DIGITS ? { big: comb(n + r - 1, r) } : { big: null, log10: L };
}
const blank = (summary) => ({ headline: { label: 'Result', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary, notes: [] });

export const META = {
  id: 'permutation-combination-calculator',
  category: 'math',
  title: 'Permutation and Combination Calculator (nPr, nCr, With Repetition)',
  short: 'Permutations and combinations',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Work out nPr and nCr, with or without repetition, as exact whole numbers, with the formula filled in for your n and r.',
  checked: '2026-12-31',
  sources: [
    { label: 'OpenStax Precalculus 11.5 Counting Principles (P(n, r) and C(n, r) with worked examples)', url: 'https://openstax.org/books/precalculus/pages/11-5-counting-principles' },
    { label: 'OpenStax Contemporary Mathematics 7.3 Combinations (worked examples)', url: 'https://openstax.org/books/contemporary-mathematics/pages/7-3-combinations' },
    { label: 'Math is Fun: Combinations and Permutations (the four cases, with repetition)', url: 'https://www.mathsisfun.com/combinatorics/combinations-permutations.html' },
  ],
  assumptions: [
    'n and r must be whole numbers of zero or more. Without repetition, choosing more items than there are (r > n) gives 0.',
    'Answers are exact integers (BigInt arithmetic). Answers longer than 1,000 digits are not written out in full, and answers over 20,000 digits are given approximately in scientific notation.',
    `n and r are limited to ${plain(MAX_N)}.`,
  ],
  method: [
    'Permutations without repetition: nPr = n! / (n - r)!, the product n × (n - 1) × … × (n - r + 1).',
    'Combinations without repetition: nCr = n! / (r! × (n - r)!), built up exactly one factor at a time.',
    'Permutations with repetition: nʳ.',
    'Combinations with repetition: (n + r - 1)! / (r! × (n - 1)!), which is C(n + r - 1, r).',
  ],
  faq: [
    { q: 'What is the difference between a permutation and a combination?', a: 'In a permutation the order matters: gold, silver and bronze for Ana, Ben and Cy is a different result from Cy, Ben, Ana. In a combination only the group matters, as in a lottery draw or a hand of cards.' },
    { q: 'When do I use "with repetition"?', a: 'When the same item can be picked more than once. A 4-digit PIN allows repeated digits, so it has 10⁴ = 10,000 permutations. Choosing 3 scoops from 5 flavours where you may repeat a flavour has C(7, 3) = 35 combinations.' },
    { q: 'How many lottery combinations are there for 6 numbers from 49?', a: 'C(49, 6) = 13,983,816, so one ticket has a 1 in 13,983,816 chance of matching all six.' },
    { q: 'Why is nCr smaller than nPr?', a: 'Each group of r items can be ordered in r! ways, and a combination counts all those orders once. So nCr = nPr / r!.' },
  ],
  guide: 'Permutations and combinations count the ways to pick r items from n. The difference is whether order matters. Choosing a president, secretary and treasurer from a club of 6 is a permutation, 6 × 5 × 4 = 120 ways, because the roles are different. Choosing a committee of 3 from the same 6 people is a combination, 120 / 3! = 20 ways, because the same three people form one committee whatever order you pick them in.\n\nThe second question is whether an item can be picked again. A combination lock with 10 digits and 3 positions has 10³ = 1,000 settings because digits can repeat. Ice-cream scoops where you may choose the same flavour twice are combinations with repetition, given by C(n + r - 1, r).\n\nThe calculator shows all four answers at once and puts your choice at the top, with the formula filled in. Results are exact whole numbers, however large, using the browser\'s big-integer arithmetic rather than rounded floating point, so C(100, 50) comes out as all 30 digits of 100,891,344,545,564,193,334,812,497,256.\n\nCommon checks: C(52, 5) = 2,598,960 poker hands, C(49, 6) = 13,983,816 lottery draws and P(12, 9) = 79,833,600 ways to order 9 of 12 exam questions.',
};

export const INPUTS = [
  { id: 'n', label: 'Total items n', type: 'number', default: 10, min: 0, step: 1, allowZero: true, main: true },
  { id: 'r', label: 'Items chosen r', type: 'number', default: 3, min: 0, step: 1, required: true },
  { id: 'type', label: 'Show as the main answer', type: 'select', default: 'ncr', options: [
    { value: 'ncr', label: 'Combinations nCr (order does not matter)' },
    { value: 'npr', label: 'Permutations nPr (order matters)' },
    { value: 'ncr_rep', label: 'Combinations with repetition' },
    { value: 'npr_rep', label: 'Permutations with repetition (nʳ)' },
  ] },
];

export function calculate(v) {
  const n = v.n === '' || v.n == null ? NaN : Number(v.n);
  const r = v.r === '' || v.r == null ? NaN : Number(v.r);
  if (!Number.isFinite(n) || !Number.isFinite(r)) return blank('Enter both n and r.');
  if (n < 0 || r < 0 || !Number.isInteger(n) || !Number.isInteger(r)) return blank('n and r must be whole numbers of zero or more.');
  if (n > MAX_N || r > MAX_N) return blank(`n and r are limited to ${plain(MAX_N)}.`);
  const kinds = ['ncr', 'npr', 'ncr_rep', 'npr_rep'];
  const type = kinds.includes(v.type) ? v.type : 'ncr';
  const R = {}; for (const k of kinds) { const x = result(k, n, r); R[k] = show(x.big, x.log10); }
  const label = {
    ncr: `Combinations C(${plain(n)}, ${plain(r)})`, npr: `Permutations P(${plain(n)}, ${plain(r)})`,
    ncr_rep: `Combinations with repetition of ${plain(r)} from ${plain(n)}`, npr_rep: `Permutations with repetition ${plain(n)}^${plain(r)}`,
  };
  const formula = {
    ncr: `C(${plain(n)}, ${plain(r)}) = ${plain(n)}! / (${plain(r)}! × ${r > n ? `(${plain(n)} - ${plain(r)})` : plain(n - r)}!)`,
    npr: `P(${plain(n)}, ${plain(r)}) = ${plain(n)}! / ${r > n ? `(${plain(n)} - ${plain(r)})` : plain(n - r)}!`,
    ncr_rep: `C(${plain(n)} + ${plain(r)} - 1, ${plain(r)}) = ${plain(Math.max(0, n + r - 1))}! / (${plain(r)}! × ${plain(Math.max(0, n - 1))}!)`,
    npr_rep: `${plain(n)}^${plain(r)}`,
  };
  const line = (k, l) => ({ id: k, label: l, amount: Number.isFinite(R[k].approx) ? R[k].approx : 0, kind: 'info', text: R[k].exact });
  const notes = [];
  if (r > n) notes.push('Without repetition you cannot choose more items than there are, so nPr and nCr are 0.');
  if (R[type].digits > 21) notes.push(`The main answer has ${plain(R[type].digits)} digits${R[type].digits <= MAX_SHOWN_DIGITS ? '; the full value is in the details' : ''}.`);
  return {
    headline: { label: label[type], amount: Number.isFinite(R[type].approx) ? R[type].approx : 0, display: { text: R[type].text } },
    gross: null,
    lines: [
      line('ncr', 'Combinations nCr = n! / (r!(n - r)!)'),
      line('npr', 'Permutations nPr = n! / (n - r)!'),
      line('ncr_rep', 'Combinations with repetition C(n + r - 1, r)'),
      line('npr_rep', 'Permutations with repetition nʳ'),
    ],
    summary: `${formula[type]} = ${R[type].digits <= 60 ? R[type].exact : R[type].text}.`,
    notes,
  };
}
