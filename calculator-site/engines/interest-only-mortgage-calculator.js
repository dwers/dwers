// Interest-only mortgage calculator: the interest-only payment during the interest-only period, the higher repayment
// payment once it ends (or the lump sum due if the whole term is interest-only), and total interest compared with a
// repayment (amortizing) mortgage over the same term. Monthly interest at the yearly rate / 12. Pure ES module, no imports.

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
const MAX_YEARS = 50;

/** Level monthly payment (MathWorld: B x i x (1+i)^n / ((1+i)^n - 1)). */
export function payment(B, i, n) {
  if (!(n > 0) || !(B > 0)) return 0;
  return i === 0 ? B / n : B * i * Math.pow(1 + i, n) / (Math.pow(1 + i, n) - 1);
}
/** Balance after k level payments P on B at monthly rate i. */
const balanceAfter = (B, i, P, k) => (i === 0 ? B - P * k : B * Math.pow(1 + i, k) - P * (Math.pow(1 + i, k) - 1) / i);

export const META = {
  id: 'interest-only-mortgage-calculator',
  category: 'mortgages-and-loans',
  title: 'Interest-Only Mortgage Calculator: Payments Now and Later',
  short: 'Interest-only mortgage',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'Work out the interest-only payment, the higher payment once the interest-only period ends, and the extra interest compared with a repayment mortgage.',
  checked: '2026-12-31',
  sources: [
    { label: 'CFPB: What is an interest-only loan?', url: 'https://www.consumerfinance.gov/ask-cfpb/what-is-an-interest-only-loan-en-101/' },
    { label: 'Experian: What is an interest-only mortgage? ($360,000 at 7.5%, 10 years interest-only of 30: $2,250, then $2,900.14)', url: 'https://www.experian.com/blogs/ask-experian/what-is-interest-only-mortgage/' },
    { label: 'Wolfram MathWorld: Mortgage (monthly payment formula)', url: 'https://mathworld.wolfram.com/Mortgage.html' },
    { label: 'Moneysmart (ASIC): Interest-only mortgage calculator (suggests testing a 2% rate rise)', url: 'https://moneysmart.gov.au/home-loans/interest-only-mortgage-calculator' },
  ],
  assumptions: [
    'Payments are monthly and interest is charged monthly at one twelfth of the yearly rate.',
    'During the interest-only period you pay only the interest, so the balance stays the same. After it, the full balance is repaid in level payments over the rest of the term.',
    'If the interest-only period is as long as the term, the whole loan is due as one lump sum at the end, as with many UK and Australian interest-only mortgages.',
    'The rate stays the same unless you enter a different rate for after the interest-only period. Fees, taxes and insurance are not included.',
    'The repayment mortgage used for comparison has the same amount, term and starting rate. Terms are limited to 50 years.',
  ],
  method: [
    'Interest-only payment = loan amount x yearly rate / 12.',
    'Payment after the interest-only period = L x i x (1 + i)^m / ((1 + i)^m - 1), where m is the months left after the interest-only period and i the yearly rate / 12.',
    'Total interest = interest-only payment x interest-only months + payment after x months left - loan amount.',
    'Repayment mortgage payment uses the same formula over the whole term; its total interest = payment x all months - loan amount.',
  ],
  faq: [
    { q: 'How much does the payment go up after the interest-only period?', a: 'Often by a lot. On $360,000 at 7.5% with 10 interest-only years in a 30-year term, the payment rises from $2,250 to $2,900.14 a month, nearly 30% more, because the whole balance must be repaid in the remaining 20 years.' },
    { q: 'Does an interest-only mortgage cost more?', a: 'Yes, over the same term. You pay interest on the full balance for longer. In the example above, total interest is about $606,000, against about $546,000 for a 30-year repayment mortgage.' },
    { q: 'What happens at the end of the interest-only period?', a: 'You start repaying the balance with higher monthly payments, repay it all at once, or refinance if you can. The US Consumer Financial Protection Bureau warns not to count on selling or refinancing if you cannot afford the higher payment.' },
    { q: 'What if the whole mortgage is interest-only?', a: 'Then the monthly payment covers only interest and the full amount you borrowed is due at the end of the term. You need a separate plan, such as savings or investments, to repay it.' },
  ],
  guide: 'With an interest-only mortgage you pay just the interest for a set number of years, so the payments are lower at first but the amount you owe does not go down. When the interest-only period ends, you start repaying the balance as well as the interest, usually over the years left in the term, which makes the payment jump.\n\nEnter the loan amount, the rate, the full term and the length of the interest-only period. The calculator shows the interest-only payment, the payment after the switch and how big the jump is. For example, $360,000 at 7.5% costs $2,250 a month interest-only, and $2,900.14 a month for the last 20 years of a 30-year loan once the 10 interest-only years are over.\n\nIt also compares the loan with an ordinary repayment mortgage of the same amount, rate and term. The repayment loan has a higher payment at first but a lower one later, and it costs less in total because the balance starts falling from the first month.\n\nIf the interest-only period covers the whole term, the full loan is due at the end as a lump sum. Rates can change, so try a rate a couple of points higher for after the switch, as Australia\'s Moneysmart suggests, and make sure you could afford the higher payment on your current income.',
};

