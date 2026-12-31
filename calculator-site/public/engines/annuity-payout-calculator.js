// Annuity payout calculator (payout phase): the level payment a balance can pay for a set number of years, or how long
// a balance lasts at a chosen payment. Payments at the start or end of each period. Pure ES module, no imports.

const CURRENCIES = [
  { value: 'USD', label: 'US dollar ($)' }, { value: 'GBP', label: 'British pound (£)' }, { value: 'CAD', label: 'Canadian dollar (C$)' },
  { value: 'AUD', label: 'Australian dollar (A$)' }, { value: 'EUR', label: 'Euro (€)' }, { value: 'PKR', label: 'Pakistani rupee (Rs)' },
  { value: 'INR', label: 'Indian rupee (₹)' },
];
const LOC = { USD: 'en-US', GBP: 'en-GB', CAD: 'en-CA', AUD: 'en-AU', EUR: 'en-IE', PKR: 'en-PK', INR: 'en-IN' };
const curOf = (c) => (LOC[c] ? c : 'USD');
const fmt = (n, cur) => new Intl.NumberFormat(LOC[cur], { style: 'currency', currency: cur, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number.isFinite(n) ? n : 0);
const num = (x) => (x === '' || x == null ? 0 : Number.isFinite(Number(x)) ? Number(x) : 0);

const FREQ = { annually: 1, semiannually: 2, quarterly: 4, monthly: 12, biweekly: 26, weekly: 52 };
const FREQ_WORD = { annually: 'year', semiannually: 'half-year', quarterly: 'quarter', monthly: 'month', biweekly: 'two weeks', weekly: 'week' };
const FREQ_ADJ = { annually: 'yearly', semiannually: 'half-yearly', quarterly: 'quarterly', monthly: 'monthly', biweekly: 'biweekly', weekly: 'weekly' };
const MAX_YEARS = 100;

export function periodRate(r, p, basis) { return basis === 'nominal' ? r / p : Math.pow(1 + r, 1 / p) - 1; }

/** Level payment that pays balance P down to zero over n periods at rate i (due = payments at the start). */
export function payoutFor(P, i, n, due) {
  if (n <= 0) return 0;
  const base = Math.abs(i) < 1e-12 ? P / n : P * i / (1 - Math.pow(1 + i, -n));
  return due ? base / (1 + i) : base;
}

/** Number of periods (may be fractional) that payment A lasts; Infinity when A never uses the balance up. */
export function periodsFor(P, i, A, due) {
  if (A <= 0) return Infinity;
  if (Math.abs(i) < 1e-12) return P / A;
  const x = P * i / (A * (due ? 1 + i : 1));
  if (x >= 1) return Infinity;
  return -Math.log(1 - x) / Math.log(1 + i);
}

/** Period-by-period schedule; the last payment may be smaller. maxPeriods caps the loop. */
export function schedule(P, i, A, due, p, maxPeriods) {
  let B = P; const years = []; let k = 0; let paid = 0; let interest = 0; let last = A;
  let yr = { start: B, interest: 0, paid: 0 };
  while (B > 1e-9 && k < maxPeriods) {
    let pay; let int;
    if (due) { pay = Math.min(A, B); B -= pay; int = B * i; B += int; }
    else { int = B * i; B += int; pay = Math.min(A, B); B -= pay; }
    if (B < 1e-7) B = 0;
    yr.interest += int; yr.paid += pay; interest += int; paid += pay; last = pay; k++;
    if (k % p === 0 || B <= 0 || k >= maxPeriods) { years.push({ year: Math.ceil(k / p), ...yr, end: B }); yr = { start: B, interest: 0, paid: 0 }; }
  }
  return { years, periods: k, paid, interest, last, end: B };
}

export const META = {
  id: 'annuity-payout-calculator',
  category: 'savings-and-investing',
  title: 'Annuity Payout Calculator: Income From a Lump Sum',
  short: 'Annuity payout',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'See how much a balance can pay you each month or year for a set number of years, or how long it lasts at the payout you choose.',
  checked: '2026-12-31',
  sources: [
    { label: 'U.S. SEC Investor.gov: Annuities (payout phase, fees and surrender charges)', url: 'https://www.investor.gov/introduction-investing/investing-basics/investment-products/insurance-products/annuities' },
    { label: 'Calculator.net Annuity Payout Calculator (independent check of the default example, results in page text)', url: 'https://www.calculator.net/annuity-payout-calculator.html' },
  ],
  assumptions: [
    'The balance earns the same rate every period while it is being paid out, and no fees or taxes are taken off.',
    'A yearly growth rate is turned into an equivalent rate for each payment period; choose "nominal" if your rate is a yearly rate divided equally between periods.',
    'Payments are level. When you choose a payout, the final payment is whatever is left, so it can be smaller.',
    'This is a fixed-term (period certain) payout from your own balance. A lifetime annuity bought from an insurer is priced on life expectancy and the insurer\'s terms, so its quotes will differ.',
  ],
  method: [
    'Periodic rate i = (1 + yearly rate)^(1 / payments a year) - 1, or yearly rate / payments a year for a nominal rate.',
    'Payout for n periods with payments at the end: balance x i / (1 - (1 + i)^-n). Payments at the start divide that by (1 + i). At a 0% rate it is balance / n.',
    'Time a payout A lasts: n = -ln(1 - balance x i / A) / ln(1 + i), with A replaced by A x (1 + i) for payments at the start. If the payout is no more than the growth each period, the balance never runs out.',
    'The table follows the balance period by period: interest is added and the payout taken in the order the timing says.',
  ],
  faq: [
    { q: 'How much monthly income will $500,000 give me?', a: 'At a 6% yearly return, paid monthly over 10 years, about $5,511 a month; over 20 years about $3,536; over 30 years about $2,947. A lower return or longer term means a smaller payment.' },
    { q: 'Will my money ever run out?', a: 'Only if each payout is larger than the growth the balance earns in that period. If you take no more than the growth, the balance stays the same or rises, and the calculator says it lasts indefinitely.' },
    { q: 'Why do payments at the start of each period come out smaller?', a: 'A payment taken at the start leaves the balance one period less time to grow, so the same balance supports slightly less.' },
  ],
  guide: 'Once you have built up a pot of money, the next question is how much it can pay you. This calculator turns a balance into a level income for a set number of years, or tells you how long the money lasts if you take a chosen amount each period.\n\nThe answer depends on three things: the balance, the return it keeps earning while you draw it down, and how long you need it to last. For example, $500,000 earning 6% a year pays about $5,511 a month for 10 years. Stretch that to 30 years and the payment falls to about $2,947, but you receive far more in total because the money stays invested longer.\n\nYou can choose whether each payment comes at the start or the end of the period. Taking money at the start gives the balance less time to grow, so the payment is a little lower. If you choose a payout instead of a term, the calculator shows when the money runs out and the size of the final, smaller payment.\n\nThis is a fixed-term drawdown. It does not include the cost of a lifetime income guarantee, insurer charges or tax on what you withdraw, all of which affect a real annuity contract or retirement account. In the United States, withdrawals of earnings from an annuity are generally taxed as income.',
};

export const INPUTS = [
  { id: 'balance', label: 'Starting balance', type: 'money', default: 500000, min: 0, step: 1000, main: true },
  { id: 'mode', label: 'Work out', type: 'select', default: 'payment', options: [{ value: 'payment', label: 'Payout for a set number of years' }, { value: 'duration', label: 'How long a payout lasts' }] },
  { id: 'rate', label: 'Growth rate during payout (per year)', type: 'percent', default: 6, min: -50, max: 50, step: 0.05 },
  { id: 'years', label: 'Years to pay out (for a set term)', type: 'number', default: 10, min: 1, max: 100, step: 1 },
  { id: 'payout', label: 'Payout each period (for how long)', type: 'money', default: 4000, min: 0, step: 50 },
  { id: 'frequency', label: 'Payouts made', type: 'select', default: 'monthly', options: [
    { value: 'monthly', label: 'Monthly' }, { value: 'quarterly', label: 'Quarterly' }, { value: 'semiannually', label: 'Every six months' },
    { value: 'annually', label: 'Yearly' }, { value: 'biweekly', label: 'Every two weeks' }, { value: 'weekly', label: 'Weekly' }] },
  { id: 'timing', label: 'Payouts at', type: 'select', default: 'end', options: [{ value: 'end', label: 'End of each period' }, { value: 'start', label: 'Start of each period' }] },
  { id: 'basis', label: 'Rate is', type: 'select', default: 'effective', options: [{ value: 'effective', label: 'Yearly growth rate (effective)' }, { value: 'nominal', label: 'Nominal yearly rate (split equally)' }], advanced: true },
  { id: 'currency', label: 'Currency', type: 'select', default: 'USD', options: CURRENCIES, advanced: true },
];

const empty = (cur, msg) => ({ headline: { label: 'Payout', amount: 0, display: { text: '–' } }, currency: cur, gross: null, lines: [], summary: msg, notes: [] });

function yearsText(nPeriods, p) {
  const whole = Math.floor(nPeriods + 1e-9);
  const y = Math.floor(whole / p); const rem = whole - y * p;
  if (p === 12) return `${y} ${y === 1 ? 'year' : 'years'}${rem ? ` and ${rem} ${rem === 1 ? 'month' : 'months'}` : ''}`;
  return `${+(nPeriods / p).toFixed(2)} years`;
}

export function calculate(v) {
  const cur = curOf(v.currency);
  const P = Math.max(0, num(v.balance));
  const mode = v.mode === 'duration' ? 'duration' : 'payment';
  const freq = FREQ[v.frequency] ? v.frequency : 'monthly';
  const p = FREQ[freq];
  const due = v.timing === 'start';
  const r = num(v.rate) / 100;
  const basis = v.basis === 'nominal' ? 'nominal' : 'effective';
  if (P <= 0) return empty(cur, 'Enter the balance you will draw from.');
  if (r <= -1 || (basis === 'nominal' && r / p <= -1)) return empty(cur, 'Enter a growth rate above -100%.');
  const i = periodRate(r, p, basis);
  const notes = [];
  const lines = [{ id: 'balance', label: 'Starting balance', amount: P, kind: 'info' }, { id: 'periodRate', label: `Rate per ${FREQ_WORD[freq]}`, amount: +(i * 100).toFixed(6), unit: '%', kind: 'info' }];
  let headline; let summary; let sch;
  if (mode === 'payment') {
    const raw = num(v.years);
    const years = Math.min(MAX_YEARS, Math.max(0, Math.round(raw)));
    if (years < 1) return empty(cur, 'Enter how many years the payouts should last (at least 1).');
    if (raw > MAX_YEARS) notes.push(`The term is capped at ${MAX_YEARS} years.`);
    const n = years * p;
    const A = payoutFor(P, i, n, due);
    sch = schedule(P, i, A, due, p, n);
    const total = A * n;
    headline = { label: `${FREQ_ADJ[freq][0].toUpperCase()}${FREQ_ADJ[freq].slice(1)} payout`, amount: A };
    lines.push({ id: 'payout', label: `Payout each ${FREQ_WORD[freq]}`, amount: A, kind: 'info' }, { id: 'count', label: 'Number of payouts', amount: n, unit: 'payouts', kind: 'info' },
      { id: 'total', label: 'Total paid out', amount: total, kind: 'info' }, { id: 'growth', label: 'Growth earned while paying out', amount: total - P, kind: 'info' });
    summary = `${fmt(P, cur)} earning ${+(r * 100).toFixed(4)}% a year pays ${fmt(A, cur)} at the ${due ? 'start' : 'end'} of each ${FREQ_WORD[freq]} for ${years} ${years === 1 ? 'year' : 'years'}, ${fmt(total, cur)} in all.`;
  } else {
    const A = Math.max(0, num(v.payout));
    if (A <= 0) return empty(cur, 'Enter the payout you want each period.');
    const nExact = periodsFor(P, i, A, due);
    const growthPer = due ? (P - A) * i : P * i;
    if (!Number.isFinite(nExact)) {
      headline = { label: 'Lasts', amount: 0, display: { text: 'Indefinitely' } };
      lines.push({ id: 'payout', label: `Payout each ${FREQ_WORD[freq]}`, amount: A, kind: 'info' }, { id: 'growthFirst', label: `Growth in the first ${FREQ_WORD[freq]}`, amount: Math.max(0, growthPer), kind: 'info' });
      summary = `Taking ${fmt(A, cur)} each ${FREQ_WORD[freq]} from ${fmt(P, cur)} at ${+(r * 100).toFixed(4)}% a year never uses up the balance, because the payout is no more than the growth.`;
      sch = schedule(P, i, A, due, p, Math.min(30, MAX_YEARS) * p);
      notes.push('The table shows the first 30 years only.');
    } else {
      const maxN = MAX_YEARS * p;
      sch = schedule(P, i, A, due, p, maxN);
      if (sch.end > 0) {
        headline = { label: 'Lasts', amount: nExact / p, display: { amount: +(nExact / p).toFixed(2), unit: 'years', digits: 2 } };
        notes.push(`The balance lasts more than ${MAX_YEARS} years; the table stops at ${MAX_YEARS} years.`);
        summary = `Taking ${fmt(A, cur)} each ${FREQ_WORD[freq]} from ${fmt(P, cur)} at ${+(r * 100).toFixed(4)}% a year lasts about ${+(nExact / p).toFixed(1)} years.`;
      } else {
        const full = sch.last < A - 0.005 ? sch.periods - 1 : sch.periods;
        headline = { label: 'Lasts', amount: sch.periods / p, display: { text: yearsText(sch.periods, p) } };
        lines.push({ id: 'count', label: 'Number of payouts', amount: sch.periods, unit: 'payouts', kind: 'info' }, { id: 'full', label: 'Full payouts', amount: full, unit: 'payouts', kind: 'info' });
        if (full < sch.periods) lines.push({ id: 'last', label: 'Final smaller payout', amount: sch.last, kind: 'info' });
        summary = `Taking ${fmt(A, cur)} at the ${due ? 'start' : 'end'} of each ${FREQ_WORD[freq]} from ${fmt(P, cur)} at ${+(r * 100).toFixed(4)}% a year lasts ${sch.periods} payouts (${yearsText(sch.periods, p)})${full < sch.periods ? `, the last one ${fmt(sch.last, cur)}` : ''}.`;
      }
      lines.push({ id: 'exact', label: 'Exact length (periods)', amount: +nExact.toFixed(4), unit: 'periods', kind: 'info' });
      lines.push({ id: 'total', label: 'Total paid out', amount: sch.paid, kind: 'info' }, { id: 'growth', label: 'Growth earned while paying out', amount: sch.interest, kind: 'info' });
    }
  }
  const step = Math.max(1, Math.ceil(sch.years.length / 60));
  const rows = []; let acc = null;
  sch.years.forEach((y, k) => {
    acc = acc ? { start: acc.start, interest: acc.interest + y.interest, paid: acc.paid + y.paid } : { start: y.start, interest: y.interest, paid: y.paid };
    if ((k + 1) % step === 0 || k === sch.years.length - 1) { rows.push([String(y.year), fmt(acc.start, cur), fmt(acc.interest, cur), fmt(acc.paid, cur), fmt(y.end, cur)]); acc = null; }
  });
  if (step > 1) notes.push(`The table shows every ${step}th year.`);
  if (r < 0) notes.push('A negative rate means the balance shrinks faster than the payouts alone.');
  return { headline, currency: cur, gross: null, lines, summary, notes,
    table: { title: 'Balance by year', columns: ['Year', 'Start balance', 'Growth', 'Paid out', 'End balance'], rows } };
}
