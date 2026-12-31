// Prime factorization calculator: writes a whole number up to 9,007,199,254,740,991 (2^53 - 1) as a product of primes in
// exponent form, by trial division with 2, 3 and then 6k ± 1 up to the square root, and says whether it is prime.
// Pure ES module, no imports.

const MAX = Number.MAX_SAFE_INTEGER; // 9,007,199,254,740,991: largest whole number JavaScript holds exactly
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const sup = (n) => (n === 1 ? '' : String(n).split('').map((d) => SUP[+d]).join(''));
const grp = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

// Read a typed whole number; returns { n, neg } or { error }.
function readInt(x) {
  const s = String(x ?? '').trim().replace(/[,_\s]/g, '');
  if (!s) return { error: 'Enter a whole number to factor, e.g. 820.' };
  if (/^[+-]?\d+(\.0+)?$/.test(s)) {
    const digits = s.replace(/^[+-]/, '').replace(/\.0+$/, '').replace(/^0+(?=\d)/, '');
    if (digits.length > 16 || BigInt(digits) > BigInt(MAX)) return { error: `That number is too large. This calculator factors whole numbers up to ${grp(MAX)} (about 9 × 10^15).` };
    return { n: Number(digits), neg: s.startsWith('-') };
  }
  if (/^[+-]?\d+(\.\d+)?(e[+-]?\d+)?$/i.test(s)) return { error: 'Prime factorization is only for whole numbers; enter a number with no decimal part.' };
  return { error: `"${String(x).slice(0, 20)}" is not a whole number. Type digits only, e.g. 820.` };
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

export const META = {
  id: 'prime-factorization-calculator',
  category: 'math',
  title: 'Prime Factorization Calculator (Exponent Form, with Steps)',
  short: 'Prime factorization',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'Break any whole number up to about 9 × 10^15 into prime factors, in exponent form (2³ × 3 × 5) with division steps, and see if it is prime.',
  checked: '2026-12-31',
  sources: [
    { label: 'Calculator.net: Prime Factorization Calculator (820 by trial division; table of factorizations 2 to 1000)', url: 'https://calculator.net/prime-factorization-calculator.html' },
    { label: 'OpenStax Prealgebra 2e, 2.5 Prime Factorization (48 = 2⁴·3, 84 = 2²·3·7, 120 = 2³·3·5)', url: 'https://openstax.org/books/prealgebra/pages/2-5-prime-factorization-and-the-least-common-multiple' },
    { label: 'Wikipedia: Trial division (divide by each candidate up to the square root; 70 = 2 × 5 × 7)', url: 'https://en.wikipedia.org/wiki/Trial_division' },
  ],
  assumptions: [
    'Works for whole numbers from 2 up to 9,007,199,254,740,991 (2^53 − 1), the largest whole number that a web page can hold exactly in an ordinary number.',
    'A negative number is written as −1 times the factorization of its size; 0 and 1 have no prime factorization.',
    'The worst case (a number made of two primes near 95 million) takes about 32 million trial divisions, a fraction of a second on a modern device.',
  ],
  method: [
    'Divide by 2 as many times as possible, then by 3.',
    'Then try 5, 7, 11, 13, 17, 19, ... (the numbers 6k − 1 and 6k + 1, which skips every multiple of 2 and 3), dividing out each one as often as it goes.',
    'Stop once the trial divisor squared is larger than what is left; anything above 1 that remains is itself prime.',
    'Group equal primes into powers, e.g. 2 × 2 × 2 × 3 × 5 = 2³ × 3 × 5.',
    'The number of divisors is the product of (each exponent + 1).',
  ],
  faq: [
    { q: 'What is a prime factorization?', a: 'It is a number written as a product of prime numbers. Every whole number above 1 has exactly one, apart from the order of the factors (the fundamental theorem of arithmetic). For example 820 = 2² × 5 × 41.' },
    { q: 'How do I know when to stop dividing?', a: 'Once the next trial divisor squared is bigger than the number left, what is left must be prime. For 205 after dividing 820 by 2 twice, you only need to try up to 14, and 205 = 5 × 41.' },
    { q: 'Is 1 a prime number?', a: 'No. A prime has exactly two different divisors, 1 and itself, and 1 has only one. That is why 1 has no prime factorization.' },
    { q: 'How many divisors does a number have?', a: 'Add 1 to each exponent and multiply. 120 = 2³ × 3 × 5 has (3 + 1)(1 + 1)(1 + 1) = 16 divisors.' },
  ],
  guide: 'Every whole number greater than 1 is either prime or can be written as a product of primes in exactly one way, apart from the order. This calculator finds that product and writes it in exponent form, so 120 appears as 2³ × 3 × 5 and 820 as 2² × 5 × 41. Type the number with or without thousands separators.\n\nThe method is trial division, the same ladder method taught in school. The number is divided by 2 as long as the answer is whole, then by 3, then by 5, 7, 11, 13 and so on. After 3, only numbers of the form 6k − 1 and 6k + 1 are tried, because every other number is a multiple of 2 or 3 and has already been removed. The search stops when the trial divisor squared passes the part left over, since whatever remains is then prime. The working table lists each division step.\n\nIf no divisor is found the number is prime, and the calculator says so. It also gives the number of divisors and the sum of the divisors, both of which come straight from the exponents.\n\nNumbers up to 9,007,199,254,740,991, about 9 × 10^15, are handled exactly. That covers every number a normal web page can store without rounding. For very large numbers made of two big primes the search can take a moment, because tens of millions of trial divisions are needed.',
};

export const INPUTS = [
  { id: 'n', label: 'Number to factor', type: 'text', default: '820', placeholder: 'e.g. 820', main: true, help: 'A whole number up to about 9 × 10^15' },
];

const fail = (summary) => ({ headline: { label: 'Prime factorization', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary, notes: [] });

export function calculate(v) {
  const r = readInt(v.n);
  if (r.error) return fail(r.error);
  const { n, neg } = r;
  if (n < 2) {
    const t = n === 0 ? '0 has no prime factorization: it is divisible by every whole number.' : '1 has no prime factors; it is neither prime nor composite.';
    return { headline: { label: 'Prime factorization', amount: 0, display: { text: neg && n === 1 ? '-1' : String(n) } }, gross: null, lines: [{ id: 'prime', label: 'Is it prime?', amount: 0, kind: 'info', text: 'No' }], summary: neg && n === 1 ? '-1 is a unit, not a prime, so it has no prime factorization.' : t, notes: [] };
  }
  const { f, ladder, tries } = factorize(n);
  const isPrime = f.length === 1 && f[0][1] === 1;
  const expo = (neg ? '-1 × ' : '') + f.map(([p, e]) => `${grp(p)}${sup(e)}`).join(' × ');
  const expanded = (neg ? '-1 × ' : '') + f.flatMap(([p, e]) => Array(e).fill(grp(p))).join(' × ');
  const divisors = f.reduce((d, [, e]) => d * (e + 1), 1);
  let sigma = 1n; for (const [p, e] of f) { const P = BigInt(p); sigma *= (P ** BigInt(e + 1) - 1n) / (P - 1n); }
  const shown = (neg ? '-' : '') + grp(n);
  const lines = [
    { id: 'exponent', label: 'Exponent form', amount: 0, kind: 'info', text: expo },
    { id: 'expanded', label: 'Expanded form', amount: 0, kind: 'info', text: expanded.length > 400 ? expanded.slice(0, 397) + '...' : expanded },
    { id: 'prime', label: 'Is it prime?', amount: 0, kind: 'info', text: isPrime ? (neg ? 'Its size is prime' : 'Yes') : 'No (composite)' },
    { id: 'distinct', label: 'Distinct prime factors', amount: f.length, kind: 'info', unit: f.length === 1 ? 'prime' : 'primes' },
    { id: 'divisors', label: 'Number of positive divisors', amount: divisors, kind: 'info', unit: 'divisors' },
    { id: 'sigma', label: 'Sum of positive divisors', amount: 0, kind: 'info', text: grp(sigma) },
  ];
  const rows = ladder.slice(0, 60).map(([a, p, q], i) => [String(i + 1), q === 1 ? `${grp(a)} is prime` : `${grp(a)} ÷ ${grp(p)} = ${grp(q)}`]);
  const notes = [];
  if (neg) notes.push('The number is negative, so it is written as -1 times the prime factorization of its size.');
  if (n > 1e12) notes.push(`${grp(tries)} trial divisors were tried.`);
  return {
    headline: { label: isPrime && !neg ? 'Prime number' : 'Prime factorization', amount: 0, display: { text: isPrime && !neg ? `${grp(n)} is prime` : expo } },
    gross: null,
    lines,
    summary: isPrime && !neg ? `${grp(n)} is a prime number: no whole number from 2 up to its square root (${grp(Math.floor(Math.sqrt(n)))}) divides it.` : `${shown} = ${expo}${isPrime ? '' : `, with ${f.length} distinct prime ${f.length === 1 ? 'factor' : 'factors'} and ${grp(divisors)} positive divisors`}.`,
    notes,
    table: { title: 'Division steps (trial division)', columns: ['Step', 'Division'], rows },
  };
}
