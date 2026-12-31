// LCM calculator: least common multiple of a typed list of whole numbers, exact for any size (BigInt).
// Steps: prime factorization of each number (highest power of each prime) when every number is at most 10^12,
// and the pairwise rule LCM(a, b) = a x b / GCF(a, b). Pure ES module, no imports.

const MAX_COUNT = 100, MAX_DIGITS = 500, FACTOR_LIMIT = 1e12;
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const sup = (n) => (n === 1 ? '' : String(n).split('').map((d) => SUP[+d]).join(''));
const babs = (x) => (x < 0n ? -x : x);
const gcd = (a, b) => { a = babs(a); b = babs(b); while (b) { [a, b] = [b, a % b]; } return a; };
const grp = (s) => { const t = String(s); const neg = t.startsWith('-'); const d = neg ? t.slice(1) : t; return d.length > 18 ? t : (neg ? '-' : '') + d.replace(/\B(?=(\d{3})+(?!\d))/g, ','); };

// Parse '12, 18 30' into BigInts; returns { nums } or { error }.
function parseList(text) {
  const s = String(text ?? '').trim();
  if (!s) return { error: 'Type two or more whole numbers, separated by commas or spaces, e.g. 12, 18, 30.' };
  const toks = s.split(/[\s,;]+/).filter(Boolean);
  if (toks.length > MAX_COUNT) return { error: `Enter at most ${MAX_COUNT} numbers.` };
  const nums = [];
  for (const t of toks) {
    if (!/^[+-]?\d+$/.test(t)) return { error: `"${t.slice(0, 20)}" is not a whole number. Use whole numbers only, separated by commas or spaces (no thousands separators).` };
    if (t.replace(/^[+-]/, '').length > MAX_DIGITS) return { error: `Each number can have at most ${MAX_DIGITS} digits.` };
    nums.push(BigInt(t));
  }
  return { nums };
}
// Prime factors of n (1 < n <= 10^12) by 6k±1 trial division: [[p, e], ...]
function factor(n) {
  const out = [];
  const take = (p) => { let e = 0; while (n % p === 0) { n /= p; e++; } if (e) out.push([p, e]); };
  take(2); take(3);
  for (let p = 5; p * p <= n; p += 6) { take(p); take(p + 2); }
  if (n > 1) out.push([n, 1]);
  return out;
}
const fText = (f) => (f.length ? f.map(([p, e]) => `${p}${sup(e)}`).join(' × ') : '1');

export const META = {
  id: 'lcm-calculator',
  category: 'math',
  title: 'LCM Calculator (Least Common Multiple) with Steps',
  short: 'LCM',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'Find the least common multiple of two or more whole numbers of any size, with prime factorization steps and the LCM = a × b ÷ GCF method.',
  checked: '2026-12-31',
  sources: [
    { label: 'Calculator.net: Least Common Multiple Calculator (worked examples LCM(18, 26) and LCM(21, 14, 38))', url: 'https://www.calculator.net/lcm' },
    { label: 'OpenStax Prealgebra 2e, 2.5 Prime Factorization and the Least Common Multiple', url: 'https://openstax.org/books/prealgebra/pages/2-5-prime-factorization-and-the-least-common-multiple' },
    { label: 'Wikipedia: Euclidean algorithm (GCD by repeated division)', url: 'https://en.wikipedia.org/wiki/Euclidean_algorithm' },
  ],
  assumptions: [
    'Negative numbers are treated by their size (the LCM is always given as a positive number).',
    'If any number is 0 the least common multiple is 0, since 0 is the only common multiple.',
    `Up to ${MAX_COUNT} numbers of up to ${MAX_DIGITS} digits each. Prime-factor steps are shown when every number is at most 10^12; the LCM itself is always exact.`,
  ],
  method: [
    'Write each number as a product of primes.',
    'Take every prime that appears, raised to the highest power it has in any of the numbers, and multiply them.',
    'The same answer comes from pairs: LCM(a, b) = a × b ÷ GCF(a, b), then LCM(a, b, c) = LCM(LCM(a, b), c), and so on.',
    'The GCF of each pair is found with Euclid\'s algorithm, so very large numbers are handled exactly.',
  ],
  faq: [
    { q: 'What is the least common multiple?', a: 'It is the smallest positive whole number that every number in the list divides into exactly. For 12 and 18 it is 36, because 36 = 3 × 12 = 2 × 18 and no smaller positive number works.' },
    { q: 'How is the LCM related to the GCF?', a: 'For two numbers, LCM × GCF = the product of the numbers. For 12 and 18 the GCF is 6, so the LCM is 12 × 18 ÷ 6 = 36. This does not hold in the same simple way for three or more numbers.' },
    { q: 'Why do I need the LCM?', a: 'To add or subtract fractions you need a common denominator, and the smallest one is the LCM of the denominators. It also tells you when repeating events line up again, such as buses every 12 and 18 minutes meeting every 36 minutes.' },
  ],
  guide: 'The least common multiple (LCM) of a list of whole numbers is the smallest positive number that each of them divides into with no remainder. Type the numbers separated by commas or spaces, for example 21, 14, 38, and the calculator gives the LCM along with the working.\n\nThe prime factorization method writes each number as a product of primes, then takes each prime at the highest power it reaches in any one number. For 21 = 3 × 7, 14 = 2 × 7 and 38 = 2 × 19, the primes needed are 2, 3, 7 and 19, each to the power 1, so the LCM is 2 × 3 × 7 × 19 = 798.\n\nThe second method uses the greatest common factor. For two numbers, LCM(a, b) = a × b ÷ GCF(a, b), and the GCF comes quickly from Euclid\'s algorithm. For a longer list the rule is applied one number at a time: LCM(21, 14) = 42, then LCM(42, 38) = 798. This works for numbers with hundreds of digits, where factoring into primes would be far too slow, so the answer is always exact.\n\nCommon uses are finding the lowest common denominator when adding fractions and working out when cycles of different lengths line up again. If any number in the list is 0, the only common multiple is 0.',
};

