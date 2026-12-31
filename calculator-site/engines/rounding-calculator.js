// Rounding calculator: round to N decimal places, N significant figures, or the nearest 1000, 100, 10, 1, 0.5, 0.1 ... or any
// multiple, with eight rounding methods. Works on the exact decimal you type (string arithmetic via BigInt), so 1.005 to two
// places is 1.01 with half up, not the 1.00 that binary floating point gives.
import { parseFrac, q, qmul, qdiv, qsub, qsign, qScale10, qRoundInt, intToDec, qRoundSig, sigToPlain, termDecimals, qDec, qFracText, sup, DASH, txt, qAmount, shorten } from './fraction-calculator.js';

export const METHODS = [
  { value: 'half-away', label: 'Half up, away from zero (2.5→3, −2.5→−3)' },
  { value: 'half-up', label: 'Half up toward +∞ (2.5→3, −2.5→−2)' },
  { value: 'half-down', label: 'Half down toward −∞ (2.5→2, −2.5→−3)' },
  { value: 'half-zero', label: 'Half toward zero (2.5→2, −2.5→−2)' },
  { value: 'half-even', label: 'Half to even, banker\'s (2.5→2, 3.5→4)' },
  { value: 'ceil', label: 'Always up, ceiling (2.1→3, −2.9→−2)' },
  { value: 'floor', label: 'Always down, floor (2.9→2, −2.1→−3)' },
  { value: 'trunc', label: 'Toward zero, truncate (2.9→2, −2.9→−2)' },
];
const SHORT = { 'half-away': 'Half away from zero', 'half-up': 'Half up (toward +∞)', 'half-down': 'Half down (toward −∞)', 'half-zero': 'Half toward zero', 'half-even': 'Half to even', ceil: 'Ceiling', floor: 'Floor', trunc: 'Truncate (toward zero)' };
const TO = [
  { value: 'dp', label: 'Decimal places' },
  { value: 'sf', label: 'Significant figures' },
  { value: '1000', label: 'Nearest 1,000' },
  { value: '100', label: 'Nearest 100' },
  { value: '10', label: 'Nearest 10' },
  { value: '1', label: 'Nearest whole number' },
  { value: '0.5', label: 'Nearest 0.5 (half)' },
  { value: '0.25', label: 'Nearest 0.25 (quarter)' },
  { value: '0.1', label: 'Nearest 0.1' },
  { value: '0.05', label: 'Nearest 0.05' },
  { value: '0.01', label: 'Nearest 0.01' },
  { value: 'custom', label: 'Nearest multiple of…' },
];

