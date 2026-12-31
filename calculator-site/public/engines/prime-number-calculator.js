// Prime number calculator: is N prime (with its smallest factor if not), the next and previous prime, the primes in a range
// (counted in full, listed up to 500) and the nth prime up to the 1,000,000th. Pure ES module, no imports.
// Primality: trial division by small primes, then Miller–Rabin, which is deterministic below 3,317,044,064,679,887,385,961,981
// with the 13 prime bases 2..41 (Sorenson and Webster); above that it is a probable-prime test with 25 bases.

export const MAX_DIGITS = 100;          // longest N accepted
export const MAX_NTH = 1000000;          // largest n for the nth prime
export const RANGE_MAX = 1e12;           // largest end of a range
export const RANGE_WIDTH = 10000000;     // widest range
export const LIST_CAP = 500;             // primes listed in a range
const DET_BOUND = 3317044064679887385961981n;
const SMALL = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97];
const txt = (id, label, text) => ({ id, label, amount: 0, kind: 'info', text: String(text) });
const DASH = (label, summary, notes = []) => ({ headline: { label, amount: 0, display: { text: '–' } }, gross: null, lines: [], summary, notes });
const group = (s) => String(s).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const ord = (k) => { const n = Number(k % 100n); const m = Number(k % 10n); return `${group(k)}${n >= 11 && n <= 13 ? 'th' : m === 1 ? 'st' : m === 2 ? 'nd' : m === 3 ? 'rd' : 'th'}`; };

function modpow(b, e, m) { let r = 1n; b %= m; while (e > 0n) { if (e & 1n) r = r * b % m; b = b * b % m; e >>= 1n; } return r; }
// Returns { prime: bool, proven: bool, factor?: BigInt } for N >= 0.
export function isPrime(N) {
  if (N < 2n) return { prime: false, proven: true };
  for (const p of SMALL) { const P = BigInt(p); if (N === P) return { prime: true, proven: true }; if (N % P === 0n) return { prime: false, proven: true, factor: P }; }
  // trial division up to 10,000 (fast) to find a small factor where there is one
  const lim = 10000n;
  for (let d = 101n; d <= lim && d * d <= N; d += 2n) if (N % d === 0n) return { prime: false, proven: true, factor: d };
  if (N < lim * lim) return { prime: true, proven: true };
  let d = N - 1n; let s = 0; while ((d & 1n) === 0n) { d >>= 1n; s++; }
  const bases = N < DET_BOUND ? SMALL.slice(0, 13) : SMALL;
  for (const a of bases) {
    let x = modpow(BigInt(a), d, N);
    if (x === 1n || x === N - 1n) continue;
    let comp = true;
    for (let i = 1; i < s; i++) { x = x * x % N; if (x === N - 1n) { comp = false; break; } }
    if (comp) return { prime: false, proven: true };
  }
  return { prime: true, proven: N < DET_BOUND };
}
export function nextPrime(N) { let c = N < 2n ? 2n : N + 1n; if (c > 2n && c % 2n === 0n) c += 1n; while (!isPrime(c).prime) c += c === 2n ? 1n : 2n; return c; }
export function prevPrime(N) { if (N <= 2n) return null; if (N === 3n) return 2n; let c = N - 1n; if (c % 2n === 0n) c -= 1n; while (c >= 3n && !isPrime(c).prime) c -= 2n; return c >= 3n ? c : 2n; }

// Sieve of Eratosthenes up to n (cached), Uint8Array with 1 = composite.
let SIEVE = null; let SIEVE_N = 0;
function sieve(n) {
  if (SIEVE && SIEVE_N >= n) return SIEVE;
  const s = new Uint8Array(n + 1); s[0] = 1; s[1] = 1;
  for (let i = 2; i * i <= n; i++) if (!s[i]) for (let j = i * i; j <= n; j += i) s[j] = 1;
  SIEVE = s; SIEVE_N = n; return s;
}
export function nthPrime(k) {
  if (k === 1) return 2;
  const lnk = Math.log(k);
  let lim = k < 6 ? 15 : Math.ceil(k * (lnk + Math.log(lnk))) + 10;
  for (;;) { const s = sieve(lim); let c = 0; for (let i = 2; i <= lim; i++) if (!s[i] && ++c === k) return i; lim *= 2; }
}
// Primes in [a, b] (Numbers, b <= 1e12) by a segmented sieve. Returns { count, list (first LIST_CAP), last }.
export function primesInRange(a, b) {
  a = Math.max(2, a); if (b < a) return { count: 0, list: [] };
  const base = sieve(Math.floor(Math.sqrt(b)) + 1);
  const width = b - a + 1; const seg = new Uint8Array(width);
  for (let p = 2; p * p <= b; p++) { if (base[p]) continue; let st = Math.max(p * p, Math.ceil(a / p) * p); for (let j = st; j <= b; j += p) seg[j - a] = 1; }
  let count = 0; const list = []; let last = null;
  for (let i = 0; i < width; i++) if (!seg[i]) { count++; last = a + i; if (list.length < LIST_CAP) list.push(a + i); }
  return { count, list, last };
}