export const INPUTS = [
  { id: 'numbers', label: 'Numbers', type: 'text', default: '12, 18, 30', placeholder: 'e.g. 12, 18, 30', main: true, help: 'Whole numbers separated by commas or spaces' },
];

const fail = (summary) => ({ headline: { label: 'Least common multiple', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary, notes: [] });

export function calculate(v) {
  const p = parseList(v.numbers);
  if (p.error) return fail(p.error);
  const nums = p.nums;
  if (nums.length < 2) return fail('Enter at least two whole numbers to find their least common multiple.');
  const abs = nums.map(babs);
  const listTxt = nums.map(String).join(', ');
  const notes = [];
  if (nums.some((n) => n < 0n)) notes.push('Negative numbers were treated by their size; the LCM is given as a positive number.');
  if (abs.some((n) => n === 0n)) {
    return { headline: { label: 'Least common multiple', amount: 0, display: { text: '0' } }, gross: null, lines: [{ id: 'lcm', label: 'LCM', amount: 0, kind: 'info', text: '0' }], summary: `The list ${listTxt} includes 0, and 0 is the only common multiple of 0 and any number, so the LCM is 0.`, notes: [...notes, 'Many textbooks define the LCM only for non-zero numbers.'] };
  }
  // Pairwise LCM with GCF (exact, any size)
  const pair = [];
  let L = abs[0];
  for (let i = 1; i < abs.length; i++) {
    const g = gcd(L, abs[i]); const nl = (L / g) * abs[i];
    if (pair.length < 30) pair.push([`LCM(${L}, ${abs[i]})`, `${L} × ${abs[i]} ÷ GCF ${g} = ${nl}`]);
    L = nl;
  }
  if (abs.length - 1 > 30) notes.push(`Only the first 30 pairwise steps are listed.`);
  let G = abs[0]; for (const n of abs.slice(1)) G = gcd(G, n);
  const rows = [];
  // Prime factorization steps when every number is small enough to factor quickly
  if (abs.every((n) => n <= BigInt(FACTOR_LIMIT))) {
    const fs = abs.map((n) => factor(Number(n)));
    const hi = new Map();
    fs.forEach((f) => f.forEach(([q, e]) => hi.set(q, Math.max(hi.get(q) || 0, e))));
    const best = [...hi.entries()].sort((a, b) => a[0] - b[0]);
    abs.forEach((n, i) => { if (i < 25) rows.push([String(n), fText(fs[i])]); });
    if (abs.length > 25) notes.push('Only the first 25 factorizations are listed.');
    rows.push(['Highest power of each prime', fText(best)]);
    rows.push(['LCM', `${fText(best)} = ${L}`]);
  } else {
    notes.push('At least one number is above 10^12, so prime-factor steps are skipped; the LCM comes from the exact GCF method.');
  }
  rows.push(...pair.map(([a, b]) => [a, b]));
  const digits = L.toString().length;
  return {
    headline: { label: 'Least common multiple', amount: digits <= 15 ? Number(L) : 0, display: { text: grp(L) } },
    gross: null,
    lines: [
      { id: 'lcm', label: 'LCM', amount: 0, kind: 'info', text: grp(L) },
      { id: 'gcf', label: 'GCF of the same numbers', amount: 0, kind: 'info', text: grp(G) },
      { id: 'count', label: 'Numbers entered', amount: nums.length, kind: 'info', unit: 'numbers' },
      ...(digits > 15 ? [{ id: 'digits', label: 'Digits in the LCM', amount: digits, kind: 'info', unit: 'digits' }] : []),
    ],
    summary: `The least common multiple of ${listTxt.length > 120 ? listTxt.slice(0, 117) + '...' : listTxt} is ${digits > 60 ? `a ${digits}-digit number` : grp(L)}.`,
    notes,
    table: { title: 'Working', columns: ['Step', 'Working'], rows: rows.slice(0, 60) },
  };
}
