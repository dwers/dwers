// US mortgage calculator: monthly payment (principal & interest, property tax, home insurance, PMI, HOA),
// total interest, payoff date and a yearly amortization schedule. Standard fixed-rate amortization formula, full precision.

const usd = (x, d = 0) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: d, maximumFractionDigits: d }).format(Number.isFinite(x) ? x : 0);
const num = (x, def = 0) => { const n = Number(x); return Number.isFinite(n) ? n : def; };
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Level payment for principal P, rate per period r, n periods. */
export function payment(P, r, n) {
  if (!(n > 0) || !(P > 0)) return 0;
  return r === 0 ? P / n : P * r / (1 - Math.pow(1 + r, -n));
}

export const META = {
  id: 'mortgage-calculator',
  category: 'mortgages-and-loans',
  title: 'Mortgage Calculator with Taxes, Insurance, PMI and HOA',
  short: 'Mortgage payment',
  country: 'US',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'Work out your monthly mortgage payment with property tax, home insurance, PMI and HOA, plus total interest, payoff date and a yearly amortization schedule.',
  checked: '2026-12-31',
  sources: [
    { label: 'HelpWithMyBank.gov (OCC): PMI removal rules under the Homeowners Protection Act', url: 'https://helpwithmybank.gov/help-topics/mortgages-home-equity/private-mortgage-insurance/pmi-removal.html' },
  ],
  assumptions: [
    'The interest rate is fixed for the whole loan and interest is charged monthly at one twelfth of the yearly rate.',
    'Property tax is a percentage of the home price each year (or the yearly dollar amount you enter), and tax, insurance and HOA stay the same each year.',
    'PMI is added only when the down payment is under 20%. It is a yearly percentage of the original loan amount and stops when the scheduled balance first reaches 78% of the home price, or at the halfway point of the loan, whichever comes first, as the Homeowners Protection Act requires.',
    'Extra monthly payments, if entered, go straight to principal from the first payment.',
  ],
  method: [
    'Loan amount = home price minus down payment.',
    'Monthly principal and interest = L x r / (1 - (1 + r)^-n), where L is the loan amount, r is the yearly rate divided by 12 and n is the number of monthly payments (term in years x 12).',
    'Each month, interest is the balance times r and the rest of the payment reduces the balance; the schedule adds these up by year.',
    'Property tax and home insurance are yearly amounts divided by 12; HOA is added as entered per month.',
    'PMI per month = PMI rate x original loan amount / 12, charged until the scheduled balance falls to 78% of the home price or the loan reaches its midpoint.',
  ],
  faq: [
    { q: 'When does PMI stop?', a: 'Under the Homeowners Protection Act your lender must cancel PMI automatically when your balance is scheduled to reach 78% of the home\'s original value, or at the midpoint of the loan, if you are current on payments. You can ask to cancel it earlier, once the balance reaches 80%.' },
    { q: 'How much does a 1% higher rate cost?', a: 'On a $320,000 30-year loan, going from 6.5% to 7.5% raises principal and interest from about $2,023 to $2,237 a month, and adds about $77,000 of interest over the life of the loan.' },
    { q: 'Why is most of my early payment interest?', a: 'Interest is charged on the balance you still owe. At the start the balance is highest, so most of each payment is interest. As the balance falls, more of each payment goes to principal.' },
    { q: 'Is property tax included in my mortgage payment?', a: 'Often yes. Many lenders collect property tax and home insurance each month into an escrow account and pay the bills for you, so your monthly payment includes them.' },
  ],
  guide: 'A mortgage payment has two parts that never change on a fixed-rate loan, principal and interest, and several costs that usually travel with it: property tax, homeowners insurance, private mortgage insurance (PMI) and any homeowners association (HOA) fee. Lenders often collect tax and insurance monthly through escrow, so the number you budget for is the full total, not just principal and interest.\n\nThe principal and interest part comes from the standard amortization formula. Your yearly rate is split into twelve monthly rates, and the payment is set so the loan is paid off exactly after the last payment. Early on most of each payment is interest; by the final years almost all of it is principal. The yearly schedule shows how much of your money goes to each and what you still owe at the end of every year.\n\nIf you put down less than 20% on a conventional loan, lenders normally require PMI, often around 0.3% to 1.5% of the loan per year depending on your credit score and down payment. The Homeowners Protection Act gives you the right to ask for it to be removed once you owe 80% of the original value, and requires the lender to drop it automatically at 78% or at the halfway point of the loan.\n\nTo pay less overall, compare a shorter term, a bigger down payment or extra monthly payments. Even a small extra payment each month goes straight to principal, which cuts the interest you pay and shortens the loan.',
};

