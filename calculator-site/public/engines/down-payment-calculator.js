// US down payment calculator: down payment, closing costs, cash needed, loan amount and monthly payment, plus what price
// a given amount of cash buys, with a PMI note and the usual minimum down payments.

const usd = (x, d = 0) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: d, maximumFractionDigits: d }).format(Number.isFinite(x) ? x : 0);
const num = (x, def = 0) => { const n = Number(x); return Number.isFinite(n) ? n : def; };
const payment = (P, r, n) => (!(n > 0) || !(P > 0)) ? 0 : r === 0 ? P / n : P * r / (1 - Math.pow(1 + r, -n));

export const META = {
  id: 'down-payment-calculator',
  category: 'mortgages-and-loans',
  title: 'Down Payment Calculator: How Much Cash Do I Need?',
  short: 'Down payment',
  country: 'US',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'Work out your down payment, closing costs and total cash needed to buy a home, your loan amount and payment, and whether you will pay PMI.',
  checked: '2026-12-31',
  sources: [
    { label: 'Fannie Mae: 97% loan-to-value options (3% down)', url: 'https://singlefamily.fanniemae.com/originating-underwriting/mortgage-products/97-loan-value-options' },
    { label: 'VA.gov: VA-backed purchase loan (no down payment, no PMI)', url: 'https://www.va.gov/housing-assistance/home-loans/loan-types/purchase-loan/' },
    { label: 'Chase: FHA loan down payment requirements (3.5% with a 580+ credit score)', url: 'https://chase.com/personal/mortgage/education/financing-a-home/fha-loan-down-payments-decoded' },
    { label: 'HelpWithMyBank.gov (OCC): PMI removal rules', url: 'https://helpwithmybank.gov/help-topics/mortgages-home-equity/private-mortgage-insurance/pmi-removal.html' },
  ],
  assumptions: [
    'Closing costs are a percentage of the home price (2% to 5% is typical) and are paid in cash, not added to the loan.',
    'The monthly payment shown is principal and interest only, on a fixed-rate loan.',
    'PMI estimate uses the rate you enter (0.5% of the loan a year by default); your quote depends on your credit score and down payment.',
  ],
  method: [
    'Down payment = home price x down payment %. Closing costs = home price x closing cost %. Cash needed = down payment + closing costs.',
    'Loan amount = home price - down payment; loan-to-value = loan / price.',
    'Monthly principal and interest = L x r / (1 - (1 + r)^-n), r = yearly rate / 12, n = years x 12.',
    'If you enter the cash you have, the most you can pay for a home = cash / (down payment % + closing cost %), and the down payment you can make on this home = cash - closing costs.',
  ],
  faq: [
    { q: 'Do I need 20% down?', a: 'No. Conventional loans through Fannie Mae\'s 97% LTV options allow 3% down, FHA loans 3.5% with a credit score of 580 or more, and VA loans no down payment. Below 20% on a conventional loan you will usually pay PMI until you reach 20% to 22% equity.' },
    { q: 'How much cash do I need on top of the down payment?', a: 'Plan for closing costs of about 2% to 5% of the price, plus moving costs and a cash cushion. On a $400,000 home with 10% down and 3% closing costs that is $40,000 + $12,000 = $52,000.' },
    { q: 'Is it better to put more down?', a: 'A bigger down payment lowers your loan, payment and interest, and at 20% removes PMI on a conventional loan. But keep enough savings for emergencies and repairs; draining all your cash to reach 20% can be riskier than paying PMI for a few years.' },
  ],
  guide: 'Your down payment is the part of the price you pay yourself; the rest is the mortgage. Along with it you pay closing costs, such as lender fees, title insurance, appraisal and prepaid taxes and insurance, which usually add 2% to 5% of the price. The cash you need at closing is the two together.\n\nTwenty percent down is a useful target because it avoids private mortgage insurance on a conventional loan, but it is not required. Fannie Mae offers 97% loan-to-value loans with 3% down, aimed at first-time buyers, FHA loans allow 3.5% down with a credit score of 580 or higher, and eligible veterans can buy with no down payment and no PMI through a VA loan. Each option has its own costs: PMI on conventional loans, an upfront and annual mortgage insurance premium on FHA loans and a funding fee on most VA loans.\n\nIf you already know how much cash you have, enter it. The calculator shows the most expensive home that cash covers at your chosen down payment and closing cost percentages, and how big a down payment you could make on the home price you entered after setting aside closing costs.',
};

