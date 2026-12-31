// Loan calculator: amortized loan (fixed payments), deferred-payment loan (one lump sum at the end) and bond-style loan
// (a fixed amount due at the end, worked back to what you receive today). Pure ES module, no imports.

const CURRENCIES = [
  { value: 'USD', label: 'US dollar ($)' }, { value: 'GBP', label: 'British pound (£)' }, { value: 'CAD', label: 'Canadian dollar (C$)' },
  { value: 'AUD', label: 'Australian dollar (A$)' }, { value: 'EUR', label: 'Euro (€)' },
];
const LOC = { USD: 'en-US', GBP: 'en-GB', CAD: 'en-CA', AUD: 'en-AU', EUR: 'en-IE' };
const curOf = (c) => (LOC[c] ? c : 'USD');
const fmt = (n, cur) => new Intl.NumberFormat(LOC[cur], { style: 'currency', currency: cur, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number.isFinite(n) ? n : 0);
const num = (x, d = 0) => (Number.isFinite(Number(x)) ? Number(x) : d);

// payments per year
const FREQ = {
  monthly: [12, 'month', 'Every month'], biweekly: [26, 'two weeks', 'Every two weeks'], weekly: [52, 'week', 'Every week'],
  semimonthly: [24, 'half-month', 'Twice a month'], quarterly: [4, 'quarter', 'Every quarter'], semiannually: [2, 'six months', 'Every six months'],
  annually: [1, 'year', 'Every year'], daily: [365, 'day', 'Every day'],
};
// compounding periods per year (Infinity = continuous)
const COMP = {
  monthly: [12, 'Monthly'], annually: [1, 'Annually'], semiannually: [2, 'Semi-annually'], quarterly: [4, 'Quarterly'],
  semimonthly: [24, 'Semi-monthly'], biweekly: [26, 'Every two weeks'], weekly: [52, 'Weekly'], daily: [365, 'Daily'], continuously: [Infinity, 'Continuously'],
};

/** Rate per payment period for a nominal annual rate r compounded m times a year, paid f times a year. */
export function periodRate(r, m, f) {
  if (r === 0) return 0;
  if (m === Infinity) return Math.exp(r / f) - 1;
  return Math.pow(1 + r / m, m / f) - 1;
}
/** Growth factor over t years. */
export function growth(r, m, t) {
  if (m === Infinity) return Math.exp(r * t);
  return Math.pow(1 + r / m, m * t);
}
export function payment(P, i, n) {
  if (n <= 0) return 0;
  if (i === 0) return P / n;
  return P * i / (1 - Math.pow(1 + i, -n));
}

export const META = {
  id: 'loan-calculator',
  category: 'mortgages-and-loans',
  title: 'Loan Calculator: Payments, Interest and Schedule',
  short: 'Loan calculator',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'Work out the payment and total interest on any loan, with any payment and compounding frequency, a yearly schedule, or one lump sum at the end.',
  checked: '2026-12-31',
  sources: [
    { label: 'Calculator.net: Loan Calculator (independent check of amortized, deferred and bond results)', url: 'https://www.calculator.net/loan-calculator.html' },
  ],
  assumptions: [
    'The interest rate stays the same for the whole loan.',
    'Payments are made at the end of each period and are all the same size; the last payment is not rounded to the cent.',
    'When payments and compounding happen at different frequencies, the rate per payment is the equivalent compound rate, as most loan calculators do.',
    'Fees, insurance and taxes are not included; use the APR calculator to include fees.',
  ],
  method: [
    'The rate per payment is (1 + annual rate / compounding periods) raised to the power (compounding periods / payments a year), minus 1; with monthly compounding and monthly payments it is simply the annual rate divided by 12.',
    'Fixed payment = loan amount x rate per payment / (1 - (1 + rate per payment) to the power of minus the number of payments).',
    'Each payment first pays the interest on the balance, and the rest reduces the balance; the yearly schedule adds these up for each year.',
    'Deferred loan: amount due at the end = loan amount x (1 + annual rate / compounding periods) to the power (compounding periods x years).',
    'Bond-style loan: amount received today = amount due at the end / that same growth factor.',
  ],
  faq: [
    { q: 'What is the difference between an amortized and a deferred loan?', a: 'With an amortized loan you pay the same amount every period and each payment covers interest plus some of the balance, so you owe nothing at the end. With a deferred loan you pay nothing until the end and then repay the loan plus all the compounded interest in one lump sum, which costs more interest.' },
    { q: 'Do biweekly payments save interest?', a: 'Paying every two weeks means 26 half-size payments a year, which is the same as 13 monthly payments. Compared with 12 monthly payments that pays the loan off sooner and saves interest. If you only split the same yearly amount into 26 pieces, the saving is small.' },
    { q: 'Why does compounding frequency matter?', a: 'Interest that compounds more often grows slightly faster. At 6% a year, monthly compounding is worth 6.17% a year and daily compounding 6.18%, so the same rate costs a little more when it compounds more often.' },
  ],
  guide: 'A loan payment depends on three things: how much you borrow, the interest rate and how long you take to repay. Spreading a loan over more years lowers each payment but raises the total interest, often by a lot. This calculator shows both, plus a year-by-year schedule of how much of what you pay goes to interest and how much reduces what you owe.\n\nMost personal, car and home loans are amortized: every payment is the same, and early payments are mostly interest because the balance is still large. As the balance falls, more of each payment goes to principal. You can choose monthly, biweekly, weekly or other payment frequencies, and set how often interest compounds if your loan agreement says it compounds differently from how you pay.\n\nSome loans are repaid in one lump sum at the end instead, such as some business loans, bridging loans or loans from family. Choose the deferred option to see the amount due at maturity. The bond option works the other way round: enter the fixed amount that must be repaid at the end and see how much it is worth today at the given rate, which is how zero-coupon bonds and some discounted loans are priced.\n\nResults are estimates. Your lender may round payments, charge fees or count days differently, so the figures in your loan agreement can differ slightly.',
};

export const INPUTS = [
  { id: 'amount', label: 'Loan amount', type: 'money', default: 100000, min: 0, step: 1000, main: true, help: 'For a bond-style loan, enter the amount due at the end.' },
  { id: 'rate', label: 'Interest rate (per year)', type: 'percent', default: 6, min: 0, max: 100, step: 0.05 },
  { id: 'termYears', label: 'Loan term (years)', type: 'number', default: 10, min: 0, max: 50, step: 1 },
  { id: 'termMonths', label: 'Plus months', type: 'number', default: 0, min: 0, max: 11, step: 1 },
  { id: 'loanType', label: 'How it is repaid', type: 'select', default: 'amortized', options: [
    { value: 'amortized', label: 'Fixed payments (amortized loan)' },
    { value: 'deferred', label: 'One lump sum at the end (deferred payment)' },
    { value: 'bond', label: 'Fixed amount due at the end (bond)' }] },
  { id: 'frequency', label: 'Payment frequency', type: 'select', default: 'monthly', options: Object.entries(FREQ).map(([value, f]) => ({ value, label: f[2] })) },
  { id: 'compounding', label: 'Interest compounds', type: 'select', default: 'monthly', advanced: true, options: Object.entries(COMP).map(([value, c]) => ({ value, label: c[1] })), help: 'Leave on Monthly unless your agreement says otherwise.' },
  { id: 'currency', label: 'Currency', type: 'select', default: 'USD', options: CURRENCIES, advanced: true },
];

export function calculate(v) {
  const cur = curOf(v.currency);
  const P = Math.max(0, num(v.amount));
  const r = Math.max(0, num(v.rate)) / 100;
  const years = Math.max(0, num(v.termYears)) + Math.min(11, Math.max(0, num(v.termMonths))) / 12;
  const [f, perName, freqLabel] = FREQ[v.frequency] || FREQ.monthly;
  const [m, compLabel] = COMP[v.compounding] || COMP.monthly;
  const type = ['amortized', 'deferred', 'bond'].includes(v.loanType) ? v.loanType : 'amortized';
  const notes = [];

  if (type !== 'amortized') {
    const g = years > 0 ? growth(r, m, years) : 1;
    const start = type === 'deferred' ? P : P / g;
    const end = type === 'deferred' ? P * g : P;
    const interest = end - start;
    const rows = [];
    for (let y = 1; y <= Math.ceil(years - 1e-9) && y <= 60; y++) {
      const ty = Math.min(y, years);
      const prev = start * growth(r, m, y - 1);
      const bal = start * growth(r, m, ty);
      rows.push([String(y), fmt(bal - prev, cur), fmt(bal, cur)]);
    }
    const lines = type === 'deferred'
      ? [{ id: 'principal', label: 'Amount borrowed', amount: start, kind: 'other' }, { id: 'interest', label: 'Total interest', amount: interest, kind: 'loan' }, { id: 'due', label: 'Amount due at the end', amount: end, kind: 'info' }]
      : [{ id: 'received', label: 'Amount you receive now', amount: start, kind: 'other' }, { id: 'interest', label: 'Total interest', amount: interest, kind: 'loan' }, { id: 'due', label: 'Amount due at the end', amount: end, kind: 'info' }];
    if (years === 0) notes.push('Enter a loan term to see the interest.');
    notes.push(`Interest compounds ${compLabel.toLowerCase()}; nothing is paid until the end of the loan.`);
    return {
      headline: type === 'deferred' ? { label: 'Amount due at the end', amount: end } : { label: 'Amount you receive now', amount: start },
      currency: cur,
      gross: end > 0 ? end : null,
      lines,
      summary: type === 'deferred'
        ? `Borrowing ${fmt(start, cur)} at ${+(r * 100).toFixed(4)}% for ${+years.toFixed(2)} years, you repay ${fmt(end, cur)} in one lump sum at the end, of which ${fmt(interest, cur)} is interest.`
        : `A loan that must repay ${fmt(end, cur)} in ${+years.toFixed(2)} years at ${+(r * 100).toFixed(4)}% gives you ${fmt(start, cur)} today; the other ${fmt(interest, cur)} is interest.`,
      notes,
      table: rows.length ? { title: type === 'deferred' ? 'Balance owed by year' : 'Value of the loan by year', columns: ['Year', 'Interest added', 'Balance'], rows } : undefined,
    };
  }

  const n = Math.max(0, Math.round(years * f));
  const i = periodRate(r, m, f);
  const pay = payment(P, i, n);
  const total = pay * n;
  const interest = total - P;
  // yearly schedule
  const rows = [];
  let bal = P, yi = 0, yp = 0, yn = 0;
  for (let k = 1; k <= n; k++) {
    const int = bal * i;
    const prin = Math.min(bal, pay - int);
    bal = Math.max(0, bal - prin);
    yi += int; yp += prin; yn++;
    if (k % f === 0 || k === n) {
      rows.push([String(Math.ceil(k / f)), String(yn), fmt(yi, cur), fmt(yp, cur), fmt(k === n ? 0 : bal, cur)]);
      yi = 0; yp = 0; yn = 0;
    }
  }
  if (n === 0) notes.push('Enter a loan term to see the payment.');
  if (Math.abs(years * f - n) > 1e-9 && n > 0) notes.push(`The term does not divide evenly into ${perName} payments, so it is rounded to ${n} payments.`);
  if (m !== f) notes.push(`Interest compounds ${compLabel.toLowerCase()} while you pay ${freqLabel.toLowerCase()}, so the rate per payment is the equivalent ${(i * 100).toFixed(4)}%.`);
  return {
    headline: { label: `Payment ${f === 12 ? 'every month' : freqLabel.toLowerCase()}`, amount: pay },
    currency: cur,
    gross: total > 0 ? total : null,
    lines: [
      { id: 'payment', label: `Payment (${freqLabel.toLowerCase()})`, amount: pay, kind: 'info' },
      { id: 'principal', label: 'Principal (amount borrowed)', amount: P, kind: 'other' },
      { id: 'interest', label: 'Total interest', amount: interest, kind: 'loan' },
      { id: 'total', label: `Total of ${n} payments`, amount: total, kind: 'info' },
    ],
    summary: n > 0
      ? `You pay ${fmt(pay, cur)} ${freqLabel.toLowerCase()} for ${n} payments, ${fmt(total, cur)} in all, of which ${fmt(interest, cur)} is interest.`
      : 'Enter a loan term to see your payment.',
    notes,
    table: rows.length && rows.length <= 60 ? { title: 'Amortization schedule by year', columns: ['Year', 'Payments', 'Interest', 'Principal', 'Balance'], rows } : undefined,
  };
}
