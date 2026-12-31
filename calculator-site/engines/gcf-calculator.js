// GCF calculator: greatest common factor (greatest common divisor) of a typed list of whole numbers, exact for any size
// (BigInt). Steps: Euclid's algorithm (a = q x b + r until the remainder is 0) and, when every number is at most 10^12,
// the prime factorization method (common primes at their lowest power). Pure ES module, no imports.

const MAX_COUNT = 100, MAX_DIGITS = 500, FACTOR_LIMIT = 1e12;
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const sup = (n) => (n === 1 ? '' : String(n).split('').map((d) => SUP[+d]).join(''));
const babs = (x) => (x < 0n ? -x : x);
const gcd = (a, b) => { a = babs(a); b = babs(b); while (b) { [a, b] = [b, a % b]; } return a; };
const grp = (s) => { const t = String(s); const neg = t.startsWith('-'); const d = neg ? t.slice(1) : t; return d.length > 18 ? t : (neg ? '-' : '') + d.replace(/\B(?=(\d{3})+(?!\d))/g, ','); };

// Parse '12, 18 30' into BigInts; returns { nums } or { error }.
function parseList(text) {
  const s = String(text ?? '').trim();
  if (!s) return { error: 'Type two or more whole numbers, separated by commas or spaces, e.g. 16, 88, 104.' };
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
  id: 'gcf-calculator',
  category: 'math',
  title: 'GCF Calculator (Greatest Common Factor) with Euclid Steps',
  short: 'GCF',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'Find the greatest common factor (GCD) of two or more whole numbers of any size, with every step of Euclid\'s algorithm and the prime factor method.',
  checked: '2026-12-31',
  sources: [
    { label: 'Wikipedia: Euclidean algorithm (worked example 1071 and 462, GCD of three or more numbers)', url: 'https://en.wikipedia.org/wiki/Euclidean_algorithm' },
    { label: 'Calculator.net: Greatest Common Factor Calculator (worked examples GCF(16, 88, 104) and GCF(268442, 178296))', url: 'https://www.calculator.net/gcf-calculator.html' },
  ],
  assumptions: [
    'Negative numbers are treated by their size (the GCF is given as a positive number).',
    'Zeros are skipped, because every number divides 0: GCF(0, a) = a. If every number is 0 there is no greatest common factor.',
    `Up to ${MAX_COUNT} numbers of up to ${MAX_DIGITS} digits each. Prime-factor steps are shown when every number is at most 10^12; the GCF itself is always exact.`,
  ],
  method: [
    'Euclid\'s algorithm: divide the larger number by the smaller, keep the remainder, and repeat with the smaller number and the remainder.',
    'When the remainder reaches 0, the last divisor is the GCF.',
    'For more than two numbers: GCF(a, b, c) = GCF(GCF(a, b), c).',
    'Check by prime factors: the GCF is the product of the primes common to every number, each at its lowest power.',
  ],
  faq: [
    { q: 'Is the GCF the same as the GCD and HCF?', a: 'Yes. Greatest common factor, greatest common divisor and highest common factor are three names for the same number: the largest whole number that divides every number in the list exactly.' },
    { q: 'How does Euclid\'s algorithm work?', a: 'Replace the pair (a, b) by (b, remainder of a ÷ b) until the remainder is 0. For 1071 and 462: 1071 = 2 × 462 + 147, 462 = 3 × 147 + 21, 147 = 7 × 21 + 0, so the GCF is 21.' },
    { q: 'What does a GCF of 1 mean?', a: 'The numbers are coprime (relatively prime): they share no factor other than 1. For example 8 and 15 are coprime even though neither is prime.' },
    { q: 'What is the GCF used for?', a: 'Simplifying fractions (divide top and bottom by their GCF), splitting things into the largest equal groups, and finding the LCM of two numbers as a × b ÷ GCF.' },
  ],
  guide: 'The greatest common factor (GCF) of a list of whole numbers is the largest number that divides every one of them with no remainder. It is also called the greatest common divisor (GCD) or highest common factor (HCF). Type the numbers separated by commas or spaces, for example 16, 88, 104.\n\nThe calculator uses Euclid\'s algorithm, which is fast even for numbers with hundreds of digits. Divide the larger number by the smaller and keep the remainder, then divide the previous divisor by that remainder, and keep going until the remainder is 0. The last non-zero remainder is the GCF. For 1071 and 462 the steps are 1071 = 2 × 462 + 147, then 462 = 3 × 147 + 21, then 147 = 7 × 21 + 0, so the GCF is 21. For a longer list, the GCF of the first two numbers is combined with the third, and so on.\n\nFor numbers up to a trillion the working also shows the prime factor method. Each number is written as a product of primes, and the GCF is the product of the primes that appear in every number, each taken at its lowest power. For 16 = 2⁴, 88 = 2³ × 11 and 104 = 2³ × 13, only 2 is common, at lowest power 3, so the GCF is 2³ = 8.\n\nA GCF of 1 means the numbers are coprime. To simplify a fraction, divide its top and bottom by their GCF: 88/104 becomes 11/13.',
};

