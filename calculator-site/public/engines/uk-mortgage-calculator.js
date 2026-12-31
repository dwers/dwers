// UK mortgage calculator: monthly repayment or interest-only payment, total interest and a yearly schedule.
// Repayment uses the standard amortization formula with interest at one twelfth of the yearly rate each month.

const gbp = (x, d = 0) => new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', minimumFractionDigits: d, maximumFractionDigits: d }).format(Number.isFinite(x) ? x : 0);
const num = (x, def = 0) => { const n = Number(x); return Number.isFinite(n) ? n : def; };
export function payment(P, r, n) {
  if (!(n > 0) || !(P > 0)) return 0;
  return r === 0 ? P / n : P * r / (1 - Math.pow(1 + r, -n));
}

export const META = {
  id: 'uk-mortgage-calculator',
  category: 'mortgages-and-loans',
  title: 'UK Mortgage Calculator: Monthly Repayments',
  short: 'UK mortgage',
  country: 'UK',
  lang: 'en',
  currency: 'GBP',
  year: '2027',
  periods: [],
  description: 'Work out your monthly mortgage payment on a repayment or interest-only mortgage, with total interest, loan-to-value and a year-by-year balance.',
  checked: '2026-12-31',
  sources: [
    { label: 'MoneyHelper (UK government-backed): Mortgage calculator and guide to repayment and interest-only mortgages', url: 'https://www.moneyhelper.org.uk/en/homes/buying-a-home/mortgage-calculator' },
  ],
  assumptions: [
    'The interest rate stays the same for the whole term. In practice most UK deals are fixed for 2 to 5 years and then move to the lender\'s standard variable rate unless you remortgage.',
    'Interest is charged monthly at one twelfth of the yearly rate. Lenders that charge interest daily can show slightly different figures.',
    'Arrangement fees, broker fees and Stamp Duty are not included.',
  ],
  method: [
    'Loan = property price minus deposit; loan-to-value (LTV) = loan divided by price.',
    'Repayment mortgage: monthly payment = L x r / (1 - (1 + r)^-n), with r = yearly rate / 12 and n = term in years x 12.',
    'Interest-only mortgage: monthly payment = L x yearly rate / 12, and the full loan is still owed at the end of the term.',
    'Total interest = all monthly payments added up minus the capital repaid.',
  ],
  faq: [
    { q: 'What is the difference between repayment and interest-only?', a: 'With a repayment mortgage each payment covers that month\'s interest and pays back some of the loan, so you owe nothing at the end. With interest-only you pay just the interest, so payments are lower but you still owe the whole loan when the term ends and need a plan to repay it.' },
    { q: 'Does a longer term save money?', a: 'A longer term lowers the monthly payment but you pay interest for more years, so the total interest is higher. For example £250,000 at 4.5% costs about £1,390 a month over 25 years and £1,267 over 30 years, but about £39,000 more interest in total.' },
    { q: 'Why does my LTV matter?', a: 'Lenders price mortgages in LTV bands such as 60%, 75%, 85%, 90% and 95%. A bigger deposit puts you in a lower band, which usually means a lower rate.' },
  ],
  guide: 'Most UK homebuyers take a repayment mortgage, where every monthly payment covers the interest for that month and repays part of the loan. The payment is worked out so the loan is cleared exactly at the end of the term, usually 25 to 35 years. In the early years most of each payment is interest; later most of it goes to capital. The yearly table shows how much you still owe at the end of each year, which helps when you plan to remortgage at the end of a fixed-rate deal.\n\nAn interest-only mortgage charges only the interest each month, so payments are much lower, but the full loan has to be repaid at the end from savings, investments or the sale of the property. Lenders ask to see a credible repayment plan before agreeing to one, and they are rarely offered to first-time buyers.\n\nYour deposit sets your loan-to-value (LTV). Rates usually get cheaper with each step down in LTV band, so moving from a 10% to a 15% deposit can lower both the loan and the rate. Remember that this calculator assumes one rate for the whole term; when a fixed deal ends you move to the lender\'s standard variable rate unless you switch, so it is worth checking the figures again at each remortgage.',
};

