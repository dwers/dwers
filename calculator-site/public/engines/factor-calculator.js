// Factor calculator: every factor (divisor) of a whole number up to 9,007,199,254,740,991 and its factor pairs.
// The number is split into primes by 6k ± 1 trial division, then every divisor is built from the prime powers.
// Pure ES module, no imports.

const MAX = Number.MAX_SAFE_INTEGER; // 9,007,199,254,740,991: largest whole number JavaScript holds exactly
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const sup = (n) => (n === 1 ? '' : String(n).split('').map((d) => SUP[+d]).join(''));
const grp = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

// Read a typed whole number; returns { n, neg } or { error }.
function readInt(x) {
  const s = String(x ?? '').trim().replace(/[,_\s]/g, '');
  if (!s) return { error: 'Enter a whole number, e.g. 48.' };
  if (/^[+-]?\d+(\.0+)?$/.test(s)) {
    const digits = s.replace(/^[+-]/, '').replace(/\.0+$/, '').replace(/^0+(?=\d)/, '');
    if (digits.length > 16 || BigInt(digits) > BigInt(MAX)) return { error: `That number is too large. This calculator lists the factors of whole numbers up to ${grp(MAX)} (about 9 × 10^15).` };
    return { n: Number(digits), neg: s.startsWith('-') };
  }
  if (/^[+-]?\d+(\.\d+)?(e[+-]?\d+)?$/i.test(s)) return { error: 'Factors are found for whole numbers only; enter a number with no decimal part.' };
  return { error: `"${String(x).slice(0, 20)}" is not a whole number. Type digits only, e.g. 48.` };
}

// Trial division: returns factors [[p, e]], the ladder steps and the number of divisions tried.
function factorize(n) {
  const f = [], ladder = [];
  let tries = 0;
  const take = (p) => { let e = 0; tries++; while (n % p === 0) { ladder.push([n, p, n / p]); n /= p; e++; } if (e) f.push([p, e]); };
  take(2); take(3);
  for (let p = 5; p * p <= n; p += 6) { take(p); take(p + 2); }
  if (n > 1) { ladder.push([n, n, 1]); f.push([n, 1]); }
  return { f, ladder, tries };
}

const LIST_CAP = 1000, PAIR_ROWS = 60;

export const META = {
  id: 'factor-calculator',
  category: 'math',
  title: 'Factor Calculator: All Factors and Factor Pairs',
  short: 'Factors',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'List every factor of a whole number and its factor pairs, with the prime factorization, number and sum of factors, for numbers up to about 9 × 10^15.',
  checked: '2026-12-31',
  sources: [
    { label: 'CalculatorSoup: Factors Calculator (factors and factor pairs of 48 and 18; negative factor pairs of -6)', url: 'https://calculatorsoup.com/calculators/math/factors.php' },
    { label: 'Cuemath: Factors of 36 (factors, positive and negative factor pairs, sum 91)', url: 'https://www.cuemath.com/numbers/factors-of-36' },
    { label: 'Wikipedia: Trial division', url: 'https://en.wikipedia.org/wiki/Trial_division' },
  ],
  assumptions: [
    'Factors are whole numbers that divide the number exactly; positive factors are listed unless you ask for negative ones too.',
    'Works for whole numbers up to 9,007,199,254,740,991 (2^53 − 1). The list shows at most 1,000 factors and the pairs table at most 60 pairs; the counts and sums always cover every factor.',
    'For a negative number, each pair has one negative member, e.g. −6 = 1 × −6 = −1 × 6.',
  ],
  method: [
    'Split the number into prime powers by trial division (2, 3, then 6k ± 1 up to the square root).',
    'Every factor is a product of those primes with each exponent anywhere from 0 to its full power, so all factors are built from the prime powers and sorted.',
    'Each factor d up to the square root pairs with n ÷ d.',
    'Number of factors = product of (exponent + 1); a perfect square has an odd number of factors because its square root pairs with itself.',
  ],
  faq: [
    { q: 'What are factor pairs?', a: 'Two whole numbers that multiply to give the number. The factor pairs of 48 are 1 × 48, 2 × 24, 3 × 16, 4 × 12 and 6 × 8.' },
    { q: 'How do I find all the factors by hand?', a: 'Divide by every whole number from 1 up to the square root. Each one that divides exactly gives two factors: itself and the answer. For 18, √18 ≈ 4.24, and 1, 2 and 3 divide it, giving 1, 18, 2, 9, 3 and 6.' },
    { q: 'Do negative numbers have factors?', a: 'Yes. Every positive factor has a negative twin, so 36 has the factors ±1, ±2, ±3, ±4, ±6, ±9, ±12, ±18 and ±36. Tick "Include negative factors" to list them.' },
    { q: 'What is a perfect number?', a: 'A number whose factors other than itself add up to the number. 6 = 1 + 2 + 3 and 28 = 1 + 2 + 4 + 7 + 14 are perfect; the calculator also says when the sum is more (abundant) or less (deficient).' },
  ],
  guide: 'A factor of a whole number is any whole number that divides it with no remainder. 48 has ten positive factors: 1, 2, 3, 4, 6, 8, 12, 16, 24 and 48. Factors come in pairs that multiply to the number, so the factor pairs of 48 are 1 × 48, 2 × 24, 3 × 16, 4 × 12 and 6 × 8. Type a whole number and the calculator lists every factor, every pair and the prime factorization.\n\nBy hand, the usual way is to divide by 1, 2, 3 and so on up to the square root of the number. Each exact division gives a pair. You can stop at the square root because the partner of any larger factor has already turned up. This calculator first breaks the number into primes and then builds every factor from them, which is much faster for big numbers: 9,007,199,254,740,991 is handled in a moment.\n\nThe number of factors follows from the prime factorization. Add 1 to each exponent and multiply: 48 = 2⁴ × 3 has (4 + 1)(1 + 1) = 10 factors. A number has an odd number of factors only when it is a perfect square, such as 36, whose pair 6 × 6 counts once.\n\nThe results also show the sum of the factors and whether the number is prime, perfect, abundant or deficient. Tick the option to include negative factors, which doubles the list. Negative numbers are accepted too; their pairs have one negative member each.',
};

