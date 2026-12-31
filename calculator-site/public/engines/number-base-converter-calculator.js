// Number base converter: converts a number between any two bases from 2 to 36, including a fractional part to N digits,
// with the repeating block marked. Exact (BigInt fractions). Steps: repeated division for the whole part and repeated
// multiplication for the fractional part. Pure ES module, no imports.

const DIG = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const MAX_LEN = 1000, MAX_PLACES = 1000, CYCLE_CAP = 100000, INT_ROWS = 30, FRAC_ROWS = 29;
const gcd = (a, b) => { while (b) { [a, b] = [b, a % b]; } return a; };
const NAMES = { 2: 'binary', 8: 'octal', 10: 'decimal', 12: 'duodecimal', 16: 'hexadecimal', 36: 'base 36' };
const bname = (b) => (NAMES[b] ? `base ${b} (${NAMES[b]})` : `base ${b}`).replace('base 36 (base 36)', 'base 36');

// Parse "[-]int.frac" in base b: { neg, int: BigInt, num, den } with fraction num/den in lowest terms, or { error }.
function readNum(x, b) {
  const raw = String(x ?? '').trim();
  if (!raw) return { error: 'Enter the number to convert.' };
  let s = raw.replace(/[\s_]/g, '').toUpperCase();
  let neg = false;
  if (s[0] === '-' || s[0] === '+') { neg = s[0] === '-'; s = s.slice(1); }
  const parts = s.split('.');
  if (parts.length > 2 || (parts[0] + (parts[1] || '')) === '') return { error: `"${raw.slice(0, 24)}" is not a number. Use digits and at most one decimal point${s.includes(',') ? ' (use a point, not a comma)' : ''}.` };
  const [ip, fp = ''] = parts;
  if (ip.length + fp.length > MAX_LEN) return { error: `The number can have at most ${MAX_LEN} digits.` };
  const ok = DIG.slice(0, b);
  const bad = [...(ip + fp)].find((c) => !ok.includes(c));
  if (bad !== undefined) return { error: `"${bad}" is not a digit in base ${b}. Base ${b} uses ${b <= 10 ? `0 to ${b - 1}` : `0 to 9 and A to ${DIG[b - 1]}`}${bad === ',' ? ' (use a point, not a comma, for the fractional part)' : ''}.` };
  const B = BigInt(b);
  let I = 0n; for (const c of ip) I = I * B + BigInt(DIG.indexOf(c));
  let F = 0n; for (const c of fp) F = F * B + BigInt(DIG.indexOf(c));
  let den = B ** BigInt(fp.length);
  const g = gcd(F, den) || 1n;
  return { neg, int: I, num: F / g, den: den / g, digits: ip.length + fp.length };
}
// Fraction num/den (< 1) to base b: up to `need` digits, stopping early if it ends; finds a repeat within CYCLE_CAP.
function fracDigits(num, den, b, need) {
  const B = BigInt(b), out = [], seen = new Map(); let pos = 0, cycleStart = -1, cycleEnd = -1, ended = false;
  for (;;) {
    if (num === 0n) { ended = true; break; }
    if (cycleStart < 0) { if (seen.has(num)) { cycleStart = seen.get(num); cycleEnd = pos; } else if (seen.size < CYCLE_CAP) seen.set(num, pos); }
    if (pos >= need && (cycleStart >= 0 || seen.size >= CYCLE_CAP)) break;
    const t = num * B; out.push(Number(t / den)); num = t % den; pos++;
  }
  return { out, ended, cycleStart, cycleEnd };
}
const approx = (num, den) => { const s = ((num * 10n ** 12n) / den).toString().padStart(13, '0'); const t = `${s.slice(0, -12)}.${s.slice(-12)}`.replace(/\.?0+$/, ''); return (num * 10n ** 12n) % den === 0n ? t : `≈${t}`; };

// Convert a parsed value to base b with N places: { exact, rounded, truncated, repeating, tooLong }
function convert(p, b, N) {
  const sign = p.neg && (p.int !== 0n || p.num !== 0n) ? '-' : '';
  const B = BigInt(b);
  const intStr = p.int.toString(b).toUpperCase();
  const f = fracDigits(p.num, p.den, b, N);
  const digs = f.out.map((d) => DIG[d]).join('');
  const truncated = sign + intStr + (N ? '.' + digs.slice(0, N).padEnd(N, '0') : '');
  // Rounded to N places, half up on the size
  const scale = B ** BigInt(N);
  let R = (2n * p.num * scale + p.den) / (2n * p.den), I = p.int;
  if (R >= scale) { R -= scale; I += 1n; }
  const rTxt = I.toString(b).toUpperCase() + (N ? '.' + R.toString(b).toUpperCase().padStart(N, '0') : '');
  const rounded = (I === 0n && R === 0n ? '' : sign) + rTxt;
  let exact = null, repeating = false;
  if (f.ended) exact = sign + intStr + (digs ? '.' + digs : '');
  else if (f.cycleStart >= 0) { exact = sign + intStr + '.' + digs.slice(0, f.cycleStart) + '(' + digs.slice(f.cycleStart, f.cycleEnd) + ')'; repeating = true; }
  return { exact, rounded, truncated, repeating, ended: f.ended, cycleLen: f.cycleStart >= 0 ? f.cycleEnd - f.cycleStart : 0, fracLen: digs.length };
}