export const META = {
  id: 'rounding-calculator',
  category: 'math',
  title: 'Rounding Calculator: Decimal Places, Significant Figures, Nearest 10',
  short: 'Rounding',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Round any number to decimal places, significant figures or the nearest 10, 100, 0.5 or any multiple, with half up, half even, ceiling, floor and more.',
  checked: '2026-12-31',
  sources: [
    { label: 'Calculator.net: Rounding Calculator (definitions and examples of each method)', url: 'https://calculator.net/rounding-calculator.html' },
    { label: 'Python documentation: decimal module rounding modes (independent check)', url: 'https://docs.python.org/3/library/decimal.html' },
  ],
  assumptions: [
    'The number is rounded exactly as typed, digit by digit, so there is no floating-point error (1.005 is exactly 1.005).',
    '"Half up" means different things for negative numbers: away from zero (school rounding, Excel ROUND) or toward +∞ (Calculator.net). Both are offered and labelled.',
    'Significant figures count from the first non-zero digit. Trailing zeros in a whole-number answer, like 1200, are significant here; the scientific form (1.2 × 10³) removes the doubt.',
  ],
  method: [
    'To round to N decimal places, multiply by 10^N, round to a whole number with the chosen method, then divide by 10^N.',
    'To round to N significant figures, find the place of the first non-zero digit and round so that N digits remain from there.',
    'To round to the nearest multiple m (10, 0.5, 1/8 ...), divide by m, round to a whole number, then multiply by m.',
    'A tie (exactly halfway) is decided by the method; numbers that are not ties always go to the nearer value, except for ceiling, floor and truncate.',
  ],
  faq: [
    { q: 'Why does my spreadsheet or code round 1.005 to 1.00?', a: 'Computers store most decimals in binary, and 1.005 is really stored as 1.00499999999999989... which rounds down. This calculator works on the decimal digits you type, so 1.005 rounds to 1.01 with half up.' },
    { q: 'What is banker\'s rounding?', a: 'Round half to even: a value exactly halfway goes to the even neighbour, so 2.5 → 2 and 3.5 → 4. It avoids an upward bias when many values are rounded and is the default in IEEE 754 and Python\'s round().' },
    { q: 'How do I round 1234 to 2 significant figures?', a: 'Keep the first two digits, 12, and look at the next one, 3: it is under 5, so the answer is 1200 (1.2 × 10³).' },
    { q: 'How do I round to the nearest 0.5?', a: 'Divide by 0.5 (double the number), round to a whole number, then halve it. 7.3 x 2 = 14.6 → 15 → 7.5.' },
  ],
  guide: 'Rounding replaces a number with a simpler one that is close to it. You choose how precise to be: a number of decimal places (3.14159 to 2 places is 3.14), a number of significant figures (0.004567 to 2 significant figures is 0.0046), or the nearest multiple of something, such as the nearest 10, the nearest 0.5 or the nearest 5 cents.\n\nThe usual rule is to look at the first digit you are dropping: below 5, round down; 5 or more, round up. The only real choice comes when the number is exactly halfway, such as 2.5 to a whole number. School rounding and spreadsheet ROUND functions go away from zero (2.5 → 3, −2.5 → −3). Banker\'s rounding (half to even) sends ties to the even neighbour, which keeps totals unbiased. Some calculators treat "half up" as toward plus infinity, so −2.5 → −2. Ceiling, floor and truncate ignore the halfway rule and always go one way.\n\nComputers often get ties wrong because most decimals cannot be stored exactly in binary: 1.005 is held as slightly less than 1.005, so many programs round it to 1.00. This calculator rounds the exact digits you type, so it gives 1.01, and it shows the result of every method side by side so you can see where they differ. For measurements, round only at the end of a calculation, and keep the significant figures your data supports.',
};

export const INPUTS = [
  { id: 'x', label: 'Number to round', type: 'text', default: '3.14159', placeholder: 'e.g. 3.14159 or 1.005', main: true, inputmode: 'decimal' },
  { id: 'to', label: 'Round to', type: 'select', default: 'dp', options: TO },
  { id: 'n', label: 'How many places or figures', type: 'number', default: 2, min: 0, max: 100, step: 1, help: 'Used for decimal places and significant figures.' },
  { id: 'custom', label: 'Custom multiple', type: 'text', default: '0.125', placeholder: 'e.g. 5, 0.2 or 1/8', help: 'Used for "Nearest multiple of…".' },
  { id: 'method', label: 'Rounding method', type: 'select', default: 'half-away', options: METHODS },
];

const MAXN = 1000;
// Round x with one method. Returns { text, value }.
function roundOne(x, to, n, m, mode) {
  if (to === 'dp') { const r = qRoundInt(qScale10(x, n), mode); return { text: intToDec(r, n), value: q(r, 10n ** BigInt(Math.max(n, 0))) }; }
  if (to === 'sf') {
    const s = qRoundSig(x, n, mode);
    if (!s) return { text: '0', value: q(0n), r: null };
    const value = qScale10(q(s.r), s.e - n + 1);
    return { text: sigToPlain(s.r, s.e, n), value, r: s.r, e: s.e };
  }
  const k = qRoundInt(qdiv(x, m), mode); const value = qmul(q(k), m);
  const t = termDecimals(m);
  const p10 = m.n === 1n && /^10*$/.test(m.d.toString()); // 0.1, 0.01 ...: keep that many decimals (2.40 to the nearest 0.01)
  if (t < 0) return { text: qFracText(value), value };
  return { text: p10 ? intToDec(value.n * 10n ** BigInt(t) / value.d, t) : qDec(value, t).text, value };
}