function readInt(raw, name) {
  const s = String(raw ?? '').trim().replace(/[,_\s]/g, '');
  if (!s) return { miss: true };
  let m = /^([+-]?)(\d+)$/.exec(s);
  if (!m) { const e = /^([+-]?)(\d+)(?:\.(\d+))?e\+?(\d+)$/i.exec(s); if (e && Number(e[4]) <= MAX_DIGITS) { const fr = e[3] || ''; const ex = Number(e[4]); if (fr.length <= ex) m = [s, e[1], e[2] + fr.padEnd(ex, '0')]; } }
  if (!m) return { err: `${name}: “${String(raw).trim().slice(0, 30)}” is not a whole number. Type it like 97 or 1000000.` };
  const digits = m[2].replace(/^0+(?=\d)/, '');
  if (digits.length > MAX_DIGITS) return { err: `${name} can have at most ${MAX_DIGITS} digits.` };
  return { v: (m[1] === '-' ? -1n : 1n) * BigInt(digits) };
}

export const META = {
  id: 'prime-number-calculator',
  category: 'math',
  title: 'Prime Number Calculator: Is It Prime? Next Prime, Primes in a Range, nth Prime',
  short: 'Prime numbers',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Check if a number is prime, find the next and previous prime, list the primes between two numbers, or find the nth prime up to the millionth.',
  checked: '2026-12-31',
  sources: [
    { label: 'Wolfram MathWorld: Prime Number (definition; 1 is neither prime nor composite)', url: 'https://mathworld.wolfram.com/PrimeNumber.html' },
    { label: 'Wikipedia: Miller–Rabin primality test (deterministic bases 2 to 41 below 3,317,044,064,679,887,385,961,981)', url: 'https://en.wikipedia.org/wiki/Miller%E2%80%93Rabin_primality_test' },
    { label: 'Wolfram Functions Site: Prime[1000000] = 15485863', url: 'https://functions.wolfram.com/NumberTheoryFunctions/Prime/03/01/0054' },
    { label: 'OEIS A006988: the (10^n)-th prime (2, 29, 541, 7919, 104729, 1299709, 15485863)', url: 'https://oeis.org/A006988' },
  ],
  assumptions: [
    'A prime is a whole number greater than 1 whose only positive divisors are 1 and itself; 0, 1 and negative numbers are not prime.',
    `Numbers can have up to ${MAX_DIGITS} digits. Below 3,317,044,064,679,887,385,961,981 the answer is certain; above it, “prime” means it passed 25 Miller–Rabin rounds (a probable prime, wrong with vanishingly small chance), while “not prime” is always certain.`,
    `Ranges can end at up to 1,000,000,000,000 and span up to ${group(RANGE_WIDTH)} numbers; every prime is counted but only the first ${LIST_CAP} are listed.`,
    `The nth prime is given for n from 1 to ${group(MAX_NTH)}.`,
  ],
  method: [
    'Is N prime: divide by every prime up to 97 and every odd number up to 10,000; if none divides N and N is below 100,000,000 it is prime.',
    'Larger N: Miller–Rabin test with bases 2, 3, 5, …, 41 (deterministic in the range stated) or 25 prime bases above it.',
    'Next and previous prime: test N + 1, N + 2, … (or N − 1, N − 2, …) until a prime is found.',
    'Primes in a range and the nth prime: sieve of Eratosthenes, crossing out the multiples of each prime up to the square root of the end.',
  ],
  faq: [
    { q: 'Is 1 a prime number?', a: 'No. A prime must have exactly two positive divisors, 1 and itself, and 1 has only one. Leaving 1 out also keeps every whole number’s prime factorization unique.' },
    { q: 'Is 2 the only even prime?', a: 'Yes. Every other even number is divisible by 2, so it has a divisor besides 1 and itself.' },
    { q: 'How many primes are there below 1,000?', a: 'There are 168 primes below 1,000 and 78,498 below 1,000,000. Use the range mode to count primes between any two numbers.' },
    { q: 'What is the millionth prime?', a: 'The 1,000,000th prime is 15,485,863.' },
  ],
  guide: 'A prime number is a whole number greater than 1 that can only be divided evenly by 1 and by itself. The first primes are 2, 3, 5, 7, 11 and 13. A number with any other divisor, such as 15 = 3 × 5, is composite, and 1 is neither prime nor composite.\n\nTo check whether N is prime, this calculator first tries dividing by small primes, which instantly catches most composite numbers and shows a factor. Bigger numbers go through the Miller–Rabin test, a fast check based on powers of whole numbers. With the 13 prime bases from 2 to 41 it gives a certain answer for every number below about 3.3 × 10²⁴, and you can enter numbers of up to 100 digits. It also gives the next prime above N and the previous prime below it, which is handy for hash table sizes, puzzles and number theory homework.\n\nThe range mode uses the sieve of Eratosthenes: write down the numbers, then cross out the multiples of 2, 3, 5 and every later prime up to the square root of the largest number. What is left is prime. The calculator counts every prime in the range and lists the first 500.\n\nThe nth-prime mode counts through the sieve to give, for example, the 100th prime (541), the 10,000th (104,729) or the 1,000,000th (15,485,863). Primes thin out slowly as numbers grow: about one number in 7 is prime near 1,000, and about one in 14 near 1,000,000.',
};

