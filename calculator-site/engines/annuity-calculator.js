// Annuity calculator (accumulation phase): future value of a starting amount plus a regular contribution paid at the
// start (annuity due) or end (ordinary annuity) of each period, with an optional yearly rise in the contribution.
// Pure ES module, no imports.

const CURRENCIES = [
  { value: 'USD', label: 'US dollar ($)' }, { value: 'GBP', label: 'British pound (£)' }, { value: 'CAD', label: 'Canadian dollar (C$)' },
  { value: 'AUD', label: 'Australian dollar (A$)' }, { value: 'EUR', label: 'Euro (€)' }, { value: 'PKR', label: 'Pakistani rupee (Rs)' },
  { value: 'INR', label: 'Indian rupee (₹)' },
];
const LOC = { USD: 'en-US', GBP: 'en-GB', CAD: 'en-CA', AUD: 'en-AU', EUR: 'en-IE', PKR: 'en-PK', INR: 'en-IN' };
const curOf = (c) => (LOC[c] ? c : 'USD');
const fmt = (n, cur) => new Intl.NumberFormat(LOC[cur], { style: 'currency', currency: cur, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number.isFinite(n) ? n : 0);
const fmt0 = (n, cur) => new Intl.NumberFormat(LOC[cur], { style: 'currency', currency: cur, minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(Number.isFinite(n) ? n : 0);
const num = (x) => (x === '' || x == null ? 0 : Number.isFinite(Number(x)) ? Number(x) : 0);

const FREQ = { annually: 1, semiannually: 2, quarterly: 4, monthly: 12, biweekly: 26, weekly: 52 };
const FREQ_WORD = { annually: 'year', semiannually: 'half-year', quarterly: 'quarter', monthly: 'month', biweekly: 'two weeks', weekly: 'week' };
const MAX_YEARS = 100;

/** Periodic rate from a yearly rate r: 'effective' = yearly growth rate ((1+r)^(1/p) - 1); 'nominal' = r / p. */
export function periodRate(r, p, basis) {
  if (basis === 'nominal') return r / p;
  return Math.pow(1 + r, 1 / p) - 1;
}

/** Period-by-period projection. Contribution rises by g at the start of each new year. */
export function accumulate({ principal = 0, contribution = 0, p = 12, i = 0, years = 0, timing = 'end', g = 0 }) {
  let B = principal; let paid = 0; const rows = [];
  for (let y = 1; y <= years; y++) {
    const c = contribution * Math.pow(1 + g, y - 1);
    const start = B; let added = 0;
    for (let k = 0; k < p; k++) {
      if (timing === 'start') B = (B + c) * (1 + i); else B = B * (1 + i) + c;
      added += c;
    }
    paid += added;
    rows.push({ year: y, added, growth: B - start - added, balance: B, perPayment: c });
  }
  return { balance: B, paid, growth: B - principal - paid, rows };
}

export const META = {
  id: 'annuity-calculator',
  category: 'savings-and-investing',
  title: 'Annuity Calculator: Future Value of Regular Contributions',
  short: 'Annuity (future value)',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'Find what a starting amount plus regular payments grows to, paid at the start or end of each period, with a year-by-year table.',
  checked: '2026-12-31',
  sources: [
    { label: 'U.S. SEC Investor.gov: Annuities (accumulation and payout phases, fees and surrender charges)', url: 'https://www.investor.gov/introduction-investing/investing-basics/investment-products/insurance-products/annuities' },
    { label: 'Calculator.net Annuity Calculator (independent check of the default example, results in page text)', url: 'https://www.calculator.net/annuity-calculator.html' },
  ],
  assumptions: [
    'The growth rate stays the same every period and no fees, surrender charges or taxes are taken off.',
    'A yearly growth rate is turned into an equivalent rate for each payment period, so 6% a year with monthly payments earns about 0.487% a month. Choose "nominal" if your rate is quoted as a yearly rate divided equally between periods.',
    '"Start of period" (annuity due) means each payment earns growth for the period it is paid in; "end of period" (ordinary annuity) means it starts earning from the next period.',
    'The contribution increase, if any, is applied once a year from year 2.',
    'The term is in whole years, up to 100.',
  ],
  method: [
    'Periodic rate i = (1 + yearly rate)^(1 / payments a year) - 1, or yearly rate / payments a year for a nominal rate.',
    'Each period: start-of-period payments make balance = (balance + payment) x (1 + i); end-of-period payments make balance = balance x (1 + i) + payment.',
    'With level payments this equals the textbook formula: starting amount x (1 + i)^n + payment x ((1 + i)^n - 1) / i, multiplied by (1 + i) for payments at the start.',
    'Growth = final balance - starting amount - all payments.',
  ],
  faq: [
    { q: 'What is the difference between an annuity due and an ordinary annuity?', a: 'In an annuity due each payment is made at the start of the period, so it earns one extra period of growth. In an ordinary annuity payments come at the end. With the same payments and rate, an annuity due always ends with a higher balance, by a factor of (1 + periodic rate).' },
    { q: 'Is this the same as an insurance annuity contract?', a: 'It models the saving (accumulation) phase of any regular saving plan, including a deferred annuity. A real contract may have fees, a guaranteed minimum rate, caps or surrender charges that change the result, so check the contract terms.' },
    { q: 'Is growth in an annuity taxed?', a: 'In the United States, growth inside an annuity is tax-deferred, but withdrawals of earnings are taxed as income and may face a 10% extra tax before age 59 and a half. Rules differ in other countries.' },
  ],
  guide: 'An annuity in the money sense is simply a series of equal payments made at regular intervals. This calculator works out what those payments, plus any amount you start with, grow to by the end of the term. It is the saving phase of a deferred annuity, a pension plan or any regular investment.\n\nTiming matters. Payments at the start of each period (an annuity due) have one period longer to grow than payments at the end (an ordinary annuity). For example, $10,000 a year for 10 years at 6% grows to about $131,808 with year-end payments, but about $139,716 when each payment is made on the first day of the year.\n\nYou can also let the payment rise each year, for instance in line with a pay rise, and pick how often you pay. The rate can be entered as a yearly growth rate, which is how most investment returns are quoted, or as a nominal yearly rate divided equally between periods, which is how many interest rates are quoted.\n\nThe figures ignore fees and taxes. Insurance annuities often carry yearly charges and surrender charges for early withdrawals, which lower the real return. To see the income a balance can pay out, use the annuity payout calculator.',
};

export const INPUTS = [
  { id: 'principal', label: 'Starting amount', type: 'money', default: 20000, min: 0, step: 100, main: true, allowZero: true },
  { id: 'contribution', label: 'Payment each period', type: 'money', default: 10000, min: 0, step: 50 },
  { id: 'frequency', label: 'Payments made', type: 'select', default: 'annually', options: [
    { value: 'annually', label: 'Yearly' }, { value: 'semiannually', label: 'Every six months' }, { value: 'quarterly', label: 'Quarterly' },
    { value: 'monthly', label: 'Monthly' }, { value: 'biweekly', label: 'Every two weeks' }, { value: 'weekly', label: 'Weekly' }] },
  { id: 'timing', label: 'Payments at', type: 'select', default: 'start', options: [{ value: 'start', label: 'Start of each period (annuity due)' }, { value: 'end', label: 'End of each period (ordinary annuity)' }] },
  { id: 'rate', label: 'Growth rate (per year)', type: 'percent', default: 6, min: -50, max: 50, step: 0.05 },
  { id: 'years', label: 'Years', type: 'number', default: 10, min: 1, max: 100, step: 1 },
  { id: 'basis', label: 'Rate is', type: 'select', default: 'effective', options: [{ value: 'effective', label: 'Yearly growth rate (effective)' }, { value: 'nominal', label: 'Nominal yearly rate (split equally)' }], advanced: true },
  { id: 'increase', label: 'Raise payment each year by', type: 'percent', default: 0, min: 0, max: 50, step: 0.5, advanced: true },
  { id: 'currency', label: 'Currency', type: 'select', default: 'USD', options: CURRENCIES, advanced: true },
];

export function calculate(v) {
  const cur = curOf(v.currency);
  const principal = Math.max(0, num(v.principal));
  const contribution = Math.max(0, num(v.contribution));
  const freq = FREQ[v.frequency] ? v.frequency : 'annually';
  const p = FREQ[freq];
  const timing = v.timing === 'end' ? 'end' : 'start';
  const r = num(v.rate) / 100;
  const basis = v.basis === 'nominal' ? 'nominal' : 'effective';
  const rawYears = num(v.years);
  const years = Math.min(MAX_YEARS, Math.max(0, Math.round(rawYears)));
  const g = Math.max(0, num(v.increase)) / 100;
  const notes = [];
  if (years < 1 || (principal === 0 && contribution === 0) || r <= -1 || (basis === 'nominal' && r / p <= -1)) {
    return {
      headline: { label: 'Future value', amount: 0, display: { text: '–' } }, currency: cur, gross: null, lines: [],
      summary: years < 1 ? 'Enter a term of at least 1 year.' : (principal === 0 && contribution === 0) ? 'Enter a starting amount or a regular payment.' : 'Enter a growth rate above -100%.',
      notes: [],
    };
  }
  if (rawYears > MAX_YEARS) notes.push(`The term is capped at ${MAX_YEARS} years.`);
  if (rawYears !== years && rawYears <= MAX_YEARS) notes.push(`The term was rounded to ${years} whole years.`);
  const i = periodRate(r, p, basis);
  const res = accumulate({ principal, contribution, p, i, years, timing, g });
  const lines = [
    { id: 'principal', label: 'Starting amount', amount: principal, kind: 'info' },
    { id: 'payments', label: 'Total payments', amount: res.paid, kind: 'info' },
    { id: 'growth', label: 'Growth (interest or returns)', amount: res.growth, kind: 'info' },
    { id: 'periodRate', label: `Rate per ${FREQ_WORD[freq]}`, amount: +(i * 100).toFixed(6), unit: '%', kind: 'info' },
    { id: 'effective', label: 'Effective yearly rate', amount: +((Math.pow(1 + i, p) - 1) * 100).toFixed(6), unit: '%', kind: 'info' },
  ];
  if (g > 0) lines.push({ id: 'lastPayment', label: 'Payment in the final year', amount: res.rows[res.rows.length - 1].perPayment, kind: 'info' });
  if (r < 0) notes.push('A negative rate means the balance shrinks each period.');
  const step = Math.max(1, Math.ceil(res.rows.length / 60));
  const rows = []; let aAcc = 0; let gAcc = 0;
  res.rows.forEach((row, k) => {
    aAcc += row.added; gAcc += row.growth;
    if ((k + 1) % step === 0 || k === res.rows.length - 1) { rows.push([String(row.year), fmt(aAcc, cur), fmt(gAcc, cur), fmt(row.balance, cur)]); aAcc = 0; gAcc = 0; }
  });
  if (step > 1) notes.push(`The table shows every ${step}th year; payments and growth in each row cover the years since the previous row.`);
  return {
    headline: { label: 'Future value', amount: res.balance },
    currency: cur,
    gross: null,
    lines,
    summary: `${principal ? `${fmt0(principal, cur)} plus ` : ''}${fmt(contribution, cur)} paid at the ${timing === 'start' ? 'start' : 'end'} of each ${FREQ_WORD[freq]} for ${years} ${years === 1 ? 'year' : 'years'} at ${+(r * 100).toFixed(4)}% a year grows to ${fmt(res.balance, cur)}, of which ${fmt(res.growth, cur)} is growth.`,
    notes,
    table: { title: 'Growth by year', columns: step > 1 ? ['Year', 'Payments since last row', 'Growth since last row', 'Balance'] : ['Year', 'Payments', 'Growth', 'Balance'], rows },
  };
}
