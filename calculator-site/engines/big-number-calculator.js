// Big number calculator: add, subtract, multiply, divide (to N decimal places), power, modulo and square root for numbers
// with hundreds of digits, decimals or E-notation. Exact BigInt arithmetic on m × 10^e; only division, square roots and
// negative powers are rounded (half up, to the places chosen). Pure ES module, no imports.

const MAX_DIGITS = 1000, MAX_EXP = 10000, MAX_PLACES = 1000, MAX_OUT = 200000, SHOW = 20000;
const babs = (x) => (x < 0n ? -x : x);
const P10 = (k) => 10n ** BigInt(k);

// Parse "-12.5e3" -> { m, e } meaning m × 10^e, or { error }.
function readBig(x, label) {
  const raw = String(x ?? '').trim();
  if (!raw) return { error: `Enter ${label}.` };
  const s = raw.replace(/[\s,_]/g, '');
  const k = s.match(/^([+-]?)(\d*)(?:\.(\d*))?(?:[eE]([+-]?\d+))?$/);
  if (!k || (k[2] + (k[3] || '')) === '') return { error: `${label[0].toUpperCase() + label.slice(1)} "${raw.slice(0, 24)}" is not a number. Use digits, an optional point and optional E-notation such as 3.5e19.` };
  const ip = k[2] || '', fp = k[3] || '', ex = k[4] ? Number(k[4]) : 0;
  if ((ip + fp).replace(/^0+/, '').length > MAX_DIGITS) return { error: `Each number can have at most ${MAX_DIGITS} digits.` };
  if (!Number.isSafeInteger(ex) || Math.abs(ex) > MAX_EXP) return { error: `The E-notation exponent must be between -${MAX_EXP} and ${MAX_EXP}.` };
  let m = BigInt((ip + fp) || '0'); if (k[1] === '-') m = -m;
  return norm({ m, e: ex - fp.length });
}
function norm(v) { let { m, e } = v; if (m === 0n) return { m: 0n, e: 0 }; while (m % 10n === 0n) { m /= 10n; e++; } return { m, e }; }
const digitsOf = (v) => babs(v.m).toString().length;
// Plain decimal text (null if longer than SHOW characters).
function plain(v) {
  const { m, e } = v; const neg = m < 0n; const d = babs(m).toString();
  const len = e >= 0 ? d.length + e : Math.max(d.length, -e + 1) + 1;
  if (len > SHOW) return null;
  let s;
  if (e >= 0) s = d + '0'.repeat(e);
  else { const p = d.padStart(-e + 1, '0'); s = `${p.slice(0, e)}.${p.slice(e)}`; }
  return (neg ? '-' : '') + s;
}
// Scientific notation with `sig` significant digits (rounded half up).
function sci(v, sig = 15) {
  if (v.m === 0n) return '0';
  const neg = v.m < 0n; let d = babs(v.m).toString(); let exp = v.e + d.length - 1;
  if (d.length > sig) { let r = BigInt(d.slice(0, sig)); if (+d[sig] >= 5) r += 1n; d = r.toString(); if (d.length > sig) { exp += 1; d = d.slice(0, sig); } }
  d = d.replace(/0+$/, '') || '0';
  return `${neg ? '-' : ''}${d[0]}${d.length > 1 ? '.' + d.slice(1) : ''} × 10^${exp}`;
}
const grpPlain = (s) => { const m = s.match(/^(-?)(\d+)(\.\d+)?$/); if (!m || m[2].length > 18) return s; return m[1] + m[2].replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (m[3] || ''); };
// Round num/den (both > 0) to an integer, half up.
const rdiv = (num, den) => (2n * num + den) / (2n * den);
function isqrt(n) {
  if (n < 2n) return n;
  let x = 1n << BigInt(Math.ceil(n.toString(2).length / 2));
  for (;;) { const y = (x + n / x) >> 1n; if (y >= x) return x; x = y; }
}
// a / b to N decimal places: { v, exact }
function divide(a, b, N) {
  const t = a.e - b.e + N;
  const num = t >= 0 ? babs(a.m) * P10(t) : babs(a.m), den = t >= 0 ? babs(b.m) : babs(b.m) * P10(-t);
  const R = rdiv(num, den), neg = (a.m < 0n) !== (b.m < 0n);
  return { v: norm({ m: neg ? -R : R, e: -N }), exact: num % den === 0n };
}

