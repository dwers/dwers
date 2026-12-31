// US boat loan calculator: monthly payment, amount financed, total interest and total cost with down payment, trade-in,
// sales tax (on the full price or the price after the trade-in) and fees paid upfront or financed. Pure ES module, no imports.

const fmt = (n) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number.isFinite(n) ? n : 0);
const num = (x) => (Number.isFinite(Number(x)) ? Number(x) : 0);
const payment = (P, i, n) => (!(n > 0) || !(P > 0) ? 0 : i === 0 ? P / n : P * i / (1 - Math.pow(1 + i, -n)));

export const META = {
  id: 'boat-loan-calculator',
  category: 'mortgages-and-loans',
  title: 'Boat Loan Calculator (US) with Down Payment, Trade-In and Tax',
  short: 'Boat loan',
  country: 'US',
  lang: 'en',
  currency: 'USD',
  year: '2027',
  periods: [],
  description: 'Boat loan monthly payment, total interest and total cost with down payment, trade-in, sales tax and fees, for terms up to 20 years.',
  checked: '2026-12-31',
  sources: [
    { label: 'Calculator.net: Boat Loan Calculator (independent check of payment, tax, upfront payment and total cost)', url: 'https://www.calculator.net/boat-loan-calculator.html' },
    { label: 'CFPB: What is amortization and how could it affect my auto loan? (how fixed payments split between interest and principal)', url: 'https://www.consumerfinance.gov/ask-cfpb/what-is-amortization-and-how-could-it-affect-my-auto-loan-en-771/' },
  ],
  assumptions: [
    'The rate is fixed and interest is charged monthly at the yearly rate / 12, with equal monthly payments.',
    'Sales tax is charged on the full price by default, as Calculator.net assumes; choose price minus trade-in if your state gives a trade-in credit. Some states cap the tax on boats; enter the effective rate if yours does.',
    'Fees (registration, title, documentation, survey) are entered as one amount and paid upfront unless you add them to the loan.',
    'If you owe money on the boat you trade in, it is added to the new loan.',
  ],
  method: [
    'Sales tax = tax rate x price, or x (price - trade-in value) if your state credits the trade-in.',
    'Amount financed = price - down payment - trade-in value + amount owed on the trade-in, plus tax and fees if you finance them.',
    'Monthly payment = amount financed x r / (1 - (1 + r) to the power -n), with r = yearly rate / 12 and n = months.',
    'Paid upfront = down payment, plus tax and fees if you do not finance them.',
    'Total cost = price + sales tax + fees + total interest, the same definition Calculator.net uses.',
  ],
  faq: [
    { q: 'How long can a boat loan last?', a: 'Boat loans often run longer than car loans, especially on larger boats; ask each lender which terms it offers. A longer term lowers the payment but can more than double the interest: $28,000 at 7% costs $11,012 of interest over 10 years and $24,100 over 20 years.' },
    { q: 'Do I pay sales tax if I trade in a boat?', a: 'It depends on the state. Some charge tax only on the difference after the trade-in, others on the full price, and some cap the tax on boats. Choose the option that matches your state.' },
    { q: 'Should I finance the tax and fees?', a: 'Adding them to the loan lowers what you pay at the start, but you pay interest on them for the whole term. Paying them upfront is cheaper overall.' },
  ],
  guide: 'A boat loan works like a car loan, with a few differences. Terms are often longer, especially for bigger boats, and many lenders want a sizeable down payment. The amount you borrow is the price, less your down payment and the value of any boat you trade in, plus anything still owed on the trade-in. Sales tax, registration and documentation fees are added either to what you pay at the start or to the loan.\n\nSales tax on boats varies more than on cars. Some states charge tax on the full price, others on the price after your trade-in, and a few cap the tax or exempt larger vessels. This calculator taxes the full price unless you choose the trade-in credit, so check your state rules if the tax matters to your budget.\n\nBecause boat loans are long, the term has a big effect on total cost. On a $28,000 loan at 7%, ten years costs about $11,000 of interest, while twenty years costs more than double that. Compare a few terms and look at the total interest as well as the monthly payment, and remember the running costs of owning a boat, such as insurance, storage, fuel and maintenance, which are not part of the loan.\n\nThe result is an estimate. Your loan agreement shows the exact amount financed, finance charge and APR.',
};