const MODES = [
  { value: 'check', label: 'Is N prime? (with next and previous prime)' },
  { value: 'range', label: 'Primes between two numbers' },
  { value: 'nth', label: 'Find the nth prime' },
];
export const INPUTS = [
  { id: 'mode', label: 'What do you want to do?', type: 'select', default: 'check', options: MODES, main: true },
  { id: 'n', label: 'Number N (for “Is N prime?”)', type: 'text', default: '97', placeholder: 'e.g. 97 or 1000003' },
  { id: 'from', label: 'Range from', type: 'text', default: '1', placeholder: 'e.g. 1' },
  { id: 'to', label: 'Range to', type: 'text', default: '100', placeholder: 'e.g. 100' },
  { id: 'k', label: 'n (for the nth prime)', type: 'text', default: '100', placeholder: 'e.g. 100 (up to 1,000,000)' },
];

export function calculate(v) {
  const mode = MODES.some((m) => m.value === v.mode) ? v.mode : 'check';
  if (mode === 'range') return range(v);
  if (mode === 'nth') return nth(v);
  return check(v);
}

function check(v) {
  const r = readInt(v.n, 'N');
  if (r.miss) return DASH('Is it prime?', 'Enter a whole number N to check.');
  if (r.err) return DASH('Is it prime?', r.err);
  const N = r.v; const Ns = group(N);
  const res = isPrime(N);
  const lines = []; const notes = []; const steps = [];
  let verdict; let headline;
  if (N < 2n) {
    verdict = `${Ns} is not prime: primes are whole numbers greater than 1.`;
    headline = 'No';
    lines.push(txt('prime', 'Prime?', N === 1n ? 'No (1 is neither prime nor composite)' : N === 0n ? 'No (0 is divisible by every number)' : 'No (negative numbers are not prime)'));
  } else if (res.prime) {
    headline = res.proven ? 'Yes' : 'Yes (probable prime)';
    verdict = `${Ns} is ${res.proven ? '' : 'very probably '}a prime number.`;
    lines.push(txt('prime', 'Prime?', res.proven ? 'Yes' : 'Yes, a probable prime'));
    if (!res.proven) notes.push('Above 3,317,044,064,679,887,385,961,981 the Miller–Rabin test cannot prove primality. This number passed 25 rounds, so it is almost certainly prime, but that is not a proof.');
    steps.push(N < 100000000n ? ['Trial division', `No prime up to √${Ns} ≈ ${group(BigInt(Math.floor(Math.sqrt(Number(N)))))} divides ${Ns}`] : ['Miller–Rabin', `Passed with bases ${res.proven ? '2, 3, 5, …, 41 (deterministic below 3.3 × 10²⁴)' : '2, 3, 5, …, 97'}`]);
  } else {
    headline = 'No';
    if (res.factor) {
      const f = res.factor; const q = N / f;
      verdict = `${Ns} is not prime: it equals ${group(f)} × ${group(q)}.`;
      lines.push(txt('prime', 'Prime?', 'No, it is composite'), txt('factor', 'Smallest prime factor', group(f)), txt('split', 'Factor pair', `${group(f)} × ${group(q)}`));
      steps.push(['Trial division', `${Ns} ÷ ${group(f)} = ${group(q)} exactly`]);
    } else {
      verdict = `${Ns} is not prime (it has no factor below 10,000; the Miller–Rabin test proves it is composite).`;
      lines.push(txt('prime', 'Prime?', 'No, it is composite'), txt('factor', 'Smallest prime factor', 'Larger than 10,000'));
      steps.push(['Trial division', 'No factor up to 10,000'], ['Miller–Rabin', 'A base shows the number is composite']);
    }
  }
  const np = nextPrime(N); const pp = prevPrime(N);
  lines.push(txt('next', 'Next prime', group(np)), txt('prev', 'Previous prime', pp === null ? 'None (no prime below 2)' : group(pp)));
  if (N >= 2n && N <= 20000000n) { const s = sieve(Number(N)); let c = 0; for (let i = 2; i <= Number(N); i++) if (!s[i]) c++; lines.push(txt('count', 'Primes up to N', group(c))); if (res.prime) lines.push(txt('index', 'Position', `The ${ord(BigInt(c))} prime`)); }
  const amt = Number(N);
  return { headline: { label: `Is ${Ns} prime?`, amount: Number.isFinite(amt) ? amt : 0, display: { text: headline } }, gross: null, lines,
    summary: `${verdict} The next prime is ${group(np)}${pp === null ? '' : ` and the previous prime is ${group(pp)}`}.`, notes,
    table: steps.length ? { title: 'Steps', columns: ['Step', 'Working'], rows: steps } : undefined };
}

