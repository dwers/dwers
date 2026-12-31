// US mortgage refinance calculator: new payment, monthly savings, break-even month and lifetime interest difference.

const usd = (x, d = 0) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: d, maximumFractionDigits: d }).format(Number.isFinite(x) ? x : 0);
const num = (x, def = 0) => { const n = Number(x); return Number.isFinite(n) ? n : def; };
const payment = (P, r, n) => (!(n > 0) || !(P > 0)) ? 0 : r === 0 ? P / n : P * r / (1 - Math.pow(1 + r, -n));

export const META = {
  id: 'refinance-calculator',
  category: 'mortgages-and-loans',
  title: 'Mortgage Refinance Calculator: Savings and Break-Even',
  short: 'Refinance',
  country: 'US',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'See your new mortgage payment after refinancing, how much you save each month, when you break even on closing costs and the change in total interest.',
  checked: '2026-12-31',
  sources: [
    { label: 'Chase: How to calculate the break-even point on a mortgage refinance (closing costs / monthly savings)', url: 'https://www.chase.com/personal/mortgage/education/financing-a-home/break-even-point-refinance' },
    { label: 'NerdWallet: Refinance break-even point (monthly savings and break-even formula)', url: 'https://www.nerdwallet.com/mortgages/learn/if-you-refinance-a-mortgage-when-will-you-break-even' },
  ],
  assumptions: [
    'Both loans are fixed-rate and paid exactly as scheduled; only principal and interest are compared, because taxes and insurance do not change when you refinance.',
    'Closing costs and points are paid in cash at closing unless you choose to add them to the new loan.',
    'The break-even month is total closing costs and points divided by the monthly payment saving, the method lenders use.',
  ],
  method: [
    'Current payment = B x r1 / (1 - (1 + r1)^-n1), using your balance B, current rate r1 (yearly rate / 12) and the months left n1.',
    'New loan = balance + any cash out + closing costs if you add them to the loan; new payment uses the new rate and term in the same formula.',
    'Monthly savings = current payment - new payment; break-even = (closing costs + points) / monthly savings, rounded up to whole months.',
    'Lifetime interest = all remaining payments minus the amount borrowed, for each loan; the difference shows whether you pay more or less interest overall.',
  ],
  faq: [
    { q: 'Is it worth refinancing for 1%?', a: 'It depends on your costs and how long you stay. On a $300,000 balance with 27 years left, going from 7.25% to 6.25% on a new 30-year loan saves about $265 a month; with $5,000 of costs you break even after 19 months.' },
    { q: 'Why can a lower payment still cost more?', a: 'If you restart a 30-year term on a loan that had fewer years left, you pay interest for longer. Compare the lifetime interest figure as well as the monthly saving, or choose a term close to what you had left.' },
    { q: 'What are points?', a: 'Discount points are an upfront fee, each 1% of the new loan, paid to get a lower rate. They are added to your closing costs in the break-even calculation.' },
  ],
  guide: 'Refinancing replaces your current mortgage with a new one, usually to get a lower rate, change the term or take cash out of your home. The new payment depends on the amount you borrow, the new rate and the new term, and the costs of the new loan, typically 2% to 6% of the balance, decide whether the change pays for itself.\n\nThe break-even point is the simplest test. Divide your closing costs by the amount you save each month to find how many months it takes for the savings to cover the costs. If you expect to keep the home and the loan longer than that, refinancing is likely to pay off.\n\nLook at the lifetime interest too. A new 30-year loan can cut your monthly payment yet cost more interest in total, because the payments run for more years. Choosing a shorter new term, or paying the new loan as if it had your old payoff date, keeps the savings. Rolling costs into the loan avoids paying cash at closing but means you pay interest on those costs, and taking cash out raises the balance, so the payment saving can disappear.',
};

export const INPUTS = [
  { id: 'balance', label: 'Current loan balance', type: 'money', default: 300000, min: 0, step: 5000, main: true },
  { id: 'currentRate', label: 'Current interest rate', type: 'percent', default: 7.25, min: 0, max: 20, step: 0.125 },
  { id: 'remainingYears', label: 'Years left on current loan', type: 'number', default: 27, min: 1, max: 40, step: 1 },
  { id: 'newRate', label: 'New interest rate', type: 'percent', default: 6.25, min: 0, max: 20, step: 0.125 },
  { id: 'newTerm', label: 'New loan term', type: 'select', default: '30', options: [{ value: '30', label: '30 years' }, { value: '25', label: '25 years' }, { value: '20', label: '20 years' }, { value: '15', label: '15 years' }, { value: '10', label: '10 years' }] },
  { id: 'costs', label: 'Closing costs', type: 'money', default: 5000, min: 0, step: 250 },
  { id: 'points', label: 'Discount points (% of new loan)', type: 'percent', default: 0, min: 0, max: 5, step: 0.125, advanced: true },
  { id: 'cashOut', label: 'Cash out', type: 'money', default: 0, min: 0, step: 1000, advanced: true },
  { id: 'rollCosts', label: 'Add closing costs to the new loan', type: 'checkbox', default: false, advanced: true },
];