export const INPUTS = [
  { id: 'price', label: 'Home price', type: 'money', default: 400000, min: 0, step: 5000, main: true },
  { id: 'downPct', label: 'Down payment (% of price)', type: 'percent', default: 20, min: 0, max: 100, step: 0.5 },
  { id: 'closingPct', label: 'Closing costs (% of price)', type: 'percent', default: 3, min: 0, max: 10, step: 0.25 },
  { id: 'rate', label: 'Interest rate (yearly)', type: 'percent', default: 6.5, min: 0, max: 20, step: 0.125 },
  { id: 'term', label: 'Loan term', type: 'select', default: '30', options: [{ value: '30', label: '30 years' }, { value: '20', label: '20 years' }, { value: '15', label: '15 years' }, { value: '10', label: '10 years' }] },
  { id: 'cash', label: 'Cash you have (optional)', type: 'money', default: 0, min: 0, step: 1000, help: 'Shows the most you could pay for a home, and the down payment you could make on this one.' },
  { id: 'pmiRate', label: 'PMI rate (% of loan per year)', type: 'percent', default: 0.5, min: 0, max: 5, step: 0.05, advanced: true },
];

export function calculate(v) {
  const price = Math.max(0, num(v.price));
  const d = Math.min(100, Math.max(0, num(v.downPct, 20))) / 100;
  const c = Math.max(0, num(v.closingPct, 3)) / 100;
  const down = price * d, closing = price * c, cashNeeded = down + closing, loan = price - down;
  const r = Math.max(0, num(v.rate, 6.5)) / 100 / 12, n = (Number(v.term) || 30) * 12;
  const pi = payment(loan, r, n);
  const needsPmi = price > 0 && d < 0.2 - 1e-12 && loan > 0;
  const pmi = needsPmi ? loan * Math.max(0, num(v.pmiRate, 0.5)) / 100 / 12 : 0;
  const cash = Math.max(0, num(v.cash));

  const lines = [
    { id: 'down_payment', label: `Down payment (${+(d * 100).toFixed(2)}%)`, amount: down, kind: 'other' },
    { id: 'closing_costs', label: `Closing costs (${+(c * 100).toFixed(2)}%)`, amount: closing, kind: 'other' },
    { id: 'cash_needed', label: 'Cash needed at closing', amount: cashNeeded, kind: 'info' },
    { id: 'loan_amount', label: 'Loan amount', amount: loan, kind: 'info' },
    { id: 'ltv', label: 'Loan-to-value', amount: price > 0 ? Math.round(loan / price * 1000) / 10 : 0, unit: '%', kind: 'info' },
    { id: 'monthly_pi', label: 'Monthly payment (P&I)', amount: pi, kind: 'info' },
  ];
  if (needsPmi) lines.push({ id: 'pmi', label: 'Estimated PMI (monthly)', amount: pmi, kind: 'info' });
  if (cash > 0) {
    const maxPrice = d + c > 0 ? cash / (d + c) : 0;
    const downWithCash = Math.max(0, Math.min(price, cash - closing));
    lines.push(
      { id: 'max_price', label: `Most you can pay with ${usd(cash)} (at ${+(d * 100).toFixed(2)}% down)`, amount: maxPrice, kind: 'info' },
      { id: 'down_with_cash', label: `Down payment your cash covers on this home (${price > 0 ? +(downWithCash / price * 100).toFixed(1) : 0}%)`, amount: downWithCash, kind: 'info' },
    );
  }
  const notes = [];
  if (needsPmi) notes.push(`With less than 20% down a conventional loan usually needs PMI, about ${usd(pmi)} a month at ${num(v.pmiRate, 0.5)}% a year, until your balance reaches 78% to 80% of the price. You would need ${usd(price * 0.2 - down)} more to reach 20%.`);
  if (d < 0.03 - 1e-12 && price > 0) notes.push('Below 3% down, conventional and FHA loans are not available; VA loans (and USDA loans in eligible rural areas) can allow no down payment.');
  else if (d < 0.035 - 1e-12 && price > 0) notes.push('3% down is the minimum for Fannie Mae\'s 97% loan-to-value options; FHA loans need at least 3.5%.');
  if (cash > 0 && cash < cashNeeded) notes.push(`Your cash is ${usd(cashNeeded - cash)} short of what this home needs at ${+(d * 100).toFixed(2)}% down.`);

  return {
    headline: { label: 'Cash needed (down payment + closing costs)', amount: cashNeeded },
    gross: null,
    lines,
    summary: `On a ${usd(price)} home you need ${usd(down)} down plus about ${usd(closing)} of closing costs, ${usd(cashNeeded)} in total, leaving a ${usd(loan)} loan at about ${usd(pi)} a month.`,
    notes,
  };
}
