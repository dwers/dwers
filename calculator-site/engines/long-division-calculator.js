// Long division calculator: quotient and remainder, a step-by-step long division table (divide, multiply, subtract,
// bring down) and the decimal answer to N places, with the repeating part marked. Exact for numbers with up to 500
// digits (BigInt). Pure ES module, no imports.

const MAX_DIGITS = 500, MAX_PLACES = 1000, MAX_ROWS = 60, CYCLE_CAP = 100000;
const babs = (x) => (x < 0n ? -x : x);
const grp = (s) => { const t = String(s); const m = t.match(/^(-?)(\d+)(.*)$/); if (!m || m[2].length > 18) return t; return m[1] + m[2].replace(/\B(?=(\d{3})+(?!\d))/g, ',') + m[3]; };

// Parse a decimal string: { int: BigInt of all digits, scale: number of decimals, neg } or { error }.
function readDec(x, name) {
  const s = String(x ?? '').trim().replace(/[,_\s]/g, '');
  if (!s) return { error: `Enter the ${name}.` };
  const m = s.match(/^([+-]?)(\d*)(?:\.(\d*))?$/);
  if (!m || (m[2] + (m[3] || '')) === '') return { error: `The ${name} "${String(x).slice(0, 20)}" is not a number. Type digits, with an optional decimal point.` };
  const ip = m[2] || '0', fp = m[3] || '';
  if (ip.length + fp.length > MAX_DIGITS) return { error: `The ${name} can have at most ${MAX_DIGITS} digits.` };
  return { int: BigInt(ip + fp), scale: fp.length, neg: m[1] === '-' };
}
// Write |n| / 10^k as a decimal string.
function shift(n, k) { let s = babs(n).toString(); if (k === 0) return s; s = s.padStart(k + 1, '0'); return `${s.slice(0, -k)}.${s.slice(-k)}`.replace(/\.?0+$/, '') || '0'; }

export const META = {
  id: 'long-division-calculator',
  category: 'math',
  title: 'Long Division Calculator with Remainders and Steps',
  short: 'Long division',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'Divide with the long division method: quotient, remainder, every divide-multiply-subtract-bring down step, and the decimal answer to any number of places.',
  checked: '2026-12-31',
  sources: [
    { label: 'CalculatorSoup: Long Division Calculator (worked example 487 ÷ 32 = 15 R 7)', url: 'https://calculatorsoup.com/calculators/math/longdivision.php' },
    { label: 'Inch Calculator: Long Division Calculator (worked example 75 ÷ 4 = 18 R 3 = 18.75)', url: 'https://inchcalculator.com/long-division-calculator/' },
  ],
  assumptions: [
    'The quotient is the whole-number part of dividend ÷ divisor and the remainder is what is left: dividend = quotient × divisor + remainder.',
    'With negative numbers the division is done on the sizes and the quotient takes the sign of the answer; the remainder takes the sign of the dividend (truncated division, as in most calculators and programming languages).',
    'Decimal inputs are worked by moving both decimal points right until the divisor is a whole number, which does not change the quotient.',
    `Up to ${MAX_DIGITS} digits per number and ${MAX_PLACES} decimal places. The steps table shows at most ${MAX_ROWS} steps; repeating decimals are detected for cycles up to ${CYCLE_CAP.toLocaleString('en-US')} digits long.`,
  ],
  method: [
    'Divide: see how many times the divisor goes into the current number; that is the next quotient digit.',
    'Multiply that digit by the divisor and subtract the product from the current number.',
    'Bring down the next digit of the dividend beside the difference and repeat.',
    'When no digits are left, what remains is the remainder. For decimals, keep bringing down zeros after the decimal point.',
    'If a remainder appears a second time, the digits from then on repeat forever.',
  ],
  faq: [
    { q: 'How do I write the answer with a remainder?', a: 'Write the quotient, then R and the remainder: 487 ÷ 32 = 15 R 7, because 15 × 32 + 7 = 487. As a mixed number it is 15 7/32, and as a decimal 15.21875.' },
    { q: 'How do I turn the remainder into a decimal?', a: 'Put a decimal point after the quotient and keep dividing, bringing down a 0 each time. 75 ÷ 4 = 18 R 3, and 3 ÷ 4 = 0.75, so 75 ÷ 4 = 18.75.' },
    { q: 'Why do some answers repeat forever?', a: 'There are only so many possible remainders (fewer than the divisor), so once a remainder comes back, the same digits follow again. 1 ÷ 7 = 0.142857142857..., written 0.(142857).' },
    { q: 'How do I divide by a decimal?', a: 'Move the decimal point in the divisor to the right until it is a whole number, and move the dividend\'s point the same number of places. 12.5 ÷ 0.25 becomes 1250 ÷ 25 = 50.' },
  ],
  guide: 'Long division breaks a big division into small steps you can do in your head. Write the dividend (the number being divided) under the bracket and the divisor outside it. Then repeat four steps: divide, multiply, subtract and bring down. For 487 ÷ 32, 32 goes into 48 once; 1 × 32 = 32 and 48 − 32 = 16; bring down the 7 to make 167; 32 goes into 167 five times; 5 × 32 = 160 and 167 − 160 = 7. No digits are left, so the answer is 15 with a remainder of 7.\n\nThe calculator shows each of those steps in a table, then gives the quotient, the remainder, the answer as a mixed number and as a decimal. Choose how many decimal places you want. The decimal is found the same way: put a point after the quotient and keep bringing down zeros. The table continues into the decimal places so you can follow them too.\n\nSome divisions never finish. When a remainder repeats, the digits after it repeat as well, and the calculator shows the repeating block in brackets, for example 0.(3) for 1 ÷ 3 or 0.(142857) for 1 ÷ 7. Divisions by numbers whose only prime factors are 2 and 5 always end.\n\nYou can enter decimals and negative numbers. Decimal points are moved first so the divisor is a whole number. Numbers with hundreds of digits are worked exactly, digit by digit, as you would on paper.',
};