export const INPUTS = [
  { id: 'price', label: 'Home price', type: 'money', default: 400000, min: 0, step: 5000, main: true },
  { id: 'downPct', label: 'Down payment (% of price)', type: 'percent', default: 20, min: 0, max: 100, step: 1 },
  { id: 'downAmt', label: 'Down payment in dollars (optional)', type: 'money', default: 0, min: 0, step: 1000, help: 'If you enter an amount, it is used instead of the percentage.' },
  { id: 'rate', label: 'Interest rate (yearly)', type: 'percent', default: 6.5, min: 0, max: 30, step: 0.125 },
  { id: 'term', label: 'Loan term', type: 'select', default: '30', options: [{ value: '30', label: '30 years' }, { value: '20', label: '20 years' }, { value: '15', label: '15 years' }, { value: '10', label: '10 years' }] },
  { id: 'taxPct', label: 'Property tax (% of price per year)', type: 'percent', default: 1.1, min: 0, max: 10, step: 0.05 },
  { id: 'insurance', label: 'Home insurance (per year)', type: 'money', default: 1500, min: 0, step: 100 },
  { id: 'hoa', label: 'HOA fee (per month)', type: 'money', default: 0, min: 0, step: 10 },
  { id: 'pmiRate', label: 'PMI rate (% of loan per year)', type: 'percent', default: 0.5, min: 0, max: 5, step: 0.05, advanced: true, help: 'Only charged when the down payment is under 20%.' },
  { id: 'taxAmt', label: 'Property tax in dollars per year (optional)', type: 'money', default: 0, min: 0, step: 100, advanced: true, help: 'If you enter an amount, it is used instead of the percentage.' },
  { id: 'extra', label: 'Extra principal payment (per month)', type: 'money', default: 0, min: 0, step: 50, advanced: true },
  { id: 'startMonth', label: 'First payment month', type: 'select', default: '1', advanced: true, options: MONTHS.map((m, i) => ({ value: String(i + 1), label: m })) },
  { id: 'startYear', label: 'First payment year', type: 'number', default: 2027, min: 1990, max: 2100, step: 1, advanced: true },
];

/** Full monthly simulation. Exported for reuse in tests of other views. */
export function amortize({ loan, rate, months, extra = 0, pmiMonthly = 0, pmiStopBalance = Infinity }) {
  const r = rate / 100 / 12;
  const pi = payment(loan, r, months);
  let bal = loan, totalInterest = 0, totalPmi = 0, paid = 0, pmiMonths = 0;
  const years = [];
  let y = { interest: 0, principal: 0, pmi: 0 };
  for (let m = 1; m <= months && bal > 1e-9; m++) {
    if (pmiMonthly > 0 && bal > pmiStopBalance + 1e-9 && m <= months / 2) { totalPmi += pmiMonthly; y.pmi += pmiMonthly; pmiMonths++; }
    const interest = bal * r;
    let principal = Math.min(bal, pi - interest + extra);
    bal -= principal;
    totalInterest += interest; y.interest += interest; y.principal += principal; paid = m;
    if (m % 12 === 0 || bal <= 1e-9 || m === months) { years.push({ ...y, balance: Math.max(0, bal) }); y = { interest: 0, principal: 0, pmi: 0 }; }
  }
  return { pi, totalInterest, totalPmi, pmiMonths, months: paid, years };
}

