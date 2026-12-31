// Personal loan calculator: monthly payment, total interest, origination fee (deducted, paid upfront or added to the loan)
// and the APR including the fee (US Regulation Z actuarial method for a regular monthly loan). Pure ES module, no imports.

const CURRENCIES = [
  { value: 'USD', label: 'US dollar ($)' }, { value: 'GBP', label: 'British pound (£)' }, { value: 'CAD', label: 'Canadian dollar (C$)' },
  { value: 'AUD', label: 'Australian dollar (A$)' }, { value: 'EUR', label: 'Euro (€)' },
];
const LOC = { USD: 'en-US', GBP: 'en-GB', CAD: 'en-CA', AUD: 'en-AU', EUR: 'en-IE' };
const curOf = (c) => (LOC[c] ? c : 'USD');
const fmt = (n, cur) => new Intl.NumberFormat(LOC[cur], { style: 'currency', currency: cur, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number.isFinite(n) ? n : 0);
const num = (x) => (Number.isFinite(Number(x)) ? Number(x) : 0);
const payment = (P, i, n) => (n <= 0 ? 0 : i === 0 ? P / n : P * i / (1 - Math.pow(1 + i, -n)));

/** Monthly rate i such that n payments of pmt, the first one month out, are worth af today (Regulation Z Appendix J, regular loan). */
export function aprRegular(af, pmt, n) {
  if (!(af > 0) || !(n > 0) || !(pmt > 0)) return NaN;
  if (pmt * n <= af) return pmt * n === af ? 0 : NaN;
  const pv = (i) => (i === 0 ? pmt * n : pmt * (1 - Math.pow(1 + i, -n)) / i);
  let lo = 0, hi = 1;
  while (pv(hi) > af && hi < 1e6) hi *= 2;
  for (let k = 0; k < 200; k++) { const m = (lo + hi) / 2; if (pv(m) > af) lo = m; else hi = m; if (hi - lo < 1e-16) break; }
  return ((lo + hi) / 2) * 12;
}

export const META = {
  id: 'personal-loan-calculator',
  category: 'mortgages-and-loans',
  title: 'Personal Loan Calculator with Origination Fee and APR',
  short: 'Personal loan',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'Monthly payment, total interest and the real APR of a personal loan once the origination fee is included, whether it is deducted, paid upfront or added.',
  checked: '2026-12-31',
  sources: [
    { label: 'Calculator.net: Personal Loan Calculator (independent check; explains that most lenders deduct the origination fee)', url: 'https://www.calculator.net/personal-loan-calculator.html' },
    { label: 'Calculator.net: APR Calculator (independent check of APR with upfront fees)', url: 'https://www.calculator.net/apr-calculator.html' },
    { label: 'CFPB: Regulation Z, Appendix J, APR computations (actuarial method)', url: 'https://www.consumerfinance.gov/rules-policy/regulations/1026/2026-04-08/j/' },
  ],
  assumptions: [
    'The rate is fixed and payments are monthly, the first one month after you get the money.',
    'The origination fee is a percentage of the loan amount.',
    'A deducted fee comes out of the money you receive, but you repay the full loan amount; this is how most personal lenders charge it.',
    'A fee added to the loan is borrowed too, so you pay interest on it.',
    'Late fees, optional insurance and prepayment are not included.',
  ],
  method: [
    'Origination fee = loan amount x fee percentage.',
    'Monthly payment = amount owed x r / (1 - (1 + r) to the power of minus the number of months), with r the yearly rate / 12; the amount owed includes the fee only if it is added to the loan.',
    'The cash you actually get (the amount financed) is the loan amount minus the fee when the fee is deducted or paid upfront, or the loan amount when the fee is added.',
    'The APR is the yearly rate at which your payments are worth exactly the cash you get, found by repeated trial as Regulation Z Appendix J describes.',
    'Total cost of the loan = total interest + origination fee.',
  ],
  faq: [
    { q: 'What is an origination fee?', a: 'A one-off charge for setting up the loan, usually 1% to 10% of the amount. Most lenders take it out of the loan, so if you borrow $10,000 with a 5% fee you receive $9,500 but repay $10,000 plus interest.' },
    { q: 'How do I get the amount I need after the fee?', a: 'If the fee is deducted, divide the amount you need by 1 minus the fee rate. To receive $10,000 with a 5% fee, borrow $10,000 / 0.95 = $10,526.32.' },
    { q: 'Why is the APR higher than the interest rate?', a: 'The APR counts the fee as part of the cost of borrowing. Because you get less cash than you repay, the effective yearly cost is higher than the interest rate, especially on short loans.' },
  ],
  guide: 'A personal loan is an unsecured installment loan with a fixed rate and fixed monthly payments, usually over two to seven years. The cost has two parts: interest, which depends on the rate and the term, and often an origination fee charged when the loan is made.\n\nHow the fee is charged matters. Most online lenders deduct it, so the money that reaches your account is less than the loan amount, while your payments are based on the full amount. Some lenders ask for it upfront, and some add it to the balance, which means you also pay interest on it. This calculator handles all three and shows the cash you actually receive.\n\nThe annual percentage rate (APR) puts the interest and the fee into one yearly figure, so it is the best number for comparing offers. A loan at 9% with a 6% fee can cost more than a loan at 11% with no fee, particularly over a short term. Look at the total cost too: a longer term lowers the payment but increases the interest you pay.\n\nRates and fees depend on your credit score, income and existing debts. Prequalify with several lenders, which usually uses a soft credit check, and compare APRs for the same amount and term before you apply.',
};

export const INPUTS = [
  { id: 'amount', label: 'Loan amount', type: 'money', default: 20000, min: 0, step: 500, main: true },
  { id: 'rate', label: 'Interest rate (per year)', type: 'percent', default: 10, min: 0, max: 60, step: 0.05 },
  { id: 'termYears', label: 'Loan term (years)', type: 'number', default: 5, min: 0, max: 15, step: 1 },
  { id: 'termMonths', label: 'Plus months', type: 'number', default: 0, min: 0, max: 11, step: 1 },
  { id: 'feePct', label: 'Origination fee', type: 'percent', default: 5, min: 0, max: 15, step: 0.25 },
  { id: 'feeMode', label: 'How the fee is charged', type: 'select', default: 'deducted', options: [
    { value: 'deducted', label: 'Taken out of the loan (most lenders)' },
    { value: 'upfront', label: 'Paid separately upfront' },
    { value: 'added', label: 'Added to the loan balance' }] },
  { id: 'currency', label: 'Currency', type: 'select', default: 'USD', options: CURRENCIES, advanced: true },
];

export function calculate(v) {
  const cur = curOf(v.currency);
  const amount = Math.max(0, num(v.amount));
  const r = Math.max(0, num(v.rate)) / 100;
  const n = Math.round(Math.max(0, num(v.termYears)) * 12 + Math.min(11, Math.max(0, num(v.termMonths))));
  const fee = amount * Math.max(0, num(v.feePct)) / 100;
  const mode = ['deducted', 'upfront', 'added'].includes(v.feeMode) ? v.feeMode : 'deducted';
  const owed = mode === 'added' ? amount + fee : amount;
  const received = mode === 'deducted' ? amount - fee : amount;
  const af = mode === 'added' ? amount : amount - fee;
  const pay = payment(owed, r / 12, n);
  const total = pay * n;
  const interest = total - owed;
  const apr = aprRegular(af, pay, n);
  const aprPct = Number.isFinite(apr) ? apr * 100 : 0;
  const cost = interest + fee;
  const notes = [];
  if (mode === 'deducted' && fee > 0) notes.push(`To receive the full ${fmt(amount, cur)} after a deducted fee, you would need to borrow ${fmt(amount / (1 - num(v.feePct) / 100), cur)}.`);
  if (n === 0) notes.push('Enter a loan term to see the payment.');
  return {
    headline: { label: `Monthly payment · APR ${aprPct.toFixed(3)}%`, amount: pay },
    currency: cur,
    gross: owed + interest + (mode === 'added' ? 0 : fee) > 0 ? owed + interest + (mode === 'added' ? 0 : fee) : null,
    lines: [
      { id: 'payment', label: 'Monthly payment', amount: pay, kind: 'info' },
      { id: 'apr', label: 'APR including the fee', amount: +aprPct.toFixed(3), kind: 'info', unit: '%' },
      { id: 'received', label: 'Cash you receive', amount: received, kind: 'info' },
      { id: 'principal', label: 'Loan amount repaid', amount: amount, kind: 'other' },
      { id: 'fee', label: 'Origination fee', amount: fee, kind: 'other' },
      { id: 'interest', label: 'Total interest', amount: interest, kind: 'loan' },
      { id: 'cost', label: 'Total cost of the loan (interest + fee)', amount: cost, kind: 'info' },
      { id: 'total', label: `Total of ${n} payments`, amount: total, kind: 'info' },
    ],
    summary: n > 0
      ? `You pay ${fmt(pay, cur)} a month for ${n} months; the loan costs ${fmt(cost, cur)} in interest and fees, an APR of ${aprPct.toFixed(2)}% against a ${+(r * 100).toFixed(4)}% interest rate.`
      : 'Enter a loan term to see your payment.',
    notes,
    apr,
  };
}