export function calculate(v) {
  const B = Math.max(0, num(v.balance));
  const n1 = Math.min(40, Math.max(1, Math.round(num(v.remainingYears, 27)) || 27)) * 12;
  const r1 = Math.max(0, num(v.currentRate, 7.25)) / 100 / 12;
  const n2 = (Number(v.newTerm) || 30) * 12;
  const r2 = Math.max(0, num(v.newRate, 6.25)) / 100 / 12;
  const costs = Math.max(0, num(v.costs));
  const cashOut = Math.max(0, num(v.cashOut));
  const roll = !!v.rollCosts;
  const pts = Math.max(0, num(v.points)) / 100;
  // Points are a share of the new loan; when costs are rolled in, solve loan = B + cash + costs + pts x loan.
  const newLoan = roll ? (B + cashOut + costs) / (1 - pts) : B + cashOut;
  const pointsCost = newLoan * pts;
  const totalCosts = costs + pointsCost;
  const cashAtClosing = roll ? 0 : totalCosts;

  const pay1 = payment(B, r1, n1);
  const pay2 = payment(newLoan, r2, n2);
  const savings = pay1 - pay2;
  const breakEven = savings > 0 ? Math.ceil(totalCosts / savings - 1e-9) : null;
  const int1 = pay1 * n1 - B;
  const int2 = pay2 * n2 - newLoan;
  const lifetimeDiff = int2 - int1; // positive = new loan costs more interest
  const totalDiff = (pay2 * n2 + cashAtClosing) - (pay1 * n1) - cashOut; // positive = refinancing costs more overall

  const lines = [
    { id: 'current_payment', label: 'Current monthly payment (P&I)', amount: pay1, kind: 'info' },
    { id: 'new_payment', label: 'New monthly payment (P&I)', amount: pay2, kind: 'loan' },
    { id: 'monthly_savings', label: savings >= 0 ? 'Monthly savings' : 'Monthly increase', amount: Math.abs(savings), kind: 'info' },
    { id: 'break_even', label: 'Break-even', amount: breakEven ?? 0, unit: breakEven == null ? 'never (no monthly saving)' : 'months', kind: 'info' },
    { id: 'new_loan', label: 'New loan amount', amount: newLoan, kind: 'info' },
    { id: 'closing_costs', label: pts > 0 ? 'Closing costs and points' : 'Closing costs', amount: totalCosts, kind: 'info' },
    { id: 'interest_current', label: 'Interest left on current loan', amount: int1, kind: 'info' },
    { id: 'interest_new', label: 'Interest on new loan', amount: int2, kind: 'info' },
    { id: 'interest_difference', label: lifetimeDiff > 0 ? 'Extra lifetime interest' : 'Lifetime interest saved', amount: Math.abs(lifetimeDiff), kind: 'info' },
  ];
  const notes = [];
  if (lifetimeDiff > 0 && savings > 0) notes.push(`Your payment falls, but because the new loan runs ${n2 / 12} years instead of ${n1 / 12}, you pay ${usd(lifetimeDiff)} more interest in total.`);
  notes.push(totalDiff <= 0
    ? `Counting all payments and closing costs${cashOut > 0 ? ', and the cash you take out' : ''}, refinancing saves about ${usd(-totalDiff)} over the life of the loans.`
    : `Counting all payments and closing costs${cashOut > 0 ? ', and the cash you take out' : ''}, refinancing costs about ${usd(totalDiff)} more over the life of the loans.`);
  if (cashOut > 0) notes.push('With cash out, the higher balance means a smaller saving or a higher payment; compare the overall cost line rather than the payment alone.');

  return {
    headline: { label: 'New monthly payment', amount: pay2 },
    gross: null,
    lines,
    summary: savings > 0
      ? `Refinancing cuts your payment from ${usd(pay1)} to ${usd(pay2)}, saving ${usd(savings)} a month; you break even on ${usd(totalCosts)} of costs after ${breakEven} months.`
      : `Refinancing would raise your payment from ${usd(pay1)} to ${usd(pay2)} a month, so there is no break-even point from monthly savings.`,
    notes,
  };
}
