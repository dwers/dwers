// Interest rate calculator: finds the interest rate of a fixed-payment loan from the amount, term and monthly payment,
// by bisection with Newton steps, and checks the answer by rebuilding the payment. Pure ES module, no imports.

const CURRENCIES = [
  { value: 'USD', label: 'US dollar ($)' }, { value: 'GBP', label: 'British pound (£)' }, { value: 'CAD', label: 'Canadian dollar (C$)' },
  { value: 'AUD', label: 'Australian dollar (A$)' }, { value: 'EUR', label: 'Euro (€)' },
];
const LOC = { USD: 'en-US', GBP: 'en-GB', CAD: 'en-CA', AUD: 'en-AU', EUR: 'en-IE' };
const curOf = (c) => (LOC[c] ? c : 'USD');
const fmt = (n, cur) => new Intl.NumberFormat(LOC[cur], { style: 'currency', currency: cur, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number.isFinite(n) ? n : 0);
const num = (x) => (Number.isFinite(Number(x)) ? Number(x) : 0);
const annuity = (i, n) => (Math.abs(i) < 1e-12 ? n : (1 - Math.pow(1 + i, -n)) / i);
export const payment = (P, i, n) => (n <= 0 ? 0 : P / annuity(i, n));

/** Monthly rate i with P = pmt x (1 - (1+i)^-n) / i. Works for negative rates too (payments add up to less than the loan). */
export function solveMonthlyRate(P, pmt, n) {
  if (!(P > 0) || !(pmt > 0) || !(n >= 1)) return NaN;
  const f = (i) => pmt * annuity(i, n) - P; // decreasing in i
  if (Math.abs(pmt * n - P) < 1e-9 * P) return 0;
  let lo = -0.9, hi = 0.05;
  while (f(lo) < 0 && lo > -0.999999) lo = (lo - 1) / 2;
  while (f(hi) > 0 && hi < 1e6) hi *= 2;
  let x = (lo + hi) / 2;
  for (let k = 0; k < 300; k++) {
    const fx = f(x);
    if (fx > 0) lo = x; else hi = x;
    // Newton step, kept inside the bracket; otherwise bisect
    const h = 1e-7 * Math.max(1e-4, Math.abs(x));
    const d = (f(x + h) - f(x - h)) / (2 * h);
    let nx = d ? x - fx / d : NaN;
    if (!(nx > lo && nx < hi)) nx = (lo + hi) / 2;
    if (Math.abs(nx - x) < 1e-15) { x = nx; break; }
    x = nx;
  }
  return x;
}

export const META = {
  id: 'interest-rate-calculator',
  category: 'mortgages-and-loans',
  title: 'Interest Rate Calculator: Find the Rate on a Loan',
  short: 'Interest rate',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'Enter the loan amount, term and monthly payment to find the real interest rate you are being charged, with the effective yearly rate and total interest.',
  checked: '2026-12-31',
  sources: [
    { label: 'Calculator.net: Interest Rate Calculator (independent check)', url: 'https://www.calculator.net/interest-rate-calculator.html' },
  ],
  assumptions: [
    'Payments are monthly, equal and made at the end of each month, with nothing paid upfront or at the end.',
    'The rate found is the yearly rate compounded monthly (the rate divided by 12 is charged each month), which is how most loans quote it.',
    'Fees are not included; if part of the loan goes on fees, use the APR calculator.',
  ],
  method: [
    'The rate is the monthly rate r for which amount = payment x (1 - (1 + r) to the power of minus the number of months) / r.',
    'There is no direct formula for r, so it is found by narrowing a range (bisection) and refining with Newton steps until it is exact to many decimal places.',
    'Check: the payment is worked out again from the rate found and must match the payment you entered to the cent.',
    'The yearly rate is r x 12; the effective yearly rate is (1 + r) to the power 12, minus 1.',
  ],
  faq: [
    { q: 'Why would I need to work out the rate?', a: 'Dealers and sellers often quote only a monthly payment. Working out the rate behind it shows whether the deal is reasonable and lets you compare it with a bank or credit union offer.' },
    { q: 'What does a negative rate mean?', a: 'Your payments add up to less than the amount borrowed, so you would be paying back less than you got. That is not a real loan; check the amount, term and payment.' },
    { q: 'What is the effective rate?', a: 'Monthly compounding makes the true yearly cost slightly higher than the quoted rate. A 6% rate charged monthly costs 6.17% over a year.' },
  ],
  guide: 'When you know what a loan costs each month but not its interest rate, this calculator works the rate out for you. It is useful for car deals quoted as a monthly payment, buy-now-pay-later plans, loans from family or a business, and checking that a lender\'s numbers add up.\n\nThe maths has no simple formula, so the calculator searches for the rate. It narrows down a range of possible rates and refines the answer until the payment built from that rate matches yours to a fraction of a cent, then shows that check alongside the result.\n\nThe answer is the yearly rate with monthly compounding, the way loan rates are normally quoted, plus the effective yearly rate, which shows the effect of monthly compounding. If the loan has fees taken from the amount you receive, enter the amount you actually get, or use the APR calculator, to see the full cost.\n\nIf the payments add up to less than the loan, the rate comes out negative and the calculator flags it, because that usually means a number has been entered wrongly.',
};

export const INPUTS = [
  { id: 'amount', label: 'Loan amount', type: 'money', default: 32000, min: 0, step: 500, main: true },
  { id: 'termYears', label: 'Loan term (years)', type: 'number', default: 3, min: 0, max: 50, step: 1 },
  { id: 'termMonths', label: 'Plus months', type: 'number', default: 0, min: 0, max: 11, step: 1 },
  { id: 'payment', label: 'Monthly payment', type: 'money', default: 960, min: 0, step: 10 },
  { id: 'currency', label: 'Currency', type: 'select', default: 'USD', options: CURRENCIES, advanced: true },
];

export function calculate(v) {
  const cur = curOf(v.currency);
  const P = Math.max(0, num(v.amount));
  const n = Math.round(Math.max(0, num(v.termYears)) * 12 + Math.min(11, Math.max(0, num(v.termMonths))));
  const pmt = Math.max(0, num(v.payment));
  const notes = [];
  if (!(pmt > 0) || !(n > 0) || !(P > 0)) {
    // No payment yet: show what the payment would be at common rates, so the visitor can compare with the payment they were quoted.
    const rates = [4, 6, 8, 10, 15, 20];
    return {
      headline: { label: n > 0 ? 'Enter your monthly payment · at 8% it would be' : 'Enter the loan term', amount: n > 0 ? payment(P, 0.08 / 12, n) : 0 },
      currency: cur, gross: null,
      lines: n > 0 ? rates.map((x) => ({ id: `at_${x}`, label: `Monthly payment at ${x}%`, amount: payment(P, x / 1200, n), kind: 'info' })) : [],
      summary: n > 0 ? `Enter the monthly payment you were quoted to find its interest rate. For reference, ${fmt(P, cur)} over ${n} month${n === 1 ? '' : 's'} costs ${fmt(payment(P, 0.08 / 12, n), cur)} a month at 8%.` : 'Enter the loan term and the monthly payment to find the interest rate.',
      notes: [],
    };
  }
  const i = solveMonthlyRate(P, pmt, n);
  const rate = i * 12;
  const eff = Math.pow(1 + i, 12) - 1;
  const total = pmt * n;
  const interest = total - P;
  const check = payment(P, i, n);
  if (i < 0) notes.push(`Your payments add up to ${fmt(total, cur)}, less than the ${fmt(P, cur)} borrowed, so the rate is negative. Check the amount, term and payment.`);
  notes.push(`Check: a ${fmt(P, cur)} loan at ${(rate * 100).toFixed(4)}% over ${n} month${n === 1 ? "" : "s"} gives a payment of ${fmt(check, cur)}.`);
  if (pmt >= P && n > 1) notes.push('The monthly payment is at least the whole loan amount; check that you entered the monthly payment and not the total.');
  const rTxt = `${(rate * 100).toFixed(3)}%`;
  return {
    headline: { label: 'Interest rate per year', amount: interest, display: { amount: rate * 100, unit: '%', digits: 3 } },
    currency: cur,
    gross: total > 0 && interest >= 0 ? total : null,
    lines: [
      { id: 'rate', label: 'Interest rate (per year)', amount: +(rate * 100).toFixed(3), kind: 'info', unit: '%' },
      { id: 'effective', label: 'Effective yearly rate', amount: +(eff * 100).toFixed(3), kind: 'info', unit: '%' },
      { id: 'principal', label: 'Loan amount', amount: P, kind: 'other' },
      { id: 'interest', label: 'Total interest', amount: interest, kind: interest >= 0 ? 'loan' : 'info' },
      { id: 'total', label: `Total of ${n} payments`, amount: total, kind: 'info' },
    ],
    summary: `A ${fmt(P, cur)} loan repaid at ${fmt(pmt, cur)} a month for ${n} month${n === 1 ? "" : "s"} has an interest rate of ${rTxt} a year (${(eff * 100).toFixed(3)}% effective), costing ${fmt(interest, cur)} in interest.`,
    notes,
    rate,
  };
}