export function calculate(v) {
  const label = 'Rounded';
  const P = parseFrac(v.x);
  if (P.err === 'empty') return DASH(label, 'Enter a number to round.');
  if (P.err) return DASH(label, /not a fraction/.test(P.err) ? `"${String(v.x).trim().slice(0, 40)}" is not a number.` : P.err);
  const x = P.v;
  const to = TO.some((o) => o.value === v.to) ? v.to : 'dp';
  const mode = METHODS.some((o) => o.value === v.method) ? v.method : 'half-away';
  let n = Number(v.n); n = Number.isFinite(n) ? Math.round(n) : 2;
  let m = null;
  if (to === 'dp' || to === 'sf') {
    if (to === 'sf' && n < 1) return DASH(label, 'Significant figures must be 1 or more.');
    if (n < 0) return DASH(label, 'Decimal places cannot be negative; use "Nearest 10" or a custom multiple instead.');
    if (n > MAXN) return DASH(label, `Up to ${MAXN} places or figures are supported.`);
  } else if (to === 'custom') {
    const M = parseFrac(v.custom);
    if (M.err === 'empty') return DASH(label, 'Enter the multiple to round to, like 5, 0.2 or 1/8.');
    if (M.err) return DASH(label, `Custom multiple: ${M.err}`);
    if (qsign(M.v) <= 0) return DASH(label, 'The multiple must be greater than 0.');
    m = M.v;
  } else m = parseFrac(to).v;
  const xs = String(v.x).trim();
  const res = roundOne(x, to, n, m, mode);
  const what = to === 'dp' ? `${n} decimal place${n === 1 ? '' : 's'}` : to === 'sf' ? `${n} significant figure${n === 1 ? '' : 's'}` : `the nearest ${qDec(m, 12).exact ? qDec(m, 12).text : qFracText(m)}`;
  const diff = qsub(res.value, x);
  const lines = [
    txt('rounded', 'Rounded', shorten(res.text, 80)),
    txt('change', 'Change (rounded − original)', shorten(qDec(diff, 20).exact ? qDec(diff, 20).text : qFracText(diff), 80)),
  ];
  if (to === 'sf' && res.r !== null && res.r !== undefined) lines.push(txt('sci', 'Scientific notation', shorten(`${intToDec(res.r, n - 1)} × 10${sup(res.e)}`, 80)));
  const steps = [];
  if (to === 'dp') {
    const sc = qScale10(x, n);
    steps.push([`Multiply by 10^${n}`, shorten(qDec(sc, 30).exact ? qDec(sc, 30).text : qFracText(sc), 120)], [`Round to a whole number (${SHORT[mode]})`, shorten(qRoundInt(sc, mode).toString(), 120)], [`Divide by 10^${n}`, shorten(res.text, 120)]);
  } else if (to === 'sf') {
    if (res.r !== null && res.r !== undefined) steps.push(['First significant digit is in the 10^' + qRoundSig(x, 1, 'trunc')?.e + ' place', `Keep ${n} digit${n === 1 ? '' : 's'} from there`], [`Round (${SHORT[mode]})`, shorten(res.text, 120)]);
    else steps.push(['The number is 0', '0']);
  } else {
    const ms = qDec(m, 12).exact ? qDec(m, 12).text : qFracText(m); const dv = qdiv(x, m);
    steps.push([`Divide by ${ms}`, shorten(qDec(dv, 30).exact ? qDec(dv, 30).text : qFracText(dv), 120)], [`Round to a whole number (${SHORT[mode]})`, qRoundInt(dv, mode).toString()], [`Multiply by ${ms}`, shorten(res.text, 120)]);
  }
  const rows = METHODS.map((o) => [SHORT[o.value], shorten(roundOne(x, to, n, m, o.value).text, 80)]);
  return {
    headline: { label: `${shorten(xs, 30)} to ${what}`, amount: qAmount(res.value), display: { text: shorten(res.text, 80) } },
    gross: null,
    lines,
    summary: `${shorten(xs, 60)} rounded to ${what} (${SHORT[mode].toLowerCase()}) is ${shorten(res.text, 80)}.`,
    notes: to === 'sf' && res.r && res.e >= n ? [`The trailing zeros in ${shorten(res.text, 40)} are placeholders; written as ${intToDec(res.r, n - 1)} × 10${sup(res.e)} it clearly has ${n} significant figure${n === 1 ? '' : 's'}.`] : [],
    table: { title: 'Steps and every method compared', columns: ['Step or method', 'Result'], rows: [...steps, ...rows] },
  };
}