export const INPUTS = [
  { id: 'dividend', label: 'Dividend (number to divide)', type: 'text', default: '487', placeholder: 'e.g. 487', main: true },
  { id: 'divisor', label: 'Divisor (divide by)', type: 'text', default: '32', placeholder: 'e.g. 32', required: true },
  { id: 'places', label: 'Decimal places', type: 'number', default: 10, min: 0, max: MAX_PLACES, step: 1 },
];

const fail = (summary) => ({ headline: { label: 'Answer', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary, notes: [] });

export function calculate(v) {
  const a = readDec(v.dividend, 'dividend'); if (a.error) return fail(a.error);
  const b = readDec(v.divisor, 'divisor'); if (b.error) return fail(b.error);
  if (b.int === 0n) return fail('You cannot divide by 0. Enter a divisor other than 0.');
  let N = v.places === '' || v.places === undefined || v.places === null ? 10 : Math.round(Number(v.places)); if (!Number.isFinite(N)) N = 10; if (N < 0) N = 0; N = Math.min(N, MAX_PLACES);
  const notes = [];
  // Move decimal points so the divisor is whole: a/b = (A·10^sb)/(B·10^sa); then make both whole.
  const k = Math.max(a.scale, b.scale);
  const D = a.int * 10n ** BigInt(k - a.scale); // dividend digits (whole)
  const d = b.int * 10n ** BigInt(k - b.scale); // divisor digits (whole)
  const decimalInput = a.scale > 0 || b.scale > 0;
  const negQ = a.neg !== b.neg && D !== 0n;
  const sA = a.neg && D !== 0n ? '-' : '';
  if (decimalInput) {
    const sh = b.scale;
    // Long division is worked on the dividend with its point moved sh places, divided by the whole divisor.
    notes.push(`Decimal points moved ${sh} ${sh === 1 ? 'place' : 'places'} to the right${sh ? ` so the divisor is the whole number ${babs(b.int)}` : ''}: ${shift(a.int, a.scale)} ÷ ${shift(b.int, b.scale)} = ${shift(a.int * 10n ** BigInt(sh), a.scale)} ÷ ${babs(b.int)}.`);
  }
  if (a.neg || b.neg) notes.push('Worked with the sizes of the numbers; the sign is applied at the end. The remainder takes the sign of the dividend.');
  const q = D / d, R = D % d; // on sizes, since both non-negative
  // Remainder in the original units: R / 10^k
  const remTxt = (R !== 0n && sA ? '-' : '') + shift(R, k);
  const qTxt = (negQ && q !== 0n ? '-' : '') + q.toString();
  // ---- Steps (long division on the shown dividend and whole divisor) ----
  const showDiv = babs(b.int), showDividend = a.int * 10n ** BigInt(b.scale); // dividend with point moved b.scale places, still scaled by a.scale
  const digits = babs(showDividend).toString().padStart(a.scale + 1, '0');
  const intDigits = digits.slice(0, digits.length - a.scale), fracDigits = digits.slice(digits.length - a.scale);
  const rows = []; let steps = 0;
  let cur = 0n, started = false;
  const out = []; // quotient digits
  const push = (bring, label) => {
    const qd = cur / showDiv, prod = qd * showDiv, diff = cur - prod;
    steps++;
    if (rows.length < MAX_ROWS) rows.push([String(steps), label, `${cur} ÷ ${showDiv} = ${qd}`, `${qd} × ${showDiv} = ${prod}`, `${cur} - ${prod} = ${diff}`]);
    cur = diff; return qd;
  };
  for (let i = 0; i < intDigits.length; i++) {
    cur = cur * 10n + BigInt(intDigits[i]);
    if (!started && cur < showDiv && i < intDigits.length - 1) continue; // skip leading partial numbers smaller than the divisor
    const label = !started ? `Start with ${cur}` : `Bring down ${intDigits[i]}`;
    started = true;
    out.push(push(intDigits[i], label));
  }
  // Decimal places: dividend's own decimal digits, then zeros
  const decOut = [];
  const seen = new Map(); let cycleStart = -1, cycleEnd = -1;
  let pos = 0, rem = cur, terminated = false;
  const detectFrom = fracDigits.replace(/0+$/, '').length; // repeating detection only once only zeros are brought down
  const maxDigits = Math.max(N + 1, 0);
  for (;;) {
    if (pos >= detectFrom) {
      if (rem === 0n) { terminated = true; break; }
      if (cycleStart < 0) { if (seen.has(rem)) { cycleStart = seen.get(rem); cycleEnd = pos; } else if (seen.size < CYCLE_CAP) seen.set(rem, pos); }
    }
    if (pos >= maxDigits && (cycleStart >= 0 || seen.size >= CYCLE_CAP)) break;
    const bd = pos < fracDigits.length ? fracDigits[pos] : '0';
    if (pos < N) { cur = rem * 10n + BigInt(bd); decOut.push(push(bd, `Bring down ${bd}${pos === 0 ? ' (after the point)' : ''}`)); rem = cur; }
    else { const c = rem * 10n + BigInt(bd); decOut.push(c / showDiv); rem = c % showDiv; }
    pos++;
  }
  if (steps > MAX_ROWS) notes.push(`The division takes ${steps.toLocaleString('en-US')} steps; the table shows the first ${MAX_ROWS}.`);
  // decOut holds at least N+1 digits unless the decimal ended sooner
  const allDec = decOut.map(String).join('');
  const truncN = allDec.slice(0, N).padEnd(N, '0');
  // Rounded to N places (half away from zero), exact
  const num = babs(a.int) * 10n ** BigInt(b.scale) * 10n ** BigInt(N), den = babs(b.int) * 10n ** BigInt(a.scale);
  const rounded = (2n * num + den) / (2n * den);
  const sign = a.neg !== b.neg && num !== 0n ? '-' : '';
  const roundTxt = (rounded === 0n ? '' : sign) + (N ? (() => { const s = rounded.toString().padStart(N + 1, '0'); return `${s.slice(0, -N)}.${s.slice(-N)}`; })() : rounded.toString());
  const exactDec = terminated && allDec.length <= N;
  // Exact repeating form
  let repTxt = null;
  const endDec = allDec.replace(/0+$/, '');
  if (terminated) repTxt = (sign) + q.toString() + (endDec ? '.' + endDec : '');
  else if (cycleStart >= 0) repTxt = sign + q.toString() + '.' + allDec.slice(0, cycleStart) + '(' + allDec.slice(cycleStart, cycleEnd) + ')';
  const repShort = repTxt && repTxt.length <= 300 ? repTxt : null;
  if (cycleStart >= 0 && !repShort) notes.push(`The decimal repeats with a block of ${(cycleEnd - cycleStart).toLocaleString('en-US')} digits, too long to show.`);
  if (!terminated && cycleStart < 0) notes.push(`No repeat found within ${CYCLE_CAP.toLocaleString('en-US')} decimal places.`);
  // Mixed number
  const g = (() => { let x = R, y = d; while (y) { [x, y] = [y, x % y]; } return x; })();
  const mixed = R === 0n ? qTxt : `${negQ ? '-' : ''}${q === 0n ? '' : q + ' '}${R / g}/${d / g}`;
  const head = R === 0n ? `${qTxt}` : `${qTxt} R ${remTxt}`;
  const par = (t) => (t.startsWith('-') ? `(${t})` : t);
  const check = `${qTxt} × ${par((b.neg ? '-' : '') + shift(b.int, b.scale))} ${remTxt.startsWith('-') ? '- ' + remTxt.slice(1) : '+ ' + remTxt} = ${sA}${shift(a.int, a.scale)}`;
  const dTxt = `${a.neg ? '-' : ''}${shift(a.int, a.scale)}`, vTxt = `${b.neg ? '-' : ''}${shift(b.int, b.scale)}`;
  return {
    headline: { label: `${grp(dTxt)} ÷ ${grp(vTxt)}`, amount: 0, display: { text: grp(head) } },
    gross: null,
    lines: [
      { id: 'quotient', label: 'Quotient', amount: 0, kind: 'info', text: grp(qTxt) },
      { id: 'remainder', label: 'Remainder', amount: 0, kind: 'info', text: grp(remTxt) },
      { id: 'decimal', label: `Decimal (${N} ${N === 1 ? 'place' : 'places'}, rounded)`, amount: 0, kind: 'info', text: exactDec ? repTxt : roundTxt },
      { id: 'truncated', label: `Long division digits to ${N} ${N === 1 ? 'place' : 'places'}`, amount: 0, kind: 'info', text: (sign && (q !== 0n || /[1-9]/.test(truncN)) ? '-' : '') + q.toString() + (N ? '.' + truncN : '') },
      ...(repShort ? [{ id: 'exact', label: cycleStart >= 0 ? 'Exact (repeating part in brackets)' : 'Exact decimal', amount: 0, kind: 'info', text: repShort }] : []),
      { id: 'mixed', label: 'As a mixed number', amount: 0, kind: 'info', text: mixed },
      { id: 'check', label: 'Check', amount: 0, kind: 'info', text: check.length > 400 ? 'quotient × divisor + remainder = dividend' : check },
    ],
    summary: `${dTxt} ÷ ${vTxt} = ${qTxt}${R === 0n ? ' exactly' : ` with a remainder of ${remTxt}`}${R === 0n ? '' : exactDec || (repShort && repShort.length < 60) ? `, or ${repTxt}` : N > 0 ? `, or ${roundTxt} to ${N} decimal places` : ''}.`.replace(/(.{400}).+/, '$1...'),
    notes,
    table: { title: 'Long division steps', columns: ['Step', 'Number', 'Divide', 'Multiply', 'Subtract'], rows },
  };
}
