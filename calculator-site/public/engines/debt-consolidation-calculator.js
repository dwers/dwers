// Debt consolidation calculator: up to six debts (balance, yearly rate, monthly payment), each paid off month by month,
// compared with one fixed-rate consolidation loan with an origination fee (taken out of the loan or paid in cash):
// monthly payment, months to be debt-free, total interest and fees, total cost and the loan's fee-adjusted APR.
// Pure ES module, no imports.

const CURRENCIES = [
  { value: 'USD', label: 'US dollar ($)' }, { value: 'GBP', label: 'British pound (£)' }, { value: 'CAD', label: 'Canadian dollar (C$)' },
  { value: 'AUD', label: 'Australian dollar (A$)' }, { value: 'EUR', label: 'Euro (€)' }, { value: 'PKR', label: 'Pakistani rupee (Rs)' },
  { value: 'INR', label: 'Indian rupee (₹)' },
];
const LOC = { USD: 'en-US', GBP: 'en-GB', CAD: 'en-CA', AUD: 'en-AU', EUR: 'en-IE', PKR: 'en-PK', INR: 'en-IN' };
const curOf = (c) => (LOC[c] ? c : 'USD');
const fmt = (n, cur) => new Intl.NumberFormat(LOC[cur], { style: 'currency', currency: cur, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number.isFinite(n) ? n : 0);
const isBlank = (x) => x === '' || x === null || x === undefined || (typeof x === 'string' && x.trim() === '');
const val = (x) => (isBlank(x) ? null : Number.isFinite(Number(x)) ? Number(x) : NaN);
const pos = (x) => { const n = val(x); return n === null || Number.isNaN(n) || n < 0 ? 0 : n; };
const MAX_MONTHS = 600;
const N_DEBTS = 6;

export function payment(B, i, n) {
  if (!(n > 0) || !(B > 0)) return 0;
  return i === 0 ? B / n : B * i * Math.pow(1 + i, n) / (Math.pow(1 + i, n) - 1);
}

/** Pay one debt with a fixed monthly payment. Returns { months, interest, paid, never }. */
export function payDown(B, i, p) {
  if (!(B > 0)) return { months: 0, interest: 0, paid: 0, never: false };
  if (!(p > B * i) && !(p >= B + B * i)) return { months: 0, interest: 0, paid: 0, never: true };
  let bal = B, k = 0, interest = 0, paid = 0;
  const eps = 1e-9 + B * 1e-10;
  while (bal > eps && k < MAX_MONTHS) {
    k++;
    const int = bal * i;
    const pay = Math.min(p, bal + int);
    interest += int; paid += pay; bal = bal + int - pay;
  }
  return { months: k, interest, paid, never: bal > eps, left: bal };
}

/** Monthly rate j with payment(net, j, n) = P (bisection). */
export function impliedMonthlyRate(net, P, n) {
  if (!(net > 0) || !(P > 0) || !(n > 0) || P * n <= net) return 0;
  let lo = 0, hi = 1;
  for (let k = 0; k < 200; k++) { const m = (lo + hi) / 2; if (payment(net, m, n) > P) hi = m; else lo = m; }
  return (lo + hi) / 2;
}

const dur = (m) => {
  const y = Math.floor(m / 12), mo = m % 12; const parts = [];
  if (y) parts.push(`${y} ${y === 1 ? 'year' : 'years'}`);
  if (mo || !y) parts.push(`${mo} ${mo === 1 ? 'month' : 'months'}`);
  return parts.join(' ');
};

export const META = {
  id: 'debt-consolidation-calculator',
  category: 'mortgages-and-loans',
  title: 'Debt Consolidation Calculator: Compare Your Debts with One Loan',
  short: 'Debt consolidation',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'Compare up to six debts with one consolidation loan, fees included: monthly payment, time to be debt-free, total interest and total cost.',
  checked: '2026-12-31',
  sources: [
    { label: 'CFPB: What do I need to know if I\'m thinking about consolidating my credit card debt?', url: 'https://www.consumerfinance.gov/ask-cfpb/what-do-i-need-to-know-if-im-thinking-about-consolidating-my-credit-card-debt-en-1861/' },
    { label: 'CFPB: What is the difference between a loan interest rate and the APR?', url: 'https://www.consumerfinance.gov/ask-cfpb/slug-en-733/' },
    { label: 'Wolfram MathWorld: Mortgage (level payment formula)', url: 'https://mathworld.wolfram.com/Mortgage.html' },
  ],
  assumptions: [
    'Each current debt keeps its rate and its fixed monthly payment until it is paid off; interest is charged monthly at one twelfth of the yearly rate. No new spending is added.',
    'When one current debt is paid off, its payment is not moved to the others (no snowball or avalanche).',
    'The consolidation loan has a fixed rate, fixed monthly payments and pays off every debt you enter in full.',
    'The loan fee is a percentage of the loan amount plus any fixed fee. If it is taken out of the loan, you borrow enough to cover it; if you pay it in cash, you borrow only the debts.',
    'The real APR is the yearly rate (12 x the monthly rate) at which the loan payments equal the money that actually goes to your debts, the way lenders fold fees into the APR. Results are limited to 50 years.',
  ],
  method: [
    'For each debt, month by month: interest = balance x rate / 12, then the payment reduces the balance until it reaches zero.',
    'Loan amount = (sum of balances + fixed fee) / (1 - fee %) when the fee is taken out of the loan, or the sum of balances when it is paid in cash.',
    'Loan payment = L x i x (1 + i)^n / ((1 + i)^n - 1), with L the loan amount, i the yearly rate / 12 and n the months of the term.',
    'Total cost = everything you pay, payments plus any fee paid in cash. Saving = total cost of the current debts - total cost of the loan.',
  ],
  faq: [
    { q: 'Is a debt consolidation loan a good idea?', a: 'It helps when the loan\'s rate, after fees, is lower than the rates you pay now and you can afford the payment. It can cost more if the term is much longer, even with a lower rate, so compare the total cost, not just the monthly payment.' },
    { q: 'Why can a lower monthly payment cost more?', a: 'Stretching the debt over more years means more months of interest. The US Consumer Financial Protection Bureau warns that a longer repayment period can mean you pay much more in total, including fees.' },
    { q: 'How does an origination fee change the cost?', a: 'A fee of, say, 5% is usually taken out of the loan, so to clear $20,000 of debts you borrow about $21,053. The APR includes the fee, so it is higher than the interest rate.' },
    { q: 'What should I do with the old cards?', a: 'A consolidation loan does not fix the reason the debt built up. If you keep spending on the old cards, you can end up with the loan and new card debt.' },
  ],
  guide: 'Debt consolidation replaces several debts, often credit cards and small loans with high rates, with one loan and one monthly payment. Whether it saves money depends on three things: the new rate, the fees and how long you take to repay.\n\nEnter up to six debts with the balance, the yearly interest rate and the monthly payment you make now. The calculator pays each one down month by month to find how long it takes and how much interest it costs. Then enter the consolidation loan: its interest rate, term and any origination fee. Many lenders take the fee out of the loan, so you need to borrow a little more to clear your debts; others let you pay it at the start.\n\nThe results put the two side by side: monthly payment, months until you are debt-free, interest and fees, and the total you would pay. The loan\'s real APR folds the fee into the rate, so you can compare it with your current rates on a like-for-like basis, as the US Consumer Financial Protection Bureau recommends comparing APRs rather than interest rates.\n\nA lower monthly payment is not the same as a cheaper loan. For example, $10,000 of card debt at 20% paid off in three years costs about $13,379 in all; a five-year loan at 11% costs about $13,045, but with a 5% fee taken out of the loan it costs about $13,732. If the totals are close, a shorter loan term, or keeping your current payment and paying the loan off early, often tips the balance. Avoid running the old cards back up once they are cleared.',
};

const debtInputs = [];
for (let d = 1; d <= N_DEBTS; d++) {
  const adv = d > 3 ? { advanced: true } : {};
  debtInputs.push(
    { id: `b${d}`, label: `Debt ${d} balance`, type: 'money', default: [6000, 4000, 2500, 1500, 1000, 800][d - 1], min: 0, step: 100, ...(d === 1 ? { main: true } : {}), ...adv },
    { id: `r${d}`, label: `Debt ${d} rate (yearly)`, type: 'percent', default: [22, 18, 25, 15, 20, 10][d - 1], min: 0, max: 100, step: 0.1, blank: true, ...adv },
    { id: `p${d}`, label: `Debt ${d} monthly payment`, type: 'money', default: [200, 150, 100, 60, 50, 40][d - 1], min: 0, step: 10, ...adv },
  );
}

export const INPUTS = [
  ...debtInputs,
  { id: 'loanRate', label: 'Consolidation loan rate (yearly)', type: 'percent', default: 11, min: 0, max: 100, step: 0.1, required: true },
  { id: 'loanYears', label: 'Loan term (years)', type: 'number', default: 5, min: 0, max: 30, step: 1, required: true },
  { id: 'feePct', label: 'Loan fee (% of loan)', type: 'percent', default: 0, min: 0, max: 50, step: 0.5 },
  { id: 'feeFixed', label: 'Other fixed loan fees', type: 'money', default: 0, min: 0, step: 10, advanced: true },
  { id: 'feeHow', label: 'Fee is', type: 'select', default: 'deducted', options: [{ value: 'deducted', label: 'Taken out of the loan (borrow more)' }, { value: 'upfront', label: 'Paid in cash at the start' }] },
  { id: 'currency', label: 'Currency', type: 'select', default: 'USD', options: CURRENCIES, advanced: true },
];

const empty = (cur, msg, notes = []) => ({ headline: { label: 'Total saving', amount: 0, display: { text: '–' } }, currency: cur, gross: null, lines: [], summary: msg, notes });

export function calculate(v) {
  const cur = curOf(v.currency);
  const debts = [];
  for (let d = 1; d <= N_DEBTS; d++) {
    const b = val(v[`b${d}`]);
    if (b === null || Number.isNaN(b) || b <= 0) continue;
    const rIn = val(v[`r${d}`]); const pIn = val(v[`p${d}`]);
    if (rIn === null || Number.isNaN(rIn) || rIn < 0) return empty(cur, `Enter the interest rate for debt ${d}.`);
    if (pIn === null || Number.isNaN(pIn) || pIn <= 0) return empty(cur, `Enter the monthly payment for debt ${d}.`);
    debts.push({ d, b, r: Math.min(rIn, 100) / 100, p: pIn });
  }
  if (!debts.length) return empty(cur, 'Enter the balance, rate and monthly payment of at least one debt.');
  const notes = [];
  for (const x of debts) {
    x.res = payDown(x.b, x.r / 12, x.p);
    if (x.res.never) {
      const minPay = x.b * x.r / 12;
      return empty(cur, `Debt ${x.d}'s payment of ${fmt(x.p, cur)} ${x.res.months >= MAX_MONTHS ? 'would take more than 50 years to clear it' : `does not cover its monthly interest of ${fmt(minPay, cur)}, so it never gets paid off`}. Raise the payment.`);
    }
  }
  const total = debts.reduce((s, x) => s + x.b, 0);
  const nowPay = debts.reduce((s, x) => s + x.p, 0);
  const nowMonths = Math.max(...debts.map((x) => x.res.months));
  const nowInterest = debts.reduce((s, x) => s + x.res.interest, 0);
  const nowCost = debts.reduce((s, x) => s + x.res.paid, 0);

  const lr = val(v.loanRate); const ly = val(v.loanYears);
  if (lr === null || Number.isNaN(lr) || lr < 0) return empty(cur, 'Enter the consolidation loan\'s interest rate.');
  if (ly === null || Number.isNaN(ly) || ly <= 0) return empty(cur, 'Enter the consolidation loan\'s term in years.');
  let n = Math.round(ly * 12);
  if (n > MAX_MONTHS) { n = MAX_MONTHS; notes.push('Loan term capped at 50 years.'); }
  if (n < 1) n = 1;
  const f = pos(v.feePct) / 100; const ff = pos(v.feeFixed);
  if (f >= 1) return empty(cur, 'The loan fee must be under 100% of the loan.');
  const upfront = v.feeHow === 'upfront';
  const L = upfront ? total : (total + ff) / (1 - f);
  const fee = upfront ? total * f + ff : L - total;
  const i = Math.min(lr, 100) / 100 / 12;
  const P = payment(L, i, n);
  const loanPaid = P * n;
  const loanInterest = loanPaid - L;
  const loanCost = loanPaid + (upfront ? fee : 0);
  const net = upfront ? total - fee : total;
  if (net <= 0) return empty(cur, 'The fees are as large as the debts. Check the fee.');
  const apr = impliedMonthlyRate(net, P, n) * 12;
  const saving = nowCost - loanCost;
  const avgRate = debts.reduce((s, x) => s + x.b * x.r, 0) / total;

  if (P > nowPay) notes.push(`The loan payment is ${fmt(P - nowPay, cur)} a month more than you pay now.`);
  if (n > nowMonths) notes.push(`The loan takes ${dur(n - nowMonths)} longer than your current plan to clear the debt.`);
  if (apr > avgRate && saving < 0) notes.push('The loan\'s APR is above the average rate of your debts, so consolidating costs more.');

  const lines = [
    { id: 'totalDebt', label: 'Total of your debts', amount: total, kind: 'info' },
    { id: 'nowPayment', label: 'Monthly payment now', amount: nowPay, kind: 'info' },
    { id: 'loanPayment', label: 'Loan monthly payment', amount: P, kind: 'info' },
    { id: 'nowMonths', label: 'Months to debt-free now', amount: nowMonths, kind: 'info', unit: 'months' },
    { id: 'loanMonths', label: 'Months with the loan', amount: n, kind: 'info', unit: 'months' },
    { id: 'nowInterest', label: 'Interest on current debts', amount: nowInterest, kind: 'info' },
    { id: 'loanAmount', label: 'Loan amount', amount: L, kind: 'info' },
    { id: 'loanInterest', label: 'Loan interest', amount: loanInterest, kind: 'loan' },
    { id: 'fee', label: upfront ? 'Loan fees (paid in cash)' : 'Loan fees (in the loan)', amount: fee, kind: 'other' },
    { id: 'nowCost', label: 'Total you pay now', amount: nowCost, kind: 'info' },
    { id: 'loanCost', label: 'Total you pay with the loan', amount: loanCost, kind: 'info' },
    { id: 'saving', label: saving >= 0 ? 'Saving with the loan' : 'Extra cost of the loan', amount: Math.abs(saving), kind: 'info' },
    { id: 'avgRate', label: 'Average rate of your debts', amount: avgRate * 100, kind: 'info', unit: '%' },
    { id: 'apr', label: 'Loan APR including fees', amount: apr * 100, kind: 'info', unit: '%' },
  ];
  const rows = debts.map((x) => [`Debt ${x.d}`, fmt(x.b, cur), `${+(x.r * 100).toFixed(2)}%`, fmt(x.p, cur), String(x.res.months), fmt(x.res.interest, cur)]);
  rows.push(['Consolidation loan', fmt(L, cur), `${+(lr).toFixed(2)}%`, fmt(P, cur), String(n), fmt(loanInterest, cur)]);
  return {
    headline: { label: saving >= 0 ? 'Total saving' : 'Extra cost of consolidating', amount: Math.abs(saving) },
    currency: cur, gross: null, lines,
    summary: saving >= 0
      ? `Consolidating ${fmt(total, cur)} into one loan of ${fmt(P, cur)} a month for ${dur(n)} saves ${fmt(saving, cur)} overall (${fmt(loanCost, cur)} against ${fmt(nowCost, cur)}), at an APR of ${+(apr * 100).toFixed(2)}% with fees.`
      : `Consolidating ${fmt(total, cur)} into one loan of ${fmt(P, cur)} a month for ${dur(n)} costs ${fmt(-saving, cur)} more overall (${fmt(loanCost, cur)} against ${fmt(nowCost, cur)}) than paying your debts as you do now.`,
    notes,
    table: { title: 'Current debts and the loan', columns: ['Debt', 'Balance', 'Rate', 'Monthly payment', 'Months', 'Interest'], rows },
  };
}