export const META = {
  id: 'number-base-converter-calculator',
  category: 'math',
  title: 'Number Base Converter (Base 2 to 36, with Fractions)',
  short: 'Base converter',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'Convert numbers between any bases from 2 to 36 (binary, octal, decimal, hex and more), including fractional parts to N digits, with steps.',
  checked: '2026-12-31',
  sources: [
    { label: 'Chortle (CCSU) Assembly Tutorial: converting 0.625 to binary by repeated doubling (0.101)', url: 'https://chortle.ccsu.edu/AssemblyTutorial/Chapter-29/ass29_13.html' },
    { label: 'Chortle (CCSU) Assembly Tutorial: 0.1 in binary never ends (0.000110011...)', url: 'https://chortle.ccsu.edu/AssemblyTutorial/Chapter-29/ass29_15.html' },
    { label: 'Wikipedia: Base36 (digits 0-9 and A-Z; 2147483647 = ZIK0ZJ, 9223372036854775807 = 1Y2P0IJ32E8E7)', url: 'https://en.wikipedia.org/wiki/Base36' },
  ],
  assumptions: [
    'Digits above 9 are the letters A to Z (A = 10 ... Z = 35); upper or lower case is accepted.',
    'The fractional part is converted exactly; when it does not end within the places you choose, the answer is rounded (half up) and the long-division style digits and the repeating block are also shown.',
    `Up to ${MAX_LEN} digits in, ${MAX_PLACES} fractional digits out; repeating blocks are found when they are up to ${CYCLE_CAP.toLocaleString('en-US')} digits long.`,
  ],
  method: [
    'Read the number in the starting base: each digit times its place value (base^position, with negative positions after the point).',
    'Whole part: divide by the new base again and again; the remainders, read from the last to the first, are the new digits.',
    'Fractional part: multiply by the new base again and again; the whole-number part of each product is the next digit after the point.',
    'If the fractional part repeats a value it had before, the digits repeat from there; that block is shown in brackets.',
  ],
  faq: [
    { q: 'How do I convert a fraction to binary?', a: 'Multiply the fractional part by 2 and write down the whole-number part each time. 0.625 × 2 = 1.25 (1), 0.25 × 2 = 0.5 (0), 0.5 × 2 = 1 (1), so 0.625 = 0.101 in binary.' },
    { q: 'Why does 0.1 never end in binary?', a: 'A fraction ends in a base only if its denominator, in lowest terms, has no prime factors other than those of the base. 0.1 = 1/10 and 10 has the factor 5, which 2 lacks, so in binary it repeats forever: 0.0(0011).' },
    { q: 'What digits do bases above 10 use?', a: 'Letters stand for the values above 9: A = 10, B = 11 and so on up to Z = 35 in base 36. Hexadecimal (base 16) uses 0-9 and A-F.' },
    { q: 'Can I convert negative numbers?', a: 'Yes. Put a minus sign in front; the size is converted and the sign is kept. For the fixed-width forms computers use, see the binary or hex calculator\'s two\'s complement line.' },
  ],
  guide: 'A number base, or radix, is how many different digits a counting system uses. Decimal is base 10, binary is base 2, octal is base 8 and hexadecimal is base 16. Bases above 10 borrow letters for the extra digits, so base 36 uses 0 to 9 and then A to Z. Type a number, choose the base it is written in and the base you want, and the converter gives the answer, the value in decimal and the working.\n\nThe whole-number part is converted by repeated division. Divide by the new base, keep the remainder as a digit, and repeat with the quotient until it reaches 0; the remainders read from the bottom up are the answer. For example 2147483647 becomes ZIK0ZJ in base 36.\n\nA fractional part is converted by repeated multiplication. Multiply by the new base and the whole-number part of the product is the next digit; keep the fractional part and repeat. Converting 0.625 to binary gives 1, 0 and 1, so 0.625 = 0.101. Many fractions never finish in a new base. One tenth in binary is 0.000110011..., where 0011 repeats forever. The converter finds such repeating blocks and shows them in brackets, gives the answer rounded to the number of places you choose, and also shows the digits cut off without rounding.\n\nEverything is worked with exact whole-number arithmetic, so long inputs are converted without rounding errors.',
};