export const INPUTS = [
  { id: 'amount', label: 'Loan amount', type: 'money', default: 300000, min: 0, step: 1000, main: true },
  { id: 'rate', label: 'Interest rate (yearly)', type: 'percent', default: 6, min: 0, max: 30, step: 0.01 },
  { id: 'termYears', label: 'Full loan term (years)', type: 'number', default: 30, min: 1, max: 50, step: 1 },
  { id: 'ioYears', label: 'Interest-only period (years)', type: 'number', default: 10, min: 0, max: 50, step: 1 },
  { id: 'rateAfter', label: 'Rate after the interest-only period (optional)', type: 'percent', default: 6, min: 0, max: 30, step: 0.01, blank: true, advanced: true, help: 'Leave blank if the rate stays the same.' },
  { id: 'currency', label: 'Currency', type: 'select', default: 'USD', options: CURRENCIES, advanced: true },
];

const empty = (cur, msg) => ({ headline: { label: 'Interest-only payment', amount: 0, display: { text: '–' } }, currency: cur, gross: null, lines: [], summary: msg, notes: [] });

export function calculate(v) {
  const cur = curOf(v.currency);
  const L = val(v.amount);
  if (L === null || Number.isNaN(L) || L <= 0) return empty(cur, 'Enter the loan amount.');
  const rIn = val(v.rate);
  if (rIn === null || Number.isNaN(rIn) || rIn < 0) return empty(cur, 'Enter the interest rate.');
  const T = val(v.termYears); const IOy = val(v.ioYears);
  if (T === null || Number.isNaN(T) || T <= 0) return empty(cur, 'Enter the full loan term in years.');
  if (IOy === null || Number.isNaN(IOy) || IOy < 0) return empty(cur, 'Enter the interest-only period in years (0 or more).');
  const notes = [];
  let n = Math.round(T * 12);
  if (n > MAX_YEARS * 12) { n = MAX_YEARS * 12; notes.push('Term capped at 50 years.'); }
  let m = Math.round(IOy * 12);
  if (m > n) { m = n; notes.push('The interest-only period was longer than the term, so the whole term is treated as interest-only.'); }
  const r = Math.min(rIn, 100) / 100; const i = r / 12;
  const r2In = val(v.rateAfter);
  const r2 = r2In === null || Number.isNaN(r2In) || r2In < 0 ? r : Math.min(r2In, 100) / 100; const i2 = r2 / 12;
  const ioPay = L * i;
  const repPay = payment(L, i, n);
  const repInterest = repPay * n - L;
  const full = m >= n;
  const after = full ? 0 : payment(L, i2, n - m);
  const ioInterest = ioPay * m + (full ? 0 : after * (n - m) - L);
  const extra = ioInterest - repInterest;
  const jump = full ? 0 : after - ioPay;

  const rows = [];
  for (let y = 1; y <= Math.ceil(n / 12) && y <= 60; y++) {
    const k = Math.min(y * 12, n);
    const balIO = k <= m ? L : full ? L : Math.max(0, balanceAfter(L, i2, after, k - m));
    const balRep = Math.max(0, balanceAfter(L, i, repPay, k));
    const payIO = y * 12 <= m ? fmt(ioPay, cur) : (y - 1) * 12 >= m ? fmt(after, cur) : `${fmt(ioPay, cur)} / ${fmt(after, cur)}`;
    rows.push([String(y), payIO, fmt(k === n && !full ? 0 : balIO, cur), fmt(repPay, cur), fmt(k === n ? 0 : balRep, cur)]);
  }
  if (full) notes.push(`The whole ${fmt(L, cur)} is still owed at the end of the term and must be repaid in one go.`);
  if (m === 0) notes.push('With no interest-only period this is an ordinary repayment mortgage.');
  if (r2 !== r) notes.push(`After the interest-only period the rate changes to ${+(r2 * 100).toFixed(3)}%; the repayment mortgage for comparison stays at ${+(r * 100).toFixed(3)}%.`);
  const lines = [
    { id: 'ioPayment', label: `Interest-only payment (first ${m} months)`, amount: ioPay, kind: 'info' },
    full
      ? { id: 'balloon', label: 'Lump sum due at the end', amount: L, kind: 'info' }
      : { id: 'afterPayment', label: `Payment after, for ${n - m} months`, amount: after, kind: 'info' },
    { id: 'jump', label: 'Payment rise when interest-only ends', amount: jump, kind: 'info' },
    { id: 'ioInterest', label: 'Total interest, interest-only loan', amount: ioInterest, kind: 'loan' },
    { id: 'repPayment', label: 'Repayment mortgage payment', amount: repPay, kind: 'info' },
    { id: 'repInterest', label: 'Total interest, repayment mortgage', amount: repInterest, kind: 'info' },
    { id: 'extraInterest', label: extra >= 0 ? 'Extra interest with interest-only' : 'Interest saved with interest-only', amount: Math.abs(extra), kind: 'info' },
  ];
  return {
    headline: { label: 'Interest-only payment', amount: ioPay },
    currency: cur, gross: null, lines,
    summary: full
      ? `You pay ${fmt(ioPay, cur)} a month in interest for ${m} months and still owe ${fmt(L, cur)} at the end; total interest is ${fmt(ioInterest, cur)}, ${fmt(Math.abs(extra), cur)} ${extra >= 0 ? 'more' : 'less'} than a repayment mortgage at ${fmt(repPay, cur)} a month.`
      : `You pay ${fmt(ioPay, cur)} a month for ${m} months, then ${fmt(after, cur)} a month for ${n - m} months (${fmt(jump, cur)} more). Total interest is ${fmt(ioInterest, cur)}, ${fmt(Math.abs(extra), cur)} ${extra >= 0 ? 'more' : 'less'} than a repayment mortgage at ${fmt(repPay, cur)} a month.`,
    notes,
    table: { title: 'Payments and balance by year', columns: ['Year', 'Interest-only loan payment', 'Interest-only loan balance', 'Repayment payment', 'Repayment balance'], rows },
  };
}