export function calculate(v) {
  const price = Math.max(0, num(v.price));
  const downAmt = Math.max(0, num(v.downAmt));
  const down = Math.min(price, downAmt > 0 ? downAmt : price * Math.min(100, Math.max(0, num(v.downPct, 20))) / 100);
  const loan = Math.max(0, price - down);
  const rate = Math.max(0, num(v.rate, 6.5));
  const years = Number(v.term) || 30;
  const n = years * 12;
  const ltv = price > 0 ? loan / price : 0;
  const needsPmi = price > 0 && ltv > 0.8 + 1e-12;
  const pmiMonthly = needsPmi ? loan * Math.max(0, num(v.pmiRate, 0.5)) / 100 / 12 : 0;
  const tax = (num(v.taxAmt) > 0 ? num(v.taxAmt) : price * Math.max(0, num(v.taxPct, 1.1)) / 100) / 12;
  const ins = Math.max(0, num(v.insurance)) / 12;
  const hoa = Math.max(0, num(v.hoa));
  const extra = Math.max(0, num(v.extra));

  const a = amortize({ loan, rate, months: n, extra, pmiMonthly, pmiStopBalance: 0.78 * price });
  const base = extra > 0 ? amortize({ loan, rate, months: n }) : a;
  const total = a.pi + tax + ins + (needsPmi ? pmiMonthly : 0) + hoa;

  const sm = Math.min(12, Math.max(1, Number(v.startMonth) || 1));
  const sy = Math.round(num(v.startYear, 2027)) || 2027;
  const last = (sm - 1) + a.months - 1;
  const payoff = `${MONTHS[last % 12]} ${sy + Math.floor(last / 12)}`;

  const lines = [
    { id: 'principal_interest', label: 'Principal & interest', amount: a.pi, kind: 'loan' },
    { id: 'property_tax', label: 'Property tax', amount: tax, kind: 'tax' },
  ];
  if (ins > 0) lines.push({ id: 'home_insurance', label: 'Home insurance', amount: ins, kind: 'other' });
  if (needsPmi) lines.push({ id: 'pmi', label: 'PMI', amount: pmiMonthly, kind: 'other' });
  if (hoa > 0) lines.push({ id: 'hoa', label: 'HOA fee', amount: hoa, kind: 'other' });
  if (extra > 0) lines.push({ id: 'extra', label: 'Extra principal', amount: extra, kind: 'info' });
  lines.push(
    { id: 'loan_amount', label: 'Loan amount', amount: loan, kind: 'info' },
    { id: 'down_payment', label: `Down payment (${(price > 0 ? down / price * 100 : 0).toFixed(1).replace(/\.0$/, '')}%)`, amount: down, kind: 'info' },
    { id: 'total_interest', label: 'Total interest', amount: a.totalInterest, kind: 'info' },
    { id: 'total_pi', label: `Total of ${a.months} payments (P&I${extra > 0 ? ' + extra' : ''})`, amount: loan + a.totalInterest, kind: 'info' },
  );
  if (needsPmi) lines.push({ id: 'total_pmi', label: `Total PMI (${a.pmiMonths} months)`, amount: a.totalPmi, kind: 'info' });

  const notes = [];
  if (needsPmi) notes.push(`Your down payment is under 20%, so PMI of ${usd(pmiMonthly, 2)} a month is included. It stops after ${a.pmiMonths} payments, when your balance is scheduled to reach 78% of the price${a.pmiMonths >= n / 2 ? ' or the loan reaches its midpoint' : ''}. You can ask your lender to cancel it once you owe 80%.`);
  if (extra > 0) notes.push(`Paying ${usd(extra)} extra a month pays the loan off ${Math.floor((n - a.months) / 12)} years and ${(n - a.months) % 12} months early and saves ${usd(base.totalInterest - a.totalInterest)} in interest.`);
  notes.push(`Last payment: ${payoff}.`);

  return {
    headline: { label: 'Monthly payment', amount: total },
    gross: null,
    lines,
    summary: `Your monthly payment is about ${usd(total)} (${usd(a.pi)} principal and interest), and you pay ${usd(a.totalInterest)} in interest over ${years} years on a ${usd(loan)} loan.`,
    notes,
    payoff,
    table: {
      title: 'Amortization schedule by year',
      columns: ['Year', 'Interest', 'Principal', 'Balance'],
      rows: a.years.map((r, i) => [String(i + 1), usd(r.interest), usd(r.principal), usd(r.balance)]),
    },
  };
}
