// Credit card payoff calculator: months to pay off and total interest for a fixed monthly payment, or the payment needed to
// clear the balance in a chosen number of months, compared with paying only a typical minimum. Pure ES module, no imports.

const CURRENCIES = [
  { value: 'USD', label: 'US dollar ($)' }, { value: 'GBP', label: 'British pound (£)' }, { value: 'CAD', label: 'Canadian dollar (C$)' },
  { value: 'AUD', label: 'Australian dollar (A$)' }, { value: 'EUR', label: 'Euro (€)' },
];
const LOC = { USD: 'en-US', GBP: 'en-GB', CAD: 'en-CA', AUD: 'en-AU', EUR: 'en-IE' };
const curOf = (c) => (LOC[c] ? c : 'USD');
const fmt = (n, cur) => new Intl.NumberFormat(LOC[cur], { style: 'currency', currency: cur, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number.isFinite(n) ? n : 0);
const num = (x) => (Number.isFinite(Number(x)) ? Number(x) : 0);
const payment = (P, i, n) => (n <= 0 ? 0 : i === 0 ? P / n : P * i / (1 - Math.pow(1 + i, -n)));
const ym = (m) => { const y = Math.floor(m / 12), r = m % 12; return [y ? `${y} year${y === 1 ? '' : 's'}` : '', r ? `${r} month${r === 1 ? '' : 's'}` : ''].filter(Boolean).join(' ') || '0 months'; };
const MAX = 1200;

/** Month by month: interest = balance x APR/12 is added, then the payment (fixed, or a function of the balance) is taken. */
export function payoff(balance, apr, payFn) {
  const i = apr / 12; let b = balance, k = 0, int = 0, paid = 0; const years = [];
  let yPaid = 0, yInt = 0;
  while (b > 0.005 && k < MAX) {
    const it = b * i; const due = b + it;
    const p = Math.min(due, payFn(b, it));
    if (!(p > it) && p < due) return { months: Infinity, interest: Infinity, paid: Infinity, years, never: true };
    b = due - p; int += it; paid += p; k++; yPaid += p; yInt += it;
    if (k % 12 === 0 || b <= 0.005) { years.push([Math.ceil(k / 12), yPaid, yInt, Math.max(0, b)]); yPaid = 0; yInt = 0; }
  }
  if (b > 0.005) return { months: Infinity, interest: Infinity, paid: Infinity, years, never: true };
  return { months: k, interest: int, paid, years, never: false };
}

export const META = {
  id: 'credit-card-payoff-calculator',
  category: 'mortgages-and-loans',
  title: 'Credit Card Payoff Calculator',
  short: 'Credit card payoff',
  country: 'ALL',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'See how long it takes to clear a credit card and the interest you pay, or the monthly payment to be debt-free by a date, versus paying only the minimum.',
  checked: '2026-12-31',
  sources: [
    { label: 'CFPB: What is the three-year payment information on a credit card statement?', url: 'https://www.consumerfinance.gov/ask-cfpb/what-is-the-three-year-payment-information-on-a-credit-card-statement-en-36/' },
    { label: 'CFPB: What is the minimum payment on a credit card?', url: 'https://www.consumerfinance.gov/ask-cfpb/what-is-the-minimum-payment-on-a-credit-card-en-36/' },
    { label: 'Calculator.net: Credit Card Calculator (payment modes and interest method compared)', url: 'https://www.calculator.net/credit-card-calculator.html' },
  ],
  assumptions: [
    'You make no new purchases and the APR does not change.',
    'Interest is charged once a month at the APR divided by 12 on the balance after the last payment; card issuers using daily balances will differ slightly.',
    'The minimum payment shown for comparison is interest plus a share of the balance (1% by default) with a floor ($25 by default); your card agreement sets the real formula.',
    'Fees, promotional rates and balance transfer charges are not included.',
  ],
  method: [
    'Each month, interest = balance x APR / 12 is added, then your payment is taken off, until the balance reaches zero.',
    'For a target date, the payment = balance x r / (1 - (1 + r) to the power of minus the number of months), with r = APR / 12.',
    'The minimum-only comparison pays the larger of the floor amount and interest plus the chosen percentage of the balance every month.',
    'The 36-month payment is the fixed payment that clears the balance in three years, the figure US card statements must show.',
  ],
  faq: [
    { q: 'Why does paying the minimum take so long?', a: 'Minimum payments are mostly interest, so only a small part reduces what you owe, and as the balance falls the minimum falls with it. A balance of a few thousand dollars can take well over a decade to clear this way.' },
    { q: 'What if my payment does not cover the interest?', a: 'Then the balance never goes down. The calculator warns you when your payment is less than the first month of interest.' },
    { q: 'Should I pay off the card with the highest rate first?', a: 'Yes, if you have several cards, putting extra money on the highest-APR card first saves the most interest. Use the debt payoff calculator to compare that with paying the smallest balance first.' },
  ],
  guide: 'Credit card interest is expensive, often more than 20% a year, and it is charged on whatever you carry from one month to the next. This calculator shows how long a balance takes to clear at the payment you can afford, how much interest you will pay along the way, and how much faster a bigger payment gets you there.\n\nYou can work it either way round. Enter a monthly payment to see the payoff time, or choose a number of months to see the payment you need. If you leave the payment blank, the calculator shows what happens if you pay only a typical minimum, which is usually interest plus 1% of the balance. In the United States, card statements must show the same kind of warning, along with the payment that would clear the balance in 36 months.\n\nTo pay less interest, pay more than the minimum, stop adding new charges, and consider moving the balance to a lower-rate card or loan if the fees make sense. If you have several cards, target the one with the highest APR first while paying the minimum on the rest.\n\nResults are estimates. Issuers work out interest on the average daily balance and round amounts, so your statement will differ by a little.',
};

export const INPUTS = [
  { id: 'balance', label: 'Card balance', type: 'money', default: 5000, min: 0, step: 100, main: true },
  { id: 'apr', label: 'Card APR', type: 'percent', default: 22, min: 0, max: 60, step: 0.1 },
  { id: 'mode', label: 'I want to', type: 'select', default: 'payment', options: [
    { value: 'payment', label: 'Pay a fixed amount each month' }, { value: 'months', label: 'Pay it off in a set number of months' }] },
  { id: 'payment', label: 'Monthly payment', type: 'money', default: 200, min: 0, step: 10, help: 'Leave blank to see paying only the minimum.' },
  { id: 'months', label: 'Months to pay it off', type: 'number', default: 24, min: 1, max: 360, step: 1 },
  { id: 'minPct', label: 'Minimum payment: interest plus this share of the balance', type: 'percent', default: 1, min: 0, max: 10, step: 0.5, advanced: true },
  { id: 'minFloor', label: 'Minimum payment floor', type: 'number', default: 25, min: 0, step: 5, advanced: true },
  { id: 'currency', label: 'Currency', type: 'select', default: 'USD', options: CURRENCIES, advanced: true },
];

export function calculate(v) {
  const cur = curOf(v.currency);
  const bal = Math.max(0, num(v.balance));
  const apr = Math.max(0, num(v.apr)) / 100;
  const i = apr / 12;
  const minPct = Math.max(0, num(v.minPct)) / 100;
  const floor = Math.max(0, num(v.minFloor));
  const minFn = (b, it) => Math.max(floor, it + b * minPct);
  const minRun = payoff(bal, apr, minFn);
  const pay36 = payment(bal, i, 36);
  const firstInt = bal * i;
  const notes = [];
  let plan, pay, label;
  if (v.mode === 'months') {
    const n = Math.max(1, Math.round(num(v.months) || 24));
    pay = payment(bal, i, n);
    plan = payoff(bal, apr, () => pay);
    label = `Payment to be debt-free in ${ym(n)}`;
  } else if (num(v.payment) > 0) {
    pay = num(v.payment);
    plan = payoff(bal, apr, () => pay);
    label = 'Monthly payment';
    const firstMin = Math.min(bal + firstInt, minFn(bal, firstInt));
    if (pay < firstMin) notes.push(`${fmt(pay, cur)} is below this month's typical minimum of ${fmt(firstMin, cur)}; check your statement for the minimum you must pay.`);
  } else {
    pay = Math.min(bal + firstInt, minFn(bal, firstInt));
    plan = minRun;
    label = 'Minimum payment this month';
    notes.push('No payment entered, so this shows paying only the minimum each month.');
  }
  if (plan.never) notes.unshift(`Warning: ${fmt(pay, cur)} does not cover the ${fmt(firstInt, cur)} of interest charged each month, so the balance will never be paid off.`);
  if (!minRun.never && bal > 0 && plan !== minRun && Number.isFinite(plan.interest)) {
    notes.push(`Paying only the minimum (interest + ${+(minPct * 100).toFixed(2)}% of the balance, at least ${fmt(floor, cur)}) would take ${ym(minRun.months)} and cost ${fmt(minRun.interest, cur)} in interest.`);
  }
  if (bal > 0) notes.push(`To clear it in 36 months you would pay ${fmt(pay36, cur)} a month (${fmt(pay36 * 36 - bal, cur)} interest).`);
  const lines = [
    { id: 'payment', label: label, amount: pay, kind: 'info' },
  ];
  if (!plan.never) lines.push(
    { id: 'months', label: 'Months to pay off', amount: plan.months, kind: 'info', unit: 'months' },
    { id: 'principal', label: 'Balance repaid', amount: bal, kind: 'other' },
    { id: 'interest', label: 'Total interest', amount: plan.interest, kind: 'loan' },
    { id: 'total', label: 'Total paid', amount: plan.paid, kind: 'info' });
  if (!minRun.never && plan !== minRun) {
    lines.push({ id: 'min_months', label: 'Months if you pay only the minimum', amount: minRun.months, kind: 'info', unit: 'months' });
    lines.push({ id: 'min_interest', label: 'Interest if you pay only the minimum', amount: minRun.interest, kind: 'info' });
  }
  lines.push({ id: 'pay36', label: 'Payment to clear it in 36 months', amount: pay36, kind: 'info' });
  const rows = plan.never ? [] : plan.years.map(([y, p, it, b]) => [String(y), fmt(p, cur), fmt(it, cur), fmt(b, cur)]);
  return {
    headline: { label: plan.never ? 'Never paid off at' : `${label} · paid off in ${ym(plan.months)}`, amount: pay },
    currency: cur,
    gross: !plan.never && plan.paid > 0 ? plan.paid : null,
    lines,
    summary: plan.never
      ? `At ${fmt(pay, cur)} a month the interest is never covered, so the balance keeps growing; pay at least ${fmt(firstInt + 1, cur)} a month to start paying it down.`
      : `Paying ${fmt(pay, cur)} a month clears ${fmt(bal, cur)} in ${ym(plan.months)}, with ${fmt(plan.interest, cur)} of interest.`,
    notes,
    table: rows.length && rows.length <= 60 ? { title: 'Payoff by year', columns: ['Year', 'Paid', 'Interest', 'Balance left'], rows } : undefined,
    payoffMonths: plan.months,
  };
}
