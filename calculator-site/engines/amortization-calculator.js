// Amortization calculator: monthly payment, yearly amortization schedule, optional start date, and the effect of
// extra monthly and yearly payments (interest saved, months saved, new payoff date). Pure ES module, no imports.

const CURRENCIES = [
  { value: 'USD', label: 'US dollar ($)' }, { value: 'GBP', label: 'British pound (£)' }, { value: 'CAD', label: 'Canadian dollar (C$)' },
  { value: 'AUD', label: 'Australian dollar (A$)' }, { value: 'EUR', label: 'Euro (€)' },
];
const LOC = { USD: 'en-US', GBP: 'en-GB', CAD: 'en-CA', AUD: 'en-AU', EUR: 'en-IE' };
const curOf = (c) => (LOC[c] ? c : 'USD');
const fmt = (n, cur) => new Intl.NumberFormat(LOC[cur], { style: 'currency', currency: cur, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number.isFinite(n) ? n : 0);
const num = (x) => (Number.isFinite(Number(x)) ? Number(x) : 0);
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const payment = (P, i, n) => (n <= 0 ? 0 : i === 0 ? P / n : P * i / (1 - Math.pow(1 + i, -n)));
const ym = (m) => (m >= 12 ? `${Math.floor(m / 12)} year${Math.floor(m / 12) === 1 ? '' : 's'}${m % 12 ? ` ${m % 12} month${m % 12 === 1 ? '' : 's'}` : ''}` : `${m} month${m === 1 ? '' : 's'}`);

/** Month-by-month amortization. extraMonthly is added to every payment; extraYearly to every 12th payment. */
export function amortize(P, i, n, pay, extraMonthly = 0, extraYearly = 0) {
  const months = []; let bal = P;
  for (let k = 1; k <= n * 2 && bal > 1e-9; k++) {
    const int = bal * i;
    let prin = pay - int + extraMonthly + (k % 12 === 0 ? extraYearly : 0);
    if (k >= n && extraMonthly === 0 && extraYearly === 0) prin = bal; // last scheduled payment clears rounding dust
    prin = Math.min(bal, Math.max(0, prin));
    bal -= prin;
    months.push({ k, int, prin, bal: bal < 1e-7 ? 0 : bal });
    if (k > 1200) break;
  }
  return months;
}

export const META = {
  id: 'amortization-calculator',
  category: 'mortgages-and-loans',
  title: 'Amortization Calculator with Extra Payments',
  short: 'Amortization',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'Monthly payment and year-by-year amortization schedule for any loan, with extra monthly or yearly payments, interest saved and the new payoff date.',
  checked: '2026-12-31',
  sources: [
    { label: 'Calculator.net: Amortization Calculator (independent check of the payment and yearly schedule)', url: 'https://www.calculator.net/amortization-calculator.html' },
  ],
  assumptions: [
    'Interest is charged monthly at the yearly rate divided by 12, and the rate does not change.',
    'Extra monthly payments are added to every payment from the first one; an extra yearly payment is made with every 12th payment.',
    'All extra payments go straight to the balance (principal) and the regular payment stays the same, so the loan ends sooner.',
    'Payments are not rounded to the cent, so totals can differ from a lender statement by a few cents.',
  ],
  method: [
    'Monthly payment = amount x r / (1 - (1 + r) to the power of minus the number of months), where r is the yearly rate / 12.',
    'Each month, interest = balance x r; the rest of the payment, plus any extra payment, reduces the balance.',
    'The schedule is added up by loan year, or by calendar year when you give a start month.',
    'Interest saved and time saved compare the loan with your extra payments against the same loan without them.',
  ],
  faq: [
    { q: 'Why is most of my early payment interest?', a: 'Interest is charged on what you still owe. At the start the balance is at its highest, so the interest part is large; as the balance falls, more of the same payment goes to principal.' },
    { q: 'How much does paying extra save?', a: 'Every extra dollar cuts the balance that interest is charged on for the rest of the loan. On a 30-year mortgage, a modest extra monthly payment can save tens of thousands in interest and years of payments. Enter an extra amount to see your figures.' },
    { q: 'Should I check for prepayment penalties?', a: 'Yes. Most mortgages and car loans allow extra payments without a fee, but some loans charge a prepayment penalty. Check your loan agreement, and ask your lender to apply extra money to principal.' },
  ],
  guide: 'An amortization schedule shows how each payment on a loan is split between interest and principal, and how the balance falls over time. With a fixed-rate loan the payment stays the same, but the split changes: early on most of it is interest, and towards the end most of it repays the balance.\n\nThis calculator gives the monthly payment, total interest and a year-by-year schedule. Add a start month to see calendar years and the month your loan will be paid off.\n\nExtra payments are the simplest way to cut the cost of a loan. Because interest is charged on the remaining balance, money paid early saves interest for every month that follows. Try an extra monthly amount, a yearly lump sum such as a tax refund or bonus, or both, and compare the interest saved and months saved. Before paying extra, make sure your lender applies it to principal and does not charge a prepayment penalty, and keep an emergency fund, since money paid into a loan is hard to get back.\n\nFigures are estimates for planning. Lenders may round payments and count interest by days, so a statement can differ by a few cents.',
};

export const INPUTS = [
  { id: 'amount', label: 'Loan amount', type: 'money', default: 200000, min: 0, step: 1000, main: true },
  { id: 'rate', label: 'Interest rate (per year)', type: 'percent', default: 6, min: 0, max: 50, step: 0.05 },
  { id: 'termYears', label: 'Loan term (years)', type: 'number', default: 30, min: 0, max: 50, step: 1 },
  { id: 'termMonths', label: 'Plus months', type: 'number', default: 0, min: 0, max: 11, step: 1 },
  { id: 'extraMonthly', label: 'Extra payment every month', type: 'money', default: 100, min: 0, step: 25 },
  { id: 'extraYearly', label: 'Extra payment once a year', type: 'money', default: 0, min: 0, step: 100, help: 'Paid with every 12th payment.' },
  { id: 'startMonth', label: 'First payment month (optional)', type: 'select', default: '0', options: [{ value: '0', label: 'Not set' }, ...MONTHS.map((m, k) => ({ value: String(k + 1), label: m }))], advanced: true },
  { id: 'startYear', label: 'First payment year', type: 'number', default: 2027, min: 1950, max: 2100, step: 1, advanced: true },
  { id: 'currency', label: 'Currency', type: 'select', default: 'USD', options: CURRENCIES, advanced: true },
];

export function calculate(v) {
  const cur = curOf(v.currency);
  const P = Math.max(0, num(v.amount));
  const r = Math.max(0, num(v.rate)) / 100;
  const n = Math.round(Math.max(0, num(v.termYears)) * 12 + Math.min(11, Math.max(0, num(v.termMonths))));
  const i = r / 12;
  const pay = payment(P, i, n);
  const xm = Math.max(0, num(v.extraMonthly));
  const xy = Math.max(0, num(v.extraYearly));
  const base = amortize(P, i, n, pay);
  const sched = (xm || xy) ? amortize(P, i, n, pay, xm, xy) : base;
  const sum = (a, key) => a.reduce((s, x) => s + x[key], 0);
  const baseInt = sum(base, 'int');
  const int = sum(sched, 'int');
  const months = sched.length;
  const paid = P + int;
  const sm = Math.round(num(v.startMonth));
  const sy = Math.round(num(v.startYear)) || 2027;
  const hasDate = sm >= 1 && sm <= 12;
  const dateOf = (k) => { const t = sy * 12 + (sm - 1) + (k - 1); return `${MONTHS[t % 12]} ${Math.floor(t / 12)}`; };

  const rows = []; let yi = 0, yp = 0, key = null;
  const keyOf = (k) => (hasDate ? Math.floor((sy * 12 + (sm - 1) + (k - 1)) / 12) : Math.ceil(k / 12));
  sched.forEach((x, idx) => {
    const kk = keyOf(x.k);
    if (key !== null && kk !== key) { rows.push([String(key), fmt(yi, cur), fmt(yp, cur), fmt(sched[idx - 1].bal, cur)]); yi = 0; yp = 0; }
    key = kk; yi += x.int; yp += x.prin;
  });
  if (sched.length) rows.push([String(key), fmt(yi, cur), fmt(yp, cur), fmt(0, cur)]);

  const extra = xm > 0 || xy > 0;
  const saved = baseInt - int;
  const monthsSaved = base.length - months;
  const lines = [
    { id: 'payment', label: 'Monthly payment', amount: pay, kind: 'info' },
    { id: 'principal', label: 'Principal', amount: P, kind: 'other' },
    { id: 'interest', label: extra ? 'Total interest (with extra payments)' : 'Total interest', amount: int, kind: 'loan' },
    { id: 'total', label: 'Total paid', amount: paid, kind: 'info' },
  ];
  if (extra) {
    lines.push({ id: 'interest_without', label: 'Total interest without extra payments', amount: baseInt, kind: 'info' });
    lines.push({ id: 'interest_saved', label: 'Interest saved', amount: saved, kind: 'info' });
    lines.push({ id: 'months_saved', label: 'Paid off sooner by', amount: monthsSaved, kind: 'info', unit: 'months' });
  }
  lines.push({ id: 'months', label: 'Number of payments', amount: months, kind: 'info', unit: 'payments' });
  const payoff = hasDate && months ? ` Your last payment is in ${dateOf(months)}.` : '';
  const notes = [];
  if (n === 0) notes.push('Enter a loan term to see the payment.');
  if (extra && hasDate && base.length) notes.push(`Without extra payments the loan would end in ${dateOf(base.length)}.`);
  return {
    headline: { label: 'Monthly payment', amount: pay },
    currency: cur,
    gross: paid > 0 ? paid : null,
    lines,
    summary: extra
      ? `You pay ${fmt(pay, cur)} a month plus your extra payments, clear the loan in ${ym(months)} instead of ${ym(base.length)}, and save ${fmt(saved, cur)} of interest.${payoff}`
      : `You pay ${fmt(pay, cur)} a month for ${ym(months)}, ${fmt(paid, cur)} in all, of which ${fmt(int, cur)} is interest.${payoff}`,
    notes,
    table: rows.length && rows.length <= 60 ? { title: hasDate ? 'Amortization schedule by calendar year' : 'Amortization schedule by year', columns: ['Year', 'Interest', 'Principal', 'Ending balance'], rows } : undefined,
    payoffMonths: months,
  };
}