function range(v) {
  const A = readInt(v.from, 'Range from'); const B = readInt(v.to, 'Range to');
  if (A.miss || B.miss) return DASH('Primes in range', 'Enter both ends of the range.');
  for (const r of [A, B]) if (r.err) return DASH('Primes in range', r.err);
  let a = A.v; let b = B.v; const notes = [];
  if (b < a) { [a, b] = [b, a]; notes.push('The two ends were swapped so the range runs from the smaller to the larger.'); }
  if (b > BigInt(RANGE_MAX)) return DASH('Primes in range', 'The end of the range can be at most 1,000,000,000,000. Use “Is N prime?” for single larger numbers.');
  if (b - a + 1n > BigInt(RANGE_WIDTH)) return DASH('Primes in range', `The range can cover at most ${group(RANGE_WIDTH)} numbers; narrow it down.`);
  const r = primesInRange(Number(a), Number(b));
  const label = `Primes from ${group(a)} to ${group(b)}`;
  const lines = [txt('count', 'Number of primes', group(r.count))];
  if (r.count) { lines.push(txt('first', 'Smallest', group(r.list[0])), txt('last', 'Largest', group(r.last))); lines.push(txt('list', r.count > LIST_CAP ? `First ${LIST_CAP} primes` : 'Primes', r.list.map(group).join(', '))); }
  if (r.count > LIST_CAP) notes.push(`Only the first ${LIST_CAP} of the ${group(r.count)} primes are listed; all of them are counted.`);
  return { headline: { label, amount: r.count, display: { text: group(r.count) } }, gross: null, lines,
    summary: r.count ? `There ${r.count === 1 ? 'is 1 prime' : `are ${group(r.count)} primes`} from ${group(a)} to ${group(b)}${r.count > 1 ? `, from ${group(r.list[0])} up to ${group(r.last)}` : ''}.` : `There are no primes from ${group(a)} to ${group(b)}.`, notes };
}

function nth(v) {
  const K = readInt(v.k, 'n');
  if (K.miss) return DASH('nth prime', 'Enter n, the position of the prime you want (1 for the first prime, 2).');
  if (K.err) return DASH('nth prime', K.err);
  if (K.v < 1n) return DASH('nth prime', 'n must be 1 or more: the 1st prime is 2.');
  if (K.v > BigInt(MAX_NTH)) return DASH('nth prime', `n can be at most ${group(MAX_NTH)} (the millionth prime is 15,485,863).`);
  const k = Number(K.v); const p = nthPrime(k);
  return { headline: { label: `The ${ord(K.v)} prime`, amount: p, display: { text: group(p) } }, gross: null,
    lines: [txt('p', `${ord(K.v)} prime`, group(p)), txt('next', 'Next prime', group(nextPrime(BigInt(p)))), ...(k > 1 ? [txt('prev', 'Previous prime', group(prevPrime(BigInt(p))))] : [])],
    summary: `The ${ord(K.v)} prime number is ${group(p)}.`, notes: [] };
}