export const INPUTS = [
  { id: 'price', label: 'Property price', type: 'money', default: 300000, min: 0, step: 5000, main: true },
  { id: 'depositPct', label: 'Deposit (% of price)', type: 'percent', default: 10, min: 0, max: 100, step: 1 },
  { id: 'depositAmt', label: 'Deposit in pounds (optional)', type: 'money', default: 0, min: 0, step: 1000, help: 'If you enter an amount, it is used instead of the percentage.' },
  { id: 'rate', label: 'Interest rate (yearly)', type: 'percent', default: 4.5, min: 0, max: 20, step: 0.05 },
  { id: 'term', label: 'Term (years)', type: 'number', default: 25, min: 1, max: 40, step: 1 },
  { id: 'type', label: 'Mortgage type', type: 'select', default: 'repayment', options: [{ value: 'repayment', label: 'Repayment (capital and interest)' }, { value: 'interest', label: 'Interest-only' }] },
];

export function calculate(v) {
  const price = Math.max(0, num(v.price));
  const depAmt = Math.max(0, num(v.depositAmt));
  const deposit = Math.min(price, depAmt > 0 ? depAmt : price * Math.min(100, Math.max(0, num(v.depositPct, 10))) / 100);
  const loan = price - deposit;
  const rate = Math.max(0, num(v.rate, 4.5));
  const years = Math.min(40, Math.max(1, Math.round(num(v.term, 25)) || 25));
  const n = years * 12, r = rate / 100 / 12;
  const io = v.type === 'interest';
  const pay = io ? loan * r : payment(loan, r, n);
  let bal = loan, totalInterest = 0;
  const rows = [];
  let yi = 0, yp = 0;
  for (let m = 1; m <= n; m++) {
    const interest = bal * r;
    const capital = io ? 0 : Math.min(bal, pay - interest);
    bal -= capital; totalInterest += interest; yi += interest; yp += capital;
    if (m % 12 === 0) { rows.push([String(m / 12), gbp(yi), gbp(yp), gbp(Math.max(0, bal))]); yi = 0; yp = 0; }
  }
  const ltv = price > 0 ? loan / price : 0;
  const lines = [
    { id: 'monthly_payment', label: io ? 'Monthly interest payment' : 'Monthly repayment', amount: pay, kind: 'loan' },
    { id: 'loan', label: 'Mortgage amount', amount: loan, kind: 'info' },
    { id: 'deposit', label: 'Deposit', amount: deposit, kind: 'info' },
    { id: 'ltv', label: 'Loan-to-value', amount: Math.round(ltv * 1000) / 10, unit: '%', kind: 'info' },
    { id: 'total_interest', label: 'Total interest', amount: totalInterest, kind: 'info' },
    { id: 'total_paid', label: io ? 'Total paid incl. loan repaid at end' : 'Total repaid', amount: pay * n + (io ? loan : 0), kind: 'info' },
  ];
  const notes = [];
  if (io) notes.push(`On interest-only you still owe the full ${gbp(loan)} at the end of the ${years}-year term.`);
  if (ltv > 0.95) notes.push('Most UK lenders lend up to 95% of the property value, so you may need a bigger deposit.');
  return {
    headline: { label: io ? 'Monthly interest payment' : 'Monthly repayment', amount: pay },
    gross: null,
    lines,
    summary: io
      ? `You pay about ${gbp(pay)} a month in interest on a ${gbp(loan)} mortgage, ${gbp(totalInterest)} over ${years} years, and still owe ${gbp(loan)} at the end.`
      : `You repay about ${gbp(pay)} a month on a ${gbp(loan)} mortgage over ${years} years, paying ${gbp(totalInterest)} in interest.`,
    notes,
    table: { title: 'Balance by year', columns: ['Year', 'Interest', 'Capital repaid', 'Balance'], rows },
  };
}
