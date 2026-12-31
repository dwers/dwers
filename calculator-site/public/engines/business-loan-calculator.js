// Business loan calculator: payment (monthly, every two weeks or weekly), total interest, origination, documentation and
// other fees, and the effective APR those fees imply (Regulation Z Appendix J actuarial method). Pure ES module, no imports.

const CURRENCIES = [
  { value: 'USD', label: 'US dollar ($)' }, { value: 'GBP', label: 'British pound (£)' }, { value: 'CAD', label: 'Canadian dollar (C$)' },
  { value: 'AUD', label: 'Australian dollar (A$)' }, { value: 'EUR', label: 'Euro (€)' }, { value: 'PKR', label: 'Pakistani rupee (Rs)' },
  { value: 'INR', label: 'Indian rupee (₹)' },
];
const LOC = { USD: 'en-US', GBP: 'en-GB', CAD: 'en-CA', AUD: 'en-AU', EUR: 'en-IE', PKR: 'en-PK', INR: 'en-IN' };
const curOf = (c) => (LOC[c] ? c : 'USD');
const fmt = (n, cur) => new Intl.NumberFormat(LOC[cur], { style: 'currency', currency: cur, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number.isFinite(n) ? n : 0);
const num = (x) => (Number.isFinite(Number(x)) ? Number(x) : 0);
const pct = (x) => `${+(x * 100).toFixed(3)}%`;

const FREQ = { monthly: [12, 'Monthly', 'a month'], biweekly: [26, 'Every two weeks', 'every two weeks'], weekly: [52, 'Weekly', 'a week'] };

export function payment(P, i, n) {
  if (!(n > 0) || !(P > 0)) return 0;
  return i === 0 ? P / n : P * i / (1 - Math.pow(1 + i, -n));
}
/** Present value of n payments of A at rate i per period. */
const pv = (A, i, n) => (i === 0 ? A * n : A * (1 - Math.pow(1 + i, -n)) / i);
/** Rate per period that makes n payments of A worth `received` today (bisection, capped at 200 steps). */
export function solveRate(received, A, n) {
  if (!(received > 0) || !(A > 0) || !(n > 0)) return NaN;
  if (A * n <= received) return 0;
  let lo = 0, hi = 1;
  while (pv(A, hi, n) > received && hi < 1e6) hi *= 2;
  for (let k = 0; k < 200; k++) { const m = (lo + hi) / 2; if (pv(A, m, n) > received) lo = m; else hi = m; }
  return (lo + hi) / 2;
}

export const META = {
  id: 'business-loan-calculator',
  category: 'mortgages-and-loans',
  title: 'Business Loan Calculator with Fees and True APR',
  short: 'Business loan',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'Business loan payment (monthly, every two weeks or weekly), total interest, origination and other fees, and the true APR the fees imply.',
  checked: '2026-12-31',
  sources: [
    { label: 'CFPB: Regulation Z, Appendix J (annual percentage rate computations for closed-end credit)', url: 'https://www.consumerfinance.gov/rules-policy/regulations/1026/2026-01-01/j/' },
    { label: 'Calculator.net: Business Loan Calculator (independent check of payment, interest and real APR)', url: 'https://www.calculator.net/business-loan-calculator.html' },
  ],
  assumptions: [
    'The interest rate is fixed and interest is charged once per payment period at the yearly rate divided by the number of payments a year (12, 26 or 52).',
    'All payments are equal and made at the end of each period.',
    'Fees are paid when the loan starts, either out of your own pocket or taken from the money you receive; if you add them to the loan, you borrow them too and pay interest on them.',
    'The effective APR is the rate per payment period that makes the payments worth exactly the money you actually get, multiplied by the payments a year, as in Regulation Z Appendix J.',
    'Ongoing fees (monthly service, annual or prepayment fees) and factor-rate merchant cash advances are not covered.',
  ],
  method: [
    'Payments a year f = 12, 26 or 52; number of payments n = years x f; rate per payment i = yearly rate / f.',
    'Upfront fees = origination fee % x loan amount + documentation fee + other fees.',
    'Amount repaid by payments = loan amount, plus the fees if you add them to the loan; payment = that amount x i / (1 - (1 + i) to the power -n).',
    'Money you actually get = loan amount, less the fees unless you add them to the loan (then the full loan amount).',
    'Effective APR = the rate per period that discounts the n payments back to the money you get, times f, found by bisection.',
  ],
  faq: [
    { q: 'Why is the APR higher than the interest rate?', a: 'Fees reduce the money you actually get, but you still repay the full loan with interest. Spreading the fees over the loan as if they were interest gives the APR. A $10,000 five-year loan at 10% with $1,250 of fees has an APR of about 15.9%.' },
    { q: 'Do fees matter more on short loans?', a: 'Yes. The same fee is spread over fewer payments, so it adds more to the yearly rate. On a $10,000 loan at 10%, a 3% fee adds about 1.3 points to the APR over five years but about 10.7 points over six months.' },
    { q: 'Should I pay weekly or monthly?', a: 'At the same yearly rate, paying weekly or every two weeks reduces the balance a little faster, so total interest is slightly lower. Many online lenders take weekly or daily payments; make sure your cash flow can support them.' },
    { q: 'What is an origination fee?', a: 'A one-time charge for setting up the loan, usually a percentage of the amount borrowed. Many lenders take it out of the money they send you, so you receive less than the loan amount.' },
  ],
  guide: 'The interest rate on a business loan is only part of its cost. Lenders often charge an origination fee of a few percent, a documentation or underwriting fee, and other one-time charges. Because the fee is usually taken from the money you receive, you might borrow $50,000 but only get $48,300 while repaying the full $50,000 with interest. This calculator adds those fees to the picture and works out the effective annual percentage rate, the single yearly rate that reflects both the interest and the fees.\n\nThe APR is found the way US Truth in Lending rules (Regulation Z, Appendix J) describe: find the rate per payment period that makes your payments worth exactly what you received, then multiply it by the number of payment periods in a year. That makes loans with different fees, rates and payment schedules comparable. The shorter the term, the more a fixed fee raises the APR.\n\nChoose monthly, every two weeks or weekly payments to match the offer. The rate per payment is the yearly rate divided by the number of payments a year. If you add the fees to the loan instead of paying them upfront, you receive the full loan amount but borrow the fees too, which raises each payment and the interest.\n\nThe figures are estimates for comparing offers. A lender quoting a factor rate (for example 1.2 times the advance) or charging ongoing fees needs a different comparison; ask for the APR and the full repayment schedule in writing.',
};

export const INPUTS = [
  { id: 'amount', label: 'Loan amount', type: 'money', default: 50000, min: 0, step: 1000, main: true },
  { id: 'rate', label: 'Interest rate (per year)', type: 'percent', default: 10, min: 0, max: 100, step: 0.05 },
  { id: 'termYears', label: 'Loan term (years)', type: 'number', default: 5, min: 0, max: 30, step: 0.5 },
  { id: 'frequency', label: 'Payments', type: 'select', default: 'monthly', options: Object.entries(FREQ).map(([value, f]) => ({ value, label: f[1] })) },
  { id: 'originationPct', label: 'Origination fee (% of loan)', type: 'percent', default: 3, min: 0, max: 20, step: 0.25 },
  { id: 'docFee', label: 'Documentation fee', type: 'money', default: 0, min: 0, step: 50 },
  { id: 'otherFees', label: 'Other upfront fees', type: 'money', default: 0, min: 0, step: 50 },
  { id: 'financeFees', label: 'Add the fees to the loan', type: 'checkbox', default: false, help: 'Leave unticked if the fees are paid upfront or taken from the money you receive.' },
  { id: 'currency', label: 'Currency', type: 'select', default: 'USD', options: CURRENCIES, advanced: true },
];

const blank = (summary, cur) => ({ headline: { label: 'Payment', amount: 0, display: { text: '–' } }, currency: cur, gross: null, lines: [], summary, notes: [] });

export function calculate(v) {
  const cur = curOf(v.currency);
  const L = Math.max(0, num(v.amount));
  const yr = Math.max(0, num(v.rate)) / 100;
  const [f, freqLabel, perTxt] = FREQ[v.frequency] || FREQ.monthly;
  const years = Math.max(0, num(v.termYears));
  const n = Math.round(years * f);
  if (!(L > 0)) return blank('Enter the loan amount.', cur);
  if (!(n > 0)) return blank('Enter the loan term in years.', cur);
  const orig = L * Math.min(100, Math.max(0, num(v.originationPct))) / 100;
  const doc = Math.max(0, num(v.docFee));
  const other = Math.max(0, num(v.otherFees));
  const fees = orig + doc + other;
  const financed = !!v.financeFees;
  const P = financed ? L + fees : L;
  const received = financed ? L : L - fees;
  const notes = [];
  if (Math.abs(years * f - n) > 1e-9) notes.push(`The term is rounded to ${n} payments.`);
  if (!(received > 0)) return { ...blank('The fees are as large as the loan, so you would receive nothing. Check the fee amounts.', cur), lines: [{ id: 'fees', label: 'Upfront fees', amount: fees, kind: 'other' }] };

  const i = yr / f;
  const pay = payment(P, i, n);
  const total = pay * n;
  const interest = total - P;
  const apr = solveRate(received, pay, n) * f;
  const cost = interest + fees;

  const rows = []; let bal = P, yi = 0, yp = 0, yn = 0;
  for (let k = 1; k <= n; k++) {
    const int = bal * i; const prin = Math.min(bal, pay - int); bal = Math.max(0, bal - prin); yi += int; yp += prin; yn++;
    if (k % f === 0 || k === n) { rows.push([String(Math.ceil(k / f)), String(yn), fmt(yi, cur), fmt(yp, cur), fmt(k === n ? 0 : bal, cur)]); yi = 0; yp = 0; yn = 0; }
  }
  if (fees > 0) notes.push(financed
    ? `The ${fmt(fees, cur)} of fees is added to the loan, so you borrow ${fmt(P, cur)} and pay interest on the fees too.`
    : `You receive ${fmt(received, cur)} after ${fmt(fees, cur)} of fees, but repay the full ${fmt(L, cur)} with interest.`);
  if (apr - yr > 0.05) notes.push('The fees add more than 5 percentage points to the yearly cost; compare offers by APR, not by the interest rate alone.');

  return {
    headline: { label: `Payment (${freqLabel.toLowerCase()})`, amount: pay },
    currency: cur,
    gross: total + (financed ? 0 : fees) > 0 ? total + (financed ? 0 : fees) : null,
    lines: [
      { id: 'payment', label: `Payment (${freqLabel.toLowerCase()})`, amount: pay, kind: 'info' },
      { id: 'principal', label: financed ? 'Amount borrowed (with fees)' : 'Amount borrowed', amount: P, kind: 'other' },
      { id: 'interest', label: 'Total interest', amount: interest, kind: 'loan' },
      { id: 'origination', label: 'Origination fee', amount: orig, kind: 'other' },
      { id: 'doc_fee', label: 'Documentation fee', amount: doc, kind: 'other' },
      { id: 'other_fees', label: 'Other fees', amount: other, kind: 'other' },
      { id: 'fees', label: 'Total upfront fees', amount: fees, kind: 'info' },
      { id: 'received', label: 'Money you actually get', amount: received, kind: 'info' },
      { id: 'total', label: `Total of ${n} payments`, amount: total, kind: 'info' },
      { id: 'cost', label: 'Cost of the loan (interest + fees)', amount: cost, kind: 'info' },
      { id: 'apr', label: 'Effective APR', amount: apr * 100, kind: 'info', unit: '%' },
    ],
    summary: `You pay ${fmt(pay, cur)} ${perTxt} for ${n} payments. Interest of ${fmt(interest, cur)} plus ${fmt(fees, cur)} of fees makes the loan cost ${fmt(cost, cur)}, an effective APR of ${pct(apr)} against a ${pct(yr)} interest rate.`,
    notes,
    table: rows.length <= 60 ? { title: 'Repayment schedule by year', columns: ['Year', 'Payments', 'Interest', 'Principal', 'Balance'], rows } : undefined,
  };
}
