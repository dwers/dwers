// Binary Calculator: add, subtract, multiply and divide binary numbers, and convert binary <-> decimal, exactly for any size
// (BigInt). Shows the decimal working, the place-value or repeated-division steps for conversions and a two's
// complement form of the result. Pure ES module, no imports.

const BASE = 2, BASE_N = 2n, NAME = 'binary', PREFIX = '0b';
const MAX_LEN = 2000, MAX_DEC = 600, MAX_ROWS = 60;
const babs = (x) => (x < 0n ? -x : x);
const grp = (s) => { const t = String(s); const neg = t.startsWith('-'); const d = neg ? t.slice(1) : t; return d.length > 18 ? t : (neg ? '-' : '') + d.replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
const inBase = (n, b = BASE) => (n < 0n ? '-' : '') + babs(n).toString(b).toUpperCase();
const DIGITS = '0123456789ABCDEF'.slice(0, BASE);

// Read a binary number: optional sign, optional 0b prefix, spaces or underscores allowed between digits.
function readBase(x, label) {
  const raw = String(x ?? '').trim();
  if (!raw) return { error: `Enter the ${label}.` };
  let s = raw.replace(/[\s_]/g, '').toUpperCase();
  let neg = false;
  if (s[0] === '-' || s[0] === '+') { neg = s[0] === '-'; s = s.slice(1); }
  if (s.startsWith(PREFIX.toUpperCase())) s = s.slice(PREFIX.length);
  if (!s) return { error: `The ${label} has no digits.` };
  if (s.length > MAX_LEN) return { error: `The ${label} can have at most ${MAX_LEN} digits.` };
  const bad = [...s].find((c) => !DIGITS.includes(c));
  if (bad !== undefined) return { error: `"${raw.slice(0, 24)}" is not a ${NAME} number: ${NAME} uses only the digits ${BASE === 2 ? '0 and 1' : '0-9 and A-F'}${bad === '.' ? ' (whole numbers only)' : ''}.` };
  let n = 0n; for (const c of s) n = n * BASE_N + BigInt(DIGITS.indexOf(c));
  return { n: neg ? -n : n, digits: s };
}
function readDecInt(x, label) {
  const raw = String(x ?? '').trim();
  if (!raw) return { error: `Enter the ${label}.` };
  const s = raw.replace(/[\s,_]/g, '');
  if (!/^[+-]?\d+$/.test(s)) return { error: `"${raw.slice(0, 24)}" is not a whole decimal number. Use digits 0-9 only (whole numbers).` };
  if (s.replace(/^[+-]/, '').length > MAX_DEC) return { error: `The ${label} can have at most ${MAX_DEC} digits.` };
  return { n: BigInt(s) };
}
// N-bit two's complement pattern of n, or null if it does not fit.
function twos(n, bits) {
  const B = BigInt(bits), lim = 1n << (B - 1n);
  if (n < -lim || n >= lim) return null;
  const u = n < 0n ? (1n << B) + n : n;
  return { bin: u.toString(2).padStart(bits, '0').replace(/(.{4})(?=.)/g, '$1 '), hex: u.toString(16).toUpperCase().padStart(bits / 4, '0') };
}

export const META = {
  id: 'binary-calculator',
  category: 'math',
  title: 'Binary Calculator (Add, Subtract, Multiply, Divide, Convert)',
  short: 'Binary',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'Add, subtract, multiply and divide binary numbers, convert binary to decimal and back, and see the result in hex and two\'s complement.',
  checked: '2026-12-31',
  sources: [
    {
      "label": "Calculator.net: Binary Calculator (worked addition, multiplication, division and conversion examples)",
      "url": "https://www.calculator.net/binary-calculator.html"
    },
    {
      "label": "Wikipedia: Two's complement (invert and add one; N-bit range; 8-bit table)",
      "url": "https://en.wikipedia.org/wiki/Two%27s_complement"
    }
  ],
  assumptions: [
    'Whole numbers only; a minus sign in front makes a number negative (signed magnitude), and the result is shown the same way.',
    'Division gives a whole-number quotient and a remainder (truncated division: the remainder has the sign of the first number).',
    'The two\'s complement line shows how the result is stored in a fixed number of bits (8, 16, 32 or 64), as computers do; if the result does not fit, it says so.',
    `Numbers can have up to ${MAX_LEN} binary digits (or ${MAX_DEC} decimal digits when converting from decimal); arithmetic is exact.`,
  ],
  method: [
    "Each binary number is read digit by digit: value = value × 2 + digit.",
    "The sum, difference, product or quotient is worked exactly and written back in base 2, with the decimal values shown as a check.",
    "Binary to decimal: add each digit times its place value 2^position (1, 2, 4, 8, 16, ...).",
    "Decimal to binary: divide by 2 again and again; the remainders read from the last to the first are the binary digits.",
    "Two's complement in N bits: a negative number −x is stored as 2^N − x, the same as flipping every bit of x and adding 1."
  ],
  faq: [
    {
      "q": "How do I add binary numbers?",
      "a": "Add column by column from the right: 0 + 0 = 0, 0 + 1 = 1, 1 + 1 = 10 (write 0, carry 1) and 1 + 1 + 1 = 11 (write 1, carry 1). For example 10111 + 1101 = 100100, which is 23 + 13 = 36."
    },
    {
      "q": "How do I convert binary to decimal?",
      "a": "Multiply each digit by its place value and add. 10111 = 1×16 + 0×8 + 1×4 + 1×2 + 1×1 = 23."
    },
    {
      "q": "What is two's complement?",
      "a": "It is how computers store negative whole numbers in a fixed number of bits. To get −x, write x in binary, flip every bit and add 1. In 8 bits, −5 is 1111 1011 and the range is −128 to 127."
    },
    {
      "q": "What happens when I divide?",
      "a": "You get a whole-number quotient and a remainder, both in binary. 10101 ÷ 11 = 111 with remainder 0, that is 21 ÷ 3 = 7."
    }
  ],
  guide: 'Binary is base 2: it uses only the digits 0 and 1, and each place is worth twice the place to its right (1, 2, 4, 8, 16 and so on). Computers store every number this way. Type two binary numbers and choose add, subtract, multiply or divide, or pick a conversion to turn binary into decimal or decimal into binary. Spaces and a 0b prefix are ignored, so 1011 0110 and 0b10110110 are read the same.\n\nArithmetic works as it does in decimal, only with smaller tables. In addition 1 + 1 makes 10, so you write 0 and carry 1. In subtraction you borrow 2 instead of 10. Multiplication is shifting and adding: 10111 × 11 is 10111 + 101110 = 1000101. Division gives a whole-number quotient and a remainder. The working table shows each number in binary and decimal so you can check the answer.\n\nFor conversions the table shows the steps. Binary to decimal lists each digit times its place value. Decimal to binary divides by 2 again and again and reads the remainders from the bottom up, so 18 gives remainders 0, 1, 0, 0, 1 and the answer 10010.\n\nNegative numbers can be typed with a minus sign. The result is also shown in two\'s complement, the form a computer uses for signed integers, in 8, 16, 32 or 64 bits. In 8 bits the range is −128 to 127, and −1 is 1111 1111. If the result is too big for the chosen size, the calculator says so. Results also appear in hexadecimal, a compact way of writing binary in groups of four bits.',
};

export const INPUTS = [
  { id: 'a', label: 'First number (binary; decimal when converting from decimal)', type: 'text', default: '10111', placeholder: 'e.g. 10111', main: true },
  { id: 'op', label: 'Operation', type: 'select', default: 'add', options: [
    { value: 'add', label: 'Add (+)' }, { value: 'sub', label: 'Subtract (−)' }, { value: 'mul', label: 'Multiply (×)' }, { value: 'div', label: 'Divide (÷)' },
    { value: 'to-dec', label: 'Convert binary to decimal' }, { value: 'from-dec', label: 'Convert decimal to binary' },
  ] },
  { id: 'b', label: 'Second number (binary)', type: 'text', default: '1101', placeholder: 'e.g. 1101', help: 'Not needed for conversions' },
  { id: 'bits', label: "Bits for two's complement", type: 'select', default: '16', options: [{ value: '8', label: '8-bit' }, { value: '16', label: '16-bit' }, { value: '32', label: '32-bit' }, { value: '64', label: '64-bit' }], advanced: true },
];

const fail = (summary) => ({ headline: { label: 'Result', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary, notes: [] });
const OPS = { add: '+', sub: '-', mul: '×', div: '÷' };

function valueLines(id, label, n) {
  const out = [{ id, label: `${label} (${NAME})`, amount: 0, kind: 'info', text: inBase(n) }, { id: id + '_dec', label: `${label} (decimal)`, amount: 0, kind: 'info', text: grp(n.toString()) }];
  out.push(BASE === 2 ? { id: id + '_hex', label: `${label} (hex)`, amount: 0, kind: 'info', text: inBase(n, 16) } : { id: id + '_bin', label: `${label} (binary)`, amount: 0, kind: 'info', text: inBase(n, 2) });
  return out;
}
function twosLines(n, bits, notes) {
  const t = twos(n, bits);
  if (!t) { notes.push(`${n.toString()} does not fit in ${bits}-bit two's complement (range -${(1n << BigInt(bits - 1)).toString()} to ${((1n << BigInt(bits - 1)) - 1n).toString()}).`); return []; }
  if (n < 0n) notes.push(`Two's complement: write ${babs(n).toString()} in ${bits} bits, flip every bit and add 1.`);
  return [{ id: 'twos', label: `${bits}-bit two's complement`, amount: 0, kind: 'info', text: BASE === 2 ? t.bin : `${t.hex} (binary ${t.bin})` }];
}
// Place-value steps: digit × BASE^position
function placeRows(digits) {
  const rows = []; const L = digits.length;
  for (let i = 0; i < L && rows.length < MAX_ROWS - 1; i++) {
    const c = digits[i], pos = L - 1 - i, d = DIGITS.indexOf(c);
    const pv = BASE_N ** BigInt(pos);
    rows.push([`${c}`, `${BASE}^${pos} = ${pv}`, `${d} × ${pv} = ${BigInt(d) * pv}`]);
  }
  return rows;
}
function divRows(n) {
  const rows = []; let x = babs(n), total = 0;
  if (x === 0n) return { rows: [['0', '0', '0']], total: 1 };
  while (x > 0n) { const q = x / BASE_N, r = x % BASE_N; total++; if (rows.length < MAX_ROWS - 1) rows.push([`${x} ÷ ${BASE}`, `${q}`, `${r}${BASE > 10 && r > 9n ? ' (' + DIGITS[Number(r)] + ')' : ''}`]); x = q; }
  return { rows, total };
}

export function calculate(v) {
  const op = ['add', 'sub', 'mul', 'div', 'to-dec', 'from-dec'].includes(v.op) ? v.op : 'add';
  const bits = [8, 16, 32, 64].includes(Number(v.bits)) ? Number(v.bits) : 16;
  const notes = [];
  if (op === 'from-dec') {
    const a = readDecInt(v.a, 'decimal number'); if (a.error) return fail(a.error);
    const n = a.n, { rows, total } = divRows(n);
    if (total > rows.length) notes.push(`The conversion takes ${total} divisions; the table shows the first ${rows.length}.`);
    if (n < 0n) notes.push('The number is negative, so its size is converted and a minus sign put in front.');
    rows.push(['Read the remainders from the bottom up', '', inBase(babs(n))]);
    return {
      headline: { label: `${grp(n.toString())} in ${NAME}`, amount: 0, display: { text: inBase(n) } },
      gross: null,
      lines: [...valueLines('result', 'Result', n).filter((l) => l.id !== 'result_dec'), { id: 'digits', label: `${NAME[0].toUpperCase() + NAME.slice(1)} digits`, amount: babs(n).toString(BASE).length, kind: 'info', unit: 'digits' }, ...twosLines(n, bits, notes)],
      summary: `${grp(n.toString())} in decimal is ${inBase(n)} in ${NAME}.`,
      notes,
      table: { title: `Repeated division by ${BASE}`, columns: ['Divide', 'Quotient', 'Remainder (digit)'], rows },
    };
  }
  const a = readBase(v.a, `first ${NAME} number`); if (a.error) return fail(a.error);
  if (op === 'to-dec') {
    const rows = placeRows(a.digits);
    if (a.digits.length > rows.length) notes.push(`The number has ${a.digits.length} digits; the table shows the first ${rows.length} place values.`);
    rows.push(['Total', '', `${a.n < 0n ? '-' : ''}${babs(a.n).toString()}`]);
    if (a.n < 0n) notes.push('The minus sign is kept in front of the decimal value.');
    return {
      headline: { label: `${inBase(a.n)} in decimal`, amount: 0, display: { text: grp(a.n.toString()) } },
      gross: null,
      lines: [...valueLines('result', 'Value', a.n).filter((l) => l.id !== 'result'), ...twosLines(a.n, bits, notes)],
      summary: `${inBase(a.n)} in ${NAME} is ${grp(a.n.toString())} in decimal.`,
      notes,
      table: { title: 'Place values', columns: ['Digit', 'Place value', 'Digit × place value'], rows },
    };
  }
  const b = readBase(v.b, `second ${NAME} number`); if (b.error) return fail(b.error);
  const A = a.n, B = b.n;
  let res, q, r;
  if (op === 'div') {
    if (B === 0n) return fail('You cannot divide by 0. Enter a second number other than 0.');
    q = A / B; r = A % B; res = q;
  } else res = op === 'add' ? A + B : op === 'sub' ? A - B : A * B;
  const expr = `${inBase(A)} ${OPS[op]} ${inBase(B)}`;
  const decExpr = `${A} ${OPS[op]} ${B < 0n ? '(' + B + ')' : B}`;
  const rows = [
    ['First number', inBase(A), A.toString()],
    ['Second number', inBase(B), B.toString()],
    [op === 'div' ? 'Quotient' : 'Result', inBase(res), `${decExpr} = ${res}`],
  ];
  if (op === 'div') rows.push(['Remainder', inBase(r), `${A} - ${q} × ${B < 0n ? '(' + B + ')' : B} = ${r}`]);
  const lines = op === 'div'
    ? [...valueLines('result', 'Quotient', q), { id: 'remainder', label: `Remainder (${NAME})`, amount: 0, kind: 'info', text: inBase(r) }, { id: 'remainder_dec', label: 'Remainder (decimal)', amount: 0, kind: 'info', text: grp(r.toString()) }]
    : valueLines('result', 'Result', res);
  lines.push(...twosLines(res, bits, notes));
  const head = op === 'div' ? (r === 0n ? inBase(q) : `${inBase(q)} R ${inBase(r)}`) : inBase(res);
  const tooLong = (s) => (s.length > 300 ? s.slice(0, 297) + '...' : s);
  return {
    headline: { label: tooLong(expr), amount: 0, display: { text: head } },
    gross: null,
    lines,
    summary: tooLong(`${expr} = ${head} in ${NAME} (${decExpr} = ${op === 'div' ? `${q}${r === 0n ? '' : ' remainder ' + r}` : res} in decimal).`),
    notes,
    table: { title: 'Working (checked in decimal)', columns: ['Step', NAME[0].toUpperCase() + NAME.slice(1), 'Decimal'], rows },
  };
}
