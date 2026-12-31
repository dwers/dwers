// Probability calculator for two independent events: P(A and B), P(A or B), P(not A), P(not B), exactly one and
// neither; plus the chance of at least one success in n independent trials. Pure ES module, no imports.

const fmtN = (x, sig = 10) => {
  if (!Number.isFinite(x)) return '–';
  if (x === 0) return '0';
  const a = Math.abs(x);
  if (a < 1e-6 || a >= 1e15) return x.toExponential(Math.max(0, sig - 5)).replace(/\.?0+e/, 'e');
  return new Intl.NumberFormat('en-US', { maximumSignificantDigits: sig }).format(x);
};
const pct = (p) => `${fmtN(p * 100, p > 0 && p < 1e-6 ? 4 : 8)}%`;
const both = (p) => `${fmtN(p)} (${pct(p)})`;
const num = (x) => (x === '' || x == null ? NaN : Number(x));
const info = (id, label, amount) => ({ id, label, amount: Number.isFinite(amount) ? amount : 0, kind: 'info', text: both(amount) });
const blank = (summary) => ({ headline: { label: 'Probability', amount: 0, display: { text: '–' } }, gross: null, lines: [], summary, notes: [] });
const MAX_TRIALS = 1e15;

export const META = {
  id: 'probability-calculator',
  category: 'math',
  title: 'Probability Calculator (Two Independent Events and Repeated Trials)',
  short: 'Probability',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  compare: false,
  description: 'Probability of A and B, A or B, not A, exactly one or neither for two independent events, and of at least one success in n trials.',
  checked: '2026-12-31',
  sources: [
    { label: 'OpenStax Introductory Statistics, 3.3 Two Basic Rules of Probability (multiplication and addition rules)', url: 'https://openstax.org/books/introductory-statistics/pages/3-3-two-basic-rules-of-probability' },
    { label: 'NIST/SEMATECH e-Handbook, 1.3.6.6.18 Binomial Distribution (independent trials with a fixed p)', url: 'https://itl.nist.gov/div898/handbook/eda/section3/eda366i.htm' },
  ],
  assumptions: [
    'A and B are independent: knowing whether one happens does not change the chance of the other. For events that affect each other, P(A and B) is not P(A) × P(B).',
    'For repeated trials, every trial has the same chance of success as event A and the trials are independent.',
    `Trials are limited to ${MAX_TRIALS.toExponential(0).replace('e+', ' × 10^')}.`,
  ],
  method: [
    'P(A and B) = P(A) × P(B) for independent events (multiplication rule).',
    'P(A or B) = P(A) + P(B) - P(A and B) (addition rule).',
    'P(not A) = 1 - P(A); neither = (1 - P(A)) × (1 - P(B)); exactly one = P(A) + P(B) - 2 × P(A) × P(B).',
    'At least one success in n trials = 1 - (1 - p)ⁿ, worked out with logarithms so tiny and huge values stay accurate.',
  ],
  faq: [
    { q: 'What does independent mean?', a: 'Two events are independent when one happening does not change the chance of the other, such as two separate coin tosses. Drawing two cards without putting the first back is not independent, because the first card changes what is left.' },
    { q: 'Why can\'t I just add the two probabilities for "A or B"?', a: 'Adding counts the cases where both happen twice. Subtract P(A and B) once to correct it. Only for events that cannot happen together is P(A or B) = P(A) + P(B).' },
    { q: 'What are the chances of at least one six in four rolls of a die?', a: '1 - (5/6)⁴ = 0.5177, just over half. This is the classic question that the gambler Chevalier de Méré asked Pascal.' },
    { q: 'If something has a 1 in 100 chance, is it certain in 100 tries?', a: 'No. With 100 independent tries the chance of at least one success is 1 - 0.99¹⁰⁰ = 63.4%. Even after 300 tries it is about 95%, not 100%.' },
  ],
  guide: 'This calculator handles the most common probability questions about two events that do not influence each other. Enter the probability of each event, either as a decimal such as 0.25 or as a percentage such as 25.\n\nFor independent events the chance that both happen is the product of the two probabilities. If A has a 60% chance and B a 35% chance, both happen with probability 0.6 × 0.35 = 0.21. The chance that at least one happens follows from the addition rule: 0.6 + 0.35 - 0.21 = 0.74. The chance that neither happens is 0.4 × 0.65 = 0.26, and exactly one happens the remaining 0.53 of the time. Those four outcomes always add up to 1.\n\nThe repeated-trials box answers questions such as "what are the odds of at least one success in n attempts?". It treats event A as one attempt and assumes every attempt is independent with the same chance. The answer is 1 minus the chance of failing every time, (1 - p)ⁿ. With a 1 in 6 chance and four attempts that is about 51.8%.\n\nIf your events are not independent, for example drawing cards without replacement, these formulas do not apply; you need the conditional probability of one event given the other.',
};