export const INPUTS = [
  { id: 'price', label: 'Boat price', type: 'money', default: 35000, min: 0, step: 500, main: true },
  { id: 'termMonths', label: 'Loan term (months)', type: 'number', default: 120, min: 1, max: 300, step: 12 },
  { id: 'rate', label: 'Interest rate (APR)', type: 'percent', default: 7, min: 0, max: 40, step: 0.05 },
  { id: 'down', label: 'Down payment', type: 'money', default: 7000, min: 0, step: 500 },
  { id: 'tradeIn', label: 'Trade-in value', type: 'money', default: 0, min: 0, step: 500 },
  { id: 'owed', label: 'Amount owed on trade-in', type: 'money', default: 0, min: 0, step: 500 },
  { id: 'salesTax', label: 'Sales tax rate', type: 'percent', default: 6, min: 0, max: 15, step: 0.025 },
  { id: 'taxMethod', label: 'Sales tax is charged on', type: 'select', default: 'full', options: [
    { value: 'full', label: 'Full price' }, { value: 'after_trade', label: 'Price minus trade-in' }] },
  { id: 'fees', label: 'Registration, title and other fees', type: 'money', default: 0, min: 0, step: 50 },
  { id: 'includeTaxFees', label: 'Add tax and fees to the loan', type: 'checkbox', default: false },
];

export function calculate(v) {
  const price = Math.max(0, num(v.price));
  const n = Math.max(0, Math.round(num(v.termMonths)));
  const i = Math.max(0, num(v.rate)) / 100 / 12;
  const down = Math.max(0, num(v.down)), trade = Math.max(0, num(v.tradeIn)), owed = Math.max(0, num(v.owed));
  const fees = Math.max(0, num(v.fees));
  if (!(price > 0)) return { headline: { label: 'Monthly payment', amount: 0, display: { text: '–' } }, currency: 'USD', gross: null, lines: [], summary: 'Enter the boat price.', notes: [] };
  const taxable = Math.max(0, price - (v.taxMethod === 'after_trade' ? trade : 0));
  const tax = taxable * Math.max(0, num(v.salesTax)) / 100;
  const inc = !!v.includeTaxFees;
  const raw = price - down - trade + owed + (inc ? tax + fees : 0);
  const loan = Math.max(0, raw);
  const notes = [];
  if (!(n > 0)) notes.push('Enter a loan term in months to see the payment.');
  if (raw < 0) notes.push('Your down payment and trade-in cover the whole price, so there is nothing to borrow.');
  if (owed > trade) notes.push(`You owe ${fmt(owed - trade)} more on your trade-in than it is worth; that amount is added to the loan.`);
  if (n > 240) notes.push('Terms over 20 years are uncommon for boat loans and add a lot of interest.');
  const pay = payment(loan, i, n);
  const totalPay = pay * n;
  const interest = Math.max(0, totalPay - loan);
  const upfront = down + (inc ? 0 : tax + fees) + (raw < 0 ? raw : 0);
  const totalCost = price + tax + fees + interest;
  const rows = []; let bal = loan, yi = 0, yp = 0;
  for (let k = 1; k <= n && loan > 0; k++) {
    const it = bal * i; const pr = Math.min(bal, pay - it); bal = Math.max(0, bal - pr); yi += it; yp += pr;
    if (k % 12 === 0 || k === n) { rows.push([String(Math.ceil(k / 12)), fmt(yi), fmt(yp), fmt(k === n ? 0 : bal)]); yi = 0; yp = 0; }
  }
  return {
    headline: { label: 'Monthly payment', amount: pay },
    currency: 'USD',
    gross: totalCost > 0 ? totalCost : null,
    lines: [
      { id: 'payment', label: 'Monthly payment', amount: pay, kind: 'info' },
      { id: 'loan', label: 'Amount financed', amount: loan, kind: 'info' },
      { id: 'price', label: 'Boat price', amount: price, kind: 'other' },
      { id: 'sales_tax', label: 'Sales tax', amount: tax, kind: 'tax' },
      { id: 'fees', label: 'Fees', amount: fees, kind: 'other' },
      { id: 'interest', label: 'Total interest', amount: interest, kind: 'loan' },
      { id: 'upfront', label: 'Paid upfront', amount: upfront, kind: 'info' },
      { id: 'total_payments', label: `Total of ${n} payments`, amount: totalPay, kind: 'info' },
      { id: 'total_cost', label: 'Total cost (price, tax, fees, interest)', amount: totalCost, kind: 'info' },
    ],
    summary: n > 0 && loan > 0
      ? `You pay ${fmt(pay)} a month for ${n} months on ${fmt(loan)} borrowed, with ${fmt(interest)} of interest; the boat costs ${fmt(totalCost)} in total with tax and fees.`
      : n > 0 ? `There is nothing to borrow; the boat costs ${fmt(totalCost)} with tax and fees.` : 'Enter a loan term in months to see the payment.',
    notes,
    table: rows.length && rows.length <= 60 ? { title: 'Loan schedule by year', columns: ['Year', 'Interest', 'Principal', 'Balance'], rows } : undefined,
  };
}
