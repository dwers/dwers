// Payment calculator: the monthly payment for a loan over a fixed term, or the time needed to repay a loan with a fixed
// monthly payment. Standard annuity formula, interest monthly at the yearly rate / 12. Pure ES module, no imports.

const CURRENCIES = [
  { value: 'USD', label: 'US dollar ($)' }, { value: 'GBP', label: 'British pound (£)' }, { value: 'CAD', label: 'Canadian dollar (C$)' },
  { value: 'AUD', label: 'Australian dollar (A$)' }, { value: 'EUR', label: 'Euro (€)' }, { value: 'PKR', label: 'Pakistani rupee (Rs)' },
  { value: 'INR', label: 'Indian rupee (₹)' },
];
const LOC = { USD: 'en-US', GBP: 'en-GB', CAD: 'en-CA', AUD: 'en-AU', EUR: 'en-IE', PKR: 'en-PK', INR: 'en-IN' };
const curOf = (c) => (LOC[c] ? c : 'USD');
const fmt = (n, cur) => new Intl.NumberFormat(LOC[cur], { style: 'currency', currency: cur, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number.isFinite(n) ? n : 0);
const num = (x) => (Number.isFinite(Number(x)) ? Number(x) : 0);
const MAX_MONTHS = 1200; // 100 years: longest repayment the fixed-payment mode will run

/** Level payment for principal P, monthly rate i, n months. */
export function payment(P, i, n) {
  if (!(n > 0) || !(P > 0)) return 0;
  return i === 0 ? P / n : P * i / (1 - Math.pow(1 + i, -n));
}
/** Months (fractional) to repay P at monthly rate i with payment A; Infinity if A never covers the interest. */
export function monthsToRepay(P, i, A) {
  if (!(P > 0)) return 0;
  if (!(A > 0)) return Infinity;
  if (i === 0) return P / A;
  if (A <= P * i) return Infinity;
  return -Math.log(1 - P * i / A) / Math.log(1 + i);
}

function schedule(P, i, pay, cur) {
  const rows = []; let bal = P, yi = 0, yp = 0, yn = 0, k = 0, totalPaid = 0, last = 0;
  while (bal > 1e-9 && k < MAX_MONTHS) {
    k++;
    const int = bal * i; const p = Math.min(pay, bal + int); const prin = p - int;
    bal = Math.max(0, bal - prin); yi += int; yp += prin; yn++; totalPaid += p; last = p;
    if (bal < 1e-7) bal = 0;
    if (k % 12 === 0 || bal === 0) { rows.push([String(Math.ceil(k / 12)), String(yn), fmt(yi, cur), fmt(yp, cur), fmt(bal, cur)]); yi = 0; yp = 0; yn = 0; }
  }
  return { rows, months: k, totalPaid, last };
}

export const META = {
  id: 'payment-calculator',
  category: 'mortgages-and-loans',
  title: 'Payment Calculator: Monthly Payment or Time to Repay',
  short: 'Payment calculator',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'Find the monthly payment for a loan over a set term, or how long a fixed monthly payment takes to clear it, with total interest and a yearly schedule.',
  checked: '2026-12-31',
  sources: [
    { label: 'Calculator.net: Payment Calculator (independent check, fixed term and fixed payment modes)', url: 'https://www.calculator.net/payment-calculator.html' },
    { label: 'CFPB: What is amortization and how could it affect my auto loan?', url: 'https://www.consumerfinance.gov/ask-cfpb/what-is-amortization-and-how-could-it-affect-my-auto-loan-en-771/' },
  ],
  assumptions: [
    'The interest rate is fixed and interest is charged monthly at one twelfth of the yearly rate.',
    'Payments are made at the end of each month.',
    'In fixed-payment mode the last payment is smaller, just enough to clear what is left.',
    'Fees, insurance and taxes are not included.',
    `Fixed-payment mode stops after ${MAX_MONTHS} months (100 years); a payment that does not cover the monthly interest never repays the loan.`,
  ],
  method: [
    'Monthly rate r = yearly rate / 12; number of payments n = years x 12.',
    'Fixed term: payment = loan x r / (1 - (1 + r) to the power -n); at 0% it is loan / n.',
    'Fixed payment: months needed = -ln(1 - loan x r / payment) / ln(1 + r), which only works when the payment is more than loan x r.',
    'Each month the interest on the balance is charged first and the rest of the payment reduces the balance; the schedule adds these up by year.',
  ],
  faq: [
    { q: 'Why does a longer term cost more?', a: 'You owe the money for longer, so interest is charged for more months. A $200,000 loan at 6% costs $1,687.71 a month over 15 years with $103,788 of interest, but $1,199.10 a month over 30 years with $231,676 of interest.' },
    { q: 'What if my payment is too small?', a: 'If the payment is no more than one month of interest on the balance, the balance never falls. The calculator tells you the smallest payment that would make progress.' },
    { q: 'Does this include taxes and insurance?', a: 'No. It covers principal and interest only. For a home loan with property tax, insurance and PMI use the mortgage calculator.' },
  ],
  guide: 'Every fixed-rate loan with equal monthly payments follows the same formula. Tell it any three of loan amount, interest rate, term and payment, and it gives the fourth. This calculator handles the two questions people ask most: how much will I pay each month over a set number of years, and how long will it take if I pay a set amount each month.\n\nIn the fixed-term mode, enter the amount, the yearly rate and the term in years. The payment is set so that the last payment clears the loan exactly. In the fixed-payment mode, enter the amount you can afford each month instead of a term. The calculator works out how many months it takes, with a smaller final payment, and the total interest. If your payment does not cover the interest that builds up each month, the loan never shrinks, and the calculator shows the minimum you would need to pay.\n\nThe yearly schedule shows how much of what you pay goes to interest and how much to the balance. Early payments are mostly interest because the balance is large; later payments are mostly principal. Compare a few terms or payment amounts to see the trade-off between a lower monthly payment and a lower total cost.\n\nThe results are estimates. Lenders round to the cent, may charge fees and may count interest daily, so your loan agreement can differ slightly.',
};

export const INPUTS = [
  { id: 'amount', label: 'Loan amount', type: 'money', default: 200000, min: 0, step: 1000, main: true },
  { id: 'mode', label: 'Work out', type: 'select', default: 'term', options: [
    { value: 'term', label: 'Monthly payment for a set term' },
    { value: 'payment', label: 'Time to repay with a set payment' }] },
  { id: 'rate', label: 'Interest rate (per year)', type: 'percent', default: 6, min: 0, max: 100, step: 0.05 },
  { id: 'termYears', label: 'Loan term in years (set-term mode)', type: 'number', default: 15, min: 0, max: 50, step: 1 },
  { id: 'monthlyPay', label: 'Monthly payment (set-payment mode)', type: 'money', default: 2000, min: 0, step: 50 },
  { id: 'currency', label: 'Currency', type: 'select', default: 'USD', options: CURRENCIES, advanced: true },
];

const blank = (label, summary, cur) => ({ headline: { label, amount: 0, display: { text: '–' } }, currency: cur, gross: null, lines: [], summary, notes: [] });

export function calculate(v) {
  const cur = curOf(v.currency);
  const P = Math.max(0, num(v.amount));
  const yr = Math.max(0, num(v.rate)) / 100;
  const i = yr / 12;
  const mode = v.mode === 'payment' ? 'payment' : 'term';
  const notes = [];
  if (!(P > 0)) return blank(mode === 'term' ? 'Monthly payment' : 'Time to repay', 'Enter the loan amount.', cur);

  let pay, n;
  if (mode === 'term') {
    const years = Math.max(0, num(v.termYears));
    n = Math.round(years * 12);
    if (!(n > 0)) return blank('Monthly payment', 'Enter a loan term in years.', cur);
    if (Math.abs(years * 12 - n) > 1e-9) notes.push(`The term is rounded to ${n} monthly payments.`);
    pay = payment(P, i, n);
  } else {
    pay = Math.max(0, num(v.monthlyPay));
    if (!(pay > 0)) return blank('Time to repay', 'Enter the monthly payment you plan to make.', cur);
    n = monthsToRepay(P, i, pay);
    if (!Number.isFinite(n) || n > MAX_MONTHS) {
      const min = P * i;
      return { ...blank('Time to repay', Number.isFinite(n)
        ? `At ${fmt(pay, cur)} a month the loan would take more than 100 years to repay; pay more to see a schedule.`
        : `${fmt(pay, cur)} a month does not cover the ${fmt(min, cur)} of interest charged each month, so the loan would never be repaid. Pay more than ${fmt(min, cur)} a month.`, cur),
      lines: [{ id: 'monthly_interest', label: 'Interest in the first month', amount: min, kind: 'info' }] };
    }
  }
  const s = schedule(P, i, pay, cur);
  const total = s.totalPaid;
  const interest = total - P;
  const years = Math.floor(s.months / 12), months = s.months % 12;
  const lengthTxt = `${years ? `${years} year${years === 1 ? '' : 's'}` : ''}${years && months ? ' and ' : ''}${months ? `${months} month${months === 1 ? '' : 's'}` : ''}`;
  const lines = [
    { id: 'payment', label: 'Monthly payment', amount: pay, kind: 'info' },
    { id: 'months', label: 'Number of payments', amount: s.months, kind: 'info', unit: 'payments' },
    { id: 'principal', label: 'Principal (amount borrowed)', amount: P, kind: 'other' },
    { id: 'interest', label: 'Total interest', amount: interest, kind: 'loan' },
    { id: 'total', label: `Total of ${s.months} payments`, amount: total, kind: 'info' },
  ];
  if (mode === 'payment') {
    lines.splice(2, 0, { id: 'last_payment', label: 'Last payment', amount: s.last, kind: 'info' });
    notes.push(`That is ${+n.toFixed(2)} payments of ${fmt(pay, cur)}; the last one is ${fmt(s.last, cur)}.`);
  }
  return {
    headline: mode === 'term' ? { label: 'Monthly payment', amount: pay } : { label: 'Time to repay', amount: s.months, display: { text: lengthTxt } },
    currency: cur,
    gross: total > 0 ? total : null,
    lines,
    summary: mode === 'term'
      ? `Borrowing ${fmt(P, cur)} at ${+(yr * 100).toFixed(4)}% over ${lengthTxt}, you pay ${fmt(pay, cur)} a month, ${fmt(total, cur)} in all, of which ${fmt(interest, cur)} is interest.`
      : `Paying ${fmt(pay, cur)} a month repays ${fmt(P, cur)} at ${+(yr * 100).toFixed(4)}% in ${lengthTxt} (${s.months} payments), ${fmt(total, cur)} in all, of which ${fmt(interest, cur)} is interest.`,
    notes,
    table: s.rows.length && s.rows.length <= 60 ? { title: 'Amortization schedule by year', columns: ['Year', 'Payments', 'Interest', 'Principal', 'Balance'], rows: s.rows } : undefined,
  };
}