export const META = {
  id: 'big-number-calculator',
  category: 'math',
  title: 'Big Number Calculator (Hundreds of Digits, Exact)',
  short: 'Big numbers',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'Add, subtract, multiply, divide, raise to a power, take the modulo or square root of numbers with hundreds of digits, exactly or to N decimals.',
  checked: '2026-12-31',
  sources: [
    { label: 'Calculator.net: Big Number Calculator (operations offered, precision setting, E-notation input)', url: 'https://www.calculator.net/big-number-calculator.html' },
    { label: 'Wikipedia: Euclidean algorithm (whole-number division with remainder)', url: 'https://en.wikipedia.org/wiki/Euclidean_algorithm' },
  ],
  assumptions: [
    'Addition, subtraction, multiplication, modulo and whole-number powers are exact. Division, square roots and negative powers are rounded half up (a final 5 rounds away from zero, so -3.5 becomes -4) to the number of decimal places you choose.',
    'Modulo gives the remainder after whole-number division, with the sign of the first number (as in most calculators and programming languages); when it is negative, the always-positive mathematical form is also given.',
    `Inputs can have up to ${MAX_DIGITS} digits and use E-notation (e.g. 3.5e19) with exponents up to ±${MAX_EXP}. Powers are limited to results of about ${MAX_OUT.toLocaleString('en-US')} digits; results longer than ${SHOW.toLocaleString('en-US')} characters are shown in scientific notation only.`,
  ],
  method: [
    'Each number is stored exactly as a whole number of any length times a power of 10, so 12.5 is 125 × 10^-1.',
    'Sums, differences and products are worked digit for digit with no rounding.',
    'Division: X ÷ Y is scaled by 10^N, divided as whole numbers and rounded half up, giving N decimal places.',
    'Square root: the whole-number square root of X × 10^(2N) is found by Newton\'s method, then rounded to N places.',
    'Power: X^Y for a whole number Y is X multiplied by itself Y times (by repeated squaring); a negative Y gives 1 ÷ X^|Y|.',
  ],
  faq: [
    { q: 'Why does my normal calculator get big numbers wrong?', a: 'Most calculators and spreadsheets keep only about 15 to 16 significant digits, so 2^64 = 18446744073709551616 shows as 1.84467440737E+19 and the last digits are lost. This calculator keeps every digit.' },
    { q: 'Can I type numbers in scientific notation?', a: 'Yes. Use E-notation: 3.5e19 means 3.5 × 10^19 and 23E-5 means 0.00023.' },
    { q: 'How many decimal places are shown for division?', a: 'As many as you choose, up to 1,000. If the division ends sooner, the exact answer is shown; otherwise the last place is rounded half up.' },
    { q: 'What does modulo mean?', a: 'It is the remainder after whole-number division. 17 mod 5 = 2, because 17 = 3 × 5 + 2. With a negative first number the remainder is negative here (−17 mod 5 = −2); the always-positive form, 3, is shown too.' },
  ],
  guide: 'Ordinary calculators and spreadsheets hold about 15 or 16 significant digits, so they round or switch to scientific notation as soon as numbers get large. This calculator keeps every digit. Type X and Y, which can be whole numbers, decimals or E-notation such as 6.02e23, and choose the operation.\n\nAddition, subtraction and multiplication are always exact, however long the numbers are. Multiplying two 500-digit numbers gives the full 1,000-digit product. Powers with a whole-number exponent are exact too, so 2^1000 shows all 302 of its digits, and 99^99 shows all 198.\n\nDivision and square roots usually do not end, so you choose the number of decimal places, up to 1,000. The answer is rounded half up at the last place, and the calculator tells you whether the result shown is exact or rounded. A negative power such as 2^-10 is worked as 1 ÷ 2^10 = 0.0009765625. The square root of a negative number is written with i, the imaginary unit.\n\nModulo returns the remainder after whole-number division, which is handy for checking divisibility, clock arithmetic and checksums. Results are also given in scientific notation with 15 significant digits, along with the number of digits in the whole part, so you can compare sizes at a glance.',
};