export const INPUTS = [
  { id: 'pa', label: 'Probability of A', type: 'number', default: 0.6, min: 0, step: 'any', allowZero: true, main: true },
  { id: 'pb', label: 'Probability of B', type: 'number', default: 0.35, min: 0, step: 'any', blank: true },
  { id: 'format', label: 'Probabilities are entered as', type: 'select', default: 'decimal', options: [{ value: 'decimal', label: 'Decimals (0 to 1)' }, { value: 'percent', label: 'Percentages (0 to 100)' }] },
  { id: 'trials', label: 'Number of trials, for "at least once" (uses A)', type: 'number', default: 10, min: 0, step: 1, blank: true },
  { id: 'focus', label: 'Show as the main answer', type: 'select', default: 'and', options: [
    { value: 'and', label: 'P(A and B)' }, { value: 'or', label: 'P(A or B)' }, { value: 'exactly', label: 'Exactly one of A or B' },
    { value: 'neither', label: 'Neither A nor B' }, { value: 'atleast', label: 'At least one success in n trials' },
  ] },
];

export function calculate(v) {
  const scale = v.format === 'percent' ? 100 : 1;
  const rawA = num(v.pa), rawB = num(v.pb);
  if (!Number.isFinite(rawA)) return blank('Enter the probability of A.');
  const pa = rawA / scale, pb = Number.isFinite(rawB) ? rawB / scale : 0;
  const range = scale === 100 ? '0 to 100' : '0 to 1';
  if (pa < 0 || pa > 1 || pb < 0 || pb > 1) return blank(`Each probability must be between ${range}${scale === 1 && (rawA > 1 || rawB > 1) ? ' (choose "Percentages" if you typed percent values)' : ''}.`);
  const trialsRaw = num(v.trials);
  const n = Number.isFinite(trialsRaw) && trialsRaw > 0 ? trialsRaw : 0;
  if (n && !Number.isInteger(n)) return blank('The number of trials must be a whole number.');
  if (n > MAX_TRIALS) return blank('The number of trials is too large; use up to 10^15.');

  const and = pa * pb;
  const or = pa + pb - and;
  const notA = 1 - pa, notB = 1 - pb;
  const neither = notA * notB;
  const exactly = pa * notB + notA * pb;
  const lines = [
    info('and', 'P(A and B) = P(A) × P(B)', and),
    info('or', 'P(A or B) = P(A) + P(B) - P(A and B)', or),
    info('exactly', 'Exactly one of A or B', exactly),
    info('neither', 'Neither A nor B', neither),
    info('notA', 'P(not A) = 1 - P(A)', notA),
    info('notB', 'P(not B) = 1 - P(B)', notB),
    info('aNotB', 'A but not B', pa * notB),
    info('bNotA', 'B but not A', notA * pb),
  ];
  let atLeast = NaN, none = NaN;
  if (n) {
    // (1 - p)^n via logs: accurate for tiny p and huge n.
    none = pa === 1 ? 0 : Math.exp(n * Math.log1p(-pa));
    atLeast = pa === 1 ? 1 : -Math.expm1(n * Math.log1p(-pa));
    lines.push(info('atleast', `At least one success in ${fmtN(n)} trials = 1 - (1 - P(A))ⁿ`, atLeast));
    lines.push(info('none', `No successes in ${fmtN(n)} trials = (1 - P(A))ⁿ`, none));
    lines.push(info('all', `Success in all ${fmtN(n)} trials = P(A)ⁿ`, pa === 0 ? 0 : Math.exp(n * Math.log(pa))));
    lines.push({ id: 'expected', label: 'Expected number of successes (n × P(A))', amount: n * pa, kind: 'info', text: fmtN(n * pa) });
  }
  const focus = ['and', 'or', 'exactly', 'neither', 'atleast'].includes(v.focus) ? v.focus : 'and';
  const useFocus = focus === 'atleast' && !n ? 'and' : focus;
  const H = {
    and: ['P(A and B)', and], or: ['P(A or B)', or], exactly: ['Exactly one of A or B', exactly], neither: ['Neither A nor B', neither],
    atleast: [`At least one success in ${fmtN(n)} trials`, atLeast],
  }[useFocus];
  const notes = [];
  if (focus === 'atleast' && !n) notes.push('Enter a number of trials to see the chance of at least one success.');
  const nTxt = n ? ` Over ${fmtN(n)} independent trials with P(A) each, the chance of at least one success is 1 - ${fmtN(notA, 8)}^${fmtN(n)} = ${both(atLeast)}.` : '';
  return {
    headline: { label: H[0], amount: H[1], display: { text: pct(H[1]) } },
    gross: null,
    lines,
    summary: `With P(A) = ${fmtN(pa, 8)} and P(B) = ${fmtN(pb, 8)} independent: both happen ${fmtN(pa, 8)} × ${fmtN(pb, 8)} = ${fmtN(and, 8)}, at least one ${fmtN(or, 8)}, exactly one ${fmtN(exactly, 8)} and neither ${fmtN(neither, 8)}.${nTxt}`,
    notes,
  };
}