export const INPUTS = [
  { id: 'n', label: 'Number', type: 'text', default: '48', placeholder: 'e.g. 48', main: true, help: 'A whole number up to about 9 × 10^15' },
  { id: 'negatives', label: 'Include negative factors', type: 'checkbox', default: false },
];

const fail = (summary) => ({ headline: { label: 'Factors', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary, notes: [] });

export function calculate(v) {
  const r = readInt(v.n);
  if (r.error) return fail(r.error);
  const { n, neg } = r;
  const signed = neg || v.negatives === true;
  if (n === 0) return fail('Every whole number except 0 is a factor of 0 (0 = 0 × anything), so 0 has infinitely many factors. Enter a number other than 0.');
  const { f } = factorize(n);
  let divs = [1];
  for (const [p, e] of f) { const next = []; for (const d of divs) { let m = d; for (let i = 0; i <= e; i++) { next.push(m); m *= p; } } divs = next; }
  divs.sort((a, b) => a - b);
  const count = divs.length;
  let sum = 0n; for (const d of divs) sum += BigInt(d);
  const proper = sum - BigInt(n);
  const isPrime = count === 2, isSquare = count % 2 === 1;
  const kind = n === 1 ? 'neither prime nor composite' : isPrime ? 'prime' : 'composite';
  const cls = n === 1 ? 'deficient' : proper === BigInt(n) ? 'perfect' : proper > BigInt(n) ? 'abundant' : 'deficient';
  const shownN = (neg ? '-' : '') + grp(n);
  // Factor list text
  const listed = divs.slice(0, LIST_CAP).map(grp);
  let listTxt = signed ? listed.map((d) => `±${d}`).join(', ') : listed.join(', ');
  if (count > LIST_CAP) listTxt += `, ... (${grp(count - LIST_CAP)} more)`;
  // Pairs
  const half = divs.filter((d) => d * d <= n);
  const rows = [];
  for (const d of half) {
    if (rows.length >= PAIR_ROWS) break;
    const q = n / d;
    if (neg) rows.push([String(rows.length + 1), `${grp(d)} × -${grp(q)}`, `-${grp(d)} × ${grp(q)}`]);
    else if (signed) rows.push([String(rows.length + 1), `${grp(d)} × ${grp(q)}`, `-${grp(d)} × -${grp(q)}`]);
    else rows.push([String(rows.length + 1), `${grp(d)} × ${grp(q)}`]);
  }
  const notes = [];
  if (count > LIST_CAP) notes.push(`${shownN} has ${grp(count)} positive factors; only the first ${grp(LIST_CAP)} are listed.`);
  if (half.length > PAIR_ROWS) notes.push(`There are ${grp(half.length)} factor pairs; the table shows the first ${PAIR_ROWS}.`);
  if (isSquare) notes.push(`${grp(n)} is a perfect square (${grp(Math.round(Math.sqrt(n)))}²), so it has an odd number of factors.`);
  if (neg) notes.push('For a negative number, each factor pair has one negative member.');
  const expo = f.length ? f.map(([p, e]) => `${grp(p)}${sup(e)}`).join(' × ') : '1';
  const total = signed ? 2 * count : count;
  return {
    headline: { label: signed ? 'Factors (positive and negative)' : 'Factors', amount: 0, display: { text: listTxt.length > 300 ? `${grp(total)} factors` : listTxt } },
    gross: null,
    lines: [
      { id: 'factors', label: signed ? 'All factors' : 'Positive factors', amount: 0, kind: 'info', text: listTxt },
      { id: 'count', label: signed ? 'Number of factors (±)' : 'Number of factors', amount: total, kind: 'info', unit: 'factors' },
      { id: 'pairs', label: 'Positive factor pairs', amount: half.length, kind: 'info', unit: 'pairs' },
      { id: 'prime', label: 'Prime factorization', amount: 0, kind: 'info', text: n === 1 ? '1 (no prime factors)' : expo },
      { id: 'sum', label: 'Sum of positive factors', amount: 0, kind: 'info', text: grp(sum) },
      { id: 'type', label: 'Type', amount: 0, kind: 'info', text: `${kind}, ${cls}${isSquare ? ', perfect square' : ''}${neg ? ' (of its size)' : ''}` },
    ],
    summary: `${shownN} has ${grp(count)} positive ${count === 1 ? 'factor' : 'factors'}${signed ? ` (${grp(2 * count)} counting negatives)` : ''} in ${grp(half.length)} ${half.length === 1 ? 'pair' : 'pairs'}${isPrime ? '; it is prime' : ''}. ${count <= 12 ? 'Factors: ' + listTxt + '.' : `Prime factorization: ${expo}.`}`,
    notes,
    table: { title: 'Factor pairs', columns: neg ? ['Pair', 'Factor pair', 'Factor pair'] : signed ? ['Pair', 'Positive pair', 'Negative pair'] : ['Pair', 'Factor pair'], rows },
  };
}