export const INPUTS = [
  { id: 'x', label: 'X', type: 'text', default: '123456789012345678901234567890', placeholder: 'e.g. 123456789012345678901234567890', main: true },
  { id: 'op', label: 'Operation', type: 'select', default: 'mul', options: [
    { value: 'add', label: 'X + Y' }, { value: 'sub', label: 'X − Y' }, { value: 'mul', label: 'X × Y' }, { value: 'div', label: 'X ÷ Y' },
    { value: 'pow', label: 'X ^ Y (power)' }, { value: 'mod', label: 'X mod Y (remainder)' }, { value: 'sqrt', label: '√X (square root, Y not used)' },
  ] },
  { id: 'y', label: 'Y', type: 'text', default: '987654321098765432109876543210', placeholder: 'e.g. 987654321098765432109876543210', help: 'Not needed for square root' },
  { id: 'places', label: 'Decimal places (division, roots)', type: 'number', default: 20, min: 0, max: MAX_PLACES, step: 1 },
];

const fail = (summary) => ({ headline: { label: 'Result', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary, notes: [] });
const OPS = { add: '+', sub: '-', mul: '×', div: '÷', pow: '^', mod: 'mod' };

function result(v, label, notes, extra = []) {
  const p = plain(v);
  const intDigits = v.e >= 0 ? digitsOf(v) + v.e : Math.max(digitsOf(v) + v.e, 1);
  if (p === null) notes.push(`The result has ${intDigits.toLocaleString('en-US')} digits, too many to show in full; it is given in scientific notation.`);
  const shown = p === null ? sci(v) : grpPlain(p);
  return {
    headline: { label, amount: 0, display: { text: shown.length <= 80 ? shown : sci(v) } },
    gross: null,
    lines: [
      ...(p !== null ? [{ id: 'result', label: 'Result', amount: 0, kind: 'info', text: shown }] : []),
      { id: 'sci', label: 'Scientific notation (15 digits)', amount: 0, kind: 'info', text: sci(v) },
      { id: 'digits', label: 'Digits before the decimal point', amount: v.m === 0n ? 1 : intDigits, kind: 'info', unit: 'digits' },
      ...extra,
    ],
    notes,
  };
}

export function calculate(v) {
  const op = ['add', 'sub', 'mul', 'div', 'pow', 'mod', 'sqrt'].includes(v.op) ? v.op : 'mul';
  let N = v.places === '' || v.places === undefined || v.places === null ? 20 : Math.round(Number(v.places));
  if (!Number.isFinite(N)) N = 20; N = Math.max(0, Math.min(MAX_PLACES, N));
  const X = readBig(v.x, 'X'); if (X.error) return fail(X.error);
  const short = (val) => { const p = plain(val); return p !== null && p.length <= 60 ? grpPlain(p) : sci(val, 12); };
  const xs = short(X);
  const notes = [];
  if (op === 'sqrt') {
    const neg = X.m < 0n, A = { m: babs(X.m), e: X.e };
    // floor(sqrt(A × 10^(2N+2))) then round on the extra digit
    const k = A.e + 2 * N + 2;
    const big = k >= 0 ? A.m * P10(k) : A.m / P10(-k);
    const s = isqrt(big);
    const exact = s * s === big && (k >= 0 || A.m % P10(-k) === 0n) && s % 10n === 0n;
    const r = norm({ m: (s + 5n) / 10n, e: -N });
    if (neg) notes.push('X is negative, so its square root is imaginary: i times the square root of its size.');
    const out = result(r, `√${xs}`, notes, [{ id: 'rounded', label: 'Exact or rounded', amount: 0, kind: 'info', text: exact ? 'Exact' : `Rounded to ${N} decimal places` }]);
    if (neg) { out.headline.display.text += ' i'; out.lines.forEach((l) => { if (l.id === 'result' || l.id === 'sci') l.text += ' i'; }); }
    out.summary = `The square root of ${xs} is ${out.headline.display.text}${exact ? ' exactly' : ` (rounded to ${N} decimal places)`}.`;
    return out;
  }
  const Y = readBig(v.y, 'Y'); if (Y.error) return fail(Y.error);
  const ys = short(Y);
  const expr = `${xs} ${OPS[op]} ${ys}`;
  let R, exact = true, extra = [];
  if (op === 'add' || op === 'sub') {
    const e = Math.min(X.e, Y.e);
    const a = X.m * P10(X.e - e), b = Y.m * P10(Y.e - e);
    R = norm({ m: op === 'add' ? a + b : a - b, e });
  } else if (op === 'mul') R = norm({ m: X.m * Y.m, e: X.e + Y.e });
  else if (op === 'div') {
    if (Y.m === 0n) return fail('You cannot divide by 0. Enter a Y other than 0.');
    const d = divide(X, Y, N); R = d.v; exact = d.exact;
  } else if (op === 'mod') {
    if (Y.m === 0n) return fail('Modulo by 0 is undefined. Enter a Y other than 0.');
    const e = Math.min(X.e, Y.e);
    const a = X.m * P10(X.e - e), b = Y.m * P10(Y.e - e);
    const r = a % b; R = norm({ m: r, e });
    const q = a / b;
    extra.push({ id: 'quotient', label: 'Whole-number quotient', amount: 0, kind: 'info', text: grpPlain(plain(norm({ m: q, e: 0 })) ?? sci(norm({ m: q, e: 0 }))) });
    if (r !== 0n && (r < 0n) !== (b < 0n)) {
      const f = norm({ m: r + b, e });
      extra.push({ id: 'floormod', label: 'Mathematical (floored) modulo', amount: 0, kind: 'info', text: grpPlain(plain(f) ?? sci(f)) });
      notes.push('The remainder takes the sign of X. The floored form, which takes the sign of Y, is also shown.');
    }
  } else if (op === 'pow') {
    if (Y.e < 0) return fail('Only whole-number powers are supported (Y must be a whole number). For a power of 0.5, use the square root.');
    const yv = Y.m * P10(Y.e);
    if (babs(yv) > 1000000n) return fail('The power Y is too large; keep it between -1,000,000 and 1,000,000.');
    const n = Number(yv);
    if (X.m === 0n) {
      if (n < 0) return fail('0 raised to a negative power is undefined (it would mean dividing by 0).');
      R = { m: n === 0 ? 1n : 0n, e: 0 };
      if (n === 0) notes.push('0^0 is taken as 1, the usual convention.');
    } else {
      const est = (Math.log10(Number(babs(X.m).toString().slice(0, 15))) + babs(X.m).toString().length - Math.min(15, babs(X.m).toString().length)) * Math.abs(n);
      if (est > MAX_OUT) return fail(`X^Y would have about ${Math.round(est).toLocaleString('en-US')} digits, more than this calculator handles (${MAX_OUT.toLocaleString('en-US')}).`);
      const P = { m: X.m ** BigInt(Math.abs(n)), e: X.e * Math.abs(n) };
      if (Math.abs(P.e) > 10 * MAX_OUT) return fail('The result is too large or too small to work with.');
      if (n >= 0) R = norm(P);
      else { const d = divide({ m: 1n, e: 0 }, P, N); R = d.v; exact = d.exact; notes.push(`A negative power means 1 ÷ X^${-n}.`); }
    }
  }
  const out = result(R, expr, notes, [...extra, ...(['div', 'pow'].includes(op) && !exact ? [{ id: 'rounded', label: 'Exact or rounded', amount: 0, kind: 'info', text: `Rounded to ${N} decimal places` }] : [])]);
  if (!exact && R.m === 0n) out.notes.push(`The answer is smaller than 1 in the last of ${N} decimal places; choose more places to see it.`);
  out.summary = `${expr} = ${out.headline.display.text}${exact ? '' : ` (rounded to ${N} decimal places)`}.`;
  return out;
}