export const INPUTS = [
  { id: 'n', label: 'Number', type: 'text', default: '255.625', placeholder: 'e.g. 255.625', main: true, help: 'Digits 0-9 and A-Z, an optional point and minus sign' },
  { id: 'from', label: 'From base (2-36)', type: 'number', default: 10, min: 2, max: 36, step: 1 },
  { id: 'to', label: 'To base (2-36)', type: 'number', default: 2, min: 2, max: 36, step: 1 },
  { id: 'places', label: 'Fractional digits (when it does not end)', type: 'number', default: 20, min: 0, max: MAX_PLACES, step: 1, advanced: true },
];

const fail = (summary) => ({ headline: { label: 'Converted number', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary, notes: [] });
const baseOf = (x) => { const n = Number(x); return Number.isInteger(n) && n >= 2 && n <= 36 ? n : null; };

export function calculate(v) {
  const from = baseOf(v.from), to = baseOf(v.to);
  if (!from || !to) return fail('Each base must be a whole number from 2 to 36.');
  let N = v.places === '' || v.places === undefined || v.places === null ? 20 : Math.round(Number(v.places));
  if (!Number.isFinite(N)) N = 20; N = Math.max(0, Math.min(MAX_PLACES, N));
  const p = readNum(v.n, from);
  if (p.error) return fail(p.error);
  const notes = [];
  const c = convert(p, to, N);
  const shortEnough = (s) => s && s.length <= 300;
  const exactShown = shortEnough(c.exact) ? c.exact : null;
  const finiteWithin = c.ended && c.fracLen <= N;
  const head = finiteWithin ? c.exact : exactShown && c.repeating && c.exact.length <= 60 ? c.exact : `≈ ${c.rounded}`;
  if (c.repeating && !exactShown) notes.push(`The fractional part repeats in a block of ${c.cycleLen.toLocaleString('en-US')} digits, too long to show.`);
  if (!c.ended && !c.repeating) notes.push(`No repeating block was found within ${CYCLE_CAP.toLocaleString('en-US')} digits.`);
  if (c.ended && c.fracLen > N) notes.push(`The exact answer has ${c.fracLen} digits after the point; it is rounded to ${N}.`);
  if (p.neg) notes.push('The number is negative: its size is converted and the minus sign kept.');
  const dec = from === 10 || to === 10 ? null : convert(p, 10, N);
  const lines = [
    { id: 'result', label: `In ${bname(to)}`, amount: 0, kind: 'info', text: finiteWithin ? c.exact : c.rounded },
    ...(exactShown && !finiteWithin ? [{ id: 'exact', label: c.repeating ? 'Exact (repeating block in brackets)' : 'Exact', amount: 0, kind: 'info', text: exactShown }] : []),
    ...(!finiteWithin ? [{ id: 'truncated', label: `Cut off at ${N} digits (not rounded)`, amount: 0, kind: 'info', text: c.truncated }] : []),
    ...(dec ? [{ id: 'decimal', label: 'Value in decimal', amount: 0, kind: 'info', text: dec.ended && dec.fracLen <= N ? dec.exact : (shortEnough(dec.exact) && dec.exact.length <= 80 ? dec.exact : `≈ ${dec.rounded}`) }] : []),
  ];
  // Steps
  const B = BigInt(to), rows = [];
  let x = p.int, k = 0;
  if (x === 0n) rows.push(['Whole part', `0 ÷ ${to}`, '0', '0']);
  while (x > 0n) { const q = x / B, r = x % B; k++; if (k <= INT_ROWS) rows.push([k === 1 ? 'Whole part' : '', `${x} ÷ ${to}`, `${q}`, `${r}${r > 9n ? ' (' + DIG[Number(r)] + ')' : ''}`]); x = q; }
  if (k > INT_ROWS) notes.push(`The whole part takes ${k} divisions; the table shows the first ${INT_ROWS}.`);
  if (p.num !== 0n) {
    let num = p.num, j = 0;
    while (num !== 0n && j < Math.min(FRAC_ROWS, Math.max(N, 1))) { const t = num * B; const d = t / p.den; rows.push([j === 0 ? 'Fraction part' : '', `${approx(num, p.den)} × ${to}`, `${approx(t, p.den)}`, `${d}${d > 9n ? ' (' + DIG[Number(d)] + ')' : ''}`]); num = t % p.den; j++; }
    if (num !== 0n) rows.push(['', 'and so on', '', '']);
  }
  const src = String(v.n).trim();
  return {
    headline: { label: `${src.length > 40 ? src.slice(0, 37) + '...' : src} (base ${from}) in base ${to}`, amount: 0, display: { text: head } },
    gross: null,
    lines,
    summary: `${src.length > 80 ? src.slice(0, 77) + '...' : src} in ${bname(from)} is ${head.length > 200 ? head.slice(0, 197) + '...' : head} in ${bname(to)}${dec && lines.find((l) => l.id === 'decimal').text.length < 60 ? `, which is ${lines.find((l) => l.id === 'decimal').text} in decimal` : ''}.`,
    notes,
    table: { title: 'Working (remainders read bottom up; fraction digits read top down)', columns: ['Part', 'Step', 'Result', 'Digit'], rows },
  };
}