export const INPUTS = [
  { id: 'numbers', label: 'Numbers', type: 'text', default: '16, 88, 104', placeholder: 'e.g. 16, 88, 104', main: true, help: 'Whole numbers separated by commas or spaces' },
];

const fail = (summary) => ({ headline: { label: 'Greatest common factor', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary, notes: [] });
const MAX_ROWS = 60;

export function calculate(v) {
  const p = parseList(v.numbers);
  if (p.error) return fail(p.error);
  const nums = p.nums;
  if (nums.length < 2) return fail('Enter at least two whole numbers to find their greatest common factor.');
  const listTxt = nums.map(String).join(', ');
  const notes = [];
  if (nums.some((n) => n < 0n)) notes.push('Negative numbers were treated by their size; the GCF is given as a positive number.');
  const abs = nums.map(babs).filter((n) => n !== 0n);
  if (!abs.length) return fail('Every number is 0, and 0 is divisible by every whole number, so there is no greatest common factor.');
  if (abs.length < nums.length) notes.push('Zeros were skipped: every number divides 0, so GCF(0, a) = a.');
  const rows = [];
  let factorRows = [];
  if (abs.every((n) => n <= BigInt(FACTOR_LIMIT))) {
    const fs = abs.map((n) => factor(Number(n)));
    const low = new Map(fs[0]);
    for (const f of fs.slice(1)) { const m = new Map(f); for (const q of [...low.keys()]) { if (!m.has(q)) low.delete(q); else low.set(q, Math.min(low.get(q), m.get(q))); } }
    const common = [...low.entries()].sort((a, b) => a[0] - b[0]);
    abs.slice(0, 15).forEach((n, i) => factorRows.push([String(n), fText(fs[i])]));
    if (abs.length > 15) notes.push('Only the first 15 factorizations are listed.');
    factorRows.push(['Common primes, lowest power', common.length ? `${fText(common)} = ${common.reduce((x, [q, e]) => x * q ** e, 1)}` : 'none, so the GCF is 1']);
  } else notes.push('At least one number is above 10^12, so prime-factor steps are skipped; Euclid\'s algorithm gives the exact GCF.');
  // Euclid steps, pair by pair
  let G = abs[0], shown = 0, total = 0;
  const budget = MAX_ROWS - factorRows.length - 1;
  for (let i = 1; i < abs.length; i++) {
    let a = G > abs[i] ? G : abs[i], b = G > abs[i] ? abs[i] : G;
    if (shown < budget && abs.length > 2) { rows.push([`GCF(${G}, ${abs[i]})`, '']); shown++; }
    let k = 0;
    while (b !== 0n) {
      const q = a / b, r = a % b; total++; k++;
      if (shown < budget) { rows.push([`Step ${k}`, `${a} = ${q} × ${b} + ${r}`]); shown++; }
      a = b; b = r;
    }
    G = a;
    if (G === 1n) { if (i < abs.length - 1) notes.push(`The GCF reached 1 after ${abs[i]}, so the remaining numbers cannot change it.`); break; }
  }
  if (total + (abs.length > 2 ? abs.length - 1 : 0) > budget) notes.push(`Euclid's algorithm took ${total} division steps; only the first ones are listed.`);
  rows.push(['GCF', String(G)]);
  let L = abs[0]; for (const n of abs.slice(1)) L = (L / gcd(L, n)) * n;
  const lTxt = L.toString().length > 60 ? `a ${L.toString().length}-digit number` : grp(L);
  return {
    headline: { label: 'Greatest common factor', amount: G.toString().length <= 15 ? Number(G) : 0, display: { text: grp(G) } },
    gross: null,
    lines: [
      { id: 'gcf', label: 'GCF (GCD, HCF)', amount: 0, kind: 'info', text: grp(G) },
      { id: 'coprime', label: 'Coprime (GCF is 1)?', amount: 0, kind: 'info', text: G === 1n ? 'Yes' : 'No' },
      { id: 'lcm', label: 'LCM of the same numbers', amount: 0, kind: 'info', text: lTxt },
      { id: 'steps', label: 'Euclid division steps', amount: total, kind: 'info', unit: 'steps' },
    ],
    summary: `The greatest common factor of ${listTxt.length > 120 ? listTxt.slice(0, 117) + '...' : listTxt} is ${grp(G)}${G === 1n ? ', so the numbers are coprime' : ''}.`,
    notes,
    table: { title: 'Working', columns: ['Step', 'Working'], rows: [...factorRows, ...rows].slice(0, MAX_ROWS) },
  };
}
